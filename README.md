# AI Paper Rewriter

通过浏览器自动化操作 [xyzscience.com/rewrite](https://www.xyzscience.com/rewrite)，自动分段改写论文，降低 AI 检测率。

## 工作原理

1. 自动打开 Edge 浏览器，跳转到改写网站
2. 等待你登录账号（只需登录一次，后续自动复用）
3. 按段落拆分论文，逐段提交改写
4. 所有改写结果自动保存

## 前置条件

- **Node.js** (v18+)
- **Microsoft Edge**（Windows 自带）

## 快速开始

```bash
# 1. 安装依赖
双击 setup.bat

# 2. 把你的论文内容放进 paper_text.txt

# 3. 运行
node rewrite_ppt.js
```

浏览器打开后，在页面上登录 [xyzscience.com](https://www.xyzscience.com/rewrite) 即可，后续运行无需重复登录。

## 配置说明

编辑 `config.json`：

| 字段 | 默认值 | 说明 |
|------|--------|------|
| `paper_input` | `paper_text.txt` | 论文文件路径 |
| `output_txt` | `rewrite_results.txt` | 结果输出文件 |
| `site_url` | `https://www.xyzscience.com/rewrite` | 改写服务地址 |
| `max_chars_per_segment` | `450` | 每段最大字符数 |
| `wait_timeout_seconds` | `180` | 单次改写等待超时（秒） |
| `headless` | `false` | 是否隐藏浏览器窗口 |

## 文件说明

```
├── rewrite_ppt.js       # 主脚本
├── config.json          # 配置文件
├── paper_text.txt       # 放你的论文（替换此文件）
├── rewrite_results.txt  # 改写结果（自动生成）
├── setup.bat            # 一键安装依赖
├── browser-profile/     # 浏览器登录信息（自动生成）
└── package.json
```

## 注意事项

- 改写服务有每日次数限制
- 单次提交约 500 字限制，超长段落会自动按句号切分
- 建议改写后人工核对内容，AI 改写可能有细微偏差
- 登录信息保存在 `browser-profile/` 目录，仅首次需要登录
