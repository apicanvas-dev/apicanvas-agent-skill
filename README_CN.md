# API画布（API Canvas）AI Agent Skill

**中文说明** | [English](./README.md)

适用于 **Claude Code / Codex / Cursor / Windsurf / OpenCode / Antigravity** 的零依赖多模态生成 Skill（内置 `SKILL.md` 与零依赖 Node.js 命令行脚手架）。

只需配置一个 **[API画布](https://apihuabu.cc)** API Key，即可让你的 AI 编程助手直接发现并调用 **600+ 路云端视频、商业生图、2K/4K 超分、AI 音乐与音效接口**，支持提交前零扣费报价、百路批量轮询、失败 0 秒自动退回余额、纯按量 ¥10 起测且永不过期。

## 一键安装

```bash
npx skills add apicanvas-dev/apicanvas-agent-skill
```

或手动克隆到工作区 `.agents/skills/apicanvas-multimodal-api/`：
```bash
git clone https://github.com/apicanvas-dev/apicanvas-agent-skill.git .agents/skills/apicanvas-multimodal-api
```

## 使用方式
1. 前往 **[https://apihuabu.cc](https://apihuabu.cc)** 注册并创建令牌（`sk-hb-...`）。
2. 设置环境变量 `API_CANVAS_KEY`，即可直接在终端或让 Agent 自动调起 `scripts/apicanvas.mjs` 查模型、预报价、生成视频/图片/音乐并落盘。

## 开源协议
MIT
