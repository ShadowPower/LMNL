import morningPath from '../../examples/示例曲.lmnl?raw'
import complexRhythm from '../../examples/复杂节奏示例.lmnl?raw'
import silverleafRoad from '../../examples/异世界的晨风_银叶之路.lmnl?raw'
import dawnGate from '../../examples/曙光之门_远行者之舞.lmnl?raw'
import sleepyPrincessOp from '../../examples/在魔王城说晚安OP.lmnl?raw'

export interface BuiltInDemo {
  id: string
  title: string
  summary: string
  source: string
}

export const BUILT_IN_DEMOS: BuiltInDemo[] = [
  {
    id: 'morning-path',
    title: '晨光小径',
    summary: '8 小节完整编曲，包含旋律、钢琴、贝斯与 GM 鼓组',
    source: morningPath,
  },
  {
    id: 'complex-rhythm',
    title: '复杂节奏实验',
    summary: '4 小节花式律动，包含切分贝斯、跨拍重音、幽灵音与五连音过门',
    source: complexRhythm,
  },
  {
    id: 'silverleaf-road',
    title: '异世界的晨风：银叶之路',
    summary: '72 小节凯尔特风冒险乐章，以长笛与竖琴领奏，融合木琴、钢琴、铃铛和完整乐队',
    source: silverleafRoad,
  },
  {
    id: 'dawn-gate',
    title: '曙光之门：远行者之舞',
    summary: '60 小节凯尔特风远行组曲，从高地薄雾渐次展开为充满希望的舞曲',
    source: dawnGate,
  },
  {
    id: 'sleepy-princess-op',
    title: '在魔王城说晚安 OP',
    summary: '动画《在魔王城说晚安》的片头曲；54 小节精细 MIDI 转录，保留多音色编配与动态变化',
    source: sleepyPrincessOp,
  },
]
