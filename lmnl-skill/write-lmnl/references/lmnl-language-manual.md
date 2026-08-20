# LMNL 语言手册

LMNL（LLM Music Notation Language）用纯文本记录多轨音乐。它描述播放时间线：某条音轨在什么时间发出什么音，持续多久，使用多大力度，以及速度、拍号、调号和 MIDI 控制怎样变化。谱面的字体、连线和排版不在语言范围内。

本手册对应 LMNL Studio 当前的 v1.0.0-FINAL 语法，以实际解析规则为准。

## 查阅索引

第一次阅读可依次看[文件结构](#从一小节开始)、[文本规则](#文本怎样被读取)、[曲目信息](#meta曲子的起始状态)、[音轨](#tracks音轨和-midi-通道)、[小节](#bar小节中的内容)、[时间](#时间先算起点再算终点)、[事件](#事件)和[参数](#参数复调和跨小节延音)。[语法轮廓](#语法轮廓)集中列出了各部分的组合方式。

## 从一小节开始

先看一份完整但很短的文件：

```lmnl
META:
  title: "One Bar"
  bpm: 120
  key: C_major
  sig: 4/4

TRACKS:
  - id: Piano | type: pitched | program: 0 | channel: 1
  - id: Drums | type: percussion | channel: 10

BAR 1:
  HARMONY: "C"
  Piano:
    - @1.0 CHORD [C4,E4,G4] 2.0 dyn=mf
    - @3.0 NOTE G4 1.0
  Drums:
    - @1.0 DRUM [kick,hihat_c]
    - @2.0 DRUM snare
```

`META` 给出曲子的起始状态，`TRACKS` 声明后文会引用的音轨，`BAR 1` 开始第一小节。`Piano:` 和 `Drums:` 不是新的顶层区块，而是本小节里的音轨标题。标题下面以 `-` 开头的行才是事件。

两个数字最容易混淆。`@3.0` 是事件在本小节中的起点；`NOTE G4 1.0` 末尾的 `1.0` 是时值。所以上例的 G4 从第三拍开始，持续一个四分音符。LMNL 的位置从 `@1.0` 起算，不从 `@0.0` 起算。

一份 LMNL 文档按下面的次序书写：

```text
META:
TRACKS:
DRUM_MAP:     可省略
BAR 1:
BAR 2:
...
```

完整文档包含一个 `META`、一个 `TRACKS`、至少一条有效音轨和至少一个 `BAR`。小节从 1 连续编号。编号本身不占时间：从 `BAR 1` 跳到 `BAR 3` 不会自动插入空白小节，实际时间线中仍然只有两个小节。

## 文本怎样被读取

LMNL 按行解析。LF 和 CRLF 都可以；空行不影响结果。缩进也不决定归属，解析器依靠 `META:`、`BAR 1:`、`Piano:` 之类的标题切换上下文。尽管如此，统一缩进能让音轨层次一眼可见：区块内容缩进两个空格，事件再多两个。

关键字区分大小写。应写 `META`、`BAR`、`NOTE`，不能写 `Meta`、`bar`、`Note`。音轨 ID 同样区分大小写；声明的是 `Piano`，小节里写 `piano:` 会被视为未声明音轨。

`#` 引出行注释：

```lmnl
    - @1.0 NOTE F#4 1.0 # 升 F，不是注释中的 F
```

解析器能区别注释符与音名、调名中的升号，因此 `F#4`、`C#-1`、`G#5+25c` 和 `F#_minor` 不会被截断。双引号内的 `#` 也只是普通文字。

标题、和声标签和 MARK 文本使用半角双引号：

```lmnl
title: "A # Minor Study"
HARMONY: "F#m7"
- @1.0 MARK "Verse"
```

字符串的外层双引号不可省略。当前解析规则没有完整定义反斜杠转义，HARMONY 也不能正确读取转义引号。因此，LMNL 字符串内部不能安全地书写双引号或反斜杠。

一般数字写成非负十进制。`0`、`12`、`1.0`、`2.75` 都有效；`.25`、`1/3`、`1e-3` 和 `+1.0` 不属于严格语法。拍位和时值不能为负。BEND 值是例外，它可以是负整数。

## META：曲子的起始状态

```lmnl
META:
  title: "Night Walk"
  bpm: 92
  key: D_minor
  sig: 6/8
```

`META:` 只出现一次，四个字段也各写一次。省略某项时会使用默认值，但文档不再完整表达自己的起始状态；重复字段以后写的值覆盖前值。

| 字段 | 写法 | 含义 | 省略时 |
| --- | --- | --- | --- |
| `title` | 双引号字符串 | 曲名 | `Untitled` |
| `bpm` | 大于 0 的十进制 | 每分钟四分音符数 | `120` |
| `key` | `C_major`、`F#_minor`、`Bb_major` | 起始调性 | `C_major` |
| `sig` | `4/4`、`6/8`、`7/8` | 起始拍号 | `4/4` |

`bpm` 始终以四分音符计速。即使写的是 6/8，`bpm: 120` 也不会自动改按附点四分音符解释。

调名由大写音名字母、可选的 `#` 或 `b`、下划线和 `major` 或 `minor` 组成。调性供显示和分析使用；它不禁止调外音，也不会移调后面的音符。当前实现会容忍不符合该格式的值，但规范 LMNL 应使用上述调名形式。

拍号分子是正整数，分母限于 `1`、`2`、`4`、`8`、`16`、`32`。分子没有程序规定的上限，不过它仍应表示实际的小节组织。

## TRACKS：音轨和 MIDI 通道

```lmnl
TRACKS:
  - id: Lead | type: pitched | program: 73 | channel: 1
  - id: Bass | type: pitched | program: 32
  - id: Drums | type: percussion | channel: 10
```

每行声明一条音轨，属性之间用 `|` 分隔。属性次序不影响解析，每个属性只能出现一次。

`id` 和 `type` 不可省略。ID 在整份文件内唯一，不能含 `:`、`|` 或 `#`。也不要让 ID 以 `-` 开头：声明行目前能读到这个 ID，但 BAR 中的同名标题会被当作事件行，因而无法引用。ID 可以含空格，例如 `Warm Pad`，引用时写成 `Warm Pad:`。`type` 只有 `pitched` 与 `percussion` 两种。DRUM 应写在 percussion 音轨，NOTE、CHORD 和 TUPLET 应写在 pitched 音轨。

`program` 是从 0 开始的 MIDI Program，范围 `0..127`，省略为 0。有些软音源的界面把同一组音色显示成 1..128，抄写到 LMNL 时要减一。`program` 表示音轨的初始音色；演奏中途换音色用 PROGRAM 事件。percussion 音轨也允许写 program，但常见 GM 鼓组主要由通道决定。

`channel` 是 `1..256` 的逻辑通道。省略时，pitched 音轨使用通道 1，percussion 音轨使用通道 10。前 16 个属于 MIDI Port 0，17..32 属于 Port 1。换算关系如下：

```text
port             = floor((channel - 1) / 16)
端口内通道编号   = (channel - 1) mod 16
```

LMNL 的通道从 1 开始，MIDI 文件内部的通道从 0 开始。LMNL Studio 播放或导出时，percussion 音轨固定使用所选 Port 的第十通道，所以应写 `10、26、42...`；若写成同一 Port 的其他通道，Port 会保留，端口内通道仍改成 10。pitched 音轨若请求端口内通道 10，则会避让到可用的有音高通道。

两条音轨若最终落在同一个逻辑通道，会共用 Program、CC 和 Pitch Bend 状态。需要独立控制时，应使用不同通道。

## DRUM_MAP：自定义鼓名

DRUM 可以直接使用以下内置名称：

| 名称 | MIDI 音高 | 名称 | MIDI 音高 |
| --- | ---: | --- | ---: |
| `kick` | 36 | `snare` | 38 |
| `clap` | 39 | `hihat_c` | 42 |
| `hihat_o` | 46 | `tom_low` | 45 |
| `tom_mid` | 47 | `tom_high` | 50 |
| `crash` | 49 | `ride` | 51 |

其他打击乐在 `TRACKS` 后、第一小节前命名：

```lmnl
DRUM_MAP:
  shaker: 70
  china_cymbal: 52
```

名称以 ASCII 字母或下划线开头，后面可用 ASCII 字母、数字、下划线和连字符。右侧是 `0..127` 的 MIDI 音高。同一名称只能定义一次。自定义名称可以与内置名称相同，并会覆盖内置映射，但这样容易使 `kick`、`snare` 等常用词失去原义。

## BAR：小节中的内容

```lmnl
BAR 8:
  BPM: 110
  SIG: 3/4
  KEY: G_major
  HARMONY: "D7"
  Piano:
    - @1.0 NOTE D4 1.0
```

标题格式是 `BAR`、空格、正整数和冒号。编号不能为 0，也不能重复；完整文档从 `BAR 1` 开始连续编号。

一个小节里可以出现速度、拍号、调性、和声标签和音轨块。`BPM: 110`、`SIG: 3/4`、`KEY: G_major` 都从该小节起点生效，并延续到后面的小节，直到再次改写。一个属性可以写多次；同一位置的同类变化以后写的值为准。BPM 与 KEY 还能在小节中途变化：

```lmnl
BPM @2.5: 96
KEY @3.0: G_minor
```

SIG 不能带拍位。拍号变化会改变当前小节和后续小节的长度，所以应紧跟在 BAR 标题后，并写在本节其他内容之前。

小节属性或 HARMONY 会结束此前的音轨上下文。下面的 NOTE 没有音轨归属，属于语法错误：

```lmnl
Piano:
  - @1.0 NOTE C4 1.0
HARMONY @3.0: "G7"
  - @3.0 NOTE D4 1.0 # 此处需要重新写 Piano:
```

同一小节可以重复打开某条音轨。没有写出的音轨在该节静音，不需要空块或 REST 来占位。源码中的事件最好按拍位排列；解析器会按时间构造播放序列，但同拍事件仍会参考源码顺序。

### HARMONY 不产生声音

```lmnl
HARMONY: "Cmaj7"
HARMONY @3.0: "G7/B"
```

不带拍位的写法等于 `HARMONY @1.0`。标签内容只是字符串，没有规定的和弦命名语法；`C`、`Dm7`、`N.C.` 和分析文字都可使用。一个标签显示到本节下一个 HARMONY 或小节末尾。

HARMONY 不会演奏和弦，也不约束实际音高。要让 Cmaj7 发声，仍需在音轨里写 CHORD 或几条 NOTE。

## 时间：先算起点，再算终点

LMNL 中的拍位和时值都以四分音符为单位。常用时值如下：

| 数值 | 时值 |
| ---: | --- |
| `4.0` | 全音符 |
| `2.0` | 二分音符 |
| `1.0` | 四分音符 |
| `0.5` | 八分音符 |
| `0.25` | 十六分音符 |
| `0.125` | 三十二分音符 |

每个小节都从 `@1.0` 开始。把拍位换成相对小节起点的偏移，只需减去 1：

```text
@1.0  -> 偏移 0.0
@1.5  -> 偏移 0.5
@2.0  -> 偏移 1.0
@4.75 -> 偏移 3.75
```

拍号 `n/d` 的小节长度是：

```text
小节长度 = n × 4 ÷ d
```

| 拍号 | 小节长度 | 合法起点 |
| --- | ---: | --- |
| 3/4 | `3.0` | `@1.0 <= 起点 < @4.0` |
| 4/4 | `4.0` | `@1.0 <= 起点 < @5.0` |
| 6/8 | `3.0` | `@1.0 <= 起点 < @4.0` |
| 7/8 | `3.5` | `@1.0 <= 起点 < @4.5` |
| 12/8 | `6.0` | `@1.0 <= 起点 < @7.0` |

6/8 的长度是三个四分音符，不是六个，因为 LMNL 不随拍号分母改变计时单位。

有时值事件的终点这样算：

```text
局部终点 = (@位置 - 1.0) + 时值
```

在 4/4 中，`@4.0 NOTE C4 1.0` 的终点是 `3.0 + 1.0 = 4.0`，恰好落在小节线。`@4.5 NOTE C4 1.0` 的终点是 `3.5 + 1.0 = 4.5`，已经越界。有时值事件不应越过小节线；跨节持续的音要在小节线处分段，再用 `tie=next` 连接，后文会给出写法。

变拍时，整曲绝对时间要逐节累加。若 BAR 1 是 4/4，BAR 2 改为 7/8，BAR 4 改为 3/4，那么四个小节的长度是 `4.0、3.5、3.5、3.0`，绝对起点是 `0.0、4.0、7.5、11.0`。不能拿小节编号乘某一个固定长度。

切分、附点和弱起直接用拍位与时值表达：

```lmnl
- @1.0 NOTE C4 0.75
- @1.75 NOTE E4 0.25
- @2.5 NOTE G4 1.0
```

小数位数没有固定上限。`0.25` 或 `0.125` 这样的网格容易核算，较长的小数同样属于合法时间值。

## 事件

事件位于某个 BAR 的音轨块中，写法固定为：

```text
- @位置 事件类型 事件内容 [参数]
```

事件类型区分大小写，只能使用 `NOTE`、`CHORD`、`REST`、`DRUM`、`TUPLET`、`CC`、`BEND`、`PROGRAM`、`MARK`。同一拍位可写多条事件。

### NOTE

```lmnl
- @1.0 NOTE C4 1.0
- @2.0 NOTE F#4 0.5 dyn=90
- @2.5 NOTE Bb4 0.5 dyn=mf art=staccato
```

NOTE 的内容依次是音高和大于 0 的时值。科学音高使用大写 `A..G`、可选的 `#` 或 `b`，再接一位八度数字；八度可以为负。例如 `C4`、`F#3`、`Bb5`、`C-1`。中央 C 是 `C4`，对应 MIDI 60。换算后的音高须落在 `0..127`，也可直接写这个范围内的 MIDI 整数。

音名字母必须大写，`c4`、`f#3` 不是合法音高。

微音高写在音名之后：

```lmnl
- @1.0 NOTE C4+50c 1.0
- @2.0 NOTE D4-25c 1.0
```

偏移量带正负号，以 cents 为单位。偏移须为整数，当前语法不限制它的绝对值，也不根据偏移重新计算 `0..127` 的 MIDI 音高边界。

### CHORD

```lmnl
- @1.0 CHORD [C4,E4,G4,B4] 2.0 dyn=mf
```

方括号中至少有两个音高，以半角逗号分隔。它们同时开始，使用相同的时值与参数。若各音长度不同，应写成同拍位的多条 NOTE：

```lmnl
- @1.0 NOTE C4 4.0
- @1.0 NOTE E4 2.0
- @1.0 NOTE G4 1.0
```

解析时，CHORD 会成为一组起点、时值和参数相同的独立音符。

### REST

```lmnl
- @3.0 REST 1.0
```

没有事件的时间本来就是静音。REST 用来明确写出声部中的空拍，也会参加同 voice 的重叠检查，但不会成为播放事件。REST 后可写通用参数；这些参数可以保留结构信息，`tie=next` 对休止本身没有播放效果。

### DRUM

```lmnl
- @1.0 DRUM kick
- @2.0 DRUM snare dyn=f
- @3.0 DRUM [kick,hihat_c]
- @4.0 DRUM crash 1.0 dyn=ff
```

主体是一个鼓名或方括号中的鼓名列表。名称来自内置映射或 DRUM_MAP。时值可省略，缺省为 `0.25`；显式时值写在鼓名之后。列表中的鼓同时触发，并共享时值和参数。

### TUPLET

```lmnl
- @1.0 TUPLET 3:2 [C4,D4,E4] 1.0
- @2.0 TUPLET 5:4 [G4,A4,B4,C5,D5] 1.0 dyn=mp
```

比例左侧至少为 2，右侧至少为 1；音高数量须与左侧相等。列表后的数字是整组总时值。当前实现把总时值平均除以音数，比例右侧只保留音乐记号的含义，不再参加计算。因此 `3:2 [C4,D4,E4] 1.0` 中，每个音占 `1/3`，整组仍长 `1.0`。

TUPLET 列表只能放音高，不能放休止、和弦或各自的力度。内部节奏不均匀时，展开为普通事件。

### CC

```lmnl
- @1.0 CC 64 127
- @3.0 CC 64 0
```

两个数依次是控制器编号和值，范围都是 `0..127`。常见控制器有 Modulation `1`、Volume `7`、Pan `10`、Expression `11` 和 Sustain `64`。CC 没有时值，也不接受通用参数。连续控制曲线由多个离散 CC 点表示。

### BEND

```lmnl
- @1.0 BEND 0
- @2.0 BEND 2048
- @3.0 BEND -2048
```

BEND 是 MIDI Pitch Bend 数值，范围 `-8192..8191`，0 为中央位置。它不等于 cents；实际音程取决于接收乐器设置的 Bend Range。BEND 没有时值和通用参数。弯音结束后通常补一个 `BEND 0`，否则通道会保持先前状态。

### PROGRAM

```lmnl
- @1.0 PROGRAM 40
- @3.5 PROGRAM 73
```

PROGRAM 是 `0..127` 的 MIDI Program Change，从所在拍位开始改变当前逻辑通道的音色。音轨整段使用同一音色时，在 TRACKS 中写 `program`；只有中途换音色才需要 PROGRAM。它没有时值和通用参数。

### MARK

```lmnl
- @1.0 MARK "Verse"
- @3.0 MARK "pizzicato"
```

MARK 把一段文字放到所在音轨的时间线上。它不发声，没有时值，也不接受通用参数。

## 参数、复调和跨小节延音

NOTE、CHORD、REST、DRUM、TUPLET 后可接通用参数。参数之间留空格，写成 `名称=值`：

```lmnl
- @1.0 NOTE C4 1.0 dyn=mf art=accent voice=2 tie=next
```

| 参数 | 可用值 | 省略时 |
| --- | --- | --- |
| `dyn` | `ppp pp p mp mf f ff fff` 或 `1..127` | `mf`，velocity 82 |
| `art` | `staccato tenuto accent marcato fermata` | 无 |
| `voice` | 从 1 开始的正整数 | `1` |
| `tie` | 只能是 `next` | 不连接 |

力度名依次换算为 `30、42、54、68、82、98、112、122`。`art` 的内置值只有表中五种；其他非空值会被保留，但不属于规范语法。当前 Studio 会记录和显示 art，却不会据此缩短音符或改变发音。参数顺序不限，每个参数名只写一次。

voice 用于同一音轨中的独立声部：

```lmnl
Piano:
  - @1.0 NOTE C5 2.0 voice=1
  - @3.0 NOTE D5 2.0 voice=1
  - @1.0 CHORD [C3,G3] 4.0 voice=2
```

时间重叠按“小节、音轨、voice”分别判断。上例两个声部同时进行，没有冲突。同一 voice 的两个有时值事件不应相交；有意叠奏时，应分配不同 voice，或在同起同止时合并为 CHORD。CHORD 作为一个区间计算，不因音数增加时长；REST 参与重叠判断，DRUM 不参与。首尾相接不算重叠。

跨小节的持续音在小节线处分开，前一段写 `tie=next`：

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

时间线按事件类别、音轨、MIDI 音高、voice 和连续位置寻找下一段。NOTE、CHORD、TUPLET 展开后都属于 note 类，因而可以按其中的单个音高相接；DRUM 只与同音高的 drum 相接。实现并不要求两段位于不同小节，只要求后一段恰好从前一段终点开始。每个中间片段都要继续写 `tie=next`。若下一段不存在或起点不连续，前一段不会延长，`tie=next` 也不会产生连接。连接后的力度、演奏法和 cents 取第一段的值，所以各段应使用相同参数和音高拼法。

持续镲也可连接：

```lmnl
BAR 1:
  Drums:
    - @4.0 DRUM crash 1.0 tie=next
BAR 2:
  Drums:
    - @1.0 DRUM crash 2.0
```

## 语法轮廓

下面的文法用于查结构。`[]` 表示可选，`*` 表示可重复零次或多次，`+` 表示至少一次。事件里的方括号列表是 LMNL 文本本身，不是这里的可选记号。

```text
document       = META_BLOCK TRACKS_BLOCK [DRUM_MAP_BLOCK] BAR_BLOCK+
META_BLOCK     = "META:" meta_field*
meta_field     = "title:" STRING | "bpm:" NUMBER
               | "key:" KEY_NAME | "sig:" INTEGER "/" INTEGER
TRACKS_BLOCK   = "TRACKS:" track_decl+
track_decl     = "-" track_property ("|" track_property)*
track_property = "id:" TRACK_ID | "type:" TRACK_TYPE
               | "program:" MIDI7 | "channel:" CHANNEL
DRUM_MAP_BLOCK = "DRUM_MAP:" drum_mapping*
drum_mapping   = DRUM_NAME ":" MIDI7
BAR_BLOCK      = "BAR" POSITIVE_INTEGER ":" bar_item*
bar_item       = bar_property | harmony | track_block
bar_property   = "BPM" ["@" POSITION] ":" POSITIVE_NUMBER
               | "SIG:" SIGNATURE
               | "KEY" ["@" POSITION] ":" KEY_NAME
harmony        = "HARMONY" ["@" POSITION] ":" STRING
track_block    = TRACK_ID ":" event*
event          = "-" "@" POSITION (duration_event | point_event)
duration_event = ("NOTE" PITCH DURATION
               |  "CHORD" "[" PITCH ("," PITCH)+ "]" DURATION
               |  "REST" DURATION
               |  "DRUM" drum_item [DURATION]
               |  "TUPLET" INTEGER ":" INTEGER "[" pitch_list "]" DURATION)
                 parameter*
point_event    = "CC" MIDI7 MIDI7
               | "BEND" BEND_VALUE
               | "PROGRAM" MIDI7
               | "MARK" STRING
parameter      = "dyn=" DYNAMIC | "art=" ARTICULATION
               | "voice=" POSITIVE_INTEGER | "tie=next"
```

其中各词法单元的定义是：

```text
NUMBER           = DIGIT+ ["." DIGIT+]
POSITIVE_NUMBER  = NUMBER 且数值 > 0
INTEGER          = DIGIT+
POSITIVE_INTEGER = INTEGER 且数值 >= 1
POSITION         = NUMBER 且 1 <= 数值 < 当前小节长度 + 1
DURATION         = POSITIVE_NUMBER
MIDI7            = INTEGER 且数值在 0..127
CHANNEL          = INTEGER 且数值在 1..256
BEND_VALUE       = 可带负号的整数，数值在 -8192..8191
SIGNATURE        = POSITIVE_INTEGER "/" (1 | 2 | 4 | 8 | 16 | 32)
KEY_NAME         = (A..G) ["#" | "b"] "_" ("major" | "minor")
TRACK_TYPE       = "pitched" | "percussion"
DYNAMIC          = "ppp" | "pp" | "p" | "mp" | "mf" | "f" | "ff" | "fff" | 1..127
ARTICULATION     = "staccato" | "tenuto" | "accent" | "marcato" | "fermata"
PITCH            = 科学音高 [cents 偏移] | MIDI7
科学音高         = (A..G) ["#" | "b"] ["-"] DIGIT
cents 偏移       = ("+" | "-") INTEGER "c"
DRUM_NAME        = (ASCII 字母 | "_") (ASCII 字母 | DIGIT | "_" | "-")*
STRING           = 不含内部双引号或反斜杠的半角双引号字符串
```

`TRACK_ID` 是去掉首尾空白后的非空文本，区分大小写，不得含 `:`、`|` 或 `#`，也不得以 `-` 开头。控制字符虽然不会在声明阶段立即失败，但会破坏文本交换和重新序列化，也不得使用。事件类型、字段名、属性名和参数名都区分大小写。有时值事件的终点不能越过小节线。
