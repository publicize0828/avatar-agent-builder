<template>
  <Transition name="cred-fade">
    <div v-if="visible" class="cred-overlay" @click.self="$emit('close')">
      <div class="cred-modal">
        <!-- 标题 -->
        <div class="cred-header">
          <h2 class="cred-section-title">设置参数</h2>
        </div>

        <!-- 如何获取凭证 -->
        <div class="cred-guide">
          <p class="cred-guide-title">如何获取 APP ID 和 Secret？</p>
          <ol class="cred-guide-steps">
            <li>登录<a href="https://xingyun3d.com/?utm_campaign=&utm_source=modelscope&utm_medium=&utm_term=&utm_content=" target="_blank">魔珐星云官网</a></li>
            <li>注册并登录账号</li>
            <li class="cred-invite-box">
              <span>🎁 邀请码：<code>{{ inviteCode }}</code><button class="copy-btn" @click="copyInvite" :title="copied ? '已复制' : '点击复制'"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button><span v-if="copied" class="copied-tip"> 已复制</span></span>
              <span class="cred-guide-sub">（注册时填入可获 1000 积分）</span>
            </li>
            <li>在「应用管理」中创建新的横屏应用</li>
            <li>复制页面右上角的 APP ID 和 APP SECRET</li>
          </ol>
        </div>

        <!-- 表单 -->
        <div class="cred-form-section">
          <div class="cred-form">
            <div class="cred-field">
              <label>XingYun APP ID</label>
              <input v-model="appId" type="text" placeholder="请输入APP ID" />
            </div>
            <div class="cred-field">
              <label>XingYun APP SECRET</label>
              <input v-model="appSecret" type="password" placeholder="请输入APP SECRET" />
            </div>
          </div>
        </div>

        <!-- 错误 -->
        <Transition name="err-fade">
          <p v-if="error" class="cred-error">{{ error }}</p>
        </Transition>

        <!-- 按钮 -->
        <div class="cred-actions">
          <button class="cred-btn cred-btn-cancel" @click="$emit('close')">取消</button>
          <button class="cred-btn cred-btn-connect" @click="onConnect">
            <span v-if="connecting" class="spinner"></span>
            {{ connecting ? '正在连接' : '连接数字人' }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ visible: boolean; connecting: boolean; error: string; trialExpired?: boolean }>()
const emit = defineEmits<{ connect: [appId: string, appSecret: string]; close: [] }>()

declare global { interface Window { __ENV__?: Record<string, string> } }
function env(key: string, fallback = '') {
  return (typeof window !== 'undefined' && window.__ENV__?.[key]) || (import.meta as any).env[key] || fallback
}

const appId = ref(props.trialExpired ? '' : env('VITE_APP_ID'))
const appSecret = ref(props.trialExpired ? '' : env('VITE_APP_SECRET'))
const inviteCode = '__XINGYUN3D_INVITE_CODE__'
const copied = ref(false)

watch(() => props.trialExpired, (v) => {
  if (v) { appId.value = ''; appSecret.value = '' }
})

let copyTimer = 0
function copyInvite() {
  navigator.clipboard.writeText(inviteCode)
  copied.value = true
  clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => { copied.value = false }, 2000)
}

function onConnect() {
  if (!appId.value.trim() || !appSecret.value.trim()) return
  emit('connect', appId.value.trim(), appSecret.value.trim())
}
</script>

<style scoped>
.cred-overlay {
  position: fixed; inset: 0; z-index: 300;
  background: rgba(0, 0, 0, 0.35);
  display: flex; align-items: center; justify-content: center;
  padding: 24px;
}

.cred-modal {
  width: 420px; max-width: 100%; max-height: 92vh; overflow-y: auto;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.12);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* 获取凭证指南 */
.cred-guide {
  margin: 18px 28px 0; padding: 16px 18px;
  background: #f7f8fa; border-radius: 8px;
}
.cred-guide-title { font-size: 13px; font-weight: 600; color: #444; margin: 0 0 10px; }
.cred-guide-steps { margin: 0; padding: 0 0 0 20px; font-size: 13px; color: #555; line-height: 1.8; }
.cred-guide-steps li { margin-bottom: 6px; }
.cred-guide-steps li:last-child { margin-bottom: 0; }
.cred-guide-steps a { color: #2563eb; text-decoration: none; }
.cred-guide-steps a:hover { text-decoration: underline; }
.cred-guide-code { display: inline-block; }
.cred-invite-box {
  display: flex; align-items: center; flex-wrap: wrap;
  padding: 6px 10px; margin-left: -4px;
  background: #f5f9ff; border: 1px solid #3b82f6; border-radius: 4px;
  font-size: 12px; color: #1d4ed8;
}
.cred-invite-box code {
  font-family: 'JetBrains Mono', 'SF Mono', monospace;
  font-size: 12px; font-weight: 600; color: #1d4ed8;
}
.cred-guide-sub { color: #1d4ed8; font-size: 12px; }
.copy-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 22px; height: 22px; margin-left: 4px; padding: 0;
  background: #fff; border: 1px solid #d0d0d0; border-radius: 4px;
  color: #888; cursor: pointer; vertical-align: middle; transition: all .15s;
}
.copy-btn:hover { border-color: #3b82f6; color: #3b82f6; background: #f0f5ff; }
.copied-tip { color: #22c55e; font-size: 11px; font-weight: 600; }

.cred-header { padding: 24px 28px 0; }
.cred-section-title { font-size: 18px; font-weight: 700; color: #1a1a1a; margin: 0 0 14px; }

/* 设置参数 */
.cred-form-section { margin: 18px 28px 0; }

/* 表单 */
.cred-form { display: flex; flex-direction: column; gap: 12px; }
.cred-field label { display: block; font-size: 12px; font-weight: 600; color: #555; margin-bottom: 4px; }
.cred-field input {
  width: 100%; box-sizing: border-box; height: 30px;
  padding: 0 10px; font-size: 13px; font-family: inherit;
  background: #f7f8fa; border: 1px solid #e0e0e0; border-radius: 4px;
  color: #1a1a1a; outline: none; transition: all .15s;
}
.cred-field input:focus { border-color: #3b82f6; background: #fff; box-shadow: 0 0 0 3px rgba(59,130,246,0.08); }
.cred-field input::placeholder { color: #b0b0b0; }

.cred-error {
  margin: 14px 28px 0; padding: 8px 12px;
  background: #fef2f2; border: 1px solid #fecaca;
  border-radius: 6px; color: #dc2626; font-size: 12px; text-align: center;
}
.err-fade-enter-active, .err-fade-leave-active { transition: all .15s; }
.err-fade-enter-from, .err-fade-leave-to { opacity: 0; }

/* 按钮 */
.cred-actions { display: flex; gap: 10px; padding: 20px 28px 28px; justify-content: flex-end; }
.cred-btn { padding: 5px 0; font-size: 12px; font-weight: 600; font-family: inherit; border-radius: 4px; cursor: pointer; transition: all .15s; display: flex; align-items: center; justify-content: center; }
.cred-btn-cancel { background: #fff; border: 1px solid #e0e0e0; color: #666; width: 64px; }
.cred-btn-cancel:hover { background: #f7f8fa; color: #1a1a1a; }
.cred-btn-connect { background: #3b82f6; border: none; color: #fff; width: 82px; }
.cred-btn-connect:hover { background: #2563eb; }

.spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(255,255,255,.3);
  border-top-color: #fff; border-radius: 50%;
  animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.cred-fade-enter-active { transition: all .2s ease; }
.cred-fade-leave-active { transition: all .15s ease; }
.cred-fade-enter-from, .cred-fade-leave-to { opacity: 0; }
.cred-fade-enter-from .cred-modal { transform: translateY(8px) scale(0.98); }
</style>
