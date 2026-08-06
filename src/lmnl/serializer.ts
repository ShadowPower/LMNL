import { formatLMNL } from './formatter'
import type { BarInfo, Song, TimelineEvent, Track } from './types'

const DEFAULT_DRUMS = new Map<number, string>([
  [36, 'kick'], [38, 'snare'], [39, 'clap'], [42, 'hihat_c'], [45, 'tom_low'],
  [46, 'hihat_o'], [47, 'tom_mid'], [49, 'crash'], [50, 'tom_high'], [51, 'ride'],
])

const GM_DRUMS = new Map<number, string>([
  [35, 'kick_acoustic'], [36, 'kick'], [37, 'side_stick'], [38, 'snare'],
  [39, 'clap'], [40, 'snare_electric'], [41, 'tom_floor_low'], [42, 'hihat_c'],
  [43, 'tom_floor_high'], [44, 'hihat_pedal'], [45, 'tom_low'], [46, 'hihat_o'],
  [47, 'tom_mid'], [48, 'tom_high_mid'], [49, 'crash'], [50, 'tom_high'],
  [51, 'ride'], [52, 'china_cymbal'], [53, 'ride_bell'], [54, 'tambourine'],
  [55, 'splash_cymbal'], [56, 'cowbell'], [57, 'crash_2'], [58, 'vibraslap'],
  [59, 'ride_2'], [60, 'bongo_high'], [61, 'bongo_low'], [62, 'conga_mute_high'],
  [63, 'conga_open_high'], [64, 'conga_low'], [65, 'timbale_high'], [66, 'timbale_low'],
  [67, 'agogo_high'], [68, 'agogo_low'], [69, 'cabasa'], [70, 'maracas'],
  [71, 'whistle_short'], [72, 'whistle_long'], [73, 'guiro_short'], [74, 'guiro_long'],
  [75, 'claves'], [76, 'woodblock_high'], [77, 'woodblock_low'], [78, 'cuica_mute'],
  [79, 'cuica_open'], [80, 'triangle_mute'], [81, 'triangle_open'],
])

const FLAT_KEYS = new Set([
  'F_major', 'Bb_major', 'Eb_major', 'Ab_major', 'Db_major', 'Gb_major', 'Cb_major',
  'D_minor', 'G_minor', 'C_minor', 'F_minor', 'Bb_minor', 'Eb_minor', 'Ab_minor',
])

interface GroupedNote {
  kind: 'note' | 'drum'
  trackId: string
  quarterPosition: number
  quarterDuration: number
  pitches: number[]
  cents: number
  velocity: number
  articulation?: string
  voice: number
  order: number
}

interface OutputEvent {
  kind: TimelineEvent['type'] | 'group'
  trackId: string
  quarterPosition: number
  quarterDuration: number
  group?: GroupedNote
  source?: TimelineEvent
  tieNext?: boolean
  order: number
}

function decimal(value: number): string {
  if (Math.abs(value - Math.round(value)) < 1e-12) return `${Math.round(value)}.0`
  return value.toFixed(12).replace(/0+$/, '').replace(/\.$/, '.0')
}

function metadataNumber(value: number): string {
  if (Math.abs(value - Math.round(value)) < 1e-4) return String(Math.round(value))
  return value.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')
}

function quoted(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}

function safeTrackIds(tracks: Track[]): { tracks: Track[]; ids: Map<string, string> } {
  const used = new Set<string>()
  const ids = new Map<string, string>()
  const safe = tracks.map((track, index) => {
    const cleaned = track.id.replace(/[\u0000-\u001f\u007f:|#]/g, ' ').replace(/\s+/g, ' ').trim()
    const base = !cleaned || cleaned.startsWith('-') ? `Program ${track.program}` : cleaned
    let id = base
    let suffix = 2
    while (used.has(id)) id = `${base} ${suffix++}`
    used.add(id)
    ids.set(track.id, id)
    return { ...track, id }
  })
  return { tracks: safe, ids }
}

function pitchName(pitch: number, cents: number, key: string): string {
  const names = FLAT_KEYS.has(key)
    ? ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
    : ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const base = `${names[pitch % 12]}${Math.floor(pitch / 12) - 1}`
  return cents ? `${base}${cents > 0 ? '+' : ''}${Math.round(cents)}c` : base
}

function drumName(pitch: number): string {
  return GM_DRUMS.get(pitch) ?? `midi_${pitch}`
}

function cleanAutomation(events: TimelineEvent[]): TimelineEvent[] {
  const state = new Map<string, number>()
  return [...events].sort((a, b) => a.quarterPosition - b.quarterPosition || a.line - b.line).filter(event => {
    if (event.type !== 'cc' && event.type !== 'bend' && event.type !== 'program') return true
    const key = event.type === 'cc'
      ? `${event.trackId}|cc|${event.controller}`
      : event.type === 'program' ? `channel|${event.channel ?? event.trackId}|program` : `${event.trackId}|bend`
    const value = event.type === 'program' ? event.program ?? 0 : event.value ?? 0
    if (event.type === 'bend' && value === 0 && !state.has(key)) {
      state.set(key, value)
      return false
    }
    if (state.get(key) === value) return false
    state.set(key, value)
    return true
  })
}

function groupNotes(events: TimelineEvent[], ids: Map<string, string>): { groups: GroupedNote[]; others: TimelineEvent[] } {
  const notes = events.filter(event => event.type === 'note' || event.type === 'drum')
  const others = events.filter(event => event.type !== 'note' && event.type !== 'drum').map(event => ({ ...event, trackId: ids.get(event.trackId) ?? event.trackId }))
  const buckets = new Map<string, TimelineEvent[]>()
  for (const event of notes) {
    const trackId = ids.get(event.trackId) ?? event.trackId
    const key = [event.type, trackId, event.quarterPosition.toFixed(12), event.quarterDuration.toFixed(12), event.velocity, event.cents ?? 0, event.articulation ?? ''].join('|')
    const bucket = buckets.get(key) ?? []
    bucket.push({ ...event, trackId })
    buckets.set(key, bucket)
  }

  const groups: GroupedNote[] = []
  for (const bucket of buckets.values()) {
    const layers: TimelineEvent[][] = []
    for (const event of bucket.sort((a, b) => a.pitch - b.pitch || a.line - b.line)) {
      let layer = layers.find(items => !items.some(item => item.pitch === event.pitch))
      if (!layer) { layer = []; layers.push(layer) }
      layer.push(event)
    }
    for (const layer of layers) {
      const first = layer[0]
      groups.push({
        kind: first.type as 'note' | 'drum', trackId: first.trackId,
        quarterPosition: first.quarterPosition, quarterDuration: first.quarterDuration,
        pitches: layer.map(event => event.pitch), cents: first.cents ?? 0,
        velocity: first.velocity, articulation: first.articulation, voice: 1,
        order: Math.min(...layer.map(event => event.line)),
      })
    }
  }

  const byTrack = new Map<string, GroupedNote[]>()
  for (const group of groups.filter(group => group.kind === 'note')) {
    const list = byTrack.get(group.trackId) ?? []
    list.push(group)
    byTrack.set(group.trackId, list)
  }
  for (const list of byTrack.values()) {
    const voiceEnds: number[] = []
    for (const group of list.sort((a, b) => a.quarterPosition - b.quarterPosition || a.order - b.order)) {
      let voice = voiceEnds.findIndex(end => end <= group.quarterPosition + 1e-10)
      if (voice < 0) voice = voiceEnds.length
      voiceEnds[voice] = group.quarterPosition + group.quarterDuration
      group.voice = voice + 1
    }
  }
  return { groups, others }
}

function normalizedBars(song: Song, maximumPosition: number): BarInfo[] {
  const fallbackLength = song.signature[0] * 4 / song.signature[1]
  const bars = song.barMap.length ? song.barMap.map(bar => ({ ...bar, signature: [...bar.signature] as [number, number] })) : [{
    number: 1, quarterStart: 0, quarterLength: fallbackLength, bpm: song.bpm,
    signature: [...song.signature] as [number, number], key: song.key, line: 0,
  }]
  while (maximumPosition >= bars.at(-1)!.quarterStart + bars.at(-1)!.quarterLength - 1e-9) {
    const previous = bars.at(-1)!
    bars.push({ ...previous, number: previous.number + 1, quarterStart: previous.quarterStart + previous.quarterLength, line: 0 })
  }
  return bars
}

function barIndexAt(bars: BarInfo[], quarter: number): number {
  let low = 0, high = bars.length
  while (low < high) {
    const middle = (low + high) >>> 1
    if (bars[middle].quarterStart <= quarter + 1e-9) low = middle + 1
    else high = middle
  }
  return Math.max(0, low - 1)
}

export function serializeLMNL(song: Song): string {
  const { tracks, ids } = safeTrackIds(song.tracks)
  const cleaned = cleanAutomation(song.events)
  const { groups, others } = groupNotes(cleaned, ids)
  const maximumPosition = Math.max(
    0,
    ...groups.map(group => group.quarterPosition + group.quarterDuration),
    ...others.map(event => event.quarterPosition),
    ...song.tempoChanges.map(change => change.quarterPosition),
    ...song.timeSignatureChanges.map(change => change.quarterPosition),
    ...song.keyChanges.map(change => change.quarterPosition),
  )
  const bars = normalizedBars(song, maximumPosition)
  const eventsByBar = new Map<number, Map<string, OutputEvent[]>>()
  const push = (barIndex: number, event: OutputEvent) => {
    const bar = eventsByBar.get(barIndex) ?? new Map<string, OutputEvent[]>()
    const list = bar.get(event.trackId) ?? []
    list.push(event); bar.set(event.trackId, list); eventsByBar.set(barIndex, bar)
  }

  for (const event of others) {
    const index = barIndexAt(bars, event.quarterPosition)
    push(index, { kind: event.type, trackId: event.trackId, quarterPosition: event.quarterPosition, quarterDuration: 0, source: event, order: event.line })
  }
  for (const group of groups) {
    const end = group.quarterPosition + group.quarterDuration
    let cursor = group.quarterPosition
    while (cursor < end - 1e-10) {
      const index = barIndexAt(bars, cursor)
      const barEnd = bars[index].quarterStart + bars[index].quarterLength
      const fragmentEnd = Math.min(end, barEnd)
      push(index, {
        kind: 'group', trackId: group.trackId, quarterPosition: cursor,
        quarterDuration: fragmentEnd - cursor, group, tieNext: fragmentEnd < end - 1e-10, order: group.order,
      })
      cursor = fragmentEnd
    }
  }

  const usedDrumPitches = [...new Set(groups.filter(group => group.kind === 'drum').flatMap(group => group.pitches))].sort((a, b) => a - b)
  const initialTempo = song.tempoChanges.find(change => Math.abs(change.quarterPosition) < 1e-9)?.bpm ?? song.bpm
  const initialSignature = song.timeSignatureChanges.find(change => Math.abs(change.quarterPosition) < 1e-9)
  const initialKey = song.keyChanges.find(change => Math.abs(change.quarterPosition) < 1e-9)?.key ?? song.key
  const signature: [number, number] = initialSignature ? [initialSignature.numerator, initialSignature.denominator] : song.signature
  const lines = [
    'META:',
    `title: ${quoted(song.title || 'Untitled')}`,
    `bpm: ${metadataNumber(initialTempo)}`,
    `key: ${initialKey}`,
    `sig: ${signature[0]}/${signature[1]}`,
    'TRACKS:',
    ...tracks.map(track => `- id: ${track.id} | type: ${track.type} | program: ${track.program} | channel: ${track.channel ?? (track.type === 'percussion' ? 10 : 1)}`),
  ]
  const customDrums = usedDrumPitches.filter(pitch => !DEFAULT_DRUMS.has(pitch))
  if (customDrums.length) lines.push('DRUM_MAP:', ...customDrums.map(pitch => `${drumName(pitch)}: ${pitch}`))

  const trackOrder = new Map(tracks.map((track, index) => [track.id, index]))
  for (let index = 0; index < bars.length; index++) {
    const bar = bars[index]
    lines.push(`BAR ${index + 1}:`)

    const signatureChanges = song.timeSignatureChanges.filter(change => change.quarterPosition > 1e-9 && Math.abs(change.quarterPosition - bar.quarterStart) < 1e-8)
    for (const change of signatureChanges) lines.push(`SIG: ${change.numerator}/${change.denominator}`)
    const tempoChanges = song.tempoChanges.filter(change => change.quarterPosition > 1e-9 && barIndexAt(bars, change.quarterPosition) === index)
    for (const change of tempoChanges) {
      const position = change.quarterPosition - bar.quarterStart + 1
      lines.push(`BPM${Math.abs(position - 1) < 1e-9 ? '' : ` @${decimal(position)}`}: ${metadataNumber(change.bpm)}`)
    }
    const keyChanges = song.keyChanges.filter(change => change.quarterPosition > 1e-9 && barIndexAt(bars, change.quarterPosition) === index)
    for (const change of keyChanges) {
      const position = change.quarterPosition - bar.quarterStart + 1
      lines.push(`KEY${Math.abs(position - 1) < 1e-9 ? '' : ` @${decimal(position)}`}: ${change.key}`)
    }
    for (const harmony of song.harmonies.filter(item => item.bar === bar.number)) {
      lines.push(`HARMONY${Math.abs(harmony.position - 1) < 1e-9 ? '' : ` @${decimal(harmony.position)}`}: ${quoted(harmony.label)}`)
    }

    const trackEvents = eventsByBar.get(index)
    if (!trackEvents) continue
    for (const [trackId, events] of [...trackEvents.entries()].sort((a, b) => (trackOrder.get(a[0]) ?? 0) - (trackOrder.get(b[0]) ?? 0))) {
      lines.push(`${trackId}:`)
      events.sort((a, b) => a.quarterPosition - b.quarterPosition || a.order - b.order || a.kind.localeCompare(b.kind))
      for (const event of events) {
        const position = decimal(event.quarterPosition - bar.quarterStart + 1)
        if (event.kind === 'cc') lines.push(`- @${position} CC ${event.source?.controller} ${event.source?.value}`)
        else if (event.kind === 'bend') lines.push(`- @${position} BEND ${event.source?.value}`)
        else if (event.kind === 'program') lines.push(`- @${position} PROGRAM ${event.source?.program}`)
        else if (event.kind === 'marker') lines.push(`- @${position} MARK ${quoted(event.source?.label ?? '')}`)
        else if (event.kind === 'group' && event.group) {
          const group = event.group
          const params = [`dyn=${group.velocity}`]
          if (group.articulation) params.push(`art=${group.articulation}`)
          if (group.voice > 1) params.push(`voice=${group.voice}`)
          if (event.tieNext) params.push('tie=next')
          const names = group.kind === 'drum'
            ? group.pitches.map(drumName)
            : group.pitches.map(pitch => pitchName(pitch, group.cents, bar.key || initialKey))
          const body = group.kind === 'drum'
            ? `DRUM ${names.length > 1 ? `[${names.join(',')}]` : names[0]}`
            : names.length > 1 ? `CHORD [${names.join(',')}]` : `NOTE ${names[0]}`
          lines.push(`- @${position} ${body} ${decimal(event.quarterDuration)} ${params.join(' ')}`)
        }
      }
    }
  }
  return formatLMNL(lines.join('\n'))
}
