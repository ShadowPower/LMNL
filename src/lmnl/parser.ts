import { Rational } from './rational'
import { stripLMNLComment } from './lexer'
import { mergeTiedNotes, normalizeTempoMap } from './timeline'
import type { BarInfo, KeyChange, Song, TempoChange, TimelineEvent, TimeSignatureChange, Track } from './types'
import { validateLMNL } from './validator'

const COLORS = ['#7c6ff2', '#42d392', '#f6c85f', '#ff7a90', '#56b4e9', '#c084fc', '#e78ac3', '#a6d854']
const DYNAMICS: Record<string, number> = { ppp: 30, pp: 42, p: 54, mp: 68, mf: 82, f: 98, ff: 112, fff: 122 }
const DEFAULT_DRUMS: Record<string, number> = { kick: 36, snare: 38, clap: 39, hihat_c: 42, hihat_o: 46, tom_low: 45, tom_mid: 47, tom_high: 50, crash: 49, ride: 51 }

interface EventParameters {
  velocity: number
  voice: number
  articulation?: string
  tieNext: boolean
}

function parseParameters(text = ''): EventParameters {
  const values = Object.fromEntries([...text.matchAll(/\b(dyn|art|voice|tie)=([^\s]+)/g)].map(match => [match[1], match[2]]))
  const numericVelocity = Number(values.dyn)
  return {
    velocity: DYNAMICS[values.dyn] ?? (Number.isInteger(numericVelocity) ? Math.max(1, Math.min(127, numericVelocity)) : 82),
    voice: Math.max(1, Number(values.voice) || 1),
    articulation: values.art,
    tieNext: values.tie === 'next',
  }
}

function pitchInfo(value: string): { midi: number; cents: number } | null {
  if (/^\d+$/.test(value)) {
    const midi = Number(value)
    return midi >= 0 && midi <= 127 ? { midi, cents: 0 } : null
  }
  const match = value.match(/^([A-Ga-g])([#b]?)(-?\d)(?:([+-]\d+)c)?$/)
  if (!match) return null
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
  const midi = (Number(match[3]) + 1) * 12 + base[match[1].toUpperCase()] + (match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0)
  return midi >= 0 && midi <= 127 ? { midi, cents: Number(match[4] || 0) } : null
}

export function pitchToMidi(value: string): number {
  return pitchInfo(value)?.midi ?? 60
}

export function midiToPitch(pitch: number): string {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  return `${names[((pitch % 12) + 12) % 12]}${Math.floor(pitch / 12) - 1}`
}

export function parseLMNL(text: string): Song {
  const validation = validateLMNL(text)
  const lines = text.replace(/\r/g, '').split('\n')
  const tracks: Track[] = []
  const rawEvents: TimelineEvent[] = []
  const harmonies: Song['harmonies'] = []
  const tempoChanges: TempoChange[] = []
  const timeSignatureChanges: TimeSignatureChange[] = []
  const keyChanges: KeyChange[] = []
  const barMap: BarInfo[] = []
  const drumMap = { ...DEFAULT_DRUMS }
  let title = 'Untitled', initialBpm = 120, initialKey = 'C_major'
  let initialSignature: [number, number] = [4, 4]
  let currentBpm = initialBpm, currentKey = initialKey, currentSignature: [number, number] = initialSignature
  let section = '', currentTrack = '', currentBar: BarInfo | undefined
  let barStart = Rational.from(0), currentBarLength = Rational.from(4)
  let eventSerial = 0

  const finishCurrentBar = () => {
    if (!currentBar) return
    currentBar.quarterLength = currentBarLength.toNumber()
    barStart = barStart.add(currentBarLength)
  }

  const pushNote = (kind: TimelineEvent['sourceKind'], pitchText: string, absolute: Rational, duration: Rational, line: number, params: EventParameters, label?: string) => {
    const pitch = pitchInfo(pitchText)
    if (!pitch || !currentBar) return
    rawEvents.push({
      id: `e-${line}-${eventSerial++}`, type: kind === 'DRUM' ? 'drum' : 'note', sourceKind: kind,
      trackId: currentTrack, quarterPosition: absolute.toNumber(), quarterDuration: duration.toNumber(),
      pitch: pitch.midi, cents: pitch.cents, velocity: params.velocity, channel: tracks.find(track => track.id === currentTrack)?.channel,
      voice: params.voice, articulation: params.articulation, tieNext: params.tieNext,
      line, bar: currentBar.number, label,
    })
  }

  lines.forEach((rawLine, index) => {
    const lineNo = index + 1
    const trimmed = stripLMNLComment(rawLine).trim()
    if (!trimmed) return
    if (/^(META|TRACKS|DRUM_MAP):$/.test(trimmed)) { section = trimmed.slice(0, -1); currentTrack = ''; return }

    const barHeader = trimmed.match(/^BAR\s+(\d+):$/)
    if (barHeader) {
      finishCurrentBar()
      section = 'BAR'; currentTrack = ''
      currentBarLength = new Rational(BigInt(currentSignature[0] * 4), BigInt(currentSignature[1]))
      currentBar = { number: Number(barHeader[1]), quarterStart: barStart.toNumber(), quarterLength: currentBarLength.toNumber(), bpm: currentBpm, signature: [...currentSignature], key: currentKey, line: lineNo }
      barMap.push(currentBar)
      return
    }

    if (section === 'META') {
      const meta = trimmed.match(/^(title|bpm|key|sig):\s*(.+)$/)
      if (!meta) return
      const value = meta[2].replace(/^"|"$/g, '')
      if (meta[1] === 'title') title = value
      if (meta[1] === 'bpm' && Number(value) > 0) initialBpm = currentBpm = Number(value)
      if (meta[1] === 'key') initialKey = currentKey = value
      if (meta[1] === 'sig') {
        const [numerator, denominator] = value.split('/').map(Number)
        if (numerator > 0 && denominator > 0) initialSignature = currentSignature = [numerator, denominator]
      }
      return
    }

    if (section === 'TRACKS' && trimmed.startsWith('-')) {
      const properties = Object.fromEntries(trimmed.slice(1).split('|').map(part => part.trim().split(/:\s*/, 2)))
      if (!properties.id || !properties.type || tracks.some(track => track.id === properties.id)) return
      tracks.push({ id: properties.id, type: properties.type === 'percussion' ? 'percussion' : 'pitched', program: Number(properties.program) || 0, channel: properties.channel ? Number(properties.channel) : undefined, color: COLORS[tracks.length % COLORS.length] })
      return
    }

    if (section === 'DRUM_MAP') {
      const mapping = trimmed.match(/^([A-Za-z_][\w-]*):\s*(\d+)$/)
      if (mapping && Number(mapping[2]) <= 127) drumMap[mapping[1]] = Number(mapping[2])
      return
    }

    if (section !== 'BAR' || !currentBar) return
    const localBpm = trimmed.match(/^BPM(?:\s+@(\d+(?:\.\d+)?))?:\s*(\d+(?:\.\d+)?)$/)
    if (localBpm) {
      const position = Rational.from(localBpm[1] || '1.0')
      currentBpm = Number(localBpm[2])
      if (position.compare(Rational.from(1)) === 0) currentBar.bpm = currentBpm
      tempoChanges.push({ quarterPosition: barStart.add(position.subtract(Rational.from(1))).toNumber(), bpm: currentBpm, bar: currentBar.number, line: lineNo }); currentTrack = ''; return
    }
    const localSignature = trimmed.match(/^SIG:\s*(\d+)\/(\d+)$/)
    if (localSignature) {
      currentSignature = [Number(localSignature[1]), Number(localSignature[2])]
      currentBarLength = new Rational(BigInt(currentSignature[0] * 4), BigInt(currentSignature[1]))
      currentBar.signature = [...currentSignature]; currentBar.quarterLength = currentBarLength.toNumber()
      timeSignatureChanges.push({ quarterPosition: currentBar.quarterStart, numerator: currentSignature[0], denominator: currentSignature[1], bar: currentBar.number, line: lineNo }); currentTrack = ''; return
    }
    const localKey = trimmed.match(/^KEY(?:\s+@(\d+(?:\.\d+)?))?:\s*(\S+)$/)
    if (localKey) {
      const position = Rational.from(localKey[1] || '1.0')
      currentKey = localKey[2]
      if (position.compare(Rational.from(1)) === 0) currentBar.key = currentKey
      keyChanges.push({ quarterPosition: barStart.add(position.subtract(Rational.from(1))).toNumber(), key: currentKey, bar: currentBar.number, line: lineNo }); currentTrack = ''; return
    }
    const harmony = trimmed.match(/^HARMONY(?:\s+@(\d+(?:\.\d+)?))?:\s*"([^"]*)"$/)
    if (harmony) {
      const position = Rational.from(harmony[1] || '1.0')
      harmonies.push({ bar: currentBar.number, position: position.toNumber(), absolutePosition: barStart.add(position.subtract(Rational.from(1))).toNumber(), label: harmony[2] }); currentTrack = ''; return
    }
    const trackHeader = trimmed.match(/^([^:]+):$/)
    if (trackHeader) { currentTrack = trackHeader[1].trim(); return }
    const event = trimmed.match(/^-\s+@(\d+(?:\.\d+)?)\s+(NOTE|CHORD|REST|DRUM|TUPLET|CC|BEND|PROGRAM|MARK)\s*(.*)$/)
    if (!event || !tracks.some(track => track.id === currentTrack)) return
    const position = Rational.from(event[1])
    const absolute = barStart.add(position.subtract(Rational.from(1)))
    const kind = event[2] as TimelineEvent['sourceKind']
    const body = event[3]

    if (kind === 'NOTE') {
      const match = body.match(/^(\S+)\s+(\d+(?:\.\d+)?)(?:\s+(.*))?$/)
      if (match) pushNote(kind, match[1], absolute, Rational.from(match[2]), lineNo, parseParameters(match[3]))
    } else if (kind === 'CHORD') {
      const match = body.match(/^\[([^\]]+)\]\s+(\d+(?:\.\d+)?)(?:\s+(.*))?$/)
      if (match) {
        const params = parseParameters(match[3]), duration = Rational.from(match[2])
        match[1].split(',').map(note => note.trim()).forEach(note => pushNote(kind, note, absolute, duration, lineNo, params))
      }
    } else if (kind === 'DRUM') {
      const match = body.match(/^(\[[^\]]+\]|\S+)(?:\s+(\d+(?:\.\d+)?))?(?:\s+(.*))?$/)
      if (match) {
        const params = parseParameters(match[3]), duration = Rational.from(match[2] || '.25')
        match[1].replace(/^\[|\]$/g, '').split(',').map(name => name.trim()).forEach(name => {
          const pitch = drumMap[name]
          if (pitch === undefined) return
          pushNote(kind, String(pitch), absolute, duration, lineNo, params, name)
        })
      }
    } else if (kind === 'TUPLET') {
      const match = body.match(/^(\d+):(\d+)\s+\[([^\]]+)\]\s+(\d+(?:\.\d+)?)(?:\s+(.*))?$/)
      if (match) {
        const notes = match[3].split(',').map(note => note.trim()), total = Rational.from(match[4]), params = parseParameters(match[5])
        const unit = total.divide(new Rational(BigInt(notes.length)))
        notes.forEach((note, noteIndex) => pushNote(kind, note, absolute.add(unit.multiply(new Rational(BigInt(noteIndex)))), unit, lineNo, params))
      }
    } else if (kind === 'CC') {
      const match = body.match(/^(\d+)\s+(\d+)$/)
      if (match) rawEvents.push({ id: `e-${lineNo}-${eventSerial++}`, type: 'cc', sourceKind: kind, trackId: currentTrack, quarterPosition: absolute.toNumber(), quarterDuration: 0, pitch: 0, velocity: 0, controller: Number(match[1]), value: Number(match[2]), line: lineNo, bar: currentBar.number })
    } else if (kind === 'BEND') {
      const value = Number(body)
      if (Number.isInteger(value)) rawEvents.push({ id: `e-${lineNo}-${eventSerial++}`, type: 'bend', sourceKind: kind, trackId: currentTrack, quarterPosition: absolute.toNumber(), quarterDuration: 0, pitch: 0, velocity: 0, value, line: lineNo, bar: currentBar.number })
    } else if (kind === 'PROGRAM') {
      const program = Number(body)
      if (Number.isInteger(program)) rawEvents.push({
        id: `e-${lineNo}-${eventSerial++}`, type: 'program', sourceKind: kind, trackId: currentTrack,
        quarterPosition: absolute.toNumber(), quarterDuration: 0, pitch: 0, velocity: 0, program,
        channel: tracks.find(track => track.id === currentTrack)?.channel, line: lineNo, bar: currentBar.number,
      })
    } else if (kind === 'MARK') {
      const match = body.match(/^"([\s\S]*)"$/)
      if (match) rawEvents.push({ id: `e-${lineNo}-${eventSerial++}`, type: 'marker', sourceKind: kind, trackId: currentTrack, quarterPosition: absolute.toNumber(), quarterDuration: 0, pitch: 0, velocity: 0, label: match[1], line: lineNo, bar: currentBar.number })
    }
  })

  finishCurrentBar()
  const initialTempo: TempoChange = { quarterPosition: 0, bpm: initialBpm, bar: 1, line: 0 }
  const initialTimeSignature: TimeSignatureChange = { quarterPosition: 0, numerator: initialSignature[0], denominator: initialSignature[1], bar: 1, line: 0 }
  const initialKeyChange: KeyChange = { quarterPosition: 0, key: initialKey, bar: 1, line: 0 }
  const events = mergeTiedNotes(rawEvents)
  const quarterLength = Math.max(barStart.toNumber(), ...events.map(item => item.quarterPosition + item.quarterDuration), 0)
  return {
    title, bpm: initialBpm, key: initialKey, signature: initialSignature, tracks, events, harmonies,
    tempoChanges: normalizeTempoMap([initialTempo, ...tempoChanges], initialBpm),
    timeSignatureChanges: [initialTimeSignature, ...timeSignatureChanges].sort((a, b) => a.quarterPosition - b.quarterPosition),
    keyChanges: [initialKeyChange, ...keyChanges].sort((a, b) => a.quarterPosition - b.quarterPosition),
    barMap, bars: barMap.length, quarterLength,
    issues: validation.diagnostics.map(item => ({ line: item.line, column: item.column, endColumn: item.endColumn, code: item.code, severity: item.severity, message: item.message, suggestion: item.suggestion })),
    source: 'lmnl',
  }
}
