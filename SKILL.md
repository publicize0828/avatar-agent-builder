---
name: avatar-agent-builder
description: 从零开发数字人智能体应用。先做需求分析（场景/交互/角色），再推荐架构（状态机/纯对话/能力展示），可从内置模板快速脚手架或从零创建。Use when 用户说"新建数字人应用""开发智能体""做 XX 场景的 Demo""搭一个数字人""创建一个数字人项目""帮我做一个"。
---

# Avatar Agent Builder

从零开发交互式数字人智能体应用。支持两种模式：**需求分析 + 从零创建**（推荐）或**模板快速脚手架**。

## 工作流程

### Step 1：需求分析（必做）

无论用户如何描述需求，先澄清以下问题：

1. **场景类型**：这是业务流程（挂号/办证/理赔）？纯对话（客服/陪聊）？还是能力展示（教学/Demo）？
2. **交互方式**：语音交互？文字输入？两者都支持？
3. **数字人角色**：什么性格？什么外貌？什么声音？
4. **核心功能**：需要哪些关键能力？（如多步骤表单、ASR 语音识别、LLM 智能回复、行走、Widget 卡片）

### Step 2：推荐架构

根据需求分析结果，推荐一种架构模式：

| 模式 | 适用场景 | 架构特点 |
|------|---------|---------|
| **状态机** | 多步骤业务流程（银行挂失、挂号、理赔） | StateDef 驱动，inputMode 控制输入，Widget 组件展示 |
| **纯对话** | 客服、陪聊、问答 | ASR → LLM 流式 → 句子分割 → SDK.speak() |
| **能力展示** | 教学、SDK Demo、配置项展示 | 多面板（AI助手 + 演练场 + 教学 + 性能监控） |

### Step 3：创建项目

**方式 A：模板脚手架（快速）**

使用内置模板快速启动：

| 模板 | 命令 |
|------|------|
| 业务流 | `cp -r .claude/skills/avatar-agent-builder/templates/flow/* .` |
| 纯对话 | `cp -r .claude/skills/avatar-agent-builder/templates/chat/* .` |
| 能力展示 | `cp -r .claude/skills/avatar-agent-builder/templates/sdk/* .` |

复制后改配置 → `pnpm install` → `pnpm dev`。

**方式 B：从零创建（灵活）**

根据需求分析结果，从零创建以下文件：
- `package.json`、`index.html`、`vite.config.ts`、`tsconfig.json`
- `src/main.ts`、`src/App.vue`
- 按架构模式创建对应的 composable / component / config 文件

## 关键规则

1. **SDK 凭证在 UI 填**：APP ID/SECRET 在配置面板输入，不硬编码
2. **LLM/ASR 凭证走 .env**：不在 UI 暴露
3. **SDK 销毁顺序**：`interrupt → offlineMode → destroy`
4. **字幕用 proxyWidget**：subtitle_on / subtitle_off，不要设置 onWidgetEvent（会导致行走失效）
5. **行走点位从 F 开始**：A~E 是 SDK 内部预留
6. **SDK CDN 引入**：不通过 npm

## 知识库参考

项目 `.claude/knowledge/` 下有完整的 SDK 参考文档：
- **sdk-api.md** — 完整 API + SSML 标签 + 配置结构
- **pitfalls.md** — 8 条高频陷阱（必读！）
- **patterns.md** — 5 种常用开发模式（含代码骨架）

## 排错

| 现象 | 原因 | 检查 |
|------|------|------|
| 白屏 | SDK CDN 没加载 | `index.html` 是否有 `<script src="xmovAvatar@latest.js">` |
| 初始化失败 | APP ID/SECRET 不对 | 控制台 `lastInitError` |
| 数字人不说话 | SSML 没包 `<speak>` | `sdk.speak(\`<speak>${text}</speak>\`, true, true)` |
| ASR 无声 | 非 HTTPS/localhost | 本地 localhost 调试 |
| LLM 不回复 | 模型名错了 | 用 `qwen-flash` 而非 `qwen3.6-flash` |
| 字幕不显示 | 用了 `subtitle` 而非 `subtitle_on` | 订阅 `proxyWidget.subtitle_on` |
| 行走原地踏步 | 设置了 `onWidgetEvent` | 去掉 onWidgetEvent，用 proxyWidget |
