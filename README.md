# API Canvas Agent Skill

[中文说明](./README_CN.md) | **English**

Universal AI Agent Skill (`SKILL.md` + zero-dependency Node.js CLI) for **[API Canvas](https://apihuabu.cc/?lang=en)** — compatible with **Claude Code**, **Codex**, **Cursor**, **Windsurf**, **OpenCode**, and **Antigravity**.

Give your coding agent one unified REST API to call **600+ cloud multimodal endpoints** (text-to-video, image-to-video, 2K/4K/8K video upscaling, commercial image generation, and AI music/SFX) with true pay-as-you-go pricing, pre-flight zero-charge quotes, and **instant 0-second automatic refund** on failed or rejected jobs.

## Quick Install

```bash
# Works with Claude Code / Codex / Cursor / OpenCode / Antigravity skill installers
npx skills add apicanvas-dev/apicanvas-agent-skill
```

Or clone directly into your project `.agents/skills/apicanvas-multimodal-api/`:
```bash
git clone https://github.com/apicanvas-dev/apicanvas-agent-skill.git .agents/skills/apicanvas-multimodal-api
```

## Get an API Key
1. Sign in with Google or email at **[https://apihuabu.cc/?lang=en](https://apihuabu.cc/?lang=en)** (pay-as-you-go from ¥10, non-expiring credits).
2. Export your key:
   ```bash
   export API_CANVAS_KEY="sk-hb-..."
   ```
3. Ask your coding agent to list live models, quote costs before submitting, or generate videos/images/music directly.

## Included Zero-Dependency CLI
```bash
node scripts/apicanvas.mjs models --kind video --status green
node scripts/apicanvas.mjs quote --model <MODEL_ID> --prompt "Aerial night skyline" --duration 5 --size 720P
node scripts/apicanvas.mjs generate --kind video --model <MODEL_ID> --prompt "Aerial night skyline" --duration 5 --size 720P --out ./clip.mp4
```

## License
MIT
