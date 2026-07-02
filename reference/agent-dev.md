# L2：交互数字人开发

将 SDK + LLM + ASR 拼成可运行的交互式数字人 Demo。

## 模板选择

| 场景 | 模板 | 命令 |
|------|------|------|
| 纯聊天/客服/助手 | `pure-qa-demo` | `xmov create <name> --template chat` |
| 业务办理/流程引导 | `bank-loss-report` | `xmov create <name> --template bank` |
| SDK 能力展示 | `lite-sdk-demo` | `xmov create <name> --template sdk` |

## 开发流程

### Step 1: 创建项目

```bash
xmov create my-agent --template chat    # 纯对话
xmov create my-agent --template bank    # 业务流
xmov create my-agent --template sdk     # 能力展示
```

自动完成：复制模板 → 改 package.json name → 注册 dev/build 脚本 → 注入开发知识。

### Step 2: 配置环境变量

项目根目录创建 `.env`：

```env
# SDK（用户在手填面板里填，这里留空即可）
VITE_SDK_APP_ID=
VITE_SDK_APP_SECRET=

# LLM（百炼 DashScope）
VITE_LLM_API_KEY=sk-xxx
VITE_LLM_ENDPOINT=https://dashscope.aliyuncs.com/compatible-mode/v1
VITE_LLM_MODEL=qwen-flash

# ASR（腾讯云，纯对话/业务流需要）
VITE_ASR_APP_ID=
VITE_ASR_SECRET_ID=
VITE_ASR_SECRET_KEY=
```

### Step 3: 接入 SDK

SDK 通过 CDN 加载，Vue 3 项目用 `@xmov/sdk-core` 的 `useSDK`：

```ts
import { useSDK } from '@xmov/sdk-core'
const { initSDK, executeSsml, destroy, isInitialized, getSdk } = useSDK('#avatar-canvas')
```

初始化时必须传入 `proxyWidget` 和 `onWidgetEvent` 以接管字幕和自定义事件渲染。参考 `reference/sdk-api.md` 的完整参数表。

### Step 4: 接入 LLM

```ts
import { createLLMClient } from '@xmov/llm'
const llm = createLLMClient({
  apiKey: 'sk-xxx',                          // 必填
  endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1', // 可选，默认百炼
  model: 'qwen-flash',                        // 可选，注意不是 qwen3.6-flash
})

const res = await llm.chat('你好', '你是银行助手……')
// res.content → LLM 回复文本
```

**System Prompt 关键规则**：
1. 明确角色 + 职责
2. 指定回复格式（纯文本 或 JSON）
3. 限制回复长度（300 字以内）
4. 禁止使用 emoji（如需使用后跟标点）
5. 不输出 Markdown 格式

参考 `apps/pure-qa-demo/src/config/personas.ts` 的 Prompt 模板。

### Step 5: 接入 ASR（可选）

```ts
import { useASR } from '@xmov/asr'
const asr = useASR()

// PTT 模式（推荐：按住说话，松开结束）
await asr.start({
  appId: 'xxx',          // 腾讯云 ASR App ID
  secretId: 'xxx',       // 腾讯云 Secret ID
  secretKey: 'xxx',      // 腾讯云 Secret Key
  onResult(text, isFinal) {
    if (isFinal && text.trim()) {
      handleUserInput(text.trim())
    }
  },
})
asr.stop() // 松开时停止
```

⚠️ ASR 需要在 HTTPS 或 localhost 环境下才能使用（浏览器安全策略）。

### Step 6: 拼接数据流

```
语音 → ASR → 文字
                  → LLM.chat(text, systemPrompt)
文字输入 ──────────
                  → reply → sdk.speak(`<speak>${reply}</speak>`, true, true)
```

核心代码模式：

```ts
async function onUserInput(text: string) {
  subtitle.value = text
  const res = await llm.chat(text, systemPrompt)
  subtitle.value = res.content
  sdk.speak(`<speak>${res.content}</speak>`, true, true)
}
```

### Step 7: 字幕自渲染

SDK 内置字幕需要隐藏，用 Vue 组件接管：

```ts
// 初始化时订阅
onWidgetEvent: (data) => {
  if (data?.type === 'subtitle_on' && data?.text) {
    subtitle.value = data.text
  }
}
```

```css
#avatar-canvas div[class*="subtitle"] { display: none !important }
```

### Step 8: 本地调通

```bash
pnpm dev:<name>
```

### Step 9: 本地调通

```bash
pnpm dev
```

## 常见问题

| 问题 | 原因 | 解决 |
|------|------|------|
| 数字人不说话 | SSML 没包 `<speak>` 标签 | `sdk.speak(\`<speak>${text}</speak>\`, true, true)` |
| 字幕不更新 | 没订阅 `onWidgetEvent` | 加 `subtitle_on` 处理 |
| LLM 不回复 | API Key 未配置或模型错 | 用 `qwen-flash` 而非 `qwen3.6-flash` |
| ASR 启动失败 | 非 HTTPS/localhost | 部署到 HTTPS 或本地 `localhost` 调试 |
| 构建后凭证泄露 | Vite 内联了 env 变量 | 构建时清空相关环境变量 |
| 初始化报 TypeError | 缺必填参数 | 检查 containerId 带 `#`、config 含 layout+walk_config、四个回调全传 |
| 网页有啸叫 | 音频管线没正确连接 | ScriptProcessorNode 必须双向连接，gain=0 静音 |
