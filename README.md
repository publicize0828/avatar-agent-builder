---
title: 数字人智能体开发工具包
emoji: 🤖
colorFrom: blue
colorTo: indigo
---

# 数字人智能体开发工具包

用自然语言描述需求，AI 从内置模板帮你搭出可运行的数字人 Demo。

## 使用

在 Claude Code 中说：
- "帮我做一个挂号导办" → 业务流模板
- "做一个客服聊天" → 纯对话模板
- "展示 SDK 能力" → 能力展示模板

## 内置模板

- `flow/` — 通用业务流（状态机+Widget+LLM）
- `chat/` — 纯对话（ASR+LLM+人设）
- `sdk/` — 能力展示（SDK全配置面板）

每个模板复制到空目录后 `pnpm install && pnpm dev` 即可运行。
