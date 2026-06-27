---
title: 数字人智能体开发工具包
emoji: 🤖
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
---

# 数字人智能体开发工具包

让 Claude Code 帮你从零开发数字人应用。用自然语言描述需求，AI 引导搭建。

## 安装（30秒）

```bash
mkdir -p .claude/skills/avatar-agent-builder
cp -r SKILL.md reference templates .claude/skills/avatar-agent-builder/
```

重启 Claude Code，说"帮我做一个挂号导办"即可。

## 内置模板

- `flow/` — 通用业务流（状态机+Widget+LLM）
- `chat/` — 纯对话（ASR+LLM+人设）
- `sdk/` — 能力展示（SDK全配置面板）

## 前置条件

Node.js 18+ / pnpm / Claude Code / 魔珐星云账号
