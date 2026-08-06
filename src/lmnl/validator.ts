import { stripLMNLComment } from './lexer'

export type DiagnosticSeverity = 'error' | 'warning'

export interface Diagnostic {
  severity: DiagnosticSeverity
  code: string
  line: number
  column: number
  endColumn: number
  message: string
  suggestion?: string
  source: string
}

export interface ValidationResult {
  valid: boolean
  diagnostics: Diagnostic[]
  summary: {
    errors: number
    warnings: number
    lines: number
    bars: number
    tracks: number
    events: number
  }
}

interface Interval {
  start: number
  end: number
  line: number
  source: string
}

const EVENT_TYPES = new Set(['NOTE', 'CHORD', 'REST', 'DRUM', 'TUPLET', 'CC', 'BEND', 'PROGRAM', 'MARK'])
const TRACK_TYPES = new Set(['pitched', 'percussion'])
const DYNAMICS = new Set(['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'])
const ARTICULATIONS = new Set(['staccato', 'tenuto', 'accent', 'marcato', 'fermata'])
const DEFAULT_DRUMS = new Set(['kick', 'snare', 'clap', 'hihat_c', 'hihat_o', 'tom_low', 'tom_mid', 'tom_high', 'crash', 'ride'])
const PITCH_PATTERN = /^(?:[A-G](?:#|b)?-?\d(?:[+-]\d+c)?|\d{1,3})$/
const NUMBER_PATTERN = /^\d+(?:\.\d+)?$/

function midiPitch(pitch: string): number | null {
  const plain = pitch.replace(/[+-]\d+c$/, '')
  if (/^\d+$/.test(plain)) return Number(plain)
  const match = plain.match(/^([A-G])([#b]?)(-?\d)$/)
  if (!match) return null
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
  return (Number(match[3]) + 1) * 12 + base[match[1]] + (match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0)
}

function columnOf(source: string, token?: string): number {
  if (!token) return Math.max(1, source.search(/\S/) + 1)
  const index = source.indexOf(token)
  return index < 0 ? Math.max(1, source.search(/\S/) + 1) : index + 1
}

export function validateLMNL(text: string): ValidationResult {
  const lines = text.replace(/\r/g, '').split('\n')
  const diagnostics: Diagnostic[] = []
  const declaredTracks = new Map<string, { type: string; line: number }>()
  const customDrums = new Set<string>()
  const seenMeta = new Map<string, number>()
  const seenBars = new Map<number, number>()
  const intervals = new Map<string, Interval[]>()
  let section: 'none' | 'meta' | 'tracks' | 'drum_map' | 'bar' = 'none'
  let hasMeta = false, hasTracks = false, currentTrack = '', currentBar = 0
  let signature: [number, number] = [4, 4], barLength = 4, previousBar = 0
  let eventCount = 0

  const add = (severity: DiagnosticSeverity, code: string, line: number, message: string, suggestion?: string, token?: string) => {
    const source = lines[line - 1] ?? ''
    const column = columnOf(source, token)
    diagnostics.push({ severity, code, line, column, endColumn: Math.max(column, column + (token?.length ?? 1) - 1), message, suggestion, source })
  }

  const validatePitch = (pitch: string, line: number) => {
    if (!PITCH_PATTERN.test(pitch)) {
      add('error', 'E301', line, `无效音高“${pitch}”。`, '使用科学音高记法（如 C4、F#3、Bb5）或 MIDI 编号 0..127。', pitch)
      return
    }
    const midi = midiPitch(pitch)
    if (midi === null || midi < 0 || midi > 127) add('error', 'E302', line, `音高“${pitch}”超出 MIDI 0..127 范围。`, '调整音名的八度或直接使用 0..127 的 MIDI 音高。', pitch)
  }

  const validateParams = (params: string, line: number): { voice: number; tie: boolean } => {
    let voice = 1, tie = false
    const trimmed = params.trim()
    if (!trimmed) return { voice, tie }
    const parts = trimmed.split(/\s+/)
    for (const part of parts) {
      const match = part.match(/^([A-Za-z_][\w-]*)=(\S+)$/)
      if (!match) {
        add('error', 'E401', line, `无法识别参数“${part}”。`, '参数必须使用名称=值，例如 dyn=mf art=staccato voice=2 tie=next。', part)
        continue
      }
      const [, name, value] = match
      if (name === 'dyn') {
        const numeric = /^\d+$/.test(value) ? Number(value) : null
        if (!DYNAMICS.has(value) && (numeric === null || numeric < 1 || numeric > 127)) add('error', 'E402', line, `力度“${value}”无效。`, '使用 ppp、pp、p、mp、mf、f、ff、fff 或 1..127。', part)
      } else if (name === 'art') {
        if (!ARTICULATIONS.has(value)) add('warning', 'W401', line, `演奏法“${value}”不在核心演奏法列表中。`, '核心值为 staccato、tenuto、accent、marcato、fermata；确认目标播放器是否支持此值。', part)
      } else if (name === 'voice') {
        if (!/^\d+$/.test(value) || Number(value) < 1) add('error', 'E403', line, `声部编号“${value}”无效。`, 'voice 必须是从 1 开始的正整数。', part)
        else voice = Number(value)
      } else if (name === 'tie') {
        if (value !== 'next') add('error', 'E404', line, `延音参数只支持 tie=next，不能使用“${part}”。`, '将其改为 tie=next。', part)
        else tie = true
      } else add('error', 'E405', line, `未知参数“${name}”。`, '核心参数只有 dyn、art、voice、tie。', part)
    }
    return { voice, tie }
  }

  const addInterval = (track: string, voice: number, start: number, duration: number, line: number) => {
    if (duration <= 0) return
    const key = `${currentBar}\u0000${track}\u0000${voice}`
    const list = intervals.get(key) ?? []
    const end = start + duration
    const overlap = list.find(item => start < item.end - 1e-9 && end > item.start + 1e-9)
    if (overlap) add('warning', 'W501', line, `同一音轨“${track}”的 voice=${voice} 与第 ${overlap.line} 行发生时间重叠。`, '若这是独立声部，请使用不同 voice；若是和弦，请考虑合并为 CHORD。', '@')
    list.push({ start, end, line, source: lines[line - 1] })
    intervals.set(key, list)
  }

  lines.forEach((rawLine, index) => {
    const lineNo = index + 1
    const line = stripLMNLComment(rawLine).trimEnd()
    const trimmed = line.trim()
    if (!trimmed) return

    if (trimmed === 'META:') {
      if (hasMeta) add('error', 'E101', lineNo, 'META 区块重复。', '整份文档只保留一个 META 区块。', 'META')
      if (section !== 'none') add('warning', 'W101', lineNo, 'META 不在文档开头。', '将 META 移到文档最前面。', 'META')
      hasMeta = true; section = 'meta'; currentTrack = ''; return
    }
    if (trimmed === 'TRACKS:') {
      if (!hasMeta) add('error', 'E102', lineNo, 'TRACKS 出现在 META 之前。', '先写 META，再写 TRACKS。', 'TRACKS')
      if (hasTracks) add('error', 'E103', lineNo, 'TRACKS 区块重复。', '将所有音轨声明合并到一个 TRACKS 区块。', 'TRACKS')
      hasTracks = true; section = 'tracks'; currentTrack = ''; return
    }
    if (trimmed === 'DRUM_MAP:') {
      if (!hasTracks) add('error', 'E104', lineNo, 'DRUM_MAP 必须位于 TRACKS 之后。', '先声明 TRACKS，再写可选 DRUM_MAP。', 'DRUM_MAP')
      section = 'drum_map'; currentTrack = ''; return
    }
    const barHeader = trimmed.match(/^BAR\s+(\d+):$/)
    if (barHeader) {
      if (!hasTracks) add('error', 'E105', lineNo, 'BAR 出现在 TRACKS 之前。', '先声明 META 和 TRACKS。', 'BAR')
      currentBar = Number(barHeader[1])
      if (currentBar < 1) add('error', 'E106', lineNo, '小节编号必须从 1 开始。', '将第一个小节写为 BAR 1。', barHeader[1])
      if (seenBars.has(currentBar)) add('error', 'E107', lineNo, `BAR ${currentBar} 重复，首次出现在第 ${seenBars.get(currentBar)} 行。`, '每个小节编号只能出现一次。', String(currentBar))
      if (previousBar && currentBar !== previousBar + 1) add('warning', 'W102', lineNo, `小节编号不连续：BAR ${previousBar} 后出现 BAR ${currentBar}。`, `建议改为 BAR ${previousBar + 1}，或补齐缺失的小节。`, String(currentBar))
      if (!previousBar && currentBar !== 1) add('warning', 'W103', lineNo, `第一个小节是 BAR ${currentBar}，不是 BAR 1。`, '正常文档应从 BAR 1 开始。', String(currentBar))
      seenBars.set(currentBar, lineNo); previousBar = currentBar; section = 'bar'; currentTrack = ''; return
    }
    if (/^BAR\b/.test(trimmed)) {
      add('error', 'E108', lineNo, '小节标题格式无效。', '使用 BAR 1:、BAR 2: 这种格式。', 'BAR'); return
    }

    if (section === 'meta') {
      const match = trimmed.match(/^(title|bpm|key|sig):\s*(.*)$/)
      if (!match) { add('error', 'E110', lineNo, '无法识别 META 字段。', '允许的字段为 title、bpm、key、sig。'); return }
      const [, name, value] = match
      if (seenMeta.has(name)) add('warning', 'W110', lineNo, `META 字段“${name}”重复，首次出现在第 ${seenMeta.get(name)} 行。`, '删除重复字段，避免值覆盖。', name)
      seenMeta.set(name, lineNo)
      if (name === 'title' && !/^"(?:[^"\\]|\\.)*"$/.test(value)) add('error', 'E111', lineNo, 'title 必须是完整的双引号字符串。', '例如 title: "My Song"。', value || 'title')
      if (name === 'bpm' && (!NUMBER_PATTERN.test(value) || Number(value) <= 0)) add('error', 'E112', lineNo, `BPM“${value}”无效。`, 'bpm 必须是大于 0 的数字，例如 bpm: 120。', value || 'bpm')
      if (name === 'key' && !/^[A-G](?:#|b)?_(?:major|minor)$/.test(value)) add('warning', 'W111', lineNo, `调性“${value}”不符合推荐格式。`, '推荐使用 C_major、F#_minor、Bb_major 形式。', value || 'key')
      if (name === 'sig') {
        const sig = value.match(/^(\d+)\/(\d+)$/)
        if (!sig || Number(sig[1]) < 1 || ![1, 2, 4, 8, 16, 32].includes(Number(sig[2]))) add('error', 'E113', lineNo, `拍号“${value}”无效。`, '使用正整数分子和常见二次幂分母，例如 4/4、6/8、7/8。', value || 'sig')
        else { signature = [Number(sig[1]), Number(sig[2])]; barLength = signature[0] * 4 / signature[1] }
      }
      return
    }

    if (section === 'tracks') {
      if (!trimmed.startsWith('-')) { add('error', 'E120', lineNo, '音轨声明必须以“-”开始。', '例如 - id: Piano | type: pitched | program: 0。'); return }
      const parts = trimmed.slice(1).split('|').map(part => part.trim())
      const properties = new Map<string, string>()
      for (const part of parts) {
        const prop = part.match(/^(id|type|program|channel):\s*(\S(?:.*\S)?)$/)
        if (!prop) { add('error', 'E121', lineNo, `无效音轨属性“${part}”。`, '属性格式为 名称: 值，允许 id、type、program、channel。', part); continue }
        if (properties.has(prop[1])) add('error', 'E122', lineNo, `音轨属性“${prop[1]}”重复。`, '每个属性只写一次。', prop[1])
        properties.set(prop[1], prop[2])
      }
      const id = properties.get('id'), type = properties.get('type')
      if (!id) add('error', 'E123', lineNo, '音轨缺少必需属性 id。', '添加 id: 唯一音轨名。', '-')
      if (!type) add('error', 'E124', lineNo, '音轨缺少必需属性 type。', '添加 type: pitched 或 type: percussion。', '-')
      if (id) {
        if (/[:|#]/.test(id)) add('error', 'E125', lineNo, `音轨 ID“${id}”包含保留符号。`, '使用不含冒号、竖线和 # 的简短名称。', id)
        if (declaredTracks.has(id)) add('error', 'E126', lineNo, `音轨 ID“${id}”重复，首次出现在第 ${declaredTracks.get(id)?.line} 行。`, '为每条音轨使用唯一 ID。', id)
        else declaredTracks.set(id, { type: type ?? '', line: lineNo })
      }
      if (type && !TRACK_TYPES.has(type)) add('error', 'E127', lineNo, `音轨类型“${type}”无效。`, 'type 只能是 pitched 或 percussion。', type)
      for (const name of ['program', 'channel']) {
        const value = properties.get(name)
        if (value && (!/^\d+$/.test(value) || Number(value) < (name === 'program' ? 0 : 1) || (name === 'program' ? Number(value) > 127 : Number(value) > 256))) add('error', 'E128', lineNo, `${name} 值“${value}”超出范围。`, name === 'program' ? 'program 必须在 0..127。' : 'channel 必须在 1..256；17 以上通过标准 MIDI Port 映射。', value)
      }
      return
    }

    if (section === 'drum_map') {
      const map = trimmed.match(/^([A-Za-z_][\w-]*):\s*(\d+)$/)
      if (!map) { add('error', 'E130', lineNo, '鼓映射格式无效。', '使用名称: MIDI编号，例如 shaker: 70。'); return }
      if (Number(map[2]) > 127) add('error', 'E131', lineNo, `鼓映射 MIDI 编号“${map[2]}”超出 0..127。`, '使用有效 MIDI 音高。', map[2])
      if (customDrums.has(map[1])) add('warning', 'W130', lineNo, `鼓名称“${map[1]}”重复映射。`, '删除重复映射。', map[1])
      customDrums.add(map[1]); return
    }

    if (section !== 'bar') {
      add('error', 'E140', lineNo, '内容不属于任何有效区块。', '检查是否缺少 META、TRACKS 或 BAR 标题。'); return
    }

    const barProperty = trimmed.match(/^(BPM|SIG|KEY)(?:\s+@(\S+))?:\s*(\S+)$/)
    if (barProperty) {
      currentTrack = ''
      const [, name, positionText, value] = barProperty
      if (positionText) {
        if (name === 'SIG') add('error', 'E146', lineNo, 'SIG 不支持小节内拍位。', '拍号变化会建立新的小节边界，请把 SIG 写在 BAR 开头并省略 @拍位。', `@${positionText}`)
        else if (!NUMBER_PATTERN.test(positionText)) add('error', 'E147', lineNo, `${name} 拍位“@${positionText}”无效。`, '拍位必须是十进制数字，例如 @2.5。', `@${positionText}`)
        else if (Number(positionText) < 1 || Number(positionText) >= barLength + 1) add('error', 'E148', lineNo, `${name} 拍位 @${positionText} 超出 BAR ${currentBar} 的 ${signature.join('/')} 范围。`, `合法范围是 @1.0 到小于 @${barLength + 1}。`, `@${positionText}`)
      }
      if (name === 'BPM' && (!NUMBER_PATTERN.test(value) || Number(value) <= 0)) add('error', 'E141', lineNo, `BPM“${value}”无效。`, '使用大于 0 的数字。', value)
      if (name === 'SIG') {
        const sig = value.match(/^(\d+)\/(\d+)$/)
        if (!sig || Number(sig[1]) < 1 || ![1, 2, 4, 8, 16, 32].includes(Number(sig[2]))) add('error', 'E142', lineNo, `拍号“${value}”无效。`, '例如 SIG: 3/4 或 SIG: 7/8。', value)
        else { signature = [Number(sig[1]), Number(sig[2])]; barLength = signature[0] * 4 / signature[1] }
      }
      if (name === 'KEY' && !/^[A-G](?:#|b)?_(?:major|minor)$/.test(value)) add('warning', 'W141', lineNo, `调性“${value}”不符合推荐格式。`, '推荐使用 G_major、D_minor 等格式。', value)
      return
    }

    const harmony = trimmed.match(/^HARMONY(?:\s+@(\S+))?:\s*(.+)$/)
    if (harmony) {
      currentTrack = ''
      const position = harmony[1] ?? '1.0', label = harmony[2]
      if (!NUMBER_PATTERN.test(position)) add('error', 'E143', lineNo, `和声拍位“${position}”无效。`, '使用 @1.0、@2.5 等十进制拍位。', position)
      else if (Number(position) < 1 || Number(position) >= barLength + 1) add('error', 'E144', lineNo, `和声拍位 @${position} 超出 BAR ${currentBar} 的 ${signature.join('/')} 范围。`, `合法范围是 @1.0 到小于 @${barLength + 1}。`, position)
      if (!/^"(?:[^"\\]|\\.)*"$/.test(label)) add('error', 'E145', lineNo, 'HARMONY 标签必须使用完整双引号。', '例如 HARMONY: "Cmaj7"。', label)
      return
    }

    const trackHeader = trimmed.match(/^([^:]+):$/)
    if (trackHeader && !trimmed.startsWith('-')) {
      currentTrack = trackHeader[1].trim()
      if (!declaredTracks.has(currentTrack)) {
        const caseMatch = [...declaredTracks.keys()].find(id => id.toLowerCase() === currentTrack.toLowerCase())
        add('error', 'E150', lineNo, `音轨“${currentTrack}”未声明。`, caseMatch ? `音轨 ID 区分大小写；是否应写为“${caseMatch}:”？` : '先在 TRACKS 中声明完全相同的 id。', currentTrack)
      }
      return
    }

    if (!trimmed.startsWith('-')) {
      add('error', 'E151', lineNo, '无法识别的小节内容。', '小节中只能包含 BPM、SIG、KEY、HARMONY、音轨标题或事件。'); return
    }
    if (!currentTrack) {
      add('error', 'E152', lineNo, '事件不在任何音轨块中。', '在事件前添加已声明的音轨标题，例如 Piano:。', '-'); return
    }

    eventCount++
    const event = trimmed.match(/^-\s+@(\S+)\s+([A-Za-z_]+)(?:\s+(.*))?$/)
    if (!event) { add('error', 'E200', lineNo, '事件格式无效。', '使用 - @位置 事件类型 事件内容 [参数...]。', '-'); return }
    const [, positionText, eventType, body = ''] = event
    if (!NUMBER_PATTERN.test(positionText)) { add('error', 'E201', lineNo, `事件拍位“@${positionText}”无效。`, '拍位必须是十进制数字，例如 @1.0 或 @2.75。', `@${positionText}`); return }
    const position = Number(positionText), start = position - 1
    if (position < 1 || position >= barLength + 1) add('error', 'E202', lineNo, `事件起点 @${positionText} 超出 BAR ${currentBar} 的 ${signature.join('/')} 范围。`, `合法起点是 @1.0 到小于 @${barLength + 1}。`, `@${positionText}`)
    if (!EVENT_TYPES.has(eventType)) { add('error', 'E203', lineNo, `未知事件类型“${eventType}”。`, '使用 NOTE、CHORD、REST、DRUM、TUPLET、CC、BEND、PROGRAM 或 MARK。', eventType); return }
    const trackType = declaredTracks.get(currentTrack)?.type
    if (eventType === 'DRUM' && trackType === 'pitched') add('warning', 'W203', lineNo, `DRUM 事件位于 pitched 音轨“${currentTrack}”中。`, '建议将鼓事件放入 type: percussion 音轨。', 'DRUM')
    if (['NOTE', 'CHORD', 'TUPLET'].includes(eventType) && trackType === 'percussion') add('warning', 'W204', lineNo, `${eventType} 事件位于 percussion 音轨“${currentTrack}”中。`, '建议使用 DRUM 事件，或将音轨类型改为 pitched。', eventType)

    let duration = 0, params = '', voice = 1, tie = false
    if (eventType === 'NOTE') {
      const match = body.match(/^(\S+)\s+(\S+)(?:\s+(.*))?$/)
      if (!match) { add('error', 'E210', lineNo, 'NOTE 内容不完整。', '格式：NOTE 音高 时值 [参数]。', 'NOTE'); return }
      validatePitch(match[1], lineNo)
      if (!NUMBER_PATTERN.test(match[2]) || Number(match[2]) <= 0) add('error', 'E211', lineNo, `NOTE 时值“${match[2]}”无效。`, '时值必须是大于 0 的十进制数。', match[2])
      else duration = Number(match[2])
      params = match[3] ?? ''
    } else if (eventType === 'CHORD') {
      const match = body.match(/^\[([^\]]*)\]\s+(\S+)(?:\s+(.*))?$/)
      if (!match) { add('error', 'E220', lineNo, 'CHORD 内容格式无效。', '格式：CHORD [C4,E4,G4] 时值 [参数]。', 'CHORD'); return }
      const pitches = match[1].split(',').map(item => item.trim()).filter(Boolean)
      if (pitches.length < 2) add('error', 'E221', lineNo, 'CHORD 至少需要两个音高。', '单音使用 NOTE；和弦使用至少两个逗号分隔音高。', `[${match[1]}]`)
      pitches.forEach(pitch => validatePitch(pitch, lineNo))
      if (!NUMBER_PATTERN.test(match[2]) || Number(match[2]) <= 0) add('error', 'E222', lineNo, `CHORD 时值“${match[2]}”无效。`, '时值必须大于 0。', match[2])
      else duration = Number(match[2])
      params = match[3] ?? ''
    } else if (eventType === 'REST') {
      const match = body.match(/^(\S+)(?:\s+(.*))?$/)
      if (!match || !NUMBER_PATTERN.test(match[1]) || Number(match[1]) <= 0) { add('error', 'E230', lineNo, 'REST 需要一个大于 0 的时值。', '例如 REST 1.0。', 'REST'); return }
      duration = Number(match[1]); params = match[2] ?? ''
    } else if (eventType === 'DRUM') {
      const match = body.match(/^(\[[^\]]*\]|\S+)(?:\s+(\d+(?:\.\d+)?))?(?:\s+(.*))?$/)
      if (!match) { add('error', 'E240', lineNo, 'DRUM 内容格式无效。', '例如 DRUM kick 或 DRUM [kick,hihat_c] 0.25 dyn=mf。', 'DRUM'); return }
      const names = match[1].replace(/^\[|\]$/g, '').split(',').map(item => item.trim()).filter(Boolean)
      if (!names.length) add('error', 'E241', lineNo, 'DRUM 列表不能为空。', '至少指定一个默认或自定义鼓名。', match[1])
      names.forEach(name => { if (!DEFAULT_DRUMS.has(name) && !customDrums.has(name)) add('error', 'E242', lineNo, `未知鼓名“${name}”。`, '使用默认鼓名，或先在 DRUM_MAP 中声明。', name) })
      duration = match[2] ? Number(match[2]) : .25; params = match[3] ?? ''
    } else if (eventType === 'TUPLET') {
      const match = body.match(/^(\d+):(\d+)\s+\[([^\]]*)\]\s+(\S+)(?:\s+(.*))?$/)
      if (!match) { add('error', 'E250', lineNo, 'TUPLET 内容格式无效。', '例如 TUPLET 3:2 [C4,D4,E4] 1.0。', 'TUPLET'); return }
      const left = Number(match[1]), right = Number(match[2]), pitches = match[3].split(',').map(item => item.trim()).filter(Boolean)
      if (left < 2 || right < 1) add('error', 'E251', lineNo, `连音比例“${left}:${right}”无效。`, '比例两侧使用正整数，左侧通常至少为 2。', `${left}:${right}`)
      if (pitches.length !== left) add('error', 'E252', lineNo, `TUPLET 比例左侧为 ${left}，但列表包含 ${pitches.length} 个音。`, `提供恰好 ${left} 个音高。`, `[${match[3]}]`)
      pitches.forEach(pitch => validatePitch(pitch, lineNo))
      if (!NUMBER_PATTERN.test(match[4]) || Number(match[4]) <= 0) add('error', 'E253', lineNo, `TUPLET 总时值“${match[4]}”无效。`, '总时值必须大于 0。', match[4])
      else duration = Number(match[4])
      params = match[5] ?? ''
    } else if (eventType === 'CC') {
      const match = body.match(/^(\S+)\s+(\S+)$/)
      if (!match || !/^\d+$/.test(match[1]) || !/^\d+$/.test(match[2])) { add('error', 'E260', lineNo, 'CC 需要两个整数：控制器编号和值。', '例如 CC 64 127。', 'CC'); return }
      if (Number(match[1]) > 127) add('error', 'E261', lineNo, `CC 编号“${match[1]}”超出 0..127。`, '使用有效控制器编号。', match[1])
      if (Number(match[2]) > 127) add('error', 'E262', lineNo, `CC 值“${match[2]}”超出 0..127。`, '使用 0..127 的值。', match[2])
    } else if (eventType === 'BEND') {
      if (!/^-?\d+$/.test(body) || Number(body) < -8192 || Number(body) > 8191) add('error', 'E270', lineNo, `BEND 值“${body}”无效。`, '使用 -8192..8191 的整数，0 表示居中。', body || 'BEND')
    } else if (eventType === 'PROGRAM') {
      if (!/^\d+$/.test(body) || Number(body) > 127) add('error', 'E275', lineNo, `PROGRAM 值“${body}”无效。`, '使用 0..127 的 GM Program 编号。', body || 'PROGRAM')
    } else if (eventType === 'MARK') {
      if (!/^"(?:[^"\\]|\\.)*"$/.test(body)) add('error', 'E280', lineNo, 'MARK 文本必须使用完整双引号。', '例如 MARK "Verse"。', body || 'MARK')
    }

    if (params) ({ voice, tie } = validateParams(params, lineNo))
    if (duration > 0) {
      const end = start + duration
      if (end > barLength + 1e-9) add('warning', 'W201', lineNo, `事件结束于小节局部时间 ${end.toFixed(3)}，超过 ${signature.join('/')} 小节长度 ${barLength}。`, tie ? '即使使用 tie=next，也建议在小节线处拆分事件，并在下一小节从 @1.0 继续。' : '在小节线处拆分事件；需要持续时在前一段添加 tie=next。', '@')
      if (['NOTE', 'CHORD', 'REST', 'TUPLET'].includes(eventType)) addInterval(currentTrack, voice, start, duration, lineNo)
    }
  })

  if (!hasMeta) add('error', 'E001', 1, '文档缺少 META 区块。', '在文档开头添加 META。')
  if (!hasTracks) add('error', 'E002', 1, '文档缺少 TRACKS 区块。', '在 META 后添加 TRACKS。')
  if (!seenBars.size) add('error', 'E003', 1, '文档没有任何 BAR。', '至少添加 BAR 1。')
  if (hasMeta) for (const field of ['title', 'bpm', 'key', 'sig']) if (!seenMeta.has(field)) add('warning', 'W001', 1, `META 未显式设置“${field}”，将使用默认值。`, `建议添加 ${field} 字段以减少歧义。`, 'META')
  if (hasTracks && !declaredTracks.size) add('error', 'E004', 1, 'TRACKS 中没有有效音轨声明。', '至少声明一条带 id 和 type 的音轨。', 'TRACKS')

  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column || (a.severity === 'error' ? -1 : 1))
  const errors = diagnostics.filter(item => item.severity === 'error').length
  const warnings = diagnostics.length - errors
  return { valid: errors === 0, diagnostics, summary: { errors, warnings, lines: lines.length, bars: seenBars.size, tracks: declaredTracks.size, events: eventCount } }
}
