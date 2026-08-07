import type { BarInfo, Harmony, Song, TempoChange, TimelineEvent } from './types'

export interface HarmonySegment {
  label: string
  start: number
  end: number
}

export function normalizeTempoMap(changes: TempoChange[], fallbackBpm: number): TempoChange[] {
  const sorted = [...changes].sort((a, b) => a.quarterPosition - b.quarterPosition || a.line - b.line)
  const deduplicated: TempoChange[] = []
  for (const change of sorted) {
    const previous = deduplicated.at(-1)
    if (previous?.quarterPosition === change.quarterPosition) deduplicated[deduplicated.length - 1] = change
    else deduplicated.push(change)
  }
  if (!deduplicated.length || deduplicated[0].quarterPosition > 0) deduplicated.unshift({ quarterPosition: 0, bpm: fallbackBpm, bar: 1, line: 0 })
  return deduplicated
}

export function quarterToSeconds(song: Pick<Song, 'tempoChanges' | 'bpm'>, quarter: number): number {
  const changes = normalizeTempoMap(song.tempoChanges, song.bpm)
  let seconds = 0
  for (let index = 0; index < changes.length; index++) {
    const current = changes[index]
    if (quarter <= current.quarterPosition) break
    const end = Math.min(quarter, changes[index + 1]?.quarterPosition ?? quarter)
    seconds += Math.max(0, end - current.quarterPosition) * 60 / current.bpm
    if (end === quarter) break
  }
  return seconds
}

export function secondsToQuarter(song: Pick<Song, 'tempoChanges' | 'bpm' | 'quarterLength'>, seconds: number): number {
  if (seconds <= 0) return 0
  const changes = normalizeTempoMap(song.tempoChanges, song.bpm)
  let elapsed = 0
  for (let index = 0; index < changes.length; index++) {
    const current = changes[index]
    const nextQuarter = changes[index + 1]?.quarterPosition ?? song.quarterLength
    const segmentSeconds = Math.max(0, nextQuarter - current.quarterPosition) * 60 / current.bpm
    if (elapsed + segmentSeconds >= seconds) return Math.min(song.quarterLength, current.quarterPosition + (seconds - elapsed) * current.bpm / 60)
    elapsed += segmentSeconds
  }
  return song.quarterLength
}

export function durationSeconds(song: Pick<Song, 'tempoChanges' | 'bpm' | 'quarterLength'>): number {
  return quarterToSeconds(song, song.quarterLength)
}

export function barAtQuarter(barMap: BarInfo[], quarter: number): BarInfo | undefined {
  if (!barMap.length) return undefined
  return barMap[barIndexAtQuarter(barMap, quarter)]
}

export function localPosition(bar: BarInfo | undefined, quarter: number): number {
  return bar ? quarter - bar.quarterStart + 1 : quarter + 1
}

export function quarterToBarPosition(barMap: BarInfo[], signature: [number, number], quarter: number): number {
  const fallbackLength = signature[0] * 4 / signature[1]
  if (!barMap.length) return quarter / fallbackLength
  const index = barIndexAtQuarter(barMap, quarter)
  const bar = barMap[index]
  return index + (quarter - bar.quarterStart) / (bar.quarterLength || fallbackLength)
}

function barIndexAtQuarter(barMap: BarInfo[], quarter: number): number {
  let low = 0
  let high = barMap.length
  const target = quarter + 1e-9
  while (low < high) {
    const middle = (low + high) >>> 1
    if (barMap[middle].quarterStart <= target) low = middle + 1
    else high = middle
  }
  return Math.max(0, low - 1)
}

export function barPositionToQuarter(barMap: BarInfo[], signature: [number, number], position: number): number {
  const fallbackLength = signature[0] * 4 / signature[1]
  if (!barMap.length) return position * fallbackLength
  if (position < 0) return barMap[0].quarterStart + position * (barMap[0].quarterLength || fallbackLength)
  const index = Math.floor(position)
  if (index < barMap.length) {
    const bar = barMap[index]
    return bar.quarterStart + (position - index) * (bar.quarterLength || fallbackLength)
  }
  const last = barMap.at(-1)!
  const end = last.quarterStart + last.quarterLength
  return end + (position - barMap.length) * (last.quarterLength || fallbackLength)
}

export function quarterSpanForBars(barMap: BarInfo[], signature: [number, number], count = 8): number {
  const fallbackLength = signature[0] * 4 / signature[1]
  if (!barMap.length) return fallbackLength * count
  const bars = barMap.slice(0, count)
  const last = bars.at(-1)!
  const measured = last.quarterStart + last.quarterLength - bars[0].quarterStart
  const missing = Math.max(0, count - bars.length)
  return measured + missing * (last.quarterLength || fallbackLength)
}

export function buildHarmonySegments(harmonies: Harmony[], barMap: BarInfo[]): HarmonySegment[] {
  const bars = new Map(barMap.map(bar => [bar.number, bar]))
  const ordered = [...harmonies].sort((a, b) => a.absolutePosition - b.absolutePosition || a.position - b.position)
  const segments: HarmonySegment[] = []

  ordered.forEach((harmony, index) => {
    const bar = bars.get(harmony.bar)
    if (!bar) return
    const barEnd = bar.quarterStart + bar.quarterLength
    const next = ordered[index + 1]
    const end = next?.bar === harmony.bar ? Math.min(next.absolutePosition, barEnd) : barEnd
    if (end <= harmony.absolutePosition) return

    const previous = segments.at(-1)
    if (previous?.label === harmony.label && Math.abs(previous.end - harmony.absolutePosition) < 1e-8) {
      previous.end = end
    } else {
      segments.push({ label: harmony.label, start: harmony.absolutePosition, end })
    }
  })

  return segments
}

export function mergeTiedNotes(events: TimelineEvent[]): TimelineEvent[] {
  const consumed = new Set<string>()
  const output: TimelineEvent[] = []
  const ordered = [...events].sort((a, b) => a.quarterPosition - b.quarterPosition || a.line - b.line)
  for (const event of ordered) {
    if (consumed.has(event.id)) continue
    if ((event.type !== 'note' && event.type !== 'drum') || !event.tieNext) { output.push(event); continue }
    const merged = { ...event, sourceLines: [event.line], tieNext: false }
    let cursor = event
    while (cursor.tieNext) {
      const expected = cursor.quarterPosition + cursor.quarterDuration
      const next = ordered.find(candidate => !consumed.has(candidate.id) && candidate.id !== event.id && candidate.type === event.type && candidate.trackId === event.trackId && candidate.pitch === event.pitch && (candidate.voice ?? 1) === (event.voice ?? 1) && Math.abs(candidate.quarterPosition - expected) < 1e-8)
      if (!next) break
      consumed.add(next.id)
      merged.quarterDuration += next.quarterDuration
      merged.sourceLines!.push(next.line)
      cursor = next
    }
    output.push(merged)
  }
  return output.sort((a, b) => a.quarterPosition - b.quarterPosition || a.trackId.localeCompare(b.trackId) || a.pitch - b.pitch)
}
