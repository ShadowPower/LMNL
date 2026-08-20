---
name: write-lmnl
description: 解析、序列化、检查和 MIDI 转换实现处理 LMNL（LLM Music Notation Language）。适用于编写或讲解 .lmnl 乐曲、检查并修复语法与时间问题、格式化 LMNL、导出 MIDI，以及把 MIDI 转成可编辑的 LMNL。
---

# LMNL

编写、续写或修改 LMNL 前，先读 [LMNL 语言手册](references/lmnl-language-manual.md)。手册只讲语言本身，语法范围以当前 LMNL Studio 的实现为准。

## 检查与修复

修改已有文件前先运行检查器。普通输出适合人工阅读；需要逐条处理许多问题时使用 JSON：

```bash
node <skill目录>/scripts/lmnl.js check <文件.lmnl>
node <skill目录>/scripts/lmnl.js check <文件.lmnl> --json
```

诊断会给出行列、错误码、原文位置和修改建议。错误表示文本不符合 LMNL 语法；警告则需要结合音乐判断，例如同一声部的重叠既可能是漏写 `voice`，也可能是有意叠奏。不要只为消除警告而改动音高、拍位、时值、Program、小节编号或音轨归属。修复后重新检查整份文件，因为 `SIG` 或区块标题的改动会影响后文。

普通检查遇到错误时返回状态 1；只有警告时仍返回 0。`--warnings-as-errors` 会让警告也返回 1，但不会把 JSON 中的警告改成错误。命令参数不对、文件无法读取或 MIDI 无法解码时返回 2。

## 格式化

语法问题处理完以后再格式化。格式化器会清理空行、尾随空格和多余空行，重建缩进，并补齐文件末尾换行；它不会纠正关键字、排序事件、改写数字或移动音符。

```bash
node <skill目录>/scripts/lmnl.js format <文件.lmnl> --write
node <skill目录>/scripts/lmnl.js format <文件.lmnl> --check
```

`format --check` 只判断版面是否已经统一，不检查语法。省略 `--write` 时，格式化结果写到标准输出。

## MIDI 转换

同一个单文件脚本负责 MIDI 转换。脚本已经打包 LMNL Studio 的解析、时间线、序列化和 MIDI 代码，运行时只需要 Node.js，不必安装 npm 依赖。

```bash
node <skill目录>/scripts/lmnl.js to-midi <输入.lmnl> <输出.mid>
node <skill目录>/scripts/lmnl.js from-midi <输入.mid> <输出.lmnl>
```

`to-midi` 会先检查 LMNL；存在错误时不写输出。需要零警告交付时可加 `--warnings-as-errors`。输入或输出可用 `-` 表示标准流，但二者不能同时为 `-`。

`from-midi` 的输入必须是实际文件路径，因为 MIDI 没有合适的内嵌标题时会用文件名作为曲名。输出可以写到标准输出：

```bash
node <skill目录>/scripts/lmnl.js from-midi <输入.mid> - > <输出.lmnl>
```

导入会读取音符、力度、速度、拍号、调号、Program、常用 CC、Pitch Bend、MIDI Port 和 conductor track 中的 marker、cue point、text。缺少调号时，会根据非鼓音符的音级和时值推断调性。同一源轨若使用不同 Program 或通道，可能拆成多条 LMNL 音轨；重名音轨会追加数字后缀。

生成的 LMNL 会把同轨、同起点、同时值、同力度和同演奏法的音符合成 CHORD，为重叠旋律分配 voice，并把跨小节音符和长尾鼓音拆成带 `tie=next` 的片段。非内置鼓音高会写入 DRUM_MAP；连续重复的 CC、BEND 和 PROGRAM 状态会去重。逻辑通道 `1..256` 通过 MIDI Port Prefix 保留。文件名或 SysEx 明确指向 SD-80 时，还会清理 Bank 值，并按 Studio 的规则选择内置 GM SoundFont 可以发声的近似 Program。

MIDI 不是 LMNL 的无损存档格式。HARMONY、REST、art、原来的 voice 编号、源码注释和排版无法从普通 MIDI 恢复；LMNL 音名上的 cents 在导出时也会丢失。SysEx、厂商私有消息、SMPTE 时间、原始事件顺序和部分 MIDI 2.0 数据不在往返范围内。保留这些信息时，应把 LMNL 原件作为主文件。

## 编写过程

新建乐曲时，先写 META 和 TRACKS，再逐节写 BAR。小节编号保持连续，每个事件的终点按该节实际生效的拍号计算。写完一小段就运行检查器，不必等整曲完成。续写已有乐曲时，从末尾向前找到仍在生效的 BPM、SIG 和 KEY，不能直接假定 META 中的值一直没有变化。

## 作为模块使用

脚本也可以由 CommonJS 直接加载：

```js
const {
  validateLMNL,
  formatLMNL,
  parseLMNL,
  serializeLMNL,
  importMidi,
  exportMidi,
} = require('./scripts/lmnl.js')
```

`importMidi(arrayBuffer, filename)` 返回 LMNL Studio 的 Song 对象，`exportMidi(song)` 返回 `Uint8Array`。文件转换直接使用命令行即可；批量处理或比较时间线时再调用模块接口。
