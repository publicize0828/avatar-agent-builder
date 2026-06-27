# 技术实现手册 — 银行挂失 Demo

## 功能与实现

| 功能 | 技术 | 说明 |
|------|------|------|
| 7 步业务状态机 | TypeScript StateDef + Vue 响应式 | 状态驱动 UI：布局/Widget/进度切换 |
| LLM 意图识别 | System Prompt + JSON 输出 | `{reply, intent, extractedData}` |
| 多通道输入 | Widget 点选 / 文本框 / ASR 语音 | 统一 `handleUserInput()` 收口 |
| Widget 组件 | Picker / Input / Text / Confirm | 按 `widgetType` 动态渲染 |
| 双布局 | SDK changeLayout | half_center / pip 切换 |
| 重试机制 | retry count + maxRetries | 超限跳错误状态 |

## 架构

```
┌──────────────────────────────────────────┐
│              状态机引擎                    │
│  STATES: { welcome, ask_card_no, ... }    │
│                                           │
│         handleUserInput(text, source)      │
│         ┌── llm → LLM 意图识别             │
│         ├── regex → 正则校验               │
│         ├── passthrough → 直接采纳          │
│         └── none → 不响应                  │
│                │                           │
│         transition(nextState)              │
│                │                           │
│    ┌───────────┼───────────┐              │
│    ▼           ▼           ▼              │
│  切换布局   切换Widget   数字人播报         │
│  (change    (component   (speak +          │
│   Layout)   :is 动态)    SSML引导语)       │
└──────────────────────────────────────────┘
```

## 状态定义

```ts
interface StateDef {
  layout: 'half_center' | 'pip'
  widgetType: 'picker' | 'input' | 'text' | 'confirm' | null
  widgetConfig: WidgetConfig | null
  subtitleText: string              // 数字人引导语
  progressIdx: number               // 进度位置，-1=隐藏
  inputMode: 'llm' | 'regex' | 'passthrough' | 'none'
  regexPattern?: RegExp             // regex 模式
  llmIntents?: string[]             // LLM 允许的 intent 白名单
  nextState?: StateName             // 下一步
  retry?: { maxRetries, onFail, errorMsg }
}
```

## LLM 意图识别

### System Prompt

```ts
const SYSTEM_PROMPT = `
你是银行挂失导办助手。
当前步骤：${stateName}，已收集：卡号=${cardNo}，身份证=${idNo}

回复严格 JSON：
{"reply":"对用户说的话","intent":"next_state/.../stay","extractedData":{"field":"值"}}
`
```

### 解析

```ts
function parseLLMResponse(raw: string) {
  const start = raw.indexOf('{'), end = raw.lastIndexOf('}')
  if (start === -1 || end === -1) return null
  const parsed = JSON.parse(raw.slice(start, end + 1))
  return { reply: parsed.reply, intent: parsed.intent, extractedData: parsed.extractedData }
}
```

## ASR + LLM + SDK 协作

```
用户说话 → ASR 实时识别
    ↓
handleUserInput(text, 'voice')
    ↓
按 inputMode 分发：
  llm → 发 LLM → 解析 JSON → transition
  regex → 正则匹配 → transition
  passthrough → 直接采纳 → transition
    ↓
watch(currentState) → 切换 Widget + 布局 + 进度
    ↓
SDK.speak(引导语) → 数字人播报
    ↓
等待用户下一步输入（语音/文字/点选）
```

## Widget 输入通道

```ts
// Widget 点选（自带 intent，直接跳转）
function onPickerSelect(item: PickerOption) {
  handleUserInput(item.value, 'widget', item.intent)
}

// 文本输入
function onTextSubmit(text: string) {
  handleUserInput(text, 'text-bar')
}

// 语音输入
asr.onResult((text, isFinal) => {
  if (isFinal) handleUserInput(text, 'voice')
})
```

## 布局

```ts
const LAYOUT_HALF = {
  container: { size: [1080, 1920] },
  avatar: { v_align: 'center', h_align: 'middle', scale: 0.48, offset_y: 200 },
}
const LAYOUT_PIP = {
  container: { size: [1080, 1920] },
  avatar: { v_align: 'center', h_align: 'bottom', scale: 0.25, offset_y: 140 },
}
```

## 环境变量

```env
VITE_APP_ID=           # SDK 应用 ID
VITE_APP_SECRET=       # SDK 应用密钥
VITE_LLM_API_KEY=      # LLM API Key
VITE_LLM_ENDPOINT=https://dashscope.aliyuncs.com/compatible-mode/v1
VITE_LLM_MODEL=qwen3.6-flash
VITE_ASR_APP_ID=       # 腾讯云 APPID
VITE_ASR_SECRET_ID=    # 腾讯云 SecretId
VITE_ASR_SECRET_KEY=   # 腾讯云 SecretKey
```
