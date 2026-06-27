# L3：业务融合开发

将业务逻辑与数字人结合——状态机驱动多步骤流程 + LLM 意图抽取 + Widget 表单交互。

参考项目：`apps/bank-loss-report`

## 快速开始

```bash
xmov create my-business --template bank
cd apps/my-business
# 改 src/config/state-machine.ts → 定义业务步骤
# 改 src/config/llm-prompts.ts → 写 System Prompt
pnpm dev:my-business
```

## 核心架构

```
用户输入（语音/文字/点选）
    ↓ handleUserInput(text, source, intent?)
    ↓ 按 inputMode 分发
    ├── llm        → LLM.chat → parseLLMResponse → transition
    ├── regex      → 正则校验 → transition
    ├── passthrough → 直接采纳 → transition
    └── none       → 不响应（流程结束）
    ↓ transition(nextState)
    ↓ watch(currentState)
    ├── 切换 widget 组件
    ├── 切换布局（changeLayout）
    ├── 更新进度条
    └── 数字人播报引导语
```

## 状态机定义

每个业务步骤是一个 `StateDef`：

```ts
interface StateDef {
  layout: 'half_center' | 'pip'
  widgetType: 'picker' | 'input' | 'text' | 'confirm' | null
  widgetConfig: WidgetConfig | null
  subtitleText: string           // 数字人播报的引导语
  progressIdx: number            // 进度条位置，-1 隐藏
  inputMode: 'llm' | 'regex' | 'passthrough' | 'none'
  regexPattern?: RegExp          // regex 模式的校验正则
  regexErrorMsg?: string         // 校验失败提示
  llmIntents?: string[]          // llm 模式允许的 intent 白名单
  nextState?: StateName | null   // 下一步，null=由 LLM 决定
  retry?: {
    maxRetries: number           // 最多重试次数（默认 3）
    onFail: StateName            // 超限后跳转
    errorMsg: string             // 超限提示
  }
}
```

### inputMode 说明

| mode | 处理方式 | 适用场景 |
|------|---------|---------|
| `llm` | 发 LLM → 解析 JSON `{reply, intent, extractedData}` → 校验 intent 白名单 → 跳转 | 需要理解自然语言 |
| `regex` | 正则匹配 → 提取数据 → 直接跳转 | 格式化输入（卡号、手机号、身份证） |
| `passthrough` | 直接采纳文本 → 跳转 | 开放式回答（挂失原因） |
| `none` | 不响应用户输入 | 流程结束、展示结果 |

## 三维度输入通道

每个步骤最多支持三种输入方式：

1. **Widget 控件**（点选/提交）→ `handleUserInput(item.value, 'widget', item.intent)`
2. **底部文字栏**（回车发送）→ `handleUserInput(text, 'text-bar')`
3. **PTT 语音**（按住说话）→ ASR → `handleUserInput(text, 'voice')`

Widget 点选自带 intent，直接跳转不走 LLM；语音和文字需要 LLM 理解意图。

## System Prompt 设计

```ts
function buildSystemPrompt(currentState, session) {
  return `你是 XX 业务的智能导办助手。

## 当前进度
- 已收集：姓名=${session.name}，手机=${session.phone}
- 当前步骤：${currentState}

## 你的职责
1. 引导用户按流程完成 XX 业务办理
2. 从用户的话中提取关键数据
3. 判断用户意图，决定下一步

## 回复格式（严格 JSON）
{
  "reply": "对用户说的话（纯文本，不含 Markdown，80 字以内）",
  "intent": "step2/step3/.../stay",
  "extractedData": { "field1": "提取的值或 null" }
}`
}
```

### Prompt 设计原则

1. **角色明确**：你是什么、做什么
2. **上下文注入**：当前进度 + 已收集数据
3. **输出约束**：JSON 格式、长度限制、禁止 Markdown
4. **意图分类**：可选 intent 白名单，防止 LLM 乱跳

## LLM Response 解析

```ts
function parseLLMResponse(raw: string) {
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start === -1 || end === -1) return null
  try {
    const parsed = JSON.parse(raw.slice(start, end + 1))
    return {
      reply: parsed.reply ?? '',
      intent: parsed.intent ?? 'stay',
      extractedData: parsed.extractedData ?? {},
    }
  } catch { return null }
}
```

## Widget 组件

4 种标准 Widget，通过 `<component :is>` 动态切换：

| 组件 | 用于 | Props |
|------|------|-------|
| WidgetPicker | 选择类（业务类型） | title, items: [{ icon, label, value, intent }] |
| WidgetInput | 输入类（卡号、手机号） | title, placeholder, hint, validate: 'cardNo'\|'idNo' |
| WidgetText | 展示类（受理结果） | title, content, actions?: [{ icon, label, value, intent }] |
| WidgetConfirm | 确认类（信息复查） | title, fields: [{ key, val }], picker: PickerOption[] |

## 布局预设

```ts
// 半身居中（默认，适用于大部分步骤）
const LAYOUT_HALF = {
  container: { size: [1080, 1920] },
  avatar: { v_align: 'center', h_align: 'middle', scale: 0.48, offset_y: 200 },
}

// 画中画（右下小窗，适用于确认页/结果页）
const LAYOUT_PIP = {
  container: { size: [1080, 1920] },
  avatar: { v_align: 'center', h_align: 'bottom', scale: 0.25, offset_y: 140 },
}
```

```css
/* 画中画圆框 */
.canvas.pip {
  position: absolute; bottom: 120px; right: 16px;
  width: 100px; height: 100px; border-radius: 50%;
  overflow: hidden;
}
```

## 实战示例：医保报销导办

假设要做"医保报销申请"业务，4 个步骤：

```ts
export const STATES: Record<string, StateDef> = {
  welcome: {
    layout: 'half_center', widgetType: 'picker',
    widgetConfig: {
      title: '请选择报销类型',
      items: [
        { icon: '🏥', label: '门诊报销', value: '门诊', intent: 'outpatient' },
        { icon: '🚑', label: '住院报销', value: '住院', intent: 'inpatient' },
      ],
    },
    subtitleText: '您好，我是医保导办助手。请选择您的报销类型',
    progressIdx: 0, inputMode: 'none',
    nextState: 'ask_id_card',
  },
  ask_id_card: {
    layout: 'half_center', widgetType: 'input',
    widgetConfig: { title: '请输入身份证号', placeholder: '18 位身份证号码', validate: 'idNo' },
    subtitleText: '请告诉我您的身份证号码',
    progressIdx: 1, inputMode: 'regex',
    regexPattern: /^\d{17}[\dXx]$/,
    regexErrorMsg: '身份证号格式不正确，请重新输入',
    nextState: 'ask_amount',
    retry: { maxRetries: 3, onFail: 'ask_id_card', errorMsg: '验证失败次数过多，请稍后重试' },
  },
  ask_amount: {
    layout: 'half_center', widgetType: null,
    subtitleText: '请输入您的报销金额',
    progressIdx: 2, inputMode: 'llm',
    llmIntents: ['confirm', 'cancel'],
  },
  done: {
    layout: 'pip', widgetType: 'text',
    widgetConfig: { title: '申请已提交', content: '您的报销申请已成功提交，预计 3 个工作日内审核完成。' },
    subtitleText: '您的报销申请已提交成功',
    progressIdx: 3, inputMode: 'none',
  },
}
```

## 异常处理

| 场景 | 触发 | 处理 |
|------|------|------|
| 输入校验失败 | `recordRetry()` 超限 | 跳 `retry.onFail`，展示 `errorMsg` |
| 断网 | `onStatusChange(1)` | 顶部红条"网络已断开"，禁用麦克风 |
| ASR 不可用 | `asr.start()` 抛异常 | 顶部黄条"请使用文字输入"，禁用麦克风 |
| LLM 返回非 JSON | `parseLLMResponse` 返回 null | 直接用 `res.content`，不跳转 |
| intent 不在白名单 | `llmIntents` 校验失败 | 只播报 `reply`，不跳转 |

## 完整开发 Checklist

- [ ] `xmov create <name> --template bank` 创建项目
- [ ] 改 `src/config/state-machine.ts`：定义你的业务步骤
- [ ] 改 `src/config/llm-prompts.ts`：写 System Prompt + 回复格式
- [ ] 改 `src/config/sdk-defaults.ts`：调布局参数（如需）
- [ ] 调整 Widget 配置：picker 选项、input 校验规则
- [ ] 本地调通：`pnpm dev:<name>`
- [ ] `pnpm dev` 本地调通
