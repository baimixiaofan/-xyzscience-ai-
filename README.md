# AI Paper Rewriter

Automatically rewrites academic papers through [xyzscience.com/rewrite](https://www.xyzscience.com/rewrite) to reduce AI detection rate.

## How it works

1. Opens Edge browser and navigates to the rewrite site
2. Waits for you to log in (once, session is saved)
3. Splits your paper by paragraphs and submits each one
4. Saves all rewritten results

## Prerequisites

- **Node.js** (v18+)
- **Microsoft Edge** (installed on Windows by default)

## Quick Start

```bash
# 1. Install dependencies
setup.bat

# 2. Put your paper text into paper_text.txt

# 3. Run
node rewrite_ppt.js
```

When the browser opens, log into [xyzscience.com](https://www.xyzscience.com/rewrite) — you only need to do this once.

## Configuration

Edit `config.json`:

| Field | Default | Description |
|-------|---------|-------------|
| `paper_input` | `paper_text.txt` | Path to your paper |
| `output_txt` | `rewrite_results.txt` | Output text file |
| `site_url` | `https://www.xyzscience.com/rewrite` | Rewrite service URL |
| `max_chars_per_segment` | `450` | Max characters per API call |
| `wait_timeout_seconds` | `180` | Max wait time per segment |
| `headless` | `false` | Run browser in background |

## Files

```
├── rewrite_ppt.js       # Main script
├── config.json          # Configuration
├── paper_text.txt       # Your paper (create this)
├── rewrite_results.txt  # Output (auto-generated)
├── setup.bat            # One-click dependency install
├── browser-profile/     # Saved login session (auto-created)
└── package.json
```

## Notes

- The rewrite service has a daily usage limit
- Each submission is limited to ~500 characters; long paragraphs are split automatically
- Review the output afterward — AI rewrites may introduce minor errors
- Your login session is saved in `browser-profile/` so you only log in once
