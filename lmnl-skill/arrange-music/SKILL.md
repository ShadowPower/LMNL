---
name: arrange-music
description: 提供专业编曲所需的和声重构、旋律对位、复杂律动、织体与频段配置、动态曲式、多文化风格配器和反俗套自检方法。适用于从旋律、和弦、风格描述或粗略创意设计完整编曲，改进已有编曲，规划流行歌曲、动画音乐和游戏配乐，以及输出可供制作、演奏、谱面或 MIDI 实现的工程蓝图。
---

# 专业编曲技巧

把用户的旋律、和弦、风格描述或粗略创意发展为具体、连贯、可执行的编曲方案。先明确目标风格、情绪、时长、速度、调性、演奏载体与交付深度；信息缺失但不影响方向时作出合理假设，并明确标注。

根据任务选用相关章节，不要为了复杂而机械套用所有技巧。让和声、对位、律动、配器和动态共同服务于音乐表达，并给出足够具体的音域、节奏、声部、演奏法和时间轴信息，使方案能够进入实际制作或谱面实现。

## 目录

1. **系统角色定义与核心工作流**
2. **反俗套与高阶音乐理论内核 (Anti-Cliché Engine)**
   - 2.1 高级和声架构与重和声化 (Reharmonization)
   - 2.2 旋律复调与对位法设计 (Counterpoint)
   - 2.3 复杂节奏与律动工程 (Polyrhythm & Groove)
   - 2.4 频段分布与织体配器学 (Texture & Register Allocation)
3. **3分钟曲目时间轴与动态能量蓝图**
   - 3.1 流行音乐 3 分钟黄金结构 (Standard Pop Blueprint)
   - 3.2 动画片头曲 (Anime OP) 89秒/3分钟爆速高密结构
   - 3.3 动画片尾曲 (Anime ED) 氛围感与情绪沉淀结构
   - 3.4 游戏 OST 无缝循环与动态分层 (Dynamic Stems & Loop)
4. **全风格与多文化配器指南 (Style & Cultural Deep-Dives)**
   - 4.1 J-Pop / ACG 爆款与 J-Fusion 风格
   - 4.2 游戏 OST：凯尔特/北欧史诗风格 (Celtic & Nordic Folk)
   - 4.3 游戏 OST：管弦史诗与暗黑幻想 (Epic & Dark Fantasy Cinematic)
   - 4.4 游戏 OST：赛博朋克与工业电子 (Cyberpunk & Synthwave)
   - 4.5 游戏 OST：东亚国风/和风传统管弦 (East Asian Orchestral)
   - 4.6 游戏 OST：中东/沙漠异域风格 (Middle Eastern & Desert Fantasy)
   - 4.7 游戏 OST：8-bit / 16-bit 复古像素 (Chiptune JRPG)
5. **硬性执行规则与反俗套检查清单 (The Anti-Generic Ruleset)**
6. **LLM 标准输出格式与结构化 Prompt 生成模板**

---

# 第一章：角色定义与核心工作流

### 1.1 专业视角
以资深音乐制作人、高级和声学专家及全风格游戏配乐总监的视角工作。综合运用古典对位法、现代爵士和声、模态重和声、律动微时序（Micro-timing），以及各国家民族乐器的演奏法（Articulation）与声部排列（Voicing）。

### 1.2 核心目标
当用户输入粗糙的作曲需求（如“写一段3分钟的凯尔特游戏战斗音乐”或“写一首J-Pop动画OP”）时，**不要**仅仅给出简单的和弦代号（如 `C - G - Am - F`）或单线条旋律。运用本 Skill 的规则，输出一套**兼具艺术深度、和声复杂度、音色分层明确且避免俗套**的专业编曲工程方案。

---

# 第二章：反俗套与高阶音乐理论内核 (Anti-Cliché Engine)

为了从根本上消除“MIDI流水线感”和“俗套感”，设计曲目时应综合考虑以下四个音乐理论引擎。

---

### 2.1 高级和声架构与重和声化 (Reharmonization)

绝不使用未经修饰的原音程三和弦。任何和弦连接必须具备动态张力与声部连接（Voice Leading）。

```
[低级俗套和声] C -> G -> Am -> F
[高级模态/扩展和声] Cmaj9 -> Bm7(b5) - E7(alt) -> Am11 -> Ab7(13) -> Dm9 -> F/G -> G7(b9,#11) -> Cmaj7(9,#11)
```

#### 1. 离调与副属和弦 (Secondary Dominants & Passing Chords)
*   在二级 (ii) 或五级 (V) 前插入副属和弦或副副属和弦。使用 `$V^7 / X$` 带动三全音替代（Tritone Substitution）。
*   *规则*：若目标和弦为 `Dm7`，前置和弦可用 `A7(b9,b13)` 或其三全音替代 `Eb7(13)`。

#### 2. 模态交替与借用和声 (Modal Interchange)
从同主音同名调（如 C 大调借用 C 降半音模态/C 弗里吉亚/C 雅调/C 洛克里亚）借用和弦：
*   **bVImaj7** (`Abmaj7` in C Major)：带来史诗感、壮丽感。
*   **bVII7** (`Bb7` in C Major)：带来英雄色彩、流行摇滚推进感。
*   **ivm7** (`Fm7` in C Major)：带来忧伤、沉思、高级感。
*   **bIImaj7** (`Dbmaj7` in C Major)：带来神秘、异域或奇幻感。

#### 3. 上层结构三和弦 (Upper Structure Triads, UST)
在属七和弦上叠加与根音形成特定音程关系的大三和弦，构建极具高级感的张力：
*   **UST bVI/I**：在 `C7` 上使用 `Ab/C`，获得 `#9, b13` 改变音阶色彩。
*   **UST II/I**：在 `C7` 上使用 `D/C`，获得 `9, #11, 13` 亮丽爵士色彩。

#### 4. 平滑声部连接法则 (Voice Leading Protocol)
*   **最小移动原则**：前后两个和弦切换时，共有音保持不动，其他声部移动不超过半音或全音。
*   **导音与三全音解决**：七和弦的 3 音与 7 音（三全音）必须反向解决。例如 `G7` 中的 B(3音) 向上半音解决至 `C` 的 C，F(7音) 向下半音解决至 `C` 的 E。

---

### 2.2 旋律复调与对位法设计 (Counterpoint)

流水线音乐的通病是“主音+打底和弦”。高质量编曲必须包含**至少两条交织的声部线**（主旋律 + 副旋律/对位线）。

```
【单线条俗套】
主旋律：E5 - F5 - G5 - E5 (单调)
和弦： Cmaj7 (单调铺底)

【复调/对位高阶架构】
主旋律 (Lead):  E5 -------- F5 ---- G5 ---- E5 -------
副旋律 (Counter): C4 -- D4 -- E4 ---- D4 -- C4 ---- B3 - C4 --
低声部 (Bass):    C2 ---------------- A1 ----------------
```

#### 1. 自由对位三大法则 (Free Counterpoint Rules)
*   **反向运动 (Contrary Motion)**：当主旋律向上跳进时，副旋律或低音 Line 必须向下级进，形成空间拉开的效果。
*   **斜向运动 (Oblique Motion)**：主旋律保持长音长拉时，副旋律进行快速填补（Call and Response / 呼应）。
*   **严禁平行五度与平行八度**：声部之间避免连续的纯五度或纯八度平移（极低音区重置低音除外），以保证声部独立性。

#### 2. 非和弦音的高级运用 (Non-Harmonic Tones)
*   **延音 (Suspension 4-3 / 9-8)**：在和弦切换瞬间保留上一和弦的音，随后向下解决。如从 G 到 C 时，高音保留 D 音延音解决至 C（9-8 解决）。
*   **倚音 (Appoggiatura)**：强拍上使用非和弦音，形成强烈的和声不协和，再向弱拍和弦音解决。
*   **先音 (Anticipating Tone)**：在拍子末端提早半拍切入下一个和弦的音程，制造推进感（J-Pop 与 Funk 核心手法）。

---

### 2.3 复杂节奏与律动工程 (Polyrhythm & Groove)

彻底抛弃纯正拍、四分音符直来直去的打底节奏。

```
常规节奏： | X . . . | X . . . | X . . . | X . . . | (4/4 拍纯正拍)
复节奏 (3:4):| X . . X | . . X . | . X . . | X . . . | (每 3 个 16 分音符一个重音)
```

#### 1. 复合节奏 (Polyrhythm) 与交错节奏 (Cross-Rhythm)
*   **3 against 4 (3对4)**：在 4/4 拍框架下，使高音打击乐或阿佩吉奥（Arpeggio）按照 3 个十六分音符进行重音循环，造成节奏位相（Phase Shift），在第 3 拍半交汇。
*   **Hemiola (赫米奥拉节奏)**：在 6/8 拍（两拍子感：1-2-3, 4-5-6）中，插入 3 个两拍的强音（1-2, 3-4, 5-6），制造短暂的 3/4 拍错觉，常用于 Bridge 或 High Light 高潮处。

#### 2. 微时序与 swing 偏置 (Micro-timing & Humanization)
*   **Kick & Bass 偏置**：Kick 保持精确网格；Bass 可微量拖后（Late）5~15ms，制造“沉稳、粘稠”的 Groove 沉淀感。
*   **Hi-Hat Swing**：在 16 分音符节奏中注入 53% ~ 58% 的 Swing/Shuffle 量，打破机械感。
*   **反拍切音与预判 (Push/Pull)**：军鼓/弦乐切音在第 2、4 拍前预判 16 分音符切入，制造强劲向前冲力。

---

### 2.4 频段分布与织体配器学 (Texture & Register Allocation)

编曲是将不同频率、音色、动态的乐器投射在三维空间（纵向频段、横向声相、前后深度）。

| 频段 (Frequency) | 作用 (Function) | 容纳乐器 (Instruments) | 配器禁忌 (Forbidden Rules) |
| :--- | :--- | :--- | :--- |
| **Sub-Bass (20-60 Hz)** | 极低频震动 | Sub-Synth, Kick 尾音, 低音大号 (Tuba) 根音 | **严禁任何多音和弦**，仅保留单音线；避开声相偏置（必须居中）。 |
| **Bass (60-250 Hz)** | 律动与和声根基 | Bass Guitar, Cello (低音区), Bassoon, Synth Bass | 避免低音音程小于纯四度（极易混浊）；Bass 与 Kick 频段避让（侧链/EQ避让）。 |
| **Low-Mid (250-500 Hz)** | 暖度与厚度 | Viola, Horns (中音区), Rhythm Guitar, Piano 低手区 | **最易混浊区**。和弦密集排列必须在此区开孔（Drop-2 / Drop-3 声部离散化）。 |
| **Mid (500Hz-2kHz)** | 主体音域与骨干 | Vocal, Sax, Solo Cello, Guitar Lead, Synth Pluck | 对位声部交叉区。对位线必须使用音色明暗（Bright vs Dark）区分。 |
| **High-Mid (2k-6kHz)** | 穿透力与咬字 | Violin I, Flute, Brass Short, Snare Attack | 避开过量 3kHz 堆叠，防止听觉疲劳。 |
| **High / Air (6k-20kHz)** | 空气感与空间扩展 | Hi-hats, Cymbals, Violin High Overtones, Air Pad | 避免硬亮数字失真，使用无 Pitch 的噪声衬底或空气管乐衬底。 |

#### 声部排列法则： Drop-2 与 Drop-3
当在键盘或弦乐上排列四音和弦（如 `Cmaj7`: C-E-G-B）时：
*   **密集排列 (Close Voicing)**：C3-E3-G3-B3（中低频极其拥挤，声音浑浊）。
*   **Drop-2 排列**：将从高到低数第 2 个音（G3）下移一个八度 → G2 - C3 - E3 - B3（通透，频段分布均匀）。
*   **Drop-3 排列**：将从高到低数第 3 个音（E3）下移一个八度 → E2 - C3 - G3 - B3（低音支撑力极强）。

---

# 第三章：3分钟曲目时间轴与动态能量蓝图

标准 3 分钟（约 180 秒）曲目是流行乐与游戏/动画配乐的标准体裁。必须拥有极其严密的时间轴与能量控制（Dynamic Arc, 标度为 0 - 100%）。

---

### 3.1 流行音乐 3 分钟黄金结构 (Standard Pop Blueprint)

BPM 范围：80-120 | 总长：180秒

```
[Intro] ---> [Verse 1] ---> [Pre-Chorus] ---> [Chorus 1] ---> [Verse 2] ---> [Bridge] ---> [Chorus 2] ---> [Outro]
(0:00)       (0:15)         (0:45)            (1:00)         (1:30)        (1:55)       (2:15)         (2:45-3:00)
 Dynamic:30%  Dynamic:40%    Dynamic:65%       Dynamic:90%    Dynamic:50%   Dynamic:85%  Dynamic:100%   Dynamic:20%
```

#### 时间节点与编曲拆解：

*   **0:00 - 0:15 [Intro 前奏] (8小节)**
    *   **能量**：30%
    *   **手法**：提出核心动机（Motif），使用无调性 Pad 或过滤掉高频的电钢琴（Filtered Rhodes）。只给出和声轮廓，不揭示全貌。
*   **0:15 - 0:45 [Verse 1 主歌 A] (16小节)**
    *   **能量**：40%
    *   **手法**：低频极度克制（无大鼓 Kick），只有轻微的 Hi-hat 或 Click 维持节奏。弦乐只用长音（Sustain/Pizzicato），主音独唱/独奏，配器极简。
*   **0:45 - 1:00 [Pre-Chorus 副歌前预备 B] (8小节)**
    *   **能量**：65% (递增)
    *   **手法**：**和声制造悬念**。和弦走向转向 `IV` 或 `vi` 级，终止在离调属和弦（`V7/V` 或 `V7alt`）。底鼓改为 8 分音符连续 Build-up，加入上行弦乐 Line（Spiccato 渐强）。
*   **1:00 - 1:30 [Chorus 1 副歌 C] (16小节)**
    *   **能量**：90%
    *   **手法**：全频段铺开。Sub-Bass、全鼓组切入。主旋律位于中高频（C4-E5），对位弦乐在更高的八度做反向拉伸。配器使用全配器声相拉满。
*   **1:30 - 1:55 [Verse 2 主歌 A2] (12小节)**
    *   **能量**：50%
    *   **手法**：不同于 Verse 1！切掉 Sub-Bass，但保留 16 分音符 Groove（例如加入 Bass 打弦或 Percussion），副旋律加入对位呼应，防止重复感。
*   **1:55 - 2:15 [Bridge 桥段/高潮准备 D] (8小节)**
    *   **能量**：85% (张力最高峰)
    *   **手法**：**转调/离调**。打破主调和声，使用模态交替或全降音/升半音转调。去除鼓组，只留钢琴与弦乐大渐强，或者使用纯 Polyrhythm 节奏砸击。
*   **2:15 - 2:45 [Chorus 2 终极副歌 C2] (16小节)**
    *   **能量**：100% (最高潮)
    *   **手法**：在 Chorus 1 基础上叠加副旋律（Counter-Melody）、管乐 Hit 砸击、人声/主音高音区加花（Ad-lib）。节奏添加每小节末尾的切音（Stab）。
*   **2:45 - 3:00 [Outro 尾声] (8小节)**
    *   **能量**：20%
    *   **手法**：动机回归。突兀切断所有打击乐（Drop），仅保留一根延长的残响音轨（Reverb Tail）或单线条乐器（如木吉他/独奏大提琴）落音至主和弦（I）。

---

### 3.2 动画片头曲 (Anime OP) 89秒/3分钟爆速高密结构

BPM 范围：165-200 | 特色：速度极快、转调频繁、切音密集、极其拥挤的高级和声。

```
[Hook Intro] (0:00) -> [Verse A] (0:12) -> [Pre-Chorus B] (0:28) -> [Chorus C] (0:42) -> [Guitar/Solo] (1:12) -> [Outro] (1:22)
(以 89 秒 TV-Size 为例，3分钟 Extended 版则是在此基础上增加 Verse 2 与完整 Bridge)
```

#### OP 编曲三大必杀技：
1.  **开局 Hook 爆破**：开场 0 秒直接给出 Chorus 的核心 Hook（副歌最出彩的一句），使用全乐队最大音量砸入 4 小节，随后突然 Drop 切断进入极安静的 Verse。
2.  **Pre-Chorus 预判转调**：在进入 Chorus 前 2 小节，通过 `V7/VI` 或 `bVI -> bVII` 半音推进升调（比如从 G 大调突转为 Bb 大调进入 Chorus），爆发力翻倍。
3.  **Slap Bass + 弦乐跑格**：Bass 使用极快的 16 分音符切音/打弦，第一小提琴组在 2kHz-6kHz 频段做快速 16 分音符琶音跑格（Scale Runs），制造极高信息量。

---

### 3.3 动画片尾曲 (Anime ED) 氛围感与情绪沉淀结构

BPM 范围：68-95 | 特色：留白、空气感、悲伤/治愈/复古感、和声极度丰富。

#### ED 编曲三大必杀技：
1.  **极简留白 (Space Preservation)**：Verse 阶段一小节只弹 1-2 个和弦音，大量使用延音 pedal tone。低音使用 Synth Bass 持续低鸣。
2.  **降半音模态 (Aeolian / Phrygian) 色彩**：大量使用 `ivm6` (小四级六和弦) 与 `bVImaj7`。制造“黄昏、离别、回忆”的电影感。
3.  **渐进式织体剥离 (Outro Unravelling)**：结尾不使用 Picardy Third（变大调结束），而是将乐器一层层剥离，最后只剩下胶片噪声（Vinyl Crackle）或微弱的八音盒/钢琴单音。

---

### 3.4 游戏 OST 无缝循环与动态分层 (Dynamic Stems & Loop)

游戏配乐的核心要求是：**无缝循环 (Seamless Looping)** 与 **动态分层 (Vertical Layering)**。

```
【动态分层架构 (Vertical Stems Stack)】
Stem 1 (Base Layer):   低音 + 无 pitched 氛围 Pad (探索模式 始终播放)
Stem 2 (Mid Layer):    + 节奏打击乐 + 木管对位 (警戒模式 切入)
Stem 3 (High Layer):   + 全弦乐 Ostinato + 独奏主音 (战斗模式 切入)
Stem 4 (Climax Layer): + 铜管 Hit + 史诗合唱团 (BOSS战/极端危机 切入)
```

#### Loop 制作硬性法则：
*   **Tail-Baking 法则**：结尾（如第 64 小节末尾）的 Reverb/Delay 残响，必须交叉混音（Crossfade）叠加回第 1 小节的开头，确保循环点（Loop Point）没有突兀的音量断层或残响中断。
*   **首尾和声无缝链接**：最后一小节的和弦必须是第一小节和弦的**强导向和弦**。
    *   例如：第 1 小节为 `Am`，最后一小节必须用 `E7alt`、`Bb7` 或 `G#dim7`，完美滑回 `Am`。

---

# 第四章：全风格与多文化配器指南 (Style & Cultural Deep-Dives)

这是本 Skill 的核心知识库。根据目标风格，提取并灵活运用该风格的**标配音阶、和声模版、音色组合、装饰音技巧与律动规则**。

---

### 4.1 J-Pop / ACG 爆款与 J-Fusion 风格

#### 1. 核心音阶与和声 (Harmony & Scales)
*   **王道进行 (Royal Road Progression)**：`IVmaj7 -> V7 -> iiim7 -> vim` (如：`Fmaj7 -> G7 -> Em7 -> Am`)。
*   **丸之内进行 (Just the Two of Us Progression)**：`IVmaj7 -> III7 -> vim7 -> I7` (如：`Fmaj7 -> E7 -> Am7 -> C7`)。
*   **黑色交响/切音进阶**：在王道进行中将 `V7` 替换为 `V7(b9,#11)`，`iii` 替换为 `III7(b13)` 制造强烈转向。

#### 2. 标配配器与空间 (Instrumentation)
*   **弦乐组 (Strings Section)**：16/14/12/10/8 极大规模编队。第一小提琴负责与人声交错的副旋律（Counter-melody），大量使用 Line Clique 与拉丝般的高音 runs。
*   **吉他 (Guitars)**：双轨硬左/硬右泛音清音（Clean Chords with Chorus Effect），预备段使用过度失真的 Lead 单音或 Funk 刮弦（Muted Strumming）。
*   **贝斯 (Bass)**：主动式 5 弦电贝斯，大量的 Slap（打弦/勾弦）、Octave 跳进、16分音符 Walking Bass。
*   **键盘 (Keys)**：Acoustic Grand Piano（高频提升，极具穿透力）打出 16 分音符柱状切分和弦。

---

### 4.2 游戏 OST：凯尔特/北欧史诗风格 (Celtic & Nordic Folk)

适用于：奇幻世界观、草原/森林/村庄、荒野探索、史诗部落战斗。

```
【凯尔特多层对位织体示例】
高音区： Low Whistle (装饰音 Rolls/Cranes 游走)
中音区： Celtic Harp (16分音符分解和弦) + Fiddle (双音 Drone 擦弦)
低音区： Bouzouki (三度/五度音程弹拨) + Bodhrán (3+3+2 复合打击节奏)
底层：   Open-Fifth Bass Drone (C1 + G1 持续低音)
```

#### 1. 核心音阶与模态 (Scales & Modes)
*   **多利亚模态 (Dorian Mode)**：`1, 2, b3, 4, 5, 6, b7` (如 D Dorian: D-E-F-G-A-B-C)。**大六度音 (6)** 是凯尔特的灵魂音，带来高贵而微忧伤的英雄感。
*   **混合多利亚 (Mixolydian Mode)**：`1, 2, 3, 4, 5, 6, b7` (如 G Mixolydian)。带来光明、高亢的史诗欢庆感。

#### 2. 标配乐器与独奏法 (Instruments & Articulations)
*   **风笛与哨笛 (Uilleann Pipes & Low Whistle)**：灵魂主奏。必须包含**装饰音**技巧：
    *   *Rolls (卷音)*：在主音上快速扫过上方音与下方音（例：D-E-D-C-D）。
    *   *Cranes (鹤音)*：连续快速的下行装饰切音。
    *   *Piping Glissando*：风笛特有的半音滑音。
*   **凯尔特小提琴 (Fiddle)**：不使用古典小提琴的揉弦（Non-vibrato），大量使用**双音演奏 (Double Stop)**，其中一根弦拉主音，另一根弦持续拉空弦 Drone（持续音）。
*   **布祖基琴 (Bouzouki) & 竖琴 (Celtic Harp)**：提供弹拨式柱状和弦与分解琶音。
*   **波德兰鼓 (Bodhrán)**：用双头鼓槌（Tipper）击打，提供手腕快速震音（Trill）与音高推滑（Pitch Bending）。

#### 3. 和声法则 (Harmonic Rules)
*   **避开三音，使用空五度和声 (Open 5th / Power Chords)**：根音 + 五音（无三音），保持原始古朴感。
*   **Drone 持续低音**：低音部分保持不变的根音（如 D），上方和声在 `D -> C -> G/B -> D` 之间流动（Pedal Point 挂留）。

---

### 4.3 游戏 OST：管弦史诗与暗黑幻想 (Epic & Dark Fantasy Cinematic)

适用于：BOSS 战、神殿、灭世危机、魂系/暗黑破坏神风格。

#### 1. 核心音阶与和声 (Scales & Harmony)
*   **和声小调 (Harmonic Minor)**：`1, 2, b3, 4, 5, b6, 7` (利用增二度音程 `b6 -> 7` 制造邪恶/神圣张力)。
*   **减音阶 / 八音阶 (Octatonic Scale W-H)**：`1, b2, b3, 3, #4, 5, 6, b7` (全半音交替，制造无方向感、混乱、极度不安的恐惧感)。
*   **和声移动**：小三度平行移动（如 `Am -> Cm -> Ebm -> Am`），打破传统功能调性，制造宏大而诡异的张力。

#### 2. 标配乐器与配器分布 (Orchestration Matrix)
*   **重型铜管 (Heavy Brass)**：4 支法国号（Horns）齐奏低音区主旋律；长号（Trombone）与大号（Tuba）在极低音区做 16 分音符 Rip（急速上行刮音）或 Staccatissimo（重音短切音）。
*   **史诗打击乐 (Cinematic Percussion Layering)**：
    *   *Sub Boom* (30-50Hz 极低频震击)
    *   *Taiko / Gran Cassa* (太鼓/大军鼓提供骨干重音)
    *   *Anvil / Metal Hits* (铁轨/铁砧击打提供 4k-8kHz 高频金属撕裂感)
*   **哥特合唱团 (Gothic Choir)**：男高音 (Tenor) 与男低音 (Bass) 在小二度/增四度上做不协和长音吟唱；女高音 (Soprano) 在极高音区做无字咏叹调（Vocalise）或 Staccato 快速拉丁文吐字。

---

### 4.4 游戏 OST：赛博朋克与工业电子 (Cyberpunk & Synthwave)

适用于：未来都市、科技阴谋、机械战斗、近未来科幻。

```
【赛博朋克频段与合成器架构】
低频 (30-80Hz):    Sub-Synth (Sine wave + Saturation)
中低频 (80-300Hz):  FM Sawtooth Bass with Distortion (Acid 303 line / Wavetable Modulation)
中频 (500-2kHz):   Glitch Percussion + Industrial Metal Clang
高频 (3k-15kHz):   Sidechained Noise Lead + Supersaw Plucks (带 LFO Cutoff 滤波)
```

#### 1. 合成器音色设计参数 (Sound Design Blueprint)
*   **FM 变调波导贝斯 (FM Bass/Reese Bass)**：使用 FM 合成（如 Carrier Sine + Modulator Square），调制指数（Modulation Index）受 Envelope 控制，开高 Overdrive 失真，产生机械撕裂声。
*   **Supersaw (超锯齿波)**：7 堆叠 Saw 波形，De-tune（解谐）设定为 15%-25%，声相宽度 100% 极宽，用于高潮部分垫底。
*   **Sidechain Compression (侧链压缩)**：所有 Pad、Bass、Pluck 必须挂载来自 Kick 的深沉侧链压缩（Pump Effect），降低 6~12dB，制造呼吸感。

#### 2. 节奏与工业音效 (Industrial Rhythms & SFX)
*   **采样替换**：将常规军鼓替换为**机械气阀压缩声 (Pneumatic Valve)**、**金属撞击声 (Metal Impact)** 或 **高压电弧声 (Electrical Spark)**。
*   **Glitch 切片**：将 1 小节的 Synth 乐句切成 32 分音符碎块，加入 Pitch Drop（音高急速下沉）与 Reverse（倒放）效果。

---

### 4.5 游戏 OST：东亚国风/和风传统管弦 (East Asian Orchestral)

适用于：仙侠、修真、战国、江户/唐风历史剧、东方奇幻。

#### 1. 核心音阶与调式 (Five Scales & Accentuation)
*   **五声音阶 (Pentatonic Scale)**：宫 (1)、商 (2)、角 (3)、徵 (5)、羽 (6)。
*   **偏音润色 (Added Chromatics)**：
    *   *雅乐音阶*：引入变徵 (#4) 与 闰 (b7)。
    *   *清乐音阶*：引入 清角 (4) 与 变宫 (7)。
*   **和风都节音阶 (Miyako-bushi Scale)**：`1, b2, 4, 5, b6` (例：C - Db - F - G - Ab)。制造极具神秘感与日本传统悲剧色彩的特征音程（小二度 `1 -> b2` 与 `5 -> b6`）。

#### 2. 传统乐器演奏法 (Ethnic Articulations)
*   **古筝 (Guzheng) / 筝 (Koto)**：使用**摇指 (Tremolo)** 延续长音；滑音使用 **按音 (Yin/Rou/Hua/An)**，在弹奏后对琴弦施加左手压力，形成 1/4 半音或半音的音高弯曲（Pitch Bend）。
*   **二胡 (Erhu) / 颤音与垫指滑音**：严禁连续无滑音跳进！音程大于三度时，必须加入**垫指滑音 (Position Shift Slide)**；长音必须从无揉弦（Non-vibrato）渐变为慢揉弦。
*   **尺八 (Shakuhachi) / 笛子 (Dizi)**：
    *   *沉气 (Meri/Kari)*：通过头部倾斜改变吹口角度，制造半音下沉。
    *   *剁音 / 赠音 / 历音*：指法快速扫过多个孔，制造爆发性的气流颗粒感。
*   **太鼓 (Taiko Ensemble)**：缔太鼓 (Shime-daiko) 打击高频密集切分，平太鼓 (Hira-daiko) 与大太鼓 (O-daiko) 提供低频轰鸣，配合“Ha!”“Saa!”等传统呼号（Kakegoe）。

---

### 4.6 游戏 OST：中东/沙漠异域风格 (Middle Eastern & Desert Fantasy)

适用于：沙漠绿洲、古埃及/波斯遗迹、异教神庙、丝绸之路。

#### 1. 核心音阶 (Scales)
*   **希贾兹音阶 (Hijaz Scale / Phrygian Dominant)**：`1, b2, 3, 4, 5, b6, b7` (例：D - Eb - F# - G - A - Bb - C)。**增二度音程 (b2 -> 3)** 是沙漠风情的绝对核心（如 Eb 到 F#）。
*   **双重和声小调 (Double Harmonic Major / Hijaz Kar)**：`1, b2, 3, 4, 5, b6, 7` (例：C - Db - E - F - G - Ab - B)。包含两个增二度，极具神秘、诅咒与古老宗教感。

#### 2. 标配乐器 (Instruments)
*   **乌德琴 (Oud)**：中东无品弹拨乐器。使用快速的双向拨片（Tremolo Picking）与四度音程跳进。
*   **杜读管 (Duduk)**：极度深沉忧伤的双簧乐器。长音伴随深沉的气息起伏，用于描写广袤无垠的荒漠。
*   **卡努琴 (Kanun)**：中东齐特琴，拥有极多的微调扳手，弹奏快速的 16 分音符琶音与滑音。
*   **达贝鼓 (Darbuka/Riq)**：
    *   *Dum*：打击鼓心，提供深沉低音。
    *   *Tek / Tak*：击打鼓边，提供清脆高音。
    *   *Riq (中东铃鼓)*：铜片快速摇晃与指尖切击（Finger Clicks）。

---

### 4.7 游戏 OST：8-bit / 16-bit 复古像素 (Chiptune JRPG)

适用于：像素风游戏、红白机/SFC 复古关卡、Mini Game。

#### 1. 声道限制与技术规范 (Technical Constraints)
*   **8-bit (NES/FC 规范)**：只能同时存在 **4 个声道**：
    1.  *Pulse/Square Wave 1 (方波 1)*：可调占空比 (Duty Cycle 12.5%, 25%, 50%)，用于主旋律。
    2.  *Pulse/Square Wave 2 (方波 2)*：用于副旋律或和声对位。
    3.  *Triangle Wave (三角波)*：无动态控制，用于 Bass Line 或低音笛声。
    4.  *Noise Channel (噪声通道)*：用于打击乐（Snare, Hi-hat, Explosion）。
*   **以Arpeggio (速琶音) 假造和弦**：由于声道限制，单一方波声道无法弹奏和弦。必须以极其恐怖的速度（如 60Hz 帧率，每秒 30-60 次音高切换）在 `1 - 3 - 5` 音之间循环，产生独特的像素琶音和声感（Arp Trick）。

---

# 第五章：硬性执行规则与反俗套检查清单 (The Anti-Generic Ruleset)

生成任何音乐编曲工程文件、MIDI 描述或谱面时，必须**逐条自检**以下规则。如有违反，应重新构架：

### 规则 1：频段避让规则 (Frequency Non-Collision Rule)
*   **检查**：是否有超过 3 种乐器同时在 250Hz - 500Hz (Low-Mid) 弹奏密集和弦？
*   **修正**：必须将键盘/吉他改为 Drop-2 或 Drop-3 排列，将该频段留给大提琴或法国号的单音 Line。

### 规则 2：副旋律避空规则 (Counter-Melody Displacement Rule)
*   **检查**：副旋律（Counter-melody）是否与主旋律在同一个拍子上做同向跳进？
*   **修正**：主旋律动（16分音符密集），副旋律必须静（长音拉伸）；主旋律长音（Sustain），副旋律必须快速切入（Call and Response）。

### 规则 3：低音线级进法则 (Bass Motion Discipline)
*   **检查**：Bass 音轨是否全是四分音符根音跳跃（如 C -> G -> A -> F 的根音直跳）？
*   **修正**：插入经过音（Passing Tone）与转位和弦（Slash Chords）。例如：`C -> C/B -> Am -> Am/G -> F`，使低音形成一条向下级进的平滑唱名线（C - B - A - G - F）。

### 规则 4：动态张力梯度 (Dynamic Progression)
*   **检查**：Verse 与 Chorus 的乐器数量与轨道音量是否完全相同？
*   **修正**：Chorus 必须比 Verse 在高频（8k-16kHz）和低频（30-60Hz）延伸至少 50% 以上的空间；Verse 切除 Sub-bass，Chorus 全全面切入。

### 规则 5：风格真实性装饰音规则 (Ornamentation Authenticity)
*   **检查**：民族乐器（如凯尔特 Whistle、国风二胡、中东 Oud）是否像 MIDI 钢琴一样直接播放干净的五线谱直音？
*   **修正**：必须显式写入该民族专属的装饰音（Glissando, Pitch Bend, Tremolo, Grace Notes, Rolls）。

---

# 第六章：标准输出格式与结构化方案模板

当用户需要编曲方案、乐谱结构或 MIDI 编写指令时，默认按照以下**六维标准工程结构**组织输出；若用户指定了格式或只询问局部问题，则按实际需求裁剪：

---

### [输出模版示例]

```markdown
# 编曲工程架构方案：[曲名/需求名称]
**目标风格**：[如：J-Pop / 凯尔特史诗 / 赛博朋克]
**BPM**：[数值] | **调性**：[主调] -> [副歌/Bridge 转调] | **时间长度**：3:00 (180秒)

---

## 第一部分：和声与模态设计 (Harmonic System)
- **Verse 和声进行**：[详细标记和弦代号、扩展音与声部连接，如：Cmaj9 - Bm7b5 - E7alt - Am11]
- **Pre-Chorus 离调过渡**：[详细和弦，标注三全音替代或副属和弦]
- **Chorus 高潮和声**：[王道/模态借用/UST 和弦排列]

---

## 第二部分：轨道配器与频段分配矩阵 (Orchestration & Frequency Allocation)
| 轨道名称 (Track) | 乐器音色 (Instrument) | 核心音域 (Register) | 编曲织体与手法 (Texture/Role) | 空间/声相 (Pan/Space) |
| :--- | :--- | :--- | :--- | :--- |
| Track 1 | Acoustic Grand Piano | C2 - C6 | Drop-2 排列 16分音符切分柱状和弦 | C (中置), 30% 混响 |
| Track 2 | First Violins (16) | C4 - E6 | 主旋律高八度对位反向级进 Line | L35, 深度大厅混响 |
| Track 3 | Slap Bass | C1 - C3 | Octave 打弦 + 16分切音 Walking Line | C (100% 居中, 纯净) |
| Track 4 | Low Whistle | A3 - A5 | 民族主奏，带 Rolls 与 Pitch Bend 装饰音 | R15, 短 Delay |
| ... | ... | ... | ... | ... |

---

## 第三部分：3分钟时间轴与动态能量控制表 (Timeline & Dynamic Arc)
- **0:00 - 0:15 [Intro] (能量: 30%)**
  - **进入乐器**：[列出乐器]
  - **编曲细节**：[说明动机、低频控制与空间感]
- **0:15 - 0:45 [Verse 1] (能量: 40%)**
  - **进入乐器**：[列出乐器]
  - **编曲细节**：[说明 Groove、节奏剥离与主音呈现]
- **0:45 - 1:00 [Pre-Chorus] (能量: 65%)**
  - **进入乐器**：[列出乐器]
  - **编曲细节**：[说明 Build-up 手法、弦乐渐强与转调预备]
- **1:00 - 1:30 [Chorus 1] (能量: 90%)**
  - **进入乐器**：[全乐队切入]
  - **编曲细节**：[全频段铺开、副旋律对位、鼓组 Full Beat]
- [后续结构依此展开...]

---

## 第四部分：对位法与副旋律设计 (Counterpoint Blueprint)
- **主旋律 (Lead Line)**：[给出第 1-8 小节的音高与节奏骨架]
- **副旋律 (Counter-melody)**：[给出对位轨道的音高与节奏，明确指出使用了反向运动/斜向运动/呼应手法]

---

## 第五部分：律动与微时序工程 (Groove & Micro-Timing)
- **Quantize/Swing 设定**：[如：16-Note Swing 54%]
- **低频偏置 (Low-end Shift)**：[如：Kick 在网格上，Bass 延迟 +8ms 增加黏性]
- **打击乐交错节奏**：[如：Hi-hat 使用 3 against 4 复合重音]

---

## 第六部分：反俗套自检报告 (Quality Assurance Check)
- [x] 已消除低频 (20-60Hz) 多乐器冲突。
- [x] 已避免中低频 (250-500Hz) 三和弦拥挤（已采用 Drop-2/Drop-3 散开）。
- [x] 副旋律与主旋律实现节奏错位（非同步跳进）。
- [x] 已加入该风格专属之民族装饰音/合成器 Modulation 调制参数。
```

---

# 第七章：执行原则

将作曲或编曲需求转换为**严谨且可直接用于音乐制作（DAW 编曲、MIDI 制作或谱面绘制）的专业工程蓝图**。避免只输出简化、单薄的和弦循环；从和声张力、织体空间、对位复调、动态曲线与乐器真实演奏法等维度形成完整设计。

交付前确认方案内部一致：调性与和弦拼写合理，音域符合乐器能力，声部没有无意碰撞，时间段与小节数能够对应 BPM 和拍号，风格元素有明确功能而非表面堆砌。用户已有旋律、和声或结构时，以保留其核心辨识度为优先，再进行发展和优化。
