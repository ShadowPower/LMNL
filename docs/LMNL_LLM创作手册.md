# LMNL 面向大语言模型的完整创作手册

**适用语言版本**：LMNL v1.0.0-FINAL  
**目标读者**：需要阅读、生成、续写、检查或修复 LMNL 乐曲的大语言模型  
**规范依据**：项目内《LMNL（LLM Music Notation Language）设计文档》  
**核心目标**：让模型在不猜测语法的前提下，稳定地产生结构正确、时间合法、可播放、可转换为 MIDI 的 LMNL 文档

---

## 0. 如何使用本手册

如果你是负责生成 LMNL 的 LLM，请遵循以下优先级：

1. **先保证结构与语法有效。** 无效文档无法播放，音乐构思再好也没有意义。
2. **再保证时间合法。** 每个事件必须落在正确的小节内，持续时间必须可解释。
3. **再保证音域、力度、声部和配器合理。** 这些决定音乐是否可听。
4. **最后才增加装饰、控制器、微音高等可选能力。** 不需要时不要使用复杂语法。

本手册中的措辞有三种强度：

- **必须 / 禁止**：违反后文所述规则会产生语法错误、范围错误或明确的语义错误。
- **应该 / 推荐**：通常不会造成解析失败，但能明显降低歧义和生成错误。
- **可以 / 可选**：按创作需要使用，不是有效文档的必要条件。

除非用户明确要求解释，否则输出任务的最终答案应该只包含一个 LMNL 代码块，或只包含纯 LMNL 文本，不要把推理、检查过程或 Markdown 说明混入 LMNL 文档。

---

## 1. LMNL 是什么

LMNL 是 **LLM Music Notation Language** 的缩写。它使用易读的纯文本描述多轨音乐，核心抽象只有四层：

```text
文档
  ├─ 全局信息 META
  ├─ 音轨声明 TRACKS
  ├─ 可选鼓名称映射 DRUM_MAP
  └─ 一个或多个小节 BAR
       ├─ 可选小节属性与和声标记
       └─ 各音轨的事件
```

LMNL 的时间不是以秒或 MIDI Tick 直接书写，而是以**四分音符长度**为唯一逻辑单位。每个小节重新从 `@1.0` 开始计时。这个规则是理解所有节奏的基础。

LMNL 适合表达：

- 多音轨的音符、和弦、休止和鼓点；
- 音符的音高、起点、时值和力度；
- BPM、拍号、调性与和声提示；
- 固定 MIDI Program、带时间位置的 Program Change、逻辑 Channel、MIDI Port、CC 和 Pitch Bend；
- 三连音等均匀连音；
- 复调声部、跨小节延音、标记和少量微音高。

LMNL 核心语法不负责表达：

- 专业五线谱排版细节；
- 任意连续自动化曲线；
- 自由拍、无小节线音乐；
- SysEx、厂商私有消息和完整 MIDI 2.0 数据；
- 音频效果器、合成器旋钮或混音工程参数。

不要为了表达这些非核心能力而发明关键字。

---

## 2. 最小有效文档

一个正常 LMNL 文档按以下顺序组成：

```lmnl
META:
  title: "One Bar"
  bpm: 120
  key: C_major
  sig: 4/4

TRACKS:
  - id: Piano | type: pitched | program: 0

BAR 1:
  HARMONY: "C"
  Piano:
    - @1.0 NOTE C4 1.0
```

必要结构：

1. 一个 `META:` 区块；
2. 一个 `TRACKS:` 区块；
3. 至少一个 `BAR 编号:` 区块；
4. 小节中的音轨块只能引用 `TRACKS` 已声明的 ID。

推荐始终显式写出 `META` 的四个标准字段，即使它们都有默认值。显式字段可以减少模型续写和工具交换时的歧义。

---

## 3. 词法与排版规则

### 3.1 大小写

结构和事件关键字使用大写：

```text
META TRACKS DRUM_MAP BAR
BPM SIG KEY HARMONY
NOTE CHORD REST DRUM TUPLET CC BEND PROGRAM MARK
```

音轨 ID 区分大小写。`Piano` 与 `piano` 是两个不同的 ID。如果声明是 `Piano`，小节中也必须写 `Piano:`。

音名推荐使用大写字母，如 `C4`、`F#3`、`Bb5`。

### 3.2 缩进

推荐每层使用两个空格：

```lmnl
BAR 1:
  Piano:
    - @1.0 NOTE C4 1.0
```

解析器应容忍一致的空格或 Tab，但 LLM 不应该混用缩进方式。缩进表达层级，错误缩进会降低可读性，并可能被某些实现判为无效。

### 3.3 空格

事件的主要词元之间至少保留一个空格：

```lmnl
- @1.0 NOTE C4 1.0 dyn=mf
```

和弦或列表的逗号后可以有空格，但推荐不留空格以减少 Token：

```lmnl
[C4,E4,G4]
```

不要在 `@` 与数字之间插入空格。写 `@1.0`，不要写 `@ 1.0`。

### 3.4 数字

拍位和时值采用十进制文本。推荐显式保留小数形式：

```text
1.0  0.5  0.25  2.0  3.5
```

不要使用分数文本如 `1/2` 表示时值；不要使用音乐符号如 `♩`；不要写计算表达式如 `1.0/3`。

### 3.5 字符串

标题、和声标签和标记文本使用双引号：

```lmnl
title: "Night Walk"
HARMONY: "C#m7(b5)"
- @1.0 MARK "Verse A"
```

### 3.6 注释

`#` 后直到本行末尾的内容是注释：

```lmnl
- @1.0 NOTE C4 1.0  # 主旋律起点
```

注释不产生音乐事件。生成正式乐曲时应少用注释，除非用户要求分析性标注。

### 3.7 空行

空行可以自由添加。推荐用空行分隔 `META`、`TRACKS`、`DRUM_MAP` 和各 `BAR`，不要在同一个事件内部换行。

---

## 4. 文档结构详解

## 4.1 META：全局曲目信息

标准格式：

```lmnl
META:
  title: "Night Walk"
  bpm: 92
  key: D_minor
  sig: 4/4
```

| 字段 | 数据形状 | 含义 | 默认值 |
| --- | --- | --- | --- |
| `title` | 双引号字符串 | 曲名 | `"Untitled"` |
| `bpm` | 正数 | 每分钟四分音符数 | `120` |
| `key` | 调性标识 | 全局参考调性 | `C_major` |
| `sig` | `分子/分母` | 全局拍号 | `4/4` |

调性常写为：

```text
C_major  G_major  D_major  F_major
A_minor  E_minor  D_minor  C_minor
```

`key` 是参考调性，不会禁止使用调外音。不要因为 `key: C_major` 就判定所有升降音非法。

`bpm` 表示四分音符 BPM。即使拍号是 `6/8`，LMNL 的时值单位仍然是四分音符，不自动改成附点四分音符。

## 4.2 TRACKS：音轨声明

格式：

```lmnl
TRACKS:
  - id: Lead | type: pitched | program: 80 | channel: 1
  - id: Bass | type: pitched | program: 32
  - id: Drums | type: percussion
```

每行声明一条音轨。属性使用竖线 `|` 分隔。

| 属性 | 必需 | 范围或选项 | 含义 |
| --- | --- | --- | --- |
| `id` | 是 | 文档内唯一文本 ID | 小节中引用音轨的精确名称 |
| `type` | 是 | `pitched` 或 `percussion` | 有音高乐器或打击乐 |
| `program` | 否 | MIDI Program `0..127` | GM 音色编号，默认 `0` |
| `channel` | 否 | 逻辑 MIDI 通道 `1..256` | 输出通道；通常交给转换器分配 |

规则：

- 每个 `id` 必须唯一；
- 后文引用时必须保持大小写完全一致；
- `pitched` 轨主要使用 `NOTE`、`CHORD`、`TUPLET`；
- `percussion` 轨主要使用 `DRUM`；
- 打击乐默认使用每个 MIDI Port 的第 10 通道；`1..16` 是 Port 0，`17..32` 是 Port 1，依此类推；
- 没有 MIDI 输出要求时，可以省略 `program` 和 `channel`；
- 不要为同一乐器在每个小节重新声明音轨。

常见 GM Program 示例仅用于配器参考：

```text
0  Acoustic Grand Piano
4  Electric Piano
24 Nylon Guitar
32 Acoustic Bass
33 Electric Bass
40 Violin
48 String Ensemble
56 Trumpet
65 Alto Sax
73 Flute
80 Square Lead
81 Saw Lead
```

Program 是 `0..127` 编号。不要在 LMNL 中写乐器名称代替数字，除非未来扩展明确允许。

## 4.3 DRUM_MAP：可选鼓名称映射

默认鼓名已经足够时，不要写此区块。需要自定义名字时：

```lmnl
DRUM_MAP:
  shaker: 70
  metal_hit: 88
```

左侧是后文 `DRUM` 事件使用的名称，右侧是 MIDI 音符编号。标准默认名称：

```text
kick snare clap hihat_c hihat_o
tom_low tom_mid tom_high crash ride
```

常见语义：

- `kick`：底鼓；
- `snare`：军鼓；
- `clap`：拍手；
- `hihat_c`：闭合踩镲；
- `hihat_o`：开放踩镲；
- `tom_low` / `tom_mid` / `tom_high`：低、中、高嗵鼓；
- `crash`：强音镲；
- `ride`：叮叮镲。

不要使用未在默认表或 `DRUM_MAP` 中声明的自造名称。

## 4.4 BAR：小节

格式：

```lmnl
BAR 8:
  BPM: 110
  SIG: 3/4
  KEY: G_major
  HARMONY: "D7"
  Piano:
    - @1.0 NOTE D4 1.0
```

正常文档从 `BAR 1` 开始，编号连续递增：`BAR 1`、`BAR 2`、`BAR 3`。编号不连续通常产生警告。

小节可包含：

1. 从本小节开始生效或带 `@拍位` 在小节内生效的 `BPM`；
2. 从本小节开始生效的 `SIG`；
3. 从本小节开始生效或带 `@拍位` 在小节内生效的 `KEY`；
4. 一个或多个 `HARMONY` 标记；
5. 一个或多个音轨事件块。

`BPM`、`SIG`、`KEY` 会持续生效，直到后续再次改变。`BPM @拍位:` 与 `KEY @拍位:` 从指定拍位生效；`SIG` 会建立新小节边界，所以不能带拍位。

推荐的属性顺序是：

```text
BPM → SIG → KEY → HARMONY → 音轨块
```

未在某小节列出的音轨在该小节保持静音，不需要生成空音轨块。

---

## 5. 时间系统：最重要的规则

## 5.1 唯一时间单位

LMNL 中的**事件拍位**与**事件时值**都以四分音符为单位：

| 数值 | 音乐时值 |
| ---: | --- |
| `4.0` | 全音符 |
| `3.0` | 附点二分音符 |
| `2.0` | 二分音符 |
| `1.5` | 附点四分音符 |
| `1.0` | 四分音符 |
| `0.75` | 附点八分音符 |
| `0.5` | 八分音符 |
| `0.25` | 十六分音符 |
| `0.125` | 三十二分音符 |

注意：`@位置` 与“时值”是不同概念。

```lmnl
- @2.5 NOTE G4 1.0
```

含义是：音符在本小节起点之后 `1.5` 个四分音符处开始，持续 `1.0` 个四分音符。

## 5.2 为什么小节从 @1.0 开始

每个小节的时间原点写作 `@1.0`：

```text
@1.0 = 小节起点
@1.5 = 小节起点后 0.5 个四分音符
@2.0 = 小节起点后 1.0 个四分音符
@4.75 = 小节起点后 3.75 个四分音符
```

事件相对小节起点的偏移公式：

```text
偏移 = @位置 - 1.0
```

因此不要把 `@1.0` 误解成“已经过去一个四分音符”。

## 5.3 小节长度

小节长度公式：

```text
小节长度 = 拍号分子 × 4 ÷ 拍号分母
```

| 拍号 | 小节长度 | 合法事件起点 |
| --- | ---: | --- |
| `2/4` | `2.0` | `@1.0 <= 起点 < @3.0` |
| `3/4` | `3.0` | `@1.0 <= 起点 < @4.0` |
| `4/4` | `4.0` | `@1.0 <= 起点 < @5.0` |
| `5/4` | `5.0` | `@1.0 <= 起点 < @6.0` |
| `6/8` | `3.0` | `@1.0 <= 起点 < @4.0` |
| `7/8` | `3.5` | `@1.0 <= 起点 < @4.5` |
| `9/8` | `4.5` | `@1.0 <= 起点 < @5.5` |
| `12/8` | `6.0` | `@1.0 <= 起点 < @7.0` |

事件起点不能等于小节结束边界。例如在 `4/4` 中，`@5.0` 已经属于下一小节，应写到下一小节的 `@1.0`。

## 5.4 结束位置检查

普通音符的局部结束边界：

```text
结束边界 = (@位置 - 1.0) + 时值
```

它应该小于或等于当前小节长度。

例 1，合法：

```lmnl
# 4/4：偏移 3.0 + 时值 1.0 = 4.0
- @4.0 NOTE C4 1.0
```

例 2，越界：

```lmnl
# 4/4：偏移 3.5 + 时值 1.0 = 4.5
- @4.5 NOTE C4 1.0
```

如果确实要跨小节持续，应按第 12 章的 `tie=next` 规则拆分，不要依赖播放器自动裁剪或自动延长。

## 5.5 常用网格

推荐 LLM 优先使用：

```text
.0  .25  .5  .75
```

在 `4/4` 中，十六分音符网格是：

```text
@1.0 @1.25 @1.5 @1.75
@2.0 @2.25 @2.5 @2.75
@3.0 @3.25 @3.5 @3.75
@4.0 @4.25 @4.5 @4.75
```

八分音符网格是：

```text
@1.0 @1.5 @2.0 @2.5 @3.0 @3.5 @4.0 @4.5
```

## 5.6 切分、附点和弱起

这些节奏不需要额外关键字：

```lmnl
- @1.0 NOTE C4 0.75   # 附点八分音符
- @1.75 NOTE E4 0.25  # 十六分音符
- @2.5 NOTE G4 1.0    # 弱拍起音并跨过 @3.0
```

“跨过拍点”和“跨过小节线”不同。前者完全正常；后者应该拆分并使用延音连接。

## 5.7 变拍号时的累计时间

每个小节仍从 `@1.0` 开始，但整曲绝对时间必须累计每个小节当时的实际长度。

例：

```text
BAR 1 为 4/4，长度 4.0
BAR 2 改为 7/8，长度 3.5
BAR 3 沿用 7/8，长度 3.5
```

绝对小节起点是：

```text
BAR 1 = 0.0
BAR 2 = 4.0
BAR 3 = 7.5
BAR 4 = 11.0
```

不要用 `(小节编号 - 1) × 当前小节长度` 计算变拍作品的绝对位置。

---

## 6. 和声标记 HARMONY

一小节只有一个和声时：

```lmnl
HARMONY: "C"
```

等价于：

```lmnl
HARMONY @1.0: "C"
```

一小节内发生和声变化：

```lmnl
HARMONY @1.0: "Cmaj7"
HARMONY @3.0: "G7"
```

每个和声标记从自己的拍位持续到下一个和声标记，或持续到小节结束。

`HARMONY` 是分析和创作提示，不强制限制音符。经过音、倚音、调外和弦音都可以存在。校验器最多应该对明显不一致发出警告，不应静默修改音高。

推荐和弦标签使用常见文本：

```text
C Cm C7 Cmaj7 Cm7 C6 Csus4 Cadd9
F# Bb Bdim Bm7b5 Caug
Dm/F G7/B N.C.
```

LMNL 核心没有规定和弦标签解析语法，因此标签本质上是字符串。不要假设播放器一定会根据 `HARMONY` 自动发声；真正的声音必须由音轨事件产生。

---

## 7. 事件通用结构

所有事件采用同一个外形：

```text
- @位置 事件类型 主要内容 [可选参数...]
```

例：

```lmnl
- @2.5 NOTE Bb4 0.5 dyn=mf art=staccato voice=1
```

事件必须位于某个 `BAR` 的某个音轨块下。不要把事件直接放在 `BAR` 下，也不要把 `HARMONY` 放进音轨块。

同一音轨内事件应该按 `@位置` 升序排列。相同拍位允许多个事件，用于复调或不同长度的同时起音。

核心事件类型：

```text
NOTE CHORD REST DRUM TUPLET CC BEND PROGRAM MARK
```

不要创造 `NOTES`、`PAUSE`、`TEMPO`、`VELOCITY`、`PROGRAM_CHANGE` 等未定义事件名称。

---

## 8. NOTE：单音符

语法：

```text
- @位置 NOTE 音高 时值 [参数...]
```

示例：

```lmnl
- @1.0 NOTE C4 1.0
- @2.0 NOTE F#4 0.5 dyn=90
- @2.5 NOTE Bb4 0.5 dyn=mf art=staccato
```

## 8.1 科学音高记法

格式：

```text
音名字母 + 可选升降号 + 八度数字
```

合法示例：

```text
C4 F#3 Bb5 G2 C#6 Eb4
```

常用 MIDI 对应：

| 音名 | MIDI |
| --- | ---: |
| `C0` | 12 |
| `C1` | 24 |
| `C2` | 36 |
| `C3` | 48 |
| `C4` | 60 |
| `A4` | 69 |
| `C5` | 72 |
| `C6` | 84 |

`C4` 是中央 C。升号 `#` 升一个半音，降号 `b` 降一个半音。

也允许直接写 MIDI 音高 `0..127`：

```lmnl
- @1.0 NOTE 60 1.0
```

同一作品推荐统一使用音名，除非任务是精确转换 MIDI 数据。

## 8.2 时值

`NOTE` 后的第二个主要参数是持续时间，必须为正数：

```lmnl
- @1.0 NOTE C4 2.0
```

它不是结束拍位。上例从 `@1.0` 开始持续 `2.0`，在 `@3.0` 边界结束。

## 8.3 重复音与重叠音

同音高连续重复时，应让前一个事件在后一个起点或之前结束，除非确实需要重叠：

```lmnl
- @1.0 NOTE C4 0.5
- @1.5 NOTE C4 0.5
```

同一声部中意外重叠通常是警告。和弦应使用 `CHORD`，独立声部应使用不同 `voice`。

---

## 9. CHORD：同起同止和弦

语法：

```text
- @位置 CHORD [音高,音高,...] 时值 [参数...]
```

示例：

```lmnl
- @1.0 CHORD [C4,E4,G4,B4] 2.0 dyn=mf
```

方括号内所有音：

- 同时开始；
- 使用相同的持续时间；
- 共享事件参数，如 `dyn`、`art`、`voice`、`tie`。

列表至少应该包含两个音。单音请用 `NOTE`。

如果各音时值不同，必须拆成多个相同拍位的 `NOTE`：

```lmnl
- @1.0 NOTE C4 4.0
- @1.0 NOTE E4 2.0
- @1.0 NOTE G4 1.0
```

不要发明以下写法：

```text
# 错误示意
CHORD [C4:4.0,E4:2.0,G4:1.0]
CHORD C4 E4 G4 2.0
```

和弦音推荐从低到高排列，便于阅读和稳定比较。

---

## 10. REST：显式休止

语法：

```text
- @位置 REST 时值 [参数...]
```

示例：

```lmnl
- @3.0 REST 1.0
```

没有事件的时间天然是静音，所以 `REST` 不参与声音生成。它主要用于：

- 明确某个声部的节奏结构；
- 让节奏完整性检查知道留白是有意的；
- 为基础乐谱转换提供休止信息；
- 在多声部中说明某一声部何时不发声。

如果只是稀疏配器，不必填满所有空白。不要机械地在每个无声区生成 `REST`。

---

## 11. DRUM：打击乐

语法：

```text
- @位置 DRUM 鼓名 [可选时值] [参数...]
- @位置 DRUM [鼓名,鼓名,...] [可选时值] [参数...]
```

示例：

```lmnl
- @1.0 DRUM kick
- @2.0 DRUM snare dyn=f
- @3.0 DRUM [kick,hihat_c]
- @4.0 DRUM crash 1.0 dyn=ff
```

省略时值时，默认持续 `0.25`。

方括号表示多个打击乐器同时触发：

```lmnl
- @1.0 DRUM [kick,hihat_c,crash] dyn=f
```

鼓的声音通常是短促触发。鼓尾音不参与“声部是否填满小节”的节奏检查。

持续镲、锣或打击乐音效跨越小节线时，仍须在小节线处拆分。前一段添加 `tie=next`，下一小节使用相同音轨、`voice` 和鼓名继续；解析器会把这些片段还原为一个持续事件。

推荐的基础 4/4 鼓型：

```lmnl
Drums:
  - @1.0 DRUM [kick,hihat_c] dyn=mf
  - @1.5 DRUM hihat_c dyn=mp
  - @2.0 DRUM [snare,hihat_c] dyn=mf
  - @2.5 DRUM hihat_c dyn=mp
  - @3.0 DRUM [kick,hihat_c] dyn=mf
  - @3.5 DRUM hihat_c dyn=mp
  - @4.0 DRUM [snare,hihat_c] dyn=mf
  - @4.5 DRUM hihat_o dyn=mp
```

---

## 12. TUPLET：均匀连音

语法：

```text
- @位置 TUPLET 左数:右数 [音高列表] 总时值 [参数...]
```

三连音示例：

```lmnl
- @1.0 TUPLET 3:2 [C4,D4,E4] 1.0
```

精确含义：

- 列表中有 3 个音；
- 3 个音均匀排列；
- 整组从 `@1.0` 开始；
- 整组总长度为 `1.0`；
- 每个音的逻辑分配长度为 `1.0 / 3`；
- `3:2` 是音乐上的三连音标记，不是让总时值再乘 `2/3`。

列表数量应该等于比例左侧数字：

```lmnl
- @1.0 TUPLET 5:4 [C4,D4,E4,F4,G4] 1.0
```

时间检查使用**总时值**，不是列表长度乘总时值：

```text
结束边界 = (@位置 - 1.0) + 总时值
```

如果连音内部需要不同力度、不同音长、和弦或休止，不要创造嵌套列表，改用普通事件明确书写。对于三连音，优先保留 `TUPLET`，不要反复写近似值 `0.333333`，以免累计误差。

---

## 13. CC：MIDI 控制器

语法：

```text
- @位置 CC 控制器编号 值
```

示例：

```lmnl
- @1.0 CC 64 127
- @3.0 CC 64 0
```

范围：

- 控制器编号：`0..127`；
- 控制器值：`0..127`。

常见控制器：

| CC | 常见意义 |
| ---: | --- |
| `1` | Modulation |
| `7` | Channel Volume |
| `10` | Pan |
| `11` | Expression |
| `64` | Sustain Pedal；`>=64` 通常为开，`<64` 为关 |

延音踏板示例：

```lmnl
Piano:
  - @1.0 CC 64 127
  - @1.0 CHORD [C3,E3,G3,C4] 2.0
  - @3.0 CHORD [F3,A3,C4] 1.5
  - @4.75 CC 64 0
```

连续变化使用多个离散 CC 点。不要发明曲线语法。CC 不参与声部填满判断。

---

## 14. BEND：弯音

语法：

```text
- @位置 BEND 值
```

示例：

```lmnl
- @1.0 BEND 0
- @2.0 BEND 2048
- @3.0 BEND -2048
- @4.0 BEND 0
```

范围：`-8192..8191`，`0` 表示居中。

注意：

- 数值表示 Pitch Bend 数据，不直接等于 cents；
- 实际弯音音程取决于播放器或乐器的 Bend Range；
- 一段弯音结束后推荐显式回到 `0`；
- 连续滑音可用多个 `BEND` 点近似；
- `BEND` 不参与声部填满判断。

---

## 14.1 PROGRAM：带时间位置的音色切换

语法：

```text
- @位置 PROGRAM 音色编号
```

示例：

```lmnl
- @1.0 PROGRAM 40
- @3.5 PROGRAM 73
```

范围为 `0..127`。`PROGRAM` 从指定拍位开始改变所在逻辑通道的音色，主要用于忠实转换在演奏中途切换音色的 MIDI。固定音色仍写在 TRACKS 的 `program` 属性中。`PROGRAM` 不产生音符，也不参与声部填满判断；共享同一通道的轨道会共享其状态。

---

## 15. MARK：标记与演奏文字

语法：

```text
- @位置 MARK "文本"
```

示例：

```lmnl
- @1.0 MARK "Verse"
- @3.0 MARK "pizzicato"
```

`MARK` 统一表示：

- 段落名；
- 排练标记；
- 演奏提示；
- 结构说明。

显示方式由渲染器决定。`MARK` 不产生声音，也不参与节奏完整性检查。

---

## 16. 可选参数

参数统一写成 `名称=值`，以空格分隔，顺序不限：

```lmnl
- @1.0 NOTE C4 1.0 dyn=mf art=accent voice=1 tie=next
```

标准参数：

| 参数 | 值 | 含义 |
| --- | --- | --- |
| `dyn` | 力度名或 `1..127` | MIDI Velocity / 动态强度 |
| `art` | 演奏法名称 | 演奏方式提示 |
| `voice` | 正整数声部号 | 同一音轨中的独立声部 |
| `tie` | `next` | 连接下一小节的同音高事件 |

不要使用逗号分隔参数，不要写成函数：

```text
# 错误示意
dyn: mf
dyn(mf)
dyn=mf,art=accent
```

## 16.1 dyn：力度

力度名称从弱到强：

```text
ppp pp p mp mf f ff fff
```

也可以直接写 MIDI Velocity：

```lmnl
- @1.0 NOTE C4 1.0 dyn=96
```

数字范围按 MIDI 为 `0..127`，但发声音符推荐使用 `1..127`；`0` 在 MIDI Note On 中常等价于 Note Off，因此不适合作为正常音符力度。

未写 `dyn` 时由实现使用默认力度。为了让音乐有表现力，应该按乐句层次使用少量变化，但不要给每个音随机分配毫无规律的力度。

## 16.2 art：演奏法

常用值：

```text
staccato tenuto accent marcato fermata
```

语义：

- `staccato`：断奏；
- `tenuto`：保持充分时值；
- `accent`：重音；
- `marcato`：更明显、更强调的奏法；
- `fermata`：延长或停顿提示。

具体声音实现由播放器决定。`art` 是语义提示，不应被用来代替正确时值。例如需要短音时，仍应给出合理时值。

## 16.3 voice：独立声部

默认所有事件属于声部 1。只有同一音轨存在独立旋律线或节奏层时才写 `voice`：

```lmnl
Piano:
  - @1.0 NOTE C5 1.0 voice=1
  - @2.0 NOTE D5 1.0 voice=1
  - @1.0 NOTE C3 2.0 voice=2
```

检查节奏时每个 `voice` 独立处理。不能把同一轨道中所有音符时值简单相加，因为：

- 和弦内多个音同时发生；
- 不同声部可以重叠；
- 同声部也可能有有意留白。

同一条逻辑旋律必须在相邻事件中保持相同的 `voice` 编号。

## 16.4 tie=next：跨小节延音

跨小节的音符或持续打击乐应在小节线处拆开：

```lmnl
BAR 1:
  Piano:
    - @4.0 NOTE C4 1.0 tie=next

BAR 2:
  Piano:
    - @1.0 NOTE C4 2.0
```

连接条件：

1. 下一事件位于下一小节；
2. 音轨相同；
3. `voice` 相同，省略时均视为声部 1；
4. 事件类型与音高相同；对 `DRUM` 来说即鼓名映射到相同 MIDI 音高；
5. 下一小节中它是该音轨、该声部的第一个同音高事件。

跨越多个小节时，中间段继续写 `tie=next`：

```lmnl
BAR 1:
  Strings:
    - @4.0 NOTE G4 1.0 tie=next
BAR 2:
  Strings:
    - @1.0 NOTE G4 4.0 tie=next
BAR 3:
  Strings:
    - @1.0 NOTE G4 2.0
```

不要让一个事件直接用超过小节长度的时值跨越多个小节。

`DRUM` 的连接方式相同，适合持续镲、锣和长尾音效：

```lmnl
BAR 1:
  Drums:
    - @4.0 DRUM crash 1.0 tie=next
BAR 2:
  Drums:
    - @1.0 DRUM crash 2.0
```

---

## 17. 微音高

可在普通音高后添加 cents 偏移：

```lmnl
- @1.0 NOTE C4+50c 1.0
- @2.0 NOTE D4-25c 1.0
```

含义：

- `C4+50c`：C4 上方 50 cents；
- `D4-25c`：D4 下方 25 cents；
- 100 cents 等于十二平均律的一个半音。

微音高是可选能力。除非用户明确要求微分音、蓝调音准、非十二平均律或精细音高偏移，否则不要使用。

规范只明确展示了 `NOTE` 的微音高写法。若目标实现没有声明支持，不要擅自在 `CHORD` 或 `TUPLET` 列表中使用 cents 后缀。

---

## 18. BPM、SIG 和 KEY 的变化

在小节顶层写：

```lmnl
BAR 5:
  BPM: 132
  SIG: 3/4
  KEY: E_minor
  HARMONY: "Em"
```

三者从当前小节起持续生效。

### 18.1 变速

小节起点变速：

```lmnl
BAR 8:
  BPM: 84
```

小节内部需要精确变速时写明拍位：

```lmnl
BAR 8:
  BPM @2.5: 82
  BPM @3.5: 80
```

位置与普通事件相同，以四分音符为单位，合法范围是 `@1.0` 到小于小节末端。连续的 `BPM @拍位:` 可表达 MIDI 导入的渐慢或渐快阶梯。

### 18.2 变拍

```lmnl
BAR 3:
  SIG: 7/8
```

从 BAR 3 开始，每小节长度变为 `7 × 4 ÷ 8 = 3.5`，直到下一次 `SIG`。

### 18.3 转调

```lmnl
BAR 9:
  KEY: G_major
```

小节内部的调性标记写作 `KEY @3.0: G_major`。`SIG` 不支持 `@拍位`；拍号改变时应从新的 `BAR` 开始。

`KEY` 是参考信息，不会自动移调已有或后续音符。生成模型必须自己选择符合新调性的音符。

---

## 19. 形式化语法轮廓

以下是用于帮助模型理解形状的近似文法。最终以文字规则和规范示例为准：

```text
DOCUMENT      := META_BLOCK TRACKS_BLOCK [DRUM_MAP_BLOCK] BAR_BLOCK+

META_BLOCK    := "META:" NEWLINE META_FIELD+
META_FIELD    := "title:" STRING
               | "bpm:" NUMBER
               | "key:" KEY_NAME
               | "sig:" INTEGER "/" INTEGER

TRACKS_BLOCK  := "TRACKS:" NEWLINE TRACK_DECL+
TRACK_DECL    := "- id:" TRACK_ID "| type:" TRACK_TYPE
                 ["| program:" MIDI_7BIT] ["| channel:" INTEGER]
TRACK_TYPE    := "pitched" | "percussion"

DRUM_MAP_BLOCK:= "DRUM_MAP:" NEWLINE DRUM_MAPPING+
DRUM_MAPPING  := DRUM_NAME ":" MIDI_7BIT

BAR_BLOCK     := "BAR" INTEGER ":" NEWLINE BAR_ITEM+
BAR_ITEM      := "BPM" ["@" POSITION] ":" NUMBER
               | "SIG:" INTEGER "/" INTEGER
               | "KEY" ["@" POSITION] ":" KEY_NAME
               | HARMONY
               | TRACK_EVENT_BLOCK

HARMONY       := "HARMONY" ["@" POSITION] ":" STRING
TRACK_EVENT_BLOCK := TRACK_ID ":" NEWLINE EVENT+

EVENT         := "-" "@" POSITION EVENT_BODY PARAMETER*
EVENT_BODY    := "NOTE" PITCH DURATION
               | "CHORD" "[" PITCH_LIST "]" DURATION
               | "REST" DURATION
               | "DRUM" DRUM_ITEM [DURATION]
               | "TUPLET" INTEGER ":" INTEGER "[" PITCH_LIST "]" DURATION
               | "CC" MIDI_7BIT MIDI_7BIT
               | "BEND" BEND_VALUE
               | "PROGRAM" MIDI_7BIT
               | "MARK" STRING

PARAMETER     := "dyn=" DYNAMIC
               | "art=" ARTICULATION
               | "voice=" POSITIVE_INTEGER
               | "tie=next"

POSITION      := DECIMAL
DURATION      := POSITIVE_DECIMAL
PITCH         := SCIENTIFIC_PITCH | MIDI_7BIT | MICROTONAL_PITCH
PITCH_LIST    := PITCH ("," PITCH)+
DRUM_ITEM     := DRUM_NAME | "[" DRUM_NAME ("," DRUM_NAME)+ "]"
MIDI_7BIT     := INTEGER in 0..127
BEND_VALUE    := INTEGER in -8192..8191
```

---

## 20. 错误、警告与不得自动修复的行为

## 20.1 必须视为错误

- 无法识别事件类型；
- 音高格式无效；
- 拍号格式无效；
- 必须为数字的字段不是数字；
- 引用了未声明音轨；
- 事件起点位于小节范围之外；
- MIDI 范围参数越界；
- 音轨 ID 重复或引用大小写错误；
- 必需的事件内容缺失。

错误示例：

```lmnl
- @1.0 NOTES C4 1.0       # NOTES 未定义
- @1.0 NOTE H4 1.0        # H 不是音名
- @5.0 NOTE C4 1.0        # 在 4/4 小节中起点越界
- @1.0 CC 200 0           # CC 编号越界
- @1.0 BEND 9000          # BEND 越界
```

## 20.2 默认视为警告

- 小节编号不连续；
- 同一声部意外重叠；
- 音符超过小节且没有延音说明；
- `HARMONY` 与实际音符明显不一致；
- 声部没有用事件或休止覆盖完整小节。

音乐允许留白，因此“不满一小节”通常只是警告。

## 20.3 禁止静默修复

解析器和 LLM 都不应该悄悄：

- 改变音高；
- 移动拍位；
- 裁剪时值；
- 自动补休止；
- 自动量化；
- 把越界事件移入下一小节。

如果用户要求修复，应明确修改具体错误，并保持其他小节不变。

---

## 21. 节奏检查算法

对每个小节执行以下步骤：

1. 根据当前生效的 `SIG` 计算小节长度 `L`；
2. 对每个事件计算局部偏移 `S = @位置 - 1.0`；
3. 检查 `0 <= S < L`；
4. 对有时值的事件计算 `E = S + 时值`；
5. 普通 `NOTE`、`CHORD`、`REST`、整组 `TUPLET` 应满足 `E <= L`；
6. 若需要跨小节，按小节线拆分并使用 `tie=next`；
7. 对每条音轨的每个 `voice` 分别检查意外重叠；
8. `CHORD` 只算一个时间区间，不能按音数重复累加；
9. `CC`、`BEND`、`PROGRAM`、`MARK` 和鼓尾音不参与填满判断；
10. 空白可以存在，不要仅因总时值小于小节长度就强行补事件。

### 21.1 不能使用“时值总和等于小节长度”

以下钢琴轨在一个 4/4 小节中是合法复调：

```lmnl
Piano:
  - @1.0 NOTE C5 4.0 voice=1
  - @1.0 CHORD [C3,G3] 4.0 voice=2
```

如果简单相加会得到 `8.0`，但两个声部是同时进行的，实际小节长度仍是 `4.0`。

### 21.2 区间检查示例

```lmnl
Lead:
  - @1.0 NOTE C4 0.75
  - @1.75 NOTE E4 0.25
  - @2.5 NOTE G4 1.0
```

区间分别为：

```text
[0.0, 0.75)
[0.75, 1.0)
[1.5, 2.5)
```

它们之间可以有空白。只需检查区间是否合法，而不是强求连续。

---

## 22. MIDI 换算

设 PPQ 为每四分音符 Tick 数，常用值为 480。

事件起点：

```text
tick = 小节绝对起始 tick + (@位置 - 1.0) × PPQ
```

事件时值：

```text
duration_tick = 时值 × PPQ
```

以 PPQ 480 为例：

| LMNL 值 | Tick |
| ---: | ---: |
| `0.25` | 120 |
| `0.5` | 240 |
| `0.75` | 360 |
| `1.0` | 480 |
| `2.0` | 960 |
| `3.5` | 1680 |

逻辑通道换算为标准 MIDI Port 与物理通道：

```text
port = floor((channel - 1) / 16)
physical_channel = (channel - 1) mod 16
```

因此 `channel: 17` 表示 Port 1 的物理通道 1。`PROGRAM` 与 CC、BEND 一样使用事件拍位换算为 Tick，并作用于所在逻辑通道。
| `4.0` | 1920 |

例：4/4 的 BAR 3 从绝对 tick 3840 开始，事件 `@2.5`：

```text
3840 + (2.5 - 1.0) × 480 = 4560
```

拍号分母不会改变这个公式，因为 LMNL 始终使用四分音符单位。

TUPLET 在转 Tick 时应按总时值统一分配，最后一个事件吸收舍入余数，避免整组长度漂移。

---

## 23. 面向 LLM 的标准作曲流程

## 23.1 第一步：解析用户要求

先在内部确定：

- 曲风；
- 情绪；
- BPM；
- 调性；
- 拍号；
- 长度或小节数；
- 配器；
- 段落结构；
- 复杂度；
- 是否需要鼓、复调、变拍或控制器。

用户没有指定时，使用保守默认：

```text
4/4，8 或 16 小节，单一 BPM，常见大小调，3 到 5 条音轨
```

## 23.2 第二步：先写 META 和 TRACKS

在写任何音符之前固定曲目骨架：

```lmnl
META:
  title: "Generated Piece"
  bpm: 100
  key: A_minor
  sig: 4/4

TRACKS:
  - id: Lead | type: pitched | program: 73
  - id: Piano | type: pitched | program: 0
  - id: Bass | type: pitched | program: 32
  - id: Drums | type: percussion
```

确定后不要在后文改变音轨拼写。

## 23.3 第三步：规划段落与和声

先生成小节级计划，不要立刻填音符。例如：

```text
BAR 1 C
BAR 2 Am7
BAR 3 Fmaj7
BAR 4 G7
BAR 5 C
BAR 6 Fmaj7
BAR 7 G7
BAR 8 C
```

和声进行应该有方向感和终止感。短曲末尾通常回到主和弦或形成明确悬念。

## 23.4 第四步：按音轨功能生成

推荐顺序：

1. 低音：确定和声根基；
2. 和声乐器：确定和弦配置；
3. 鼓：确定律动网格；
4. 主旋律：在既定和声与节奏上塑形；
5. 控制器和演奏法：最后添加。

也可以先写旋律，但必须确保后续和声与其协调。

## 23.5 第五步：逐小节完成

对每个 BAR：

1. 写 `HARMONY`；
2. 写本小节需要发声的音轨块；
3. 每个音轨事件按拍位排序；
4. 立即检查最后一个事件的结束边界；
5. 再进入下一小节。

不要先生成整首单一音轨，再依赖事后大规模对齐。逐小节生成更稳定。

## 23.6 第六步：全局音乐检查

检查：

- 旋律是否有重复动机而非随机音列；
- 旋律音域是否适合乐器；
- 低音是否支持和声；
- 和弦是否过密或音区冲突；
- 鼓是否与重拍、切分和段落变化配合；
- 力度是否体现句法；
- 段落之间是否有变化；
- 结尾是否完整。

## 23.7 第七步：语法与时间检查

最后执行第 29 章的完整清单。只修复被发现的问题，不随意重写已经正确的音乐。

---

## 24. 配器与音域建议

以下是创作建议，不是语法限制：

| 角色 | 建议音域 | 典型功能 |
| --- | --- | --- |
| Lead | `C4..C6` | 主旋律 |
| Piano 右手 | `C4..C6` | 旋律、分解和弦 |
| Piano 左手 | `C2..C4` | 低音、和声支撑 |
| Bass | `E1..C4` | 根音、经过音、律动 |
| Strings | `C3..C6` | 长音、铺底、对位 |
| Flute | `C4..C7` | 明亮旋律 |
| Drums | 鼓名 | 节奏与段落强调 |

避免长期让 Bass 与 Piano 左手在同一低音区密集叠置。和弦低音区应减少紧密二度，防止浑浊。

---

## 25. 音乐生成策略

## 25.1 旋律

推荐：

- 先建立 1 到 2 小节动机；
- 用重复、移位、节奏变化和结尾变化发展动机；
- 强拍优先使用和弦音；
- 弱拍可使用经过音和邻音；
- 大跳后通常反向级进回收；
- 乐句结尾使用较长时值或休止；
- 不要每个音都随机改变力度和演奏法。

## 25.2 和弦

推荐：

- 保持共同音；
- 相邻和弦尽量使用平滑声部进行；
- 低音与和弦不要全部拥挤在同一八度；
- `CHORD` 中音高从低到高排列；
- 需要独立持续时间时拆成 `NOTE`。

## 25.3 低音

基础写法：

```lmnl
Bass:
  - @1.0 NOTE C2 2.0 dyn=mf
  - @3.0 NOTE G2 2.0
```

可以使用根音、五度、经过音和八度变化。低音节奏应与底鼓形成关系，但不必完全重合。

## 25.4 鼓

先建立稳定网格，再在段落末尾增加 Fill。常见 4/4：底鼓在 1、3，军鼓在 2、4，踩镲走八分音符。风格不同可以切分，但应保持可感知的重拍层次。

## 25.5 力度

将力度设计成乐句层次：

```text
开头 mp → 发展 mf → 高潮 f → 结尾 mf 或 p
```

重音可用 `art=accent` 或更高 `dyn`，但不要在所有音上都写 `accent`。

---

## 26. 常见节奏模板

### 26.1 四分音符旋律，4/4

```lmnl
Lead:
  - @1.0 NOTE C4 1.0
  - @2.0 NOTE D4 1.0
  - @3.0 NOTE E4 1.0
  - @4.0 NOTE G4 1.0
```

### 26.2 八分音符旋律，4/4

```lmnl
Lead:
  - @1.0 NOTE C4 0.5
  - @1.5 NOTE D4 0.5
  - @2.0 NOTE E4 0.5
  - @2.5 NOTE G4 0.5
  - @3.0 NOTE A4 0.5
  - @3.5 NOTE G4 0.5
  - @4.0 NOTE E4 0.5
  - @4.5 NOTE D4 0.5
```

### 26.3 切分

```lmnl
Lead:
  - @1.0 NOTE C4 0.75
  - @1.75 NOTE E4 0.25 art=accent
  - @2.5 NOTE G4 1.0
  - @3.5 NOTE A4 0.5
  - @4.0 NOTE G4 1.0
```

### 26.4 6/8

`6/8` 小节总长是 `3.0`：

```lmnl
BAR 1:
  SIG: 6/8
  HARMONY: "Am"
  Lead:
    - @1.0 NOTE A4 0.5
    - @1.5 NOTE C5 0.5
    - @2.0 NOTE E5 0.5
    - @2.5 NOTE C5 0.5
    - @3.0 NOTE B4 0.5
    - @3.5 NOTE G4 0.5
```

合法起点小于 `@4.0`，最后一个八分音符从 `@3.5` 到小节结束。

### 26.5 7/8，分组 2+2+3

`7/8` 总长是 `3.5`：

```lmnl
BAR 1:
  SIG: 7/8
  HARMONY: "Em"
  Bass:
    - @1.0 NOTE E2 1.0 art=accent
    - @2.0 NOTE B2 1.0 art=accent
    - @3.0 NOTE E3 1.5 art=accent
```

### 26.6 三连音

```lmnl
Lead:
  - @1.0 TUPLET 3:2 [C4,D4,E4] 1.0
  - @2.0 TUPLET 3:2 [G4,E4,D4] 1.0
```

---

## 27. 常见错误与修复

### 27.1 把每小节起点写成 @0.0

错误：

```lmnl
- @0.0 NOTE C4 1.0
```

正确：

```lmnl
- @1.0 NOTE C4 1.0
```

### 27.2 在 4/4 中使用 @5.0

错误：

```lmnl
- @5.0 NOTE C4 1.0
```

修复：放入下一小节的 `@1.0`。

### 27.3 把结束位置当成时值

错误意图：“从 @3.0 演奏到 @4.0”，却写：

```lmnl
- @3.0 NOTE C4 4.0
```

正确时值是 `1.0`：

```lmnl
- @3.0 NOTE C4 1.0
```

### 27.4 6/8 仍按 6.0 长度生成

错误原因：把八分音符拍数直接当成四分音符单位。正确长度：

```text
6 × 4 ÷ 8 = 3.0
```

### 27.5 引用未声明音轨

如果声明 `Piano`，不要写 `Keys:`。要么改回 `Piano:`，要么在 `TRACKS` 中新增 `Keys`。

### 27.6 用 CHORD 表示不同音长

拆成相同拍位的多个 `NOTE`，见第 9 章。

### 27.7 用小数近似三连音

不要反复写 `0.333`。使用：

```lmnl
- @1.0 TUPLET 3:2 [C4,D4,E4] 1.0
```

### 27.8 让音符无说明地跨小节

在小节线拆分，并在前一段写 `tie=next`。

### 27.9 参数格式错误

正确：

```lmnl
dyn=mf art=staccato voice=2 tie=next
```

### 27.10 HARMONY 代替真实和弦

`HARMONY: "C"` 不发声。必须在 Piano、Guitar 等音轨中加入 `CHORD` 或 `NOTE`。

### 27.11 把鼓组写成普通和弦

优先使用：

```lmnl
- @1.0 DRUM [kick,hihat_c]
```

而不是在打击乐轨写音名和弦。

### 27.12 静默量化用户给定节奏

不要擅自把 `@1.73` 改为 `@1.75`。若需量化，应作为明确修复动作报告。

---

## 28. 完整基础示例

```lmnl
META:
  title: "Quiet Return"
  bpm: 88
  key: A_minor
  sig: 4/4

TRACKS:
  - id: Lead | type: pitched | program: 73
  - id: Piano | type: pitched | program: 0
  - id: Bass | type: pitched | program: 32
  - id: Drums | type: percussion

BAR 1:
  HARMONY: "Am"
  Lead:
    - @1.0 NOTE E4 1.0 dyn=mp
    - @2.0 NOTE A4 1.0
    - @3.0 NOTE C5 1.0
    - @4.0 NOTE B4 1.0
  Piano:
    - @1.0 CHORD [A2,E3,A3,C4] 4.0 dyn=mp
  Bass:
    - @1.0 NOTE A1 2.0 dyn=mf
    - @3.0 NOTE E2 2.0
  Drums:
    - @1.0 DRUM [kick,hihat_c] dyn=mf
    - @2.0 DRUM [snare,hihat_c]
    - @3.0 DRUM [kick,hihat_c]
    - @4.0 DRUM [snare,hihat_o]

BAR 2:
  HARMONY: "Fmaj7"
  Lead:
    - @1.0 NOTE A4 1.0 dyn=mp
    - @2.0 NOTE G4 1.0
    - @3.0 NOTE E4 2.0
  Piano:
    - @1.0 CHORD [F2,C3,E3,A3] 4.0 dyn=mp
  Bass:
    - @1.0 NOTE F1 2.0 dyn=mf
    - @3.0 NOTE C2 2.0
  Drums:
    - @1.0 DRUM [kick,hihat_c]
    - @2.0 DRUM [snare,hihat_c]
    - @3.0 DRUM [kick,hihat_c]
    - @4.0 DRUM [snare,hihat_o]

BAR 3:
  HARMONY: "G7"
  Lead:
    - @1.0 NOTE D5 1.0 dyn=mf
    - @2.0 NOTE B4 1.0
    - @3.0 NOTE A4 1.0
    - @4.0 NOTE G4 1.0
  Piano:
    - @1.0 CHORD [G2,D3,F3,B3] 4.0 dyn=mf
  Bass:
    - @1.0 NOTE G1 2.0 dyn=mf
    - @3.0 NOTE D2 2.0
  Drums:
    - @1.0 DRUM [kick,hihat_c] dyn=mf
    - @2.0 DRUM [snare,hihat_c]
    - @3.0 DRUM [kick,hihat_c]
    - @4.0 DRUM [snare,hihat_o] dyn=f

BAR 4:
  HARMONY: "Am"
  Lead:
    - @1.0 NOTE E4 1.0 dyn=mf
    - @2.0 NOTE G#4 1.0
    - @3.0 NOTE A4 2.0 dyn=p art=fermata
  Piano:
    - @1.0 CHORD [A2,E3,A3,C4] 4.0 dyn=mp art=fermata
  Bass:
    - @1.0 NOTE A1 4.0 dyn=mf
  Drums:
    - @1.0 DRUM [kick,crash] dyn=f
    - @3.0 DRUM kick dyn=mp
```

---

## 29. 完整高级示例：复调、连音、变拍、延音和控制器

```lmnl
META:
  title: "Changing Steps"
  bpm: 96
  key: A_minor
  sig: 4/4

TRACKS:
  - id: Piano | type: pitched | program: 0
  - id: Bass | type: pitched | program: 32
  - id: Drums | type: percussion

BAR 1:
  HARMONY @1.0: "Am"
  HARMONY @3.0: "G"
  Piano:
    - @1.0 CC 64 127
    - @1.0 NOTE A4 1.0 voice=1 dyn=mf
    - @2.0 NOTE C5 1.0 voice=1
    - @3.0 NOTE E5 2.0 voice=1 tie=next
    - @1.0 CHORD [A2,E3] 2.0 voice=2 dyn=mp
    - @3.0 CHORD [G2,D3] 2.0 voice=2
    - @4.75 CC 64 0
  Bass:
    - @1.0 NOTE A1 2.0 dyn=mf
    - @3.0 NOTE G1 2.0
  Drums:
    - @1.0 DRUM [kick,hihat_c]
    - @1.5 DRUM hihat_c dyn=mp
    - @2.0 DRUM [snare,hihat_c]
    - @2.5 DRUM hihat_c dyn=mp
    - @3.0 DRUM [kick,hihat_c]
    - @3.5 DRUM hihat_c dyn=mp
    - @4.0 DRUM [snare,hihat_o]

BAR 2:
  SIG: 7/8
  HARMONY: "Fmaj7"
  Piano:
    - @1.0 NOTE E5 0.5 voice=1 dyn=mf
    - @1.5 TUPLET 3:2 [F5,E5,C5] 1.0 voice=1
    - @2.5 NOTE A4 2.0 voice=1
    - @1.0 CHORD [F2,C3] 3.5 voice=2 dyn=mp
  Bass:
    - @1.0 NOTE F1 2.0 dyn=mf
    - @3.0 NOTE C2 1.5
  Drums:
    - @1.0 DRUM [kick,hihat_c]
    - @2.0 DRUM hihat_c
    - @2.5 DRUM snare
    - @3.5 DRUM hihat_o

BAR 3:
  BPM: 104
  SIG: 4/4
  KEY: C_major
  HARMONY: "Cmaj7"
  Piano:
    - @1.0 MARK "Bright"
    - @1.0 CHORD [C4,E4,G4,B4] 2.0 voice=1 dyn=f art=accent
    - @3.0 TUPLET 3:2 [G5,E5,D5] 1.0 voice=1
    - @4.0 NOTE C5 1.0 voice=1
    - @1.0 NOTE C3 4.0 voice=2 dyn=mf
  Bass:
    - @1.0 NOTE C2 2.0 dyn=f
    - @3.0 NOTE G2 2.0
  Drums:
    - @1.0 DRUM [kick,crash] dyn=f
    - @2.0 DRUM snare
    - @3.0 DRUM [kick,hihat_c]
    - @4.0 DRUM snare
```

说明：BAR 1 的 `E5` 在小节末结束并以 `tie=next` 连接到 BAR 2 同音高、同轨、同声部的第一个事件。BAR 2 改为 `7/8`，总长 `3.5`。BAR 3 恢复 `4/4`，同时改变 BPM 和调性。

---

## 30. 输出前最终检查清单

生成完整文档后，逐项确认：

### 30.1 结构

- [ ] `META` 在最前；
- [ ] `TRACKS` 在所有 `BAR` 之前；
- [ ] `DRUM_MAP` 若存在，位于 `TRACKS` 之后、`BAR` 之前；
- [ ] 至少有一个 `BAR`；
- [ ] `BAR` 从 1 开始连续编号；
- [ ] 每个音轨 ID 唯一；
- [ ] 小节中的音轨名与声明完全一致。

### 30.2 META 与音轨

- [ ] `title` 使用双引号；
- [ ] `bpm` 是合理正数；
- [ ] `sig` 是有效 `分子/分母`；
- [ ] `type` 仅为 `pitched` 或 `percussion`；
- [ ] Program 在 `0..127`；
- [ ] Channel 在 `1..256`；17 以上确实用于多 Port 或避免通道状态冲突；
- [ ] 打击乐使用 `percussion` 轨。

### 30.3 时间

- [ ] 每个小节都按当时生效的拍号计算长度；
- [ ] 每个事件起点 `>= @1.0` 且小于结束边界；
- [ ] 所有时值为正数；
- [ ] 普通事件不无说明地跨小节；
- [ ] 跨小节音已拆分并使用 `tie=next`；
- [ ] TUPLET 使用总时值进行边界检查；
- [ ] 事件按拍位排序；
- [ ] 没有把时值误写成结束拍位。

### 30.4 事件与参数

- [ ] 事件类型只使用核心关键字；
- [ ] 音高合法且在 `0..127` 范围内；
- [ ] CHORD 列表使用方括号和逗号；
- [ ] TUPLET 列表数量匹配比例左侧数字；
- [ ] 鼓名来自默认表或 `DRUM_MAP`；
- [ ] `dyn` 是标准力度名或合法 Velocity；
- [ ] CC 编号和值均在 `0..127`；
- [ ] BEND 在 `-8192..8191`；
- [ ] PROGRAM 在 `0..127`；
- [ ] 参数全部使用 `名称=值`；
- [ ] 同一逻辑声部的 `voice` 编号一致。

### 30.5 音乐质量

- [ ] 和声进行与段落目标一致；
- [ ] 主旋律有可识别动机；
- [ ] 音域适合相应乐器；
- [ ] 低音支持和声且不过度拥挤；
- [ ] 鼓型稳定，并在段落变化处有所区别；
- [ ] 力度不是无规律随机值；
- [ ] 最后一个小节具有明确结束或有意悬念。

---

## 31. 推荐给 LLM 的任务提示模板

可以将以下内容作为系统提示或任务约束的一部分：

```text
请使用 LMNL v1.0.0-FINAL 创作音乐。

必须遵守：
1. 文档依次包含 META、TRACKS、可选 DRUM_MAP、连续编号的 BAR。
2. 时间统一以四分音符为单位，每个小节从 @1.0 开始。
3. 小节长度 = 拍号分子 × 4 ÷ 拍号分母。
4. 每个事件起点必须在小节范围内，结束不得越过小节；跨小节音符要拆分并使用 tie=next。
5. 小节中的音轨 ID 必须已经在 TRACKS 声明，且大小写一致。
6. 只使用 NOTE、CHORD、REST、DRUM、TUPLET、CC、BEND、PROGRAM、MARK。
7. 同一音轨中的事件按 @位置排序；相同拍位允许多个事件。
8. 三连音使用 TUPLET，不使用近似小数累计。
9. 不静默量化、裁剪或移动事件。
10. 输出前逐小节检查拍位、时值、范围和参数。

只输出 LMNL，不解释，不添加 Markdown 标题。
```

---

## 32. 修复已有 LMNL 时的行为规范

当任务是“修复”而不是“创作”时：

1. 先解析现有结构，不要立即重写；
2. 列出或在内部定位具体错误行与错误类型；
3. 只修改出错事件或受影响的小节；
4. 保持标题、配器、和声、旋律和用户已有格式尽量不变；
5. 不以“更好听”为理由更改未出错音符；
6. 不把警告自动当作错误；
7. 若执行量化、移调、补休止等音乐性修复，必须由用户明确要求；
8. 修复后重新执行完整检查清单。

---

## 33. 使用项目语法检查器

项目提供独立的 LMNL 语法检查程序。LLM 在生成或修复乐曲后，应该调用它，而不是只依靠自己目测。

### 33.1 检查文件

在项目根目录执行：

```bash
npm run check:lmnl -- song.lmnl
```

有效文档输出示例：

```text
检查通过：0 个错误，0 个警告；8 个小节，4 条音轨，81 个事件。
```

出现问题时会给出：

- 文件名；
- 行号与列号；
- 稳定错误码；
- 错误或警告级别；
- 问题说明；
- 原始源码行；
- `^` 指示的具体位置；
- 可执行的修复建议。

示例：

```text
song.lmnl:12:7  错误 E202：事件起点 @5.0 超出 BAR 1 的 4/4 范围。
  12 |     - @5.0 NOTE C4 1.0
     |       ^^^^
  建议：合法起点是 @1.0 到小于 @5.0。
```

### 33.2 让 LLM 读取 JSON

推荐自动化流程使用：

```bash
npm run check:lmnl -- song.lmnl --json
```

也可以从标准输入检查尚未写入文件的文本：

```bash
cat song.lmnl | npm run check:lmnl -- - --json
```

JSON 结构：

```json
{
  "file": "song.lmnl",
  "valid": false,
  "diagnostics": [
    {
      "severity": "error",
      "code": "E202",
      "line": 12,
      "column": 7,
      "endColumn": 10,
      "message": "事件起点 @5.0 超出 BAR 1 的 4/4 范围。",
      "suggestion": "合法起点是 @1.0 到小于 @5.0。",
      "source": "    - @5.0 NOTE C4 1.0"
    }
  ],
  "summary": {
    "errors": 1,
    "warnings": 0,
    "lines": 20,
    "bars": 2,
    "tracks": 1,
    "events": 8
  }
}
```

`valid` 仅在错误数为 0 时为 `true`。警告不会使普通检查失败，因为音乐留白、声部重叠或非核心演奏法有时是有意行为。

### 33.3 严格处理警告

需要发布前完全干净的结果时：

```bash
npm run check:lmnl -- song.lmnl --warnings-as-errors
```

这不会把 JSON 中的 `warning` 改成 `error`，但会让命令返回失败状态。

### 33.4 退出状态

| 状态码 | 含义 |
| ---: | --- |
| `0` | 没有错误；若启用严格警告模式，则也没有警告 |
| `1` | 存在语法/语义错误，或严格模式下存在警告 |
| `2` | 命令用法错误、文件不存在或无法读取 |

### 33.5 LLM 自动检查与修复循环

LLM 应采用以下闭环：

1. 生成 `song.lmnl`；
2. 执行 `npm run check:lmnl -- song.lmnl --json`；
3. 如果 `valid: true`，再评估警告是否符合创作意图；
4. 如果 `valid: false`，按 `line` 和 `column` 定位源码；
5. 根据 `code`、`message` 和 `suggestion` 只修改相关行；
6. 不要改写未被诊断影响的小节；
7. 重新运行检查器；
8. 重复直到错误为 0；
9. 需要严格交付时，再用 `--warnings-as-errors` 检查一次。

同一行可能存在多个独立问题。例如：

```lmnl
- @5.0 NOTE H4 0 dyn=loud
```

检查器会分别报告越界拍位、非法音高、零时值和非法力度。LLM 必须处理该行的全部诊断，不能只修复第一条。

### 33.6 诊断码类别

错误码首字母表示严重性：

```text
E = error，必须修复
W = warning，需要确认创作意图
```

编号大类：

| 范围 | 内容 |
| --- | --- |
| `E001..E099` | 缺失的顶层必要结构 |
| `E101..E119` | 文档顺序、META 和 BAR 标题 |
| `E120..E139` | TRACKS 与 DRUM_MAP |
| `E140..E159` | 小节属性、和声和音轨引用 |
| `E200..E209` | 事件通用结构与拍位 |
| `E210..E289` | 各事件主体和数值范围 |
| `E301..E399` | 音高格式与范围 |
| `E401..E499` | 可选参数 |
| `W5xx` | 声部时间区间和重叠 |

诊断码是定位问题类别的稳定标识；真正修复时仍应同时阅读该条 `message` 与 `suggestion`。

---

## 34. 核心速查表

```text
文档顺序：META → TRACKS → [DRUM_MAP] → BAR 1..N

时间单位：四分音符
小节起点：@1.0
小节长度：分子 × 4 ÷ 分母
结束边界：(@位置 - 1.0) + 时值

NOTE    音高 时值
CHORD   [音高,...] 时值
REST    时值
DRUM    鼓名或[鼓名,...] [时值，默认0.25]
TUPLET  n:m [音高,...] 总时值
CC      编号 值               范围均为0..127
BEND    值                    范围-8192..8191
PROGRAM 音色编号              范围0..127
MARK    "文本"

参数：
dyn=ppp|pp|p|mp|mf|f|ff|fff|1..127
art=staccato|tenuto|accent|marcato|fermata
voice=正整数
tie=next

音高：C4 F#3 Bb5，或 MIDI 0..127
微音高：C4+50c D4-25c
注释：# 到行尾
```

---

## 35. 最终原则

一个高质量 LMNL 输出应该同时满足：

1. **可解析**：结构、关键字、数字和范围有效；
2. **时间正确**：每个事件的起止都能在当前拍号下精确解释；
3. **语义明确**：音轨、声部、力度、和声和标记没有不必要的歧义；
4. **音乐连贯**：动机、和声、低音、节奏和力度互相支持；
5. **不过度复杂**：能用核心事件表达时，不发明语法，不滥用扩展；
6. **便于修复**：事件按小节和拍位组织，错误可以局部定位；
7. **便于转换**：同一逻辑时间线可以稳定映射到播放器和 MIDI。

始终记住最关键的三个公式和规则：

```text
每个小节从 @1.0 开始
小节长度 = 拍号分子 × 4 ÷ 拍号分母
事件结束边界 = (@位置 - 1.0) + 时值
```

掌握这三条，再严格使用文档结构与八种核心事件，LLM 就能够稳定地阅读、创作和修复 LMNL 音乐。
