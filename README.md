# LMNL Studio

LMNL Studio 是一个纯前端、本地优先的 LMNL 作曲与 MIDI 工作台。它支持 LMNL 实时校验、钢琴卷帘与鼓组可视化、真实 SF2 播放、MIDI 导入导出，以及基于 FluidSynth、WebCodecs 和 MediaBunny 的 WebM/Opus 离线音频导出。

## 直接使用

应用首次打开是空白工作区，不会自动恢复旧文稿或强制载入示例。可以把 `.lmnl`、`.txt`、`.mid` 或 `.midi` 文件直接拖到窗口任意位置；MIDI 会在本地转换为可编辑、可保存的 LMNL，再使用随构建产物分发的 TimGM 6MB SoundFont 播放，无需先进入设置。

MIDI 转换会保留音符起止、力度、有效 CC、Pitch Bend、Tempo Map、拍号、调号、带时间位置的 Program Change、Channel 和 MIDI Port；同时推断缺失调性、清理设备初始化冗余、使用 GM 乐器与鼓名、合并同拍同值音符为 `CHORD`、分配复调 `voice`，并把跨小节的音符或长尾打击乐拆分为 `tie=next`。逻辑通道支持 `1..256`，17 以上通过标准 MIDI Port Prefix 往返，避免多端口或多音色文件在 16 通道内互相覆盖。没有调号的文件会通过时值加权音级分布推断调性，音名据此选择升号或降号拼写；明确面向 SD-80 且使用设备专用 Bank 的文件会按轨道语义映射为可由内置 GM SoundFont 发声的近似音色。

实时播放与离线音频导出都使用 256 个逻辑 MIDI 通道和 1024 个 FluidSynth voice。复音上限按 SoundFont 采样 voice 计算，而不是按谱面上同时按下的音符数计算；较高上限用于容纳立体声/分层采样、延音踏板、镲片与释放尾音，减少密集编曲中的 voice stealing。

顶栏 `新建` 会创建一个无音符的有效 LMNL 起始工程并立即打开源码编辑器，适合从空白项目开始手写。

顶栏 `Demo` 是内置示例的唯一入口，可直接载入 `examples/` 中的全部曲目：`晨光小径`、`复杂节奏实验`、`异世界的晨风：银叶之路`、`曙光之门：远行者之舞` 和 `在魔王城说晚安 OP`。空白首屏和主菜单不重复展示 Demo。

LMNL 源码面板提供专用语法高亮、插入光标、当前行、诊断标记、可点击的问题列表、规范格式化和 `8–20px` 字号调节，默认字号为 `11px`。格式化会统一区块、小节、音轨和事件缩进，压缩多余空行、移除尾随空格并补齐文件末尾换行，不改变事件内容。桌面端源码面板在右侧替换事件检查器，可拖动分隔条调整宽度；关闭后立即恢复检查器。移动端通过 `卷帘 / 源码` 标签切换，关闭源码面板会回到卷帘。播放时编辑器会把当前 `BAR` 定义行滚动到可视区顶部，并同时高亮所有正在发声的源码行。

卷帘顶部的音轨选择器用于显式切换单轨视图。选择单轨后会显示 `返回全部音轨` 按钮；点击音符只会在检查器中显示属性，不会隐式改变音轨视图。

卷帘的 `100%` 固定表示 8 小节的时间宽度，与文件总长度无关。每次缩放会把可见小节数减半或翻倍（例如 `50% = 16 小节`、`200% = 4 小节`）；底部彩色预览会聚合完整时间线，长文件不会只显示前段事件。

## 本地运行

要求 Node.js 22 或更高版本。

```bash
npm install
npm run dev
```

默认开发地址由 Vite 输出。生产构建与预览：

```bash
npm run build
npm run preview
```

## 验证 LMNL

```bash
npm run check:lmnl -- examples/示例曲.lmnl
npm run check:lmnl -- examples/示例曲.lmnl --warnings-as-errors
npm run check:lmnl -- examples/示例曲.lmnl --json
```

命令失败时退出码为非零；诊断包含行号、列号、错误代码、原因和修复建议。完整语言规范见 [LMNL LLM 创作手册](./docs/LMNL_LLM创作手册.md)。

## 质量检查

```bash
npm test
npm run build
npm audit
```

`npm run build` 会先清理旧产物、执行 TypeScript 类型检查和内置示例的严格语法检查、生成生产包，再自动执行部署完整性校验。测试覆盖解析器、严格校验器、变速与变拍时间线、连音，以及 MIDI 控制器、弯音、Program Change 和 MIDI Port 往返。

## 部署

```bash
npm ci
npm run build
```

将构建生成的 `dist/` 目录原样发布到任意静态 Web 服务器即可。产物使用相对资源路径，既可部署在域名根路径，也可部署在 `/tools/lmnl/` 一类子目录；不需要 Node.js 服务端、外部 CDN 或额外复制 SF2。不要通过 `file://` 直接打开 `index.html`，AudioWorklet、PWA 和浏览器安全策略要求通过 HTTP(S) 提供文件。项目随构建提供 Cloudflare Pages `_headers`，会为入口、Service Worker、manifest 和带哈希资源设置合适的缓存策略。

详细的静态服务器配置、缓存策略和发布检查见 [部署手册](./docs/部署手册.md)。

## 浏览器能力

- 实时播放需要 AudioWorklet 和 WebAssembly。
- WebM/Opus 导出需要 WebCodecs `AudioEncoder`、`AudioData` 以及可用的 Opus 编码器。
- 应用会通过 `AudioEncoder.isConfigSupported()` 检测真实能力，不只检查 API 是否存在。
- 不支持音频编码时，LMNL 编辑、SF2 播放和 MIDI 导出仍可使用。
- PWA 缓存应用壳；大型 SoundFont 不进入 Workbox。进入首页时会立即开始预下载内置 TimGM 6MB，顶栏信息实时显示百分比和传输字节，首次播放复用同一下载任务；文件由带 SHA-256 校验、进度与元数据的 Cache Storage/IndexedDB 层管理。

## 数据与隐私

LMNL、MIDI、SoundFont 和导出音频都在浏览器内处理。应用没有上传或远程转码路径。URL SoundFont 由浏览器直接请求目标地址，因此目标服务器必须允许 CORS。

## 默认 SoundFont

默认音源为 `TimGM6mb.sf2`：

- 大小：5,994,284 字节
- SHA-256：`82475b91a76de15cb28a104707d3247ba932e228bada3f47bba63c6b31aaf7a1`
- 来源：[MuseScore / TimGM6mb](https://sourceforge.net/p/mscore/code/HEAD/tree/trunk/mscore/share/sound/TimGM6mb.sf2?format=raw)
- 许可：GNU General Public License version 2

许可全文随文件分发于 `public/soundfonts/LICENSE.TimGM6mb.txt`。发布替换后的默认音源时，必须同步更新 manifest 中的大小、SHA-256 和许可信息。

`npm run build` 会把 SoundFont、许可、manifest 和 FluidSynth 运行时一起复制进 `dist/`。因此部署 `dist/` 后，默认播放路径不依赖外部 CDN 或运行时下载地址。

## 核心架构

- `src/lmnl/`：解析、序列化、格式化、严格校验、有理数计算和统一 Music Timeline
- `src/midi.ts`：SMF Type 1、PPQ 480 的 MIDI 导入导出
- `src/player/`：AudioWorklet FluidSynth 实时播放
- `src/soundfont/`：下载、完整性校验和三层缓存
- `src/export/`：Worker 离线 PCM 渲染与 WebCodecs/MediaBunny 编码封装
- `src/components/`：CodeMirror 编辑器、卷帘、鼓组和控制器视图

## 目录结构

- `src/`：Web 应用、LMNL、MIDI、播放与导出源码
- `public/`：随构建发布的 SoundFont、许可、图标与 FluidSynth 运行时
- `examples/`：内置 Demo 源文件与长曲测试素材
- `docs/`：LMNL 规范、LLM 创作手册、设计和部署文档
- `scripts/`：LMNL 命令行检查、构建清理和部署产物校验
- `dist/`：可直接发布的生产构建产物，不参与源码管理

设计与验收标准见 [Web 播放器设计方案](./docs/Web播放器设计方案.md)，语言定义见 [LMNL 语言设计文档](./docs/LMNL语言设计文档.md)。
