<template>
  <div class="tab-panel">
    <div class="tab-bar">
      <button class="tab-btn" :class="{ active: activeTab === 'op' }" @click="activeTab = 'op'">操作</button>
      <button class="tab-btn" :class="{ active: activeTab === 'perf' }" @click="activeTab = 'perf'">性能</button>
      <button class="tab-btn" :class="{ active: activeTab === 'log' }" @click="activeTab = 'log'">日志</button>
    </div>
    <div class="tab-content" v-show="activeTab === 'op'"><OperationPanel /></div>
    <div class="tab-content" v-show="activeTab === 'perf'"><PerformancePanel :perf="perf" /></div>
    <div class="tab-content" v-show="activeTab === 'log'"><LogPanel :logs="logs" /></div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import LogPanel from './LogPanel.vue'
import OperationPanel from './OperationPanel.vue'
import PerformancePanel from './PerformancePanel.vue'
import type { LogEntry } from '../types'

defineProps<{
  logs: LogEntry[]
  codeSnippets: any[]
  perf: { fps: number; driveResponseTime: number; renderDuration: number; networkRtt: number; networkDownlink: number; interruptLatency: number }
  credentials: { appId: string; appSecret: string }
}>()

const activeTab = ref('op')
</script>
