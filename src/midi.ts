import { Midi } from '@tonejs/midi'
import { parseMidi, writeMidi } from 'midi-file'
import type { MidiData, MidiEvent } from 'midi-file'
import { barAtQuarter, normalizeTempoMap } from './lmnl/timeline'
import type { BarInfo, KeyChange, Song, TimeSignatureChange, TimelineEvent, Track } from './lmnl/types'

const COLORS = ['#7c6ff2', '#42d392', '#f6c85f', '#ff7a90', '#56b4e9', '#c084fc', '#e78ac3', '#a6d854']
const PITCHED_CHANNELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15]
const MUSICAL_CONTROLLERS = new Set([0, 1, 2, 5, 6, 7, 10, 11, 32, 38, 64, 65, 66, 67, 71, 72, 73, 74, 75, 76, 77, 78, 84, 91, 93, 98, 99, 100, 101])

interface RawProgramChange {
  ticks: number
  program: number
  order: number
}

interface RawSplitTrack {
  sourceTrackIndex: number
  channel?: number
  port: number
  name: string
  programChanges: RawProgramChange[]
}

function splitTrackMetadata(data: MidiData, toneTrackCount: number): RawSplitTrack[] {
  const split: RawSplitTrack[] = []
  let globalOrder = 0
  data.tracks.forEach((source, sourceTrackIndex) => {
    const defaultTrack = split.length
    const trackMap = new Map<string, number>()
    const currentProgram = Array(16).fill(0) as number[]
    let ticks = 0, port = 0, sourceName = ''
    for (const event of source) {
      ticks += event.deltaTime
      if (event.type === 'portPrefix') port = event.port
      if (event.type === 'trackName') sourceName = event.text
      let target = defaultTrack
      if ('channel' in event && typeof event.channel === 'number') {
        if (event.type === 'programChange') currentProgram[event.channel] = event.programNumber
        const key = `${currentProgram[event.channel]} ${event.channel}`
        if (!trackMap.has(key)) trackMap.set(key, defaultTrack + trackMap.size)
        target = trackMap.get(key)!
      }
      if (!split[target]) split[target] = { sourceTrackIndex, port, name: '', programChanges: [] }
      const metadata = split[target]
      if (event.type === 'trackName') metadata.name = event.text
      if ('channel' in event && typeof event.channel === 'number') {
        metadata.channel ??= event.channel
        metadata.port = port
        if (event.type === 'programChange') metadata.programChanges.push({ ticks, program: event.programNumber, order: globalOrder })
      }
      globalOrder++
    }
    for (let index = defaultTrack; index < split.length; index++) split[index].name ||= sourceName
  })
  // @tonejs/midi removes one empty conductor track from format-1 files.
  if (data.header.format === 1 && split.length === toneTrackCount + 1) split.shift()
  return split
}

function uniqueTrackId(name: string, used: Set<string>): string {
  const base = name.replace(/[\u0000-\u001f\u007f:|#]/g, ' ').replace(/\s+/g, ' ').trim() || 'Track'
  let candidate = base, suffix = 2
  while (used.has(candidate)) candidate = `${base} ${suffix++}`
  used.add(candidate)
  return candidate
}

function decodeMidiText(value = ''): string {
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  if (!clean || [...clean].some(character => character.charCodeAt(0) > 255)) return clean
  try {
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from([...clean].map(character => character.charCodeAt(0))))
    return /[^\x00-\x7f]/.test(decoded) ? decoded.trim() : clean
  } catch { return clean }
}

function titleCaseInstrument(name = ''): string {
  return name.replace(/\b[a-z]/g, letter => letter.toUpperCase())
}

function usefulTrackName(name: string, instrument: string | undefined, program: number): string {
  const decoded = decodeMidiText(name)
  const generic = !decoded || /^(?:midi out(?:\s*#?\d+)?|integra-?\d+|track\s*\d*)$/i.test(decoded)
  return generic ? titleCaseInstrument(instrument) || `Program ${program}` : decoded
}

function hasMusicalContent(track: Midi['tracks'][number]): boolean {
  if (track.notes.length) return true
  if (track.pitchBends.some(bend => Math.abs(bend.value) > 1e-8)) return true
  return Object.values(track.controlChanges).some(changes => {
    if (!changes?.length) return false
    return new Set(changes.map(change => Math.round(change.value * 127))).size > 1
  })
}

function isPercussionTrack(track: Midi['tracks'][number], name: string, declaredName: string): boolean {
  const explicitPercussionName = /\b(?:drums?|drumkit|percussion|tambourine|shaker)\b/i
  const percussionName = /\b(?:drums?|drumkit|percussion|tambourine|cymbals?|shaker)\b/i
  if (track.channel !== 9) return explicitPercussionName.test(declaredName)
  if (percussionName.test(name)) return true
  return !/(?:string|piano|guitar|bass|violin|fiddle|cello|flute|lead|sax|choir|organ|harp|brass|synth|pad)/i.test(name)
}

function generalMidiFallbackProgram(name: string, sourceProgram: number, percussion: boolean): number {
  if (percussion) return 0
  if (/hard\s+guitar/i.test(name)) return 29
  if (/guitar/i.test(name)) return 24
  if (/syn\s*strings?/i.test(name)) return 50
  if (/syn\s*bass/i.test(name)) return 38
  if (/fiddle/i.test(name)) return 110
  if (/violin/i.test(name)) return 40
  if (/\bWW\b|woodwind/i.test(name)) return 73
  if (/\bE\s*Bass\b/i.test(name)) return 35
  return sourceProgram
}

function inferKey(tracks: Midi['tracks'], ppq: number): string {
  const histogram = Array(12).fill(0) as number[]
  tracks.filter(track => track.channel !== 9).forEach(track => track.notes.forEach(note => {
    histogram[note.midi % 12] += Math.min(note.durationTicks, ppq * 4)
  }))
  if (!histogram.some(Boolean)) return 'C_major'
  const majorProfile = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
  const minorProfile = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
  const majorNames = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
  const minorNames = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']
  let best = { key: 'C_major', score: -Infinity }
  for (let root = 0; root < 12; root++) {
    const major = histogram.reduce((sum, value, pitch) => sum + value * majorProfile[(pitch - root + 12) % 12], 0)
    const minor = histogram.reduce((sum, value, pitch) => sum + value * minorProfile[(pitch - root + 12) % 12], 0)
    if (major > best.score) best = { key: `${majorNames[root]}_major`, score: major }
    if (minor > best.score) best = { key: `${minorNames[root]}_minor`, score: minor }
  }
  return best.key
}

function buildBarMap(quarterLength: number, signatures: TimeSignatureChange[], tempos: Song['tempoChanges'], keys: KeyChange[]): BarInfo[] {
  const bars: BarInfo[] = []
  let start = 0, number = 1
  while (start < Math.max(quarterLength, .0001) && number < 100000) {
    const signature = [...signatures].reverse().find(item => item.quarterPosition <= start + 1e-8) ?? signatures[0]
    const tempo = [...tempos].reverse().find(item => item.quarterPosition <= start + 1e-8) ?? tempos[0]
    const key = [...keys].reverse().find(item => item.quarterPosition <= start + 1e-8) ?? keys[0]
    const nominalLength = signature.numerator * 4 / signature.denominator
    const nextSignature = signatures.find(item => item.quarterPosition > start + 1e-8 && item.quarterPosition < start + nominalLength - 1e-8)
    const length = nextSignature ? nextSignature.quarterPosition - start : nominalLength
    bars.push({ number, quarterStart: start, quarterLength: length, bpm: tempo.bpm, signature: [signature.numerator, signature.denominator], key: key.key, line: 0 })
    start += length; number++
  }
  return bars
}

export function importMidi(buffer: ArrayBuffer, filename: string): Song {
  const midi = new Midi(buffer)
  const rawMidi = parseMidi(new Uint8Array(buffer))
  const splitMetadata = splitTrackMetadata(rawMidi, midi.tracks.length)
  const hasExplicitPorts = rawMidi.tracks.some(track => track.some(event => event.type === 'portPrefix'))
  const usesSd80Banks = /sd-?80/i.test(`${filename} ${midi.name}`) || rawMidi.tracks.some(track => track.some(event =>
    (event.type === 'sysEx' || event.type === 'endSysEx') && event.data[0] === 0x41 && event.data[3] === 0x48,
  ))
  const ppq = midi.header.ppq
  const firstHeaderTick = Math.min(
    ...midi.header.tempos.map(item => item.ticks),
    ...midi.header.timeSignatures.map(item => item.ticks),
    ...midi.header.keySignatures.map(item => item.ticks),
    Infinity,
  )
  const headerOffsetTicks = firstHeaderTick > 0 && firstHeaderTick <= ppq / 8 ? firstHeaderTick : 0
  const headerQuarter = (ticks: number) => Math.max(0, ticks - headerOffsetTicks) / ppq
  const usedIds = new Set<string>()
  const toneTracks = midi.tracks.map((source, sourceIndex) => ({ source, sourceIndex, metadata: splitMetadata[sourceIndex] }))
  const sourceTracks = toneTracks.filter(pair => hasMusicalContent(pair.source))
  const trackPairs = sourceTracks.map(({ source, sourceIndex, metadata }, index) => {
    const metadataName = metadata?.name && (hasExplicitPorts || /^[AB]\s*:/i.test(metadata.name)) ? metadata.name : source.name
    const sourceName = usefulTrackName(metadataName, source.instrument.name, source.instrument.number)
    const inferredPort = !hasExplicitPorts && /^B\s*:/i.test(sourceName) ? 1 : 0
    const port = Math.max(0, Math.min(15, hasExplicitPorts ? metadata?.port ?? 0 : inferredPort))
    const physicalChannel = metadata?.channel ?? source.channel
    const type = isPercussionTrack(source, sourceName, metadata?.name || source.name) ? 'percussion' : 'pitched'
    const track: Track = {
      id: uniqueTrackId(sourceName || `Track ${index + 1}`, usedIds),
      type,
      program: usesSd80Banks ? generalMidiFallbackProgram(sourceName, source.instrument.number, type === 'percussion') : source.instrument.number,
      channel: physicalChannel + 1 + port * 16,
      color: COLORS[index % COLORS.length],
    }
    return { source, track, index, sourceIndex, metadata, sourceName }
  })
  const tracks = trackPairs.map(pair => pair.track)
  const events: TimelineEvent[] = []
  trackPairs.forEach(({ source, track, index, metadata, sourceName }) => {
    source.notes.forEach((note, noteIndex) => events.push({
      id: `m-${index}-n-${noteIndex}`, type: track.type === 'percussion' ? 'drum' : 'note', sourceKind: track.type === 'percussion' ? 'DRUM' : 'NOTE',
      trackId: track.id, quarterPosition: note.ticks / ppq, quarterDuration: Math.max(1, note.durationTicks) / ppq,
      pitch: note.midi, velocity: Math.max(1, Math.round(note.velocity * 127)), channel: track.channel, line: 0, bar: 0,
    }))
    Object.entries(source.controlChanges).forEach(([controller, changes]) => changes?.forEach((change, changeIndex) => events.push({
      id: `m-${index}-c-${controller}-${changeIndex}`, type: 'cc', sourceKind: 'CC', trackId: track.id,
      quarterPosition: change.ticks / ppq, quarterDuration: 0, pitch: 0, velocity: 0,
      controller: Number(controller), value: usesSd80Banks && (controller === '0' || controller === '32') ? 0 : Math.round(change.value * 127), channel: track.channel, line: 0, bar: 0,
    })))
    source.pitchBends.forEach((bend, bendIndex) => events.push({
      id: `m-${index}-b-${bendIndex}`, type: 'bend', sourceKind: 'BEND', trackId: track.id,
      quarterPosition: bend.ticks / ppq, quarterDuration: 0, pitch: 0, velocity: 0,
      value: Math.max(-8192, Math.min(8191, Math.round(bend.value * 8192))), channel: track.channel, line: 0, bar: 0,
    }))
    metadata?.programChanges.forEach((change, changeIndex) => events.push({
      id: `m-${index}-p-${changeIndex}`, type: 'program', sourceKind: 'PROGRAM', trackId: track.id,
      quarterPosition: change.ticks / ppq, quarterDuration: 0, pitch: 0, velocity: 0,
      program: usesSd80Banks ? generalMidiFallbackProgram(sourceName, change.program, track.type === 'percussion') : change.program,
      channel: track.channel, line: change.order + 1, bar: 0,
    }))
  })
  // @tonejs/midi splits controller messages that precede a Program Change into
  // a silent Program-0 track. Merge useful one-shot controls back into the
  // sounding track instead of dropping pan, expression, sustain or bank state.
  const retainedSourceIndices = new Set(trackPairs.map(pair => pair.sourceIndex))
  toneTracks.filter(pair => !retainedSourceIndices.has(pair.sourceIndex)).forEach(({ source, sourceIndex, metadata }) => {
    const declaredName = metadata?.name || source.name
    const inferredPort = !hasExplicitPorts && /^B\s*:/i.test(declaredName) ? 1 : 0
    const port = Math.max(0, Math.min(15, hasExplicitPorts ? metadata?.port ?? 0 : inferredPort))
    const channel = (metadata?.channel ?? source.channel) + 1 + port * 16
    const target = trackPairs.find(pair => pair.metadata?.sourceTrackIndex === metadata?.sourceTrackIndex && pair.track.channel === channel)
      ?? trackPairs.find(pair => pair.track.channel === channel)
    if (!target) return
    Object.entries(source.controlChanges).forEach(([controller, changes]) => {
      if (!MUSICAL_CONTROLLERS.has(Number(controller))) return
      changes?.forEach((change, changeIndex) => events.push({
        id: `m-${sourceIndex}-mc-${controller}-${changeIndex}`, type: 'cc', sourceKind: 'CC', trackId: target.track.id,
        quarterPosition: change.ticks / ppq, quarterDuration: 0, pitch: 0, velocity: 0,
        controller: Number(controller), value: usesSd80Banks && (controller === '0' || controller === '32') ? 0 : Math.round(change.value * 127),
        channel: target.track.channel, line: 0, bar: 0,
      }))
    })
  })

  const fallbackBpm = midi.header.tempos[0]?.bpm || 120
  const tempoChanges = normalizeTempoMap(midi.header.tempos.map((tempo, index) => ({ quarterPosition: headerQuarter(tempo.ticks), bpm: tempo.bpm, bar: 0, line: index })), fallbackBpm)
  const signatureSource = midi.header.timeSignatures.length ? midi.header.timeSignatures : [{ ticks: 0, timeSignature: [4, 4] }]
  const timeSignatureChanges: TimeSignatureChange[] = signatureSource.map((signature, index) => ({ quarterPosition: headerQuarter(signature.ticks), numerator: signature.timeSignature[0], denominator: signature.timeSignature[1], bar: 0, line: index }))
  if (timeSignatureChanges[0].quarterPosition > 0) timeSignatureChanges.unshift({ quarterPosition: 0, numerator: 4, denominator: 4, bar: 0, line: -1 })
  const inferredKey = inferKey(sourceTracks.map(pair => pair.source), ppq)
  const [inferredName, inferredScale = 'major'] = inferredKey.split('_')
  const keyChanges: KeyChange[] = (midi.header.keySignatures.length ? midi.header.keySignatures : [{ ticks: 0, key: inferredName, scale: inferredScale }]).map((key, index) => ({ quarterPosition: headerQuarter(key.ticks), key: `${key.key}_${key.scale}`, bar: 0, line: index }))
  if (keyChanges[0].quarterPosition > 0) keyChanges.unshift({ quarterPosition: 0, key: inferredKey, bar: 0, line: -1 })
  const notesEnd = events.reduce((maximum, event) => Math.max(maximum, event.quarterPosition + event.quarterDuration), 0)
  const metaEnd = Math.max(0, ...midi.header.meta.map(meta => headerQuarter(meta.ticks)), ...tempoChanges.map(item => item.quarterPosition), ...timeSignatureChanges.map(item => item.quarterPosition))
  const quarterLength = Math.max(notesEnd, metaEnd)
  const barMap = buildBarMap(quarterLength, timeSignatureChanges, tempoChanges, keyChanges)
  const fallbackTrack = tracks[0]?.id ?? ''
  midi.header.meta.filter(meta => ['marker', 'cuePoint', 'text'].includes(meta.type) && meta.text !== 'LMNL_END').forEach((meta, index) => events.push({
    id: `m-meta-${index}`, type: 'marker', sourceKind: 'MARK', trackId: fallbackTrack, quarterPosition: headerQuarter(meta.ticks),
    quarterDuration: 0, pitch: 0, velocity: 0, line: 0, bar: barAtQuarter(barMap, headerQuarter(meta.ticks))?.number ?? 1, label: decodeMidiText(meta.text),
  }))
  events.forEach(event => { event.bar = barAtQuarter(barMap, event.quarterPosition)?.number ?? 1 })
  tempoChanges.forEach(change => { change.bar = barAtQuarter(barMap, change.quarterPosition)?.number ?? 1 })
  timeSignatureChanges.forEach(change => { change.bar = barAtQuarter(barMap, change.quarterPosition)?.number ?? 1 })
  keyChanges.forEach(change => { change.bar = barAtQuarter(barMap, change.quarterPosition)?.number ?? 1 })
  const firstSignature = timeSignatureChanges[0]
  const fileTitle = filename.replace(/\.midi?$/i, '')
  const embeddedTitle = decodeMidiText(midi.name)
  const title = embeddedTitle && (embeddedTitle.length >= Math.max(3, fileTitle.length / 2) || /^(?:round[ -]?trip|untitled|midi)$/i.test(fileTitle)) ? embeddedTitle : fileTitle
  return {
    title, bpm: fallbackBpm, key: keyChanges[0].key,
    signature: [firstSignature.numerator, firstSignature.denominator], tracks,
    events: events.sort((a, b) => a.quarterPosition - b.quarterPosition || a.trackId.localeCompare(b.trackId)), harmonies: [],
    tempoChanges, timeSignatureChanges, keyChanges, barMap,
    bars: barMap.length, quarterLength, issues: [], source: 'midi',
  }
}

function deduplicateAtPosition<T extends { quarterPosition: number }>(items: T[]): T[] {
  const output: T[] = []
  for (const item of [...items].sort((a, b) => a.quarterPosition - b.quarterPosition)) {
    if (output.at(-1)?.quarterPosition === item.quarterPosition) output[output.length - 1] = item
    else output.push(item)
  }
  return output
}

function logicalChannel(track: Track, fallbackIndex: number): number {
  if (track.channel) return Math.max(1, Math.min(256, track.channel))
  if (track.type === 'percussion') return 10
  return PITCHED_CHANNELS[fallbackIndex % PITCHED_CHANNELS.length] + 1
}

function assignExportChannels(song: Song): Map<string, number> {
  const requested = new Map(song.tracks.map((track, index) => [track.id, logicalChannel(track, index)]))
  const reserved = new Set(requested.values())
  const dynamicChannels = new Set(song.events.filter(event => event.type === 'program').map(event => requested.get(event.trackId) ?? 1))
  const staticPrograms = new Map<number, number>()
  const assigned = new Map<string, number>()
  const hasNotes = new Set(song.events.filter(event => event.type === 'note' || event.type === 'drum').map(event => event.trackId))

  const findFree = (preferredPort: number) => {
    for (let local = 1; local <= 16; local++) {
      const candidate = preferredPort * 16 + local
      if (local !== 10 && candidate <= 256 && !reserved.has(candidate)) return candidate
    }
    for (let candidate = 1; candidate <= 256; candidate++) {
      if ((candidate - 1) % 16 !== 9 && !reserved.has(candidate)) return candidate
    }
    return 1
  }

  song.tracks.forEach(track => {
    const desired = requested.get(track.id) ?? 1
    const port = Math.floor((desired - 1) / 16)
    if (track.type === 'percussion') {
      assigned.set(track.id, port * 16 + 10)
      return
    }
    let channel = desired
    if ((channel - 1) % 16 === 9) channel = findFree(port)
    if (hasNotes.has(track.id) && !dynamicChannels.has(desired)) {
      const existing = staticPrograms.get(channel)
      if (existing !== undefined && existing !== track.program) channel = findFree(port)
      staticPrograms.set(channel, track.program)
    }
    reserved.add(channel)
    assigned.set(track.id, channel)
  })
  return assigned
}

interface TimedMidiEvent {
  tick: number
  priority: number
  order: number
  event: MidiEvent
}

function rewriteTrackEvents(track: MidiEvent[], additions: TimedMidiEvent[]): MidiEvent[] {
  let tick = 0
  let endTick = 0
  const events: TimedMidiEvent[] = []
  track.forEach((event, order) => {
    tick += event.deltaTime
    if (event.type === 'endOfTrack') { endTick = tick; return }
    if (event.type === 'programChange' || event.type === 'portPrefix') return
    const priority = event.type === 'trackName' ? -50
      : event.type === 'controller' && (event.controllerType === 0 || event.controllerType === 32) ? 0
        : event.type === 'noteOff' ? 15 : event.type === 'noteOn' ? 20 : 10
    events.push({ tick, priority, order, event })
  })
  events.push(...additions)
  endTick = Math.max(endTick, ...events.map(item => item.tick), 0)
  events.push({ tick: endTick, priority: 1000, order: Number.MAX_SAFE_INTEGER, event: { deltaTime: 0, type: 'endOfTrack' } })
  events.sort((a, b) => a.tick - b.tick || a.priority - b.priority || a.order - b.order)
  let previous = 0
  return events.map(item => {
    const deltaTime = item.tick - previous
    previous = item.tick
    return { ...item.event, deltaTime } as MidiEvent
  })
}

export function exportMidi(song: Song): Uint8Array {
  const midi = new Midi()
  const ppq = midi.header.ppq
  midi.header.name = song.title
  midi.header.tempos = deduplicateAtPosition(song.tempoChanges).map(change => ({ ticks: Math.round(change.quarterPosition * ppq), bpm: change.bpm }))
  midi.header.timeSignatures = deduplicateAtPosition(song.timeSignatureChanges).map(change => ({ ticks: Math.round(change.quarterPosition * ppq), timeSignature: [change.numerator, change.denominator] }))
  midi.header.keySignatures = deduplicateAtPosition(song.keyChanges).map(change => {
    const [key, scale = 'major'] = change.key.split('_')
    return { ticks: Math.round(change.quarterPosition * ppq), key, scale }
  })
  midi.header.meta = [
    ...song.events.filter(event => event.type === 'marker').map(event => ({ ticks: Math.round(event.quarterPosition * ppq), type: 'marker', text: event.label || '' })),
    { ticks: Math.round(song.quarterLength * ppq), type: 'cuePoint', text: 'LMNL_END' },
  ]
  midi.header.update()

  const assignedChannels = assignExportChannels(song)
  const requestedChannels = new Map(song.tracks.map((track, index) => [track.id, logicalChannel(track, index)]))
  const dynamicChannels = new Set(song.events.filter(event => event.type === 'program').map(event => requestedChannels.get(event.trackId) ?? 1))
  song.tracks.forEach(source => {
    const track = midi.addTrack()
    track.name = source.id
    const logical = assignedChannels.get(source.id) ?? 1
    track.channel = source.type === 'percussion' ? 9 : (logical - 1) % 16
    track.instrument.number = source.program
    song.events.filter(event => event.trackId === source.id).forEach(event => {
      const ticks = Math.round(event.quarterPosition * ppq)
      if (event.type === 'note' || event.type === 'drum') {
        track.addNote({ midi: event.pitch, ticks, durationTicks: Math.max(1, Math.round(event.quarterDuration * ppq)), velocity: event.velocity / 127 })
      } else if (event.type === 'cc' && event.controller !== undefined && event.value !== undefined) {
        track.addCC({ number: event.controller, ticks, value: event.value / 127 })
      } else if (event.type === 'bend' && event.value !== undefined) {
        track.addPitchBend({ ticks, value: event.value })
      }
    })
  })
  // @tonejs/midi 2.0.28 writes the circle-of-fifths index with the wrong sign.
  // Correct the structured key-signature events before producing the final SMF.
  const encoded = parseMidi(midi.toArray())
  encoded.tracks.forEach(track => track.forEach(event => {
    if (event.type === 'keySignature') event.key -= 14
  }))
  song.tracks.forEach((source, index) => {
    const encodedTrack = encoded.tracks[index + 1]
    if (!encodedTrack) return
    const logical = assignedChannels.get(source.id) ?? 1
    const physical = source.type === 'percussion' ? 9 : (logical - 1) % 16
    const port = Math.floor((logical - 1) / 16)
    const requested = requestedChannels.get(source.id) ?? 1
    const additions: TimedMidiEvent[] = [{
      tick: 0, priority: -100, order: -2,
      event: { deltaTime: 0, type: 'portPrefix', port },
    }]
    const programEvents = song.events.filter(event => event.type === 'program' && event.trackId === source.id)
    const hasSound = song.events.some(event => (event.type === 'note' || event.type === 'drum') && event.trackId === source.id)
    if (hasSound && !dynamicChannels.has(requested)) additions.push({
      tick: 0, priority: 5, order: -1,
      event: { deltaTime: 0, type: 'programChange', channel: physical, programNumber: source.program },
    })
    programEvents.forEach((event, eventIndex) => additions.push({
      tick: Math.max(0, Math.round(event.quarterPosition * ppq)), priority: 5, order: event.line || eventIndex,
      event: { deltaTime: 0, type: 'programChange', channel: physical, programNumber: event.program ?? source.program },
    }))
    encoded.tracks[index + 1] = rewriteTrackEvents(encodedTrack, additions)
  })
  return new Uint8Array(writeMidi(encoded))
}

export function downloadBlob(data: BlobPart, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const link = document.createElement('a')
  link.href = url; link.download = name; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
