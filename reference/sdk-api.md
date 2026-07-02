# XmovAvatar SDK API 参考

> 权威来源：`docs/有灵数字人驱动SDK.md`。本文件是该文档的 AI 可读格式。

## CDN 引入

```html
<script src="https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar@latest.js"></script>
```

入口：`window.XmovAvatar`

## 构造函数参数

```ts
const sdk = new XmovAvatar({
  containerId: '#canvas',        // 必填：挂载 div 的 id
  appId: '',                      // 必填：星云控制台获取
  appSecret: '',                  // 必填：星云控制台获取
  gatewayServer: '',              // 必填：网关完整 URL
  onMessage: (message) => {},     // 必填：SDK 异常消息回调
  tag: '',                        // 可选：指定房间号
  headers: {},                    // 可选：自定义请求头
  cacheServer: '',                // 可选：本地缓存服务地址
  env: 'production',              // 可选：'production' | 'develop'
  config: { layout, walk_config },// 可选：数字人配置
  hardwareAcceleration: 'default',// 可选：'default' | 'prefer-hardware' | 'prefer-software'
  enableClientInterrupt: false,   // 可选：true=新 speak 自动打断旧 speak
  enableLogger: false,            // 可选：是否打印 SDK 日志
  enableDebugger: false,          // 可选：是否保存面部/身体渲染数据供离线验证
  // 回调（全部可选）
  onStartSessionWarning(message) {}, // 配置不正确的警告
  onAAFrameHandle(data) {},         // 机器人数据（虚拟数字人忽略）
  onNetworkInfo(info) {},           // 网络状况 { rtt, downlink }
  onWidgetEvent(data) {},           // Widget 事件（优先级最高）
  proxyWidget: {},                  // 代理/自定义 Widget 事件
  onStateChange(state) {},          // 身体状态变更
  onStateRenderChange(state, duration) {}, // 状态变更耗时
  onSpeakStateChange(state, clientSpeakId) {}, // 说话状态变更
  onVoiceStateChange(state, duration?) {},     // 音频播放状态 "start"|"end"
  onStatusChange(status) {},        // SDK 状态变更（数字，见 SDKStatus 枚举）
  onWalkStateChange(status) {},     // 行走状态变更
})
```

### config 参数

```json
{
  "layout": {
    "container": { "size": [1440, 810] },
    "avatar": {
      "v_align": "center",   // 水平：'left' | 'center' | 'right'
      "h_align": "middle",   // 垂直：'top' | 'middle' | 'bottom'
      "scale": 0.4,          // 数字：基于分辨率占比；字符串 "40vh"：基于 vh 动态计算
      "offset_x": 0,         // X 轴偏移 px
      "offset_y": 0          // Y 轴偏移 px
    }
  },
  "walk_config": {
    "min_x_offset": -500,    // 最左点
    "max_x_offset": 500,     // 最右点
    "walk_points": {         // 点位映射（A-K）
      "A": -500, "B": -400, "C": -300, "D": -200, "E": -100,
      "F": 0, "G": 100, "H": 200, "I": 300, "J": 400, "K": 500
    },
    "init_point": 0          // 初始点位
  }
}
```

### scale 两种模式

1. **数字模式**：`scale: 0.4` → 基于分辨率占比。如 1080×1920 数字人，设置 0.4 后大小为 432×768
2. **vh 字符串模式**：`scale: "40vh"` → 动态计算。公式：`vh值 / 100 * 容器高度 / 分辨率高度`。如 40vh 在 810 高的容器中 = (40/100 × 810) / 1920 = 0.16875

## Widget 事件优先级

**onWidgetEvent > proxyWidget > 默认事件**

SDK 默认处理 `subtitle_on`、`subtitle_off`、`widget_pic`。
- `onWidgetEvent`：完全接管所有事件，SDK 默认事件不再执行
- `proxyWidget`：代理/扩展特定事件，其余仍走默认

### Widget 事件数据格式

```ts
interface IData<T, K> { type: T; data: K }

// Widget 类型
type TWidgetType =
  | 'widget_pic'      // 单张图片 → { axis_id, image }
  | 'subtitle_on'     // 字幕开始 → { subtitle }
  | 'subtitle_off'    // 字幕结束
  | 'user_pause'      // 用户暂停
  | ...
```

## API 方法

### init()

```ts
async init({
  initModel?: 'normal' | 'invisible',  // 默认 normal；invisible=隐身预热
  onDownloadProgress?: (progress: number) => void,  // 0-100
}): Promise<void>
```

### speak()

```ts
speak(
  ssml: string,           // 必填：SSML 文本，必须包裹在 <speak> 标签内
  is_start: boolean,      // 必填：是否开始新轮对话
  is_end: boolean,        // 必填：是否结束当前轮
  extra?: { client_speak_id?: string }  // 可选：自定义对话 id
): string  // 返回 clientSpeakId
```

### interrupt()

```ts
interrupt(type: string): void
// 打断当前 speak 状态
```

### idle()

```ts
idle(): void
// 待机姿态
```

### listen()

```ts
listen(): void
// 倾听姿态
```

### think()

```ts
think(): void
// 思考姿态
```

### interactiveidle()

```ts
interactiveidle(): void
// 打断当前状态，回到待机
```

### setVolume()

```ts
setVolume(volume: number): void
// 0 = 静音，1 = 最大音量
```

### destroy()

```ts
destroy(): void
// 销毁 SDK 实例，断开连接，清理资源
// 销毁前应先调用 interrupt() + offlineMode()
```

### showDebugInfo() / hideDebugInfo()

```ts
showDebugInfo(): void
hideDebugInfo(): void
// 显示/隐藏调试信息面板
```

### offlineMode() / onlineMode()

```ts
offlineMode(): void  // 主动切离线
onlineMode(): void   // 主动切在线
```

### switchInvisibleMode()

```ts
switchInvisibleMode(): void
// 从隐身模式切换到可见（initModel='invisible' 时使用）
```

### changeAvatarVisible()

```ts
changeAvatarVisible(visible: boolean): void
// UI 层面隐藏/显示 canvas（display: block/none），不销毁实例
```

### changeLayout()

```ts
changeLayout(layout: {
  container: { size: [width: number, height: number] }
  avatar: {
    v_align: 'left' | 'center' | 'right'
    h_align: 'top' | 'middle' | 'bottom'
    scale: number | string
    offset_x?: number
    offset_y?: number
  }
}): void
```

### changeWalkConfig()

```ts
changeWalkConfig(walkConfig: {
  min_x_offset: number
  max_x_offset: number
  walk_points: Record<string, number>
  init_point: number
}): void
```

## SDKStatus 枚举

| 值 | 状态 | 说明 |
|----|------|------|
| 0 | online | 在线可见 |
| 1 | offline | 离线 |
| 2 | close | 关闭 |
| 3 | visible | 可见 |
| 4 | invisible | 隐身 |

## RenderState 枚举

| 值 | 说明 |
|----|------|
| init | 开始渲染 |
| rendering | 渲染中 |
| pausing | 暂停渲染中 |
| paused | 暂停 |
| resumed | 恢复渲染 |
| stopped | 渲染停止 |

## 错误码

### 初始化错误 (10001-10004)
| 码 | 名称 | 说明 |
|----|------|------|
| 10001 | CONTAINER_NOT_FOUND | 容器不存在 |
| 10002 | CONNECT_SOCKET_ERROR | socket 连接错误 |
| 10003 | START_SESSION_ERROR | 会话启动异常 |
| 10004 | STOP_SESSION_ERROR | 会话停止异常 |

### 前端处理错误 (20001-20006)
| 码 | 名称 | 说明 |
|----|------|------|
| 20001 | VIDEO_FRAME_EXTRACT_ERROR | 视频抽帧错误 |
| 20002 | INIT_WORKER_ERROR | Worker 初始化失败 |
| 20003 | PROCESS_VIDEO_STREAM_ERROR | 视频流处理错误 |
| 20004 | FACE_PROCESSING_ERROR | 表情处理错误 |
| 20005 | RENDER_BODY_ERROR | 身体渲染错误 |
| 20006 | RENDER_FACE_ERROR | 面部渲染错误 |

### 资源管理错误 (30001-30005)
| 码 | 名称 | 说明 |
|----|------|------|
| 30001 | BACKGROUND_IMAGE_LOAD_ERROR | 背景图加载失败 |
| 30002 | FACE_BIN_LOAD_ERROR | 表情数据加载失败 |
| 30003 | INVALID_BODY_NAME | body 数据无 Name |
| 30004 | VIDEO_DOWNLOAD_ERROR | 视频下载失败 |
| 30005 | BODY_DATA_EXPIRED | 身体数据过期 |

### 数据解压缩错误 (40001-40007)
| 码 | 名称 | 说明 |
|----|------|------|
| 40001 | AUDIO_DECODE_ERROR | 音频解码错误 |
| 40002 | FACE_DECODE_ERROR | 表情解码错误 |
| 40003 | VIDEO_DECODE_ERROR | 身体视频解码错误 |
| 40004 | EVENT_DECODE_ERROR | 事件解码错误 |
| 40005 | INVALID_DATA_STRUCTURE | ttsa 返回数据类型错误 |
| 40006 | TTSA_ERROR | ttsa 下行异常信息 |
| 40007 | AUDIO_DATA_EXPIRED | 音频数据过期 |

### 网络错误 (50001-50004)
| 码 | 名称 | 说明 |
|----|------|------|
| 50001 | NETWORK_DOWN | 离线模式 |
| 50002 | NETWORK_UP | 在线模式 |
| 50003 | NETWORK_RETRY | 网络重试 |
| 50004 | NETWORK_BREAK | 网络断开 |

### SDKMessage 结构
```ts
interface SDKMessage {
  code: EErrorCode
  message: string
  timestamp: number
  originalError?: string
}
```

### SDKNetworkInfo 结构
```ts
interface SDKNetworkInfo {
  rtt: number       // 延迟（毫秒）
  downlink: number  // 下载速率（MB/s）
}
```

## 注意事项

1. 容器元素必须有明确的宽高，否则影响渲染
2. 初始化时必须提供所有必填参数
3. 销毁前先 `interrupt()` → `offlineMode()` → `destroy`
4. 开发环境使用 `showDebugInfo()` 辅助调试
5. 页面卸载前调用 `destroy()` 清理资源
6. SSML 中 `<uievent>` 触发自定义事件，`<ue4event>` 触发内置动作/行走
