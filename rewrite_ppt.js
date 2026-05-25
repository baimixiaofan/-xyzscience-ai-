const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const CONFIG_PATH = path.join(DIR, 'config.json');
const RESULTS_PATH = path.join(DIR, 'rewrite_results.txt');
const USER_DATA_DIR = path.join(DIR, 'browser-profile');
const PAPER_PATH = path.join(DIR, 'paper_text.txt');

function loadConfig() {
  const defaults = {
    paper_input: 'paper_text.txt',
    output_txt: 'rewrite_results.txt',
    output_docx: '',
    site_url: 'https://www.xyzscience.com/rewrite',
    max_chars_per_segment: 450,
    wait_timeout_seconds: 180,
    headless: false,
  };
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const user = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
      return { ...defaults, ...user };
    }
  } catch {}
  return defaults;
}

(async () => {
  const cfg = loadConfig();

  const paperInputPath = path.resolve(DIR, cfg.paper_input);
  const outputTxtPath = path.resolve(DIR, cfg.output_txt);

  if (!fs.existsSync(paperInputPath)) {
    console.error(`找不到论文文件: ${paperInputPath}`);
    console.error('请把论文放到 paper_text.txt，或修改 config.json 中的 paper_input 路径');
    process.exit(1);
  }

  const paperText = fs.readFileSync(paperInputPath, 'utf-8');
  fs.writeFileSync(outputTxtPath, '', 'utf-8');

  const context = await chromium.launchPersistentContext(USER_DATA_DIR, {
    headless: cfg.headless,
    channel: 'msedge',
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();
  console.log(`正在打开 ${cfg.site_url} ...`);
  await page.goto(cfg.site_url, { waitUntil: 'networkidle', timeout: 30000 });

  // Wait for login
  let loggedIn = false;
  for (let i = 0; i < 120; i++) {
    await page.waitForTimeout(1000);
    const avatar = page.locator('.user-avatar, .user-avatar-trigger img, .user-section img, [class*="avatar"]');
    if (await avatar.first().isVisible().catch(() => false)) {
      loggedIn = true;
      console.log('检测到已登录！');
      break;
    }
    if (i === 15) console.log('请在浏览器窗口中登录你的账号...');
  }

  if (!loggedIn) {
    console.log('等待登录中...');
    for (let i = 0; i < 300; i++) {
      await page.waitForTimeout(1000);
      const avatar = page.locator('.user-avatar, .user-avatar-trigger img, .user-section img, [class*="avatar"]');
      if (await avatar.first().isVisible().catch(() => false)) {
        loggedIn = true;
        console.log('检测到已登录！继续处理...');
        break;
      }
    }
  }

  if (!loggedIn) {
    console.log('登录超时，退出。');
    await new Promise(() => {});
    return;
  }

  // Split by paragraphs; split long ones by sentence boundary
  const MAX = cfg.max_chars_per_segment;
  const segments = [];
  for (const p of paperText.split('\n').filter(p => p.trim())) {
    if (p.length <= MAX) {
      segments.push(p.trim());
    } else {
      let start = 0;
      while (start < p.length) {
        let end = Math.min(start + MAX, p.length);
        if (end < p.length) {
          const at = Math.max(
            p.lastIndexOf('。', end),
            p.lastIndexOf('\n', end)
          );
          if (at > start + MAX * 0.5) end = at + 1;
        }
        segments.push(p.substring(start, end).trim());
        start = end;
      }
    }
  }

  console.log(`论文 ${paperText.length} 字，分 ${segments.length} 批\n`);

  const textarea = page.locator('textarea').first();
  const rewriteBtn = page.locator('button:has-text("开始改写")').first();

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    process.stdout.write(`[${i + 1}/${segments.length}] ${seg.length}字 -> `);

    await textarea.fill(seg);
    await page.waitForTimeout(500);

    // If login dialog pops up, wait
    const ld = page.locator('.el-dialog:visible').first();
    if (await ld.isVisible().catch(() => false)) {
      console.log('登录弹窗，请登录后继续');
      for (let w = 0; w < 120; w++) {
        await page.waitForTimeout(1000);
        if (!(await ld.isVisible().catch(() => false))) {
          console.log('已登录，继续...');
          await textarea.fill(seg);
          await page.waitForTimeout(300);
          break;
        }
      }
    }

    await rewriteBtn.click();

    let gotResult = false;
    const timeout = cfg.wait_timeout_seconds;
    for (let w = 0; w < timeout; w++) {
      await page.waitForTimeout(1000);
      const result = await page.locator('.output-box__text').textContent().catch(() => '');
      if (result && result.trim().length > 3) {
        fs.appendFileSync(outputTxtPath, `=== Batch ${i + 1} ===\n${result.trim()}\n\n`, 'utf-8');
        process.stdout.write(`✓ ${result.trim().length}字\n`);
        gotResult = true;
        break;
      }
      const body = await page.textContent('body').catch(() => '');
      if (body.includes('次数已用完') || body.includes('今日次数')) {
        console.log('\n今日改写次数已用完！');
        await new Promise(() => {});
        return;
      }
    }

    if (!gotResult) process.stdout.write('超时\n');
  }

  console.log(`\n完成！结果已保存到 ${outputTxtPath}`);
  await new Promise(() => {});
})();
