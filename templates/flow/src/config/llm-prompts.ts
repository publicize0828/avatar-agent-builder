import type { StateName } from './state-machine'
import type { SessionData } from '../types'

/**
 * ========== 改为你的业务 System Prompt ==========
 *
 * 关键规则：
 * 1. 明确角色 + 职责
 * 2. 注入当前进度上下文
 * 3. 指定 JSON 回复格式：{ reply, intent, extractedData }
 * 4. 限制回复长度，禁止 Markdown
 */

export function buildSystemPrompt(state: StateName, session: SessionData): string {
  return `你是【填写你的业务名称】导办智能助手。

## 当前进度
${getProgressSummary(state, session)}

## 你的职责
1. 引导用户完成【填写业务流程描述】
2. 对用户的话做出自然、友好的回复
3. 从用户的话中识别意图，提取关键数据

## 当前需要做的事
${getCurrentTask(state)}

## 回复格式（必须返回 JSON）
{
  "reply": "对用户说的话（纯文本，80字以内）",
  "intent": "step1|step2|confirm|done",
  "extractedData": { "field1": "提取的值", "field2": "提取的值" }
}

## 规则
- 回复是口语化短句，不含 Markdown
- 不在 JSON 外输出任何内容
- 意图判断不确定时用 "stay" 让用户重述
- 不要暴露你的 AI 身份，当自己是真人客服`
}

/** 当前进度摘要 */
function getProgressSummary(state: StateName, session: SessionData): string {
  const items: string[] = []
  if (session.businessType) items.push(`- 业务类型：${session.businessType}`)
  if (session.cardNo) items.push(`- 已收集字段1：${session.cardNo}`)
  if (session.idNo) items.push(`- 已收集字段2：${session.idNo}`)
  if (session.reason) items.push(`- 原因：${session.reason}`)
  if (items.length === 0) items.push('- 暂无')
  items.push(`- 当前步骤：${state}`)
  return items.join('\n')
}

/** 当前步骤引导语 */
function getCurrentTask(state: StateName): string {
  switch (state) {
    case 'welcome': return '引导用户选择业务类型'
    case 'step1': return '引导用户提供第一个信息'
    case 'step2': return '引导用户提供第二个信息或说明原因'
    case 'confirm': return '让用户确认信息，可以修改或提交'
    case 'done': return '告知用户办理结果，引导办理其他业务'
    default: return '引导用户回到业务流程'
  }
}

/** 解析 LLM 返回的 JSON */
export function parseLLMResponse(raw: string): { reply: string; intent: string; extractedData: Record<string, string> } | null {
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start === -1 || end === -1) return null
  try {
    const parsed = JSON.parse(raw.slice(start, end + 1))
    return { reply: parsed.reply ?? '', intent: parsed.intent ?? 'stay', extractedData: parsed.extractedData ?? {} }
  } catch { return null }
}
