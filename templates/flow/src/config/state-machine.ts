import type { WidgetItem } from '../types/widget'
import type { AppStatus } from '../types'

// ========== 改为你的业务步骤 ==========
// 示例 4 步流程：欢迎 → 收集字段1 → 收集字段2 → 确认 → 完成
// 根据实际业务流程增删改
export type StateName = 'welcome' | 'step1' | 'step2' | 'confirm' | 'done'

export interface RetryConfig {
  maxRetries: number
  onFail: StateName
  errorMsg: string
}

export type InputMode = 'llm' | 'regex' | 'passthrough' | 'none'

export interface StateDef {
  layout: 'half_center' | 'pip'
  widgetType: 'picker' | 'input' | 'text' | 'confirm' | null
  widgetConfig: WidgetConfig | null
  subtitleText: string
  progressIdx: number
  inputMode: InputMode
  regexPattern?: RegExp
  regexErrorMsg?: string
  llmIntents?: string[]
  nextState?: StateName | null
  retry?: RetryConfig
}

export interface PickerOption { icon: string; label: string; value: string; intent: string }
export interface InputWidgetConfig { type: 'input'; title: string; placeholder: string; hint?: string; inputmode?: 'numeric'|'text'; maxlength?: number; submitLabel?: string; validate?: 'cardNo'|'idNo' }
export interface PickerWidgetConfig { type: 'picker'; title: string; items: PickerOption[] }
export interface TextWidgetConfig { type: 'text'; title: string; content: string; actions?: PickerOption[] }
export interface ConfirmWidgetConfig { type: 'confirm'; title: string; fields: Array<{ key: string; val: string }>; picker: PickerOption[] }
export type WidgetConfig = InputWidgetConfig | PickerWidgetConfig | TextWidgetConfig | ConfirmWidgetConfig

// ========== 进度条标签（改为对应你业务的步骤名） ==========
const FLOW_STEPS = ['开始', '步骤1', '步骤2', '确认', '完成']

// ========== 状态配置表（替换为你的业务逻辑） ==========
export const STATES: Record<StateName, StateDef> = {
  welcome: {
    layout: 'half_center',
    widgetType: 'picker',
    widgetConfig: {
      type: 'picker', title: '请选择业务类型',
      items: [
        { icon: '📋', label: '业务A', value: '我要办理A', intent: 'step1' },
        { icon: '📄', label: '业务B', value: '我要办理B', intent: 'step1' },
      ],
    },
    subtitleText: '您好，请问需要办理什么业务？',
    progressIdx: 0, inputMode: 'llm',
    llmIntents: ['step1'], nextState: null,
  },

  // ---- 改成你的第一个收集步骤 ----
  step1: {
    layout: 'pip',
    widgetType: 'input',
    widgetConfig: {
      type: 'input', title: '请输入信息',
      placeholder: '请输入...', hint: '例如：XXX',
      inputmode: 'text', maxlength: 50, submitLabel: '提交',
    },
    subtitleText: '请告诉我您的XXX',
    progressIdx: 1, inputMode: 'regex',
    regexPattern: /^.+$/,
    regexErrorMsg: '格式不正确，请重新输入',
    nextState: 'step2',
    retry: { maxRetries: 3, onFail: 'step1', errorMsg: '校验多次失败，请稍后重试' },
  },

  // ---- 改成你的第二个收集步骤 ----
  step2: {
    layout: 'pip', widgetType: null, widgetConfig: null,
    subtitleText: '请说明XXX原因',
    progressIdx: 2, inputMode: 'passthrough',
    nextState: 'confirm',
  },

  confirm: {
    layout: 'pip',
    widgetType: 'confirm',
    widgetConfig: {
      type: 'confirm', title: '确认信息',
      fields: [], // 运行时由 session 数据填充
      picker: [
        { icon: '✅', label: '确认提交', value: '确认', intent: 'done' },
        { icon: '✏️', label: '修改信息', value: '修改', intent: 'welcome' },
      ],
    },
    subtitleText: '请确认以上信息',
    progressIdx: 3, inputMode: 'llm',
    llmIntents: ['done', 'welcome'], nextState: null,
  },

  done: {
    layout: 'pip', widgetType: 'text',
    widgetConfig: {
      type: 'text', title: '办理成功',
      content: '', // 运行时由 session 数据填充
      actions: [
        { icon: '📋', label: '办理其他业务', value: '返回', intent: 'welcome' },
      ],
    },
    subtitleText: '已受理。如需其他帮助请随时呼叫',
    progressIdx: 4, inputMode: 'llm',
    llmIntents: ['welcome'], nextState: null,
  },
}

export { FLOW_STEPS }
