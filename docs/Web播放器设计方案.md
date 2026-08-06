# LMNL Web 播放器设计方案

**文档版本**：v1.0.0-FINAL  
**目标平台**：现代桌面浏览器  
**部署方式**：静态网站，不依赖后端服务

---

## 1. 项目目标

实现一个能够在浏览器中编辑、校验和播放 LMNL 的 Web 应用，并支持：

- 打开或粘贴 `.lmnl` 文本；
- 打开 `.mid` 文件并可视化其中的音轨和事件；
- 使用 SoundFont 播放不同 MIDI 音色；
- SoundFont 异步加载和加载进度显示；
- SoundFont 本地持久缓存和离线复用；
- 播放、暂停、停止、跳转和循环；
- 音轨静音、独奏和音量控制；
- 导出标准 MIDI 文件；
- 使用 WebCodecs 导出压缩音频；
- 浏览器不支持相关能力时给出明确提示。

项目采用纯前端架构。所有解析、播放、缓存和文件导出都在用户浏览器内完成，乐曲和音频数据默认不上传服务器。

---

## 2. 技术选型

### 2.1 基础技术

| 用途 | 选择 |
| --- | --- |
| 开发语言 | TypeScript |
| 构建工具 | Vite |
| 用户界面 | React |
| 样式与设计系统 | Tailwind CSS + Radix UI |
| LMNL 文本编辑器 | CodeMirror 6 |
| MIDI 钢琴卷帘 | PixiJS |
| 图标 | Lucide React |
| 实时音频输出 | Web Audio API + AudioWorklet |
| SoundFont 合成 | `js-synthesizer` 或经验证的 FluidSynth WebAssembly 封装 |
| MIDI 文件生成 | `@tonejs/midi` |
| 压缩音频编码 | WebCodecs `AudioEncoder` |
| 音频容器封装 | `mediabunny` |
| 缓存元数据 | `idb` |
| SoundFont 文件缓存 | Cache Storage API |
| 应用离线缓存 | Service Worker / `vite-plugin-pwa` |
| 单元测试 | Vitest |

第三方库通过 npm 安装并随项目打包，不从运行时 CDN 加载。项目提交 lockfile，确保构建所用版本稳定、可复现。

### 2.2 为什么不使用后端

浏览器已经具备所需的基础能力：

- `fetch` 可以流式下载 SoundFont；
- Cache Storage 可以持久保存 SoundFont 文件；
- Web Audio 可以实时输出声音；
- SoundFont 合成器可以在浏览器中渲染 PCM；
- JavaScript 可以生成标准 MIDI 二进制；
- WebCodecs 可以压缩音频；
- Blob 可以生成并下载文件。

因此第一版不需要数据库、上传接口或音频转码服务器。

---

## 3. 总体架构

```mermaid
flowchart LR
    LMNL[LMNL 文本] --> LP[LMNL Parser]
    LP --> VAL[Validator]
    VAL --> AST[LMNL AST]
    AST --> TL[Music Timeline]

    MIDI[MIDI 文件] --> MP[MIDI Parser]
    MP --> TL

    TL --> PLAY[实时播放器]
    PLAY --> SF[SoundFont 引擎]

    TL --> VIS[MIDI 可视化]

    TL --> ME[MIDI 导出]
    ME --> MID[.mid 文件]

    TL --> AR[离线音频渲染]
    AR --> PCM[PCM 音频]
    PCM --> WC[WebCodecs 编码]
    WC --> AF[WebM / M4A]
```

所有播放、可视化和导出功能必须共享同一份 `Music Timeline`。拍位、变速、变拍、连音和三连音不能在各模块中分别计算，否则播放画面、MIDI 和音频文件可能出现不一致。

### 3.1 核心数据层

```text
LMNL Text
  → AST
  → Validated AST
  → Timeline Events
```

时间线使用四分音符位置作为逻辑时间，在最终输出阶段才转换为：

- Web Audio 秒数；
- MIDI Tick；
- 离线渲染的 PCM Sample Frame。

---

## 4. 推荐项目结构

```text
lmnl-player/
├── public/
│   ├── soundfonts/
│   │   ├── default.sf2
│   │   └── manifest.json
│   └── icons/
├── src/
│   ├── lmnl/
│   │   ├── parser.ts
│   │   ├── validator.ts
│   │   ├── ast.ts
│   │   └── timeline.ts
│   ├── soundfont/
│   │   ├── engine.ts
│   │   ├── loader.ts
│   │   ├── cache.ts
│   │   └── types.ts
│   ├── player/
│   │   ├── scheduler.ts
│   │   ├── transport.ts
│   │   └── mixer.ts
│   ├── visualization/
│   │   ├── piano-roll.ts
│   │   ├── drum-roll.ts
│   │   ├── automation-lane.ts
│   │   ├── minimap.ts
│   │   └── viewport.ts
│   ├── export/
│   │   ├── midi-exporter.ts
│   │   ├── audio-renderer.worker.ts
│   │   ├── webcodecs-encoder.worker.ts
│   │   └── capability.ts
│   ├── components/
│   │   ├── Editor.tsx
│   │   ├── Transport.tsx
│   │   ├── TrackMixer.tsx
│   │   ├── LoadingProgress.tsx
│   │   ├── ExportDialog.tsx
│   │   └── CacheSettings.tsx
│   ├── App.tsx
│   └── main.tsx
├── tests/
├── package.json
├── package-lock.json
└── vite.config.ts
```

---

## 5. LMNL 解析与时间线

解析器采用逐行状态机即可，不需要引入复杂的通用语法生成器。

解析过程：

1. 读取 `META`；
2. 读取 `TRACKS` 和可选 `DRUM_MAP`；
3. 逐个读取 `BAR`；
4. 读取小节属性、带拍位的 `HARMONY` 和音轨事件；
5. 建立带源码行号的 AST；
6. 校验后转换为统一时间线。

每个时间线事件至少包含：

```ts
interface TimelineEvent {
  type: "note" | "drum" | "cc" | "bend" | "program" | "marker";
  trackId: string;
  quarterPosition: number;
  quarterDuration?: number;
  pitch?: number;
  velocity?: number;
  channel?: number;
  program?: number;
}
```

实际实现使用能保持十进制精度的内部表示，避免直接累加二进制浮点数。三连音在转换为 MIDI Tick 或 Sample Frame 时按总长度统一分配，最后一个事件吸收舍入余数。

---

## 6. SoundFont 支持

### 6.1 文件范围

第一版以 `.sf2` 为必须支持的格式。`.sf3` 是否开放取决于所选 FluidSynth WebAssembly 构建是否通过兼容性测试。

应用提供一个默认 GM SoundFont，也允许用户从本地选择 SoundFont。默认 SoundFont 的授权协议必须允许项目分发和音频渲染。

### 6.2 加载流程

```text
选择 SoundFont
    ↓
读取 manifest 与缓存键
    ↓
检查内存缓存
    ↓ 未命中
检查 Cache Storage
    ↓ 未命中
fetch 流式下载
    ↓
校验文件大小或哈希
    ↓
写入 Cache Storage
    ↓
交给 SoundFont 引擎解析
    ↓
初始化所需 Preset
```

网络下载由项目自己的 `loader.ts` 完成，再把得到的 `ArrayBuffer` 交给第三方 SoundFont 引擎。这样才能统一控制进度、取消、重试和缓存，不能让音源库在内部悄悄发起不可观测的请求。

### 6.3 加载进度

界面分别显示：

```text
正在检查缓存……
正在下载 SoundFont……58%（3.3 MB / 5.7 MB）
正在解析 SoundFont……
正在准备 Piano、Bass、Drums……3 / 4
音色已就绪
```

manifest 应包含文件字节数和版本哈希。应用入口加载后立即启动默认 SoundFont 的共享预下载任务，但不提前创建受浏览器自动播放策略限制的 `AudioContext`。下载时通过 `ReadableStream` 累计已接收字节，从而获得准确进度；首次播放等待并复用同一任务，不能发起重复请求。

解析 `.sf2` 通常没有逐字节进度回调，因此解析阶段显示不确定进度动画，不伪造百分比。

### 6.4 缓存策略

缓存分为三层：

1. 当前会话中的已解析 SoundFont 和 Preset；
2. Cache Storage 中的原始 `.sf2` Response；
3. IndexedDB 中的名称、大小、版本、哈希和最近使用时间。

缓存键包含 SoundFont 内容哈希：

```text
lmnl-sf2/<soundfont-id>/<sha256>
```

设置页面提供：

- 查看缓存音色；
- 查看占用空间；
- 删除指定音色；
- 清空所有 SoundFont 缓存；
- 请求浏览器持久存储权限。

应用启动时可以调用：

```ts
await navigator.storage.persist();
await navigator.storage.estimate();
```

### 6.5 加载失败

加载失败不能让整个编辑器失效。界面应保留文本编辑和 MIDI 导出，并允许：

- 重试下载；
- 更换 SoundFont；
- 使用已缓存的其他 SoundFont；
- 查看明确的错误原因。

---

## 7. 实时播放

SoundFont 引擎在 AudioWorklet 或 Worker 中运行，主线程只负责界面和调度控制。

播放器需要支持：

- 播放、暂停、停止；
- 从指定小节开始；
- 小节循环；
- 音轨静音和独奏；
- 主音量和分轨音量；
- 播放位置与文本事件高亮；
- 小节级 BPM 和拍号变化；
- `NOTE`、`CHORD`、`DRUM`、`TUPLET`、`CC`、`BEND` 和带时间位置的 `PROGRAM`。

调度器采用短时间预调度，而不是一次把整首曲子塞进实时音频队列。建议每隔约 25ms 检查一次，并提前调度未来约 100ms 的事件。具体数值在性能测试后调整。

浏览器要求用户手势才能启动 AudioContext，因此第一次播放必须由按钮点击触发。

实时与离线 FluidSynth 统一配置为 256 个逻辑 MIDI 通道、1024 voice。这里的 voice 是 SoundFont 采样层实例，并不等于同时按下的 MIDI 音符；立体声层、叠层、Sustain、镲片和 release tail 都会继续占用 voice。达到上限时保留 FluidSynth 的默认溢出优先级，先回收已释放、较旧和较弱的 voice。

---

## 8. MIDI 导出

浏览器没有原生 MIDI 文件编码 API。项目使用 `@tonejs/midi` 把统一时间线编码成标准 MIDI 文件，不自行重复实现 SMF 二进制细节。

默认导出设置：

```text
格式：SMF Type 1
PPQ：480
扩展名：.mid
```

导出内容包括：

- 每条 LMNL 音轨对应一个 MIDI Track；
- Track Name；
- Tempo Map；
- Time Signature；
- 固定及带时间位置的 Program Change、逻辑 Channel 和 MIDI Port Prefix；
- NoteOn / NoteOff；
- GM Drum Channel 10；
- CC、Pitch Bend 和 Marker。

三连音和变拍先在时间线层计算，再交给 MIDI 库写出。逻辑通道范围为 `1..256`；导出器把它换算为 Port Prefix 与 16 个物理通道，并在静态音色冲突时分配独立逻辑通道，避免 Program、CC、Expression、Pan 或 Pitch Bend 相互覆盖。导出后通过 `Uint8Array → Blob → object URL` 下载。

Web MIDI API 只用于连接外部 MIDI 设备，不参与 `.mid` 文件导出，也不应要求用户授予 MIDI 设备权限。

---

## 9. 压缩音频导出

### 9.1 技术范围

压缩音频只使用 WebCodecs，不提供 WASM 编码器或服务器转码降级。

第一优先格式：

```text
WebM + Opus
48 kHz / Stereo / 128–192 kbps
```

可选格式：

```text
M4A/MP4 + AAC-LC
44.1 或 48 kHz / Stereo / 192 kbps
```

具体格式必须通过 `AudioEncoder.isConfigSupported()` 动态检测。WebCodecs 输出的是编码数据块，`mediabunny` 负责把数据块封装成 WebM 或 MP4 文件。

不支持 MP3 导出，因为 WebCodecs 不保证提供 MP3 编码器。

### 9.2 导出流程

```text
确认 SoundFont 已加载
    ↓
根据时间线离线渲染 PCM
    ↓
分块构造 AudioData
    ↓
WebCodecs AudioEncoder
    ↓
EncodedAudioChunk
    ↓
MediaBunny 封装容器
    ↓
Blob 下载
```

SoundFont 离线渲染和 WebCodecs 编码都放入 Worker，避免长乐曲冻结界面。

### 9.3 能力检测

应用启动时检测基础能力：

```ts
const hasWebCodecsAudio =
  "AudioEncoder" in window &&
  "AudioData" in window;
```

导出对话框打开时再检查具体编码器：

```ts
await AudioEncoder.isConfigSupported({
  codec: "opus",
  sampleRate: 48000,
  numberOfChannels: 2,
  bitrate: 128000
});
```

不能只检查 `AudioEncoder` 是否存在，因为浏览器可能实现 WebCodecs，却没有对应的 Opus 或 AAC 编码器。

### 9.4 不支持时的界面

完全不支持 WebCodecs 音频编码时显示：

```text
当前浏览器不支持 WebCodecs AudioEncoder，无法导出压缩音频。
请升级或更换支持该功能的浏览器。
播放和 MIDI 导出仍可正常使用。
```

只支持部分格式时，仅启用实际可用的格式：

```text
● WebM / Opus
○ M4A / AAC（当前浏览器不支持）
```

不自动上传音频，也不尝试调用远程转码服务。

### 9.5 导出进度

界面按真实阶段显示：

```text
正在准备 SoundFont……
正在离线渲染音频……
正在编码 Opus……63%
正在封装 WebM……
导出完成
```

SoundFont 离线渲染是否能提供精确进度取决于合成引擎。没有进度回调时显示阶段状态，不显示虚假百分比。WebCodecs 分块编码阶段可以根据已编码 Sample Frame 显示准确进度。

### 9.6 内存限制

离线导出需要保存 PCM 数据。导出前根据采样率、声道数和时长估算内存，对超长乐曲显示警告。

```text
预计 PCM 字节数 = 时长秒数 × 采样率 × 声道数 × 4
```

第一版采用整曲离线渲染。分段渲染涉及混响尾音、延音踏板和跨段长音，留到后续优化。

---

## 10. 用户界面与 MIDI 可视化

### 10.1 视觉方向

界面采用现代音乐工作台风格，默认使用低对比度深色主题。视觉重点是乐曲、播放位置和当前操作，避免大面积高饱和装饰。

- 背景使用深灰蓝，而不是纯黑；
- 每条音轨有稳定的识别色；
- 主操作使用蓝紫色强调，播放状态使用明亮绿色；
- 面板使用轻微层次、细边框和适度圆角；
- 数字、拍位和时间使用等宽字体；
- 正文和控件使用清晰的现代无衬线字体；
- 动效控制在 150–250ms，并支持系统“减少动态效果”设置。

建议设计变量：

```text
背景       #0B1020
一级面板   #111827
二级面板   #172033
边框       #263248
主文字     #E7ECF5
次文字     #94A3B8
强调色     #7C6FF2
播放色     #42D392
错误色     #FF6B7A
```

Tailwind CSS 管理视觉变量，Radix UI 提供菜单、对话框、Tooltip 和 Slider 等无障碍基础控件，Lucide 提供风格统一的图标。所有依赖随项目打包，不使用外部 CDN。

### 10.2 桌面布局

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ LMNL Studio   打开 ▾  SoundFont ▾   保存   导出 MIDI   导出音频   设置      │
├──────────────┬───────────────────────────────────────────────┬───────────────┤
│ TRACKS       │ HARMONY  C             G7            Am7     │ INSPECTOR     │
│              ├───────────────────────────────────────────────┤               │
│ ● Lead       │ ┌ Piano Roll / Drum Roll                    ┐ │ Note: C4      │
│ ● Piano      │ │ ▌▌ notes   │ grid       │       playhead  │ │ Start: 2.5    │
│ ● Bass       │ │ ▄▄▄▄       │       ▬▬▬  │          │     │ │ Dur: 1.0      │
│ ● Drums      │ │      ▬▬▬   │            │          │     │ │ Velocity: 80  │
│              │ └────────────────────────────────────────────┘ │               │
│ M  S  VOL    │ Velocity / CC Lane                             │ Mixer         │
├──────────────┼───────────────────────────────────────────────┴───────────────┤
│ LMNL EDITOR  │ Overview Minimap                                                │
│ BAR 3: ...   ├─────────────────────────────────────────────────────────────────┤
│ @2.5 NOTE... │ ⏮  ▶  ⏸  ⏹   00:18.42   BAR 3 / 16   LOOP   BPM 108   🔊       │
└──────────────┴─────────────────────────────────────────────────────────────────┘
```

面板之间可以拖动调整大小。LMNL 编辑器也可以切换为全高、隐藏或放到钢琴卷帘旁边并排显示。

### 10.3 MIDI 钢琴卷帘

钢琴卷帘是主要可视化，不依赖 SoundFont 是否已经加载：

- 横轴表示小节、拍和细分网格；
- 纵轴表示钢琴音高；
- 音符矩形的起点和宽度表示起始时间与时值；
- 音符颜色表示音轨，透明度或亮度表示力度；
- 当前播放音符高亮并带有轻微发光；
- 播放头平滑移动，时间线自动跟随但允许用户关闭；
- 支持滚轮缩放、拖拽平移、适应全曲和跳转到选中事件；
- 顶部显示 Tempo、拍号、Marker 和 `HARMONY` 区域；
- 底部显示全曲 Minimap，可快速拖动视口。

PixiJS 负责音符、网格和播放头绘制。React 只管理工具栏、面板和状态，避免大量音符变成 DOM 节点。视口外的音符不绘制，保证较大 MIDI 文件仍能流畅缩放和滚动。

第一版的钢琴卷帘以查看和选择为主，不直接承担完整 MIDI 编辑。用户点击音符后，右侧 Inspector 显示：

```text
Track / Channel / Program
Pitch / Start / Duration
Velocity / Voice
CC / Bend（适用时）
LMNL 源码行（来自 LMNL 时）
```

### 10.4 鼓组可视化

打击乐轨不使用钢琴键，而使用固定名称行：

```text
Crash      ─────────■────────────────────
Hi-Hat     ■─■─■─■─■─■─■─■──────────────
Snare      ──────■──────────────■────────
Kick       ■─────────■─────■─────────────
            1         2      3         4
```

行名称优先使用 LMNL `DRUM_MAP`，否则使用 GM Drum Map。鼓点的大小或亮度表示 Velocity。

### 10.5 力度和控制器区

钢琴卷帘下方提供可折叠的 Lane：

- Velocity 使用与音符对齐的柱状图；
- CC 使用阶梯或折线图；
- Pitch Bend 使用以零为中心的曲线；
- Tempo 和拍号变化显示在顶部全局轨；
- 用户可以选择显示某个 CC 编号，避免同时展示过多曲线。

这些可视化第一版只读。点击柱或曲线点时，Inspector 显示精确数值和来源位置。

### 10.6 LMNL 与 MIDI 双向定位

可视化、文本和播放位置必须联动：

- 点击 LMNL 事件行，钢琴卷帘定位并选中相应音符；
- 点击钢琴卷帘音符，编辑器滚动到对应源码行；
- 播放时当前 LMNL 行和音符同时高亮；
- 语法错误在编辑器和小节时间线上同时标记；
- 从 `.mid` 打开的内容先序列化为 LMNL，因此音符同样具有可定位的源码行号。

这种联动依赖 AST 和 Timeline 事件保留稳定 ID 与源码范围，不能依靠音高和时间临时猜测对应关系。

### 10.7 MIDI 文件导入与显示

用户可以直接打开 `.mid`：

```text
.mid 文件 → midi-file + @tonejs/midi 解析 → Music Timeline → 高质量 LMNL 序列化 → 编辑器 / 钢琴卷帘
```

导入后显示：

- MIDI Track、逻辑 Channel 和 Port；
- 固定 Program、带时间位置的 Program Change、Tempo Map 和拍号；
- 音符、Velocity、CC 和 Pitch Bend；
- GM 打击乐名称；
- 全曲长度和事件数量。

转换器默认保留原始演奏时序，不做破坏性的节拍量化。它会去除重复的自动化状态、丢弃无音乐内容的设备初始化轨，推断缺失调性并选择升降号拼写，使用乐器/鼓组语义名，合并同起点同长度同力度音符为 `CHORD`，为重叠声部分配 `voice`，并在小节线处生成 `tie=next`。小节内 Tempo 与 Key 变化分别写为 `BPM @拍位:`、`KEY @拍位:`；中途音色切换写为 `PROGRAM`。标准 Port Prefix 映射为 `channel: 1..256`，双端口旧工程中明确的 `A:` / `B:` 轨道前缀也会作为保守的 Port 线索。明确面向 SD-80 的设备专用 Bank 会按轨道名称映射到内置 GM SoundFont 可发声的近似 Program，并把不可用 Bank Select 归零。生成结果必须通过严格 LMNL 校验，且音符往返误差小于源 MIDI 的一个 tick。

### 10.8 实时音频可视化

主输出连接 `AnalyserNode`，提供一个可关闭的小型频谱或电平视图：

- 主输出双声道电平；
- 简洁频谱；
- 峰值保持和削波提示。

实时频谱是辅助反馈，钢琴卷帘仍是 MIDI 内容的主要可视化。关闭频谱后不再运行对应动画循环，减少 CPU 与电池消耗。

### 10.9 响应式与无障碍

- `≥1280px`：编辑器、钢琴卷帘、音轨和 Inspector 同时显示；
- `768–1279px`：Inspector 变为抽屉，编辑器与钢琴卷帘切换；
- `<768px`：提供查看、播放和简单导出，不保证完整编辑体验；
- 所有按钮有键盘焦点、Tooltip 和可读标签；
- 音轨不能只依赖颜色区分，还要显示名称或图标；
- 钢琴卷帘提供高对比度模式和减少动态效果模式。

### 10.10 后台任务界面

全局任务使用统一进度中心：

- SoundFont 下载与解析；
- 离线音频渲染；
- WebCodecs 编码；
- 文件封装。

任务可以最小化，但仍在顶部显示简洁状态。任何后台任务都应支持取消；取消后释放 Reader、Worker、AudioData 和临时 Blob URL。

---

## 11. 第三方依赖原则

项目优先使用成熟第三方库处理已有标准：

- SoundFont 解析和合成不自行实现；
- Standard MIDI File 二进制编码不自行实现；
- WebM/MP4 容器封装不自行实现；
- IndexedDB Promise 封装不自行实现。

项目自身只负责与 LMNL 直接相关的部分：

- LMNL Parser；
- Validator；
- AST；
- 音乐时间线；
- LMNL 到第三方库数据结构的适配；
- 用户界面和任务状态。

引入依赖前需要确认：

1. 浏览器兼容性满足目标范围；
2. License 允许项目使用和分发；
3. 能由 Vite 本地打包，不依赖运行时 CDN；
4. 不会绕过项目的缓存和进度管理；
5. SoundFont 引擎确实支持实时与离线 PCM 渲染。

其中第 5 项必须先做技术验证。若候选库只支持实时播放，不支持离线渲染，则不能作为最终 SoundFont 引擎。

---

## 12. 实施顺序

### 阶段一：格式基础

- LMNL Parser、AST 和 Validator；
- 统一时间线；
- MIDI 文件导入和基础钢琴卷帘；
- 示例曲解析测试；
- 错误行显示。

### 阶段二：SoundFont 播放

- 验证 SoundFont 引擎的实时和离线能力；
- 默认 `.sf2` 加载；
- 下载进度、取消和错误处理；
- Cache Storage 和 IndexedDB；
- 播放控制和音轨混音。

### 阶段三：文件导出

- 使用 `@tonejs/midi` 导出 `.mid`；
- SoundFont 离线 PCM 渲染；
- WebCodecs Opus 编码；
- MediaBunny WebM 封装；
- 导出进度和能力提示。

### 阶段四：完善体验

- AAC/M4A 能力检测与导出；
- Service Worker 离线应用；
- 本地 SoundFont 管理；
- 长乐曲内存预警；
- 力度、CC、Pitch Bend 和鼓组可视化；
- LMNL 文本与钢琴卷帘双向定位；
- 快捷键、循环区间和播放高亮优化。

---

## 13. 验收标准

第一版达到以下条件即可验收：

1. 能正确打开设计文档中的 LMNL 示例；
2. 能使用 `.sf2` 播放钢琴、贝斯和 GM 鼓轨；
3. 首次加载显示下载进度，刷新后命中缓存且不重复下载；
4. 能播放、暂停、停止、跳转和循环；
5. 能导出被常见 DAW 正确打开的 SMF Type 1 MIDI；
6. 支持 WebCodecs 的浏览器能导出可播放的 WebM/Opus；
7. 不支持 WebCodecs 或 Opus 编码器时显示明确提示；
8. 播放、MIDI 和音频导出的音符起止保持一致；
9. 所有第三方依赖由项目本地构建产物提供，不依赖运行时 CDN；
10. SoundFont、LMNL 和导出音频均不上传到服务器；
11. LMNL 和导入的 MIDI 均可在钢琴卷帘中流畅显示；
12. 播放头、当前音符和 LMNL 源码行保持同步；
13. 鼓轨、Velocity、CC 和 Pitch Bend 能使用适合各自数据的视图显示。
