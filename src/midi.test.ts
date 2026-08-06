import { describe, expect, it } from 'vitest'
import { parseMidi, writeMidi } from 'midi-file'
import { parseLMNL } from './lmnl/parser'
import { serializeLMNL } from './lmnl/serializer'
import { validateLMNL } from './lmnl/validator'
import { exportMidi, importMidi } from './midi'

const SOURCE = `META:
  title: "MIDI Round Trip"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched | program: 73 | channel: 2
  - id: Drums | type: percussion
BAR 1:
  Lead:
    - @1.0 MARK "Intro"
    - @1.0 CC 64 127
    - @1.0 NOTE C4 1.0 dyn=96
    - @2.0 BEND 2048
    - @3.0 CC 64 0
  Drums:
    - @1.0 DRUM kick
BAR 2:
  BPM: 90
  SIG: 3/4
  KEY: G_major
  Lead:
    - @1.0 NOTE G4 3.0 dyn=mf
  Drums:
    - @1.0 DRUM [kick,crash]`

describe('MIDI adapter', () => {
  it('round-trips notes, maps, controllers, bends, markers and track metadata', () => {
    const source = parseLMNL(SOURCE)
    const bytes = exportMidi(source)
    const roundTrip = importMidi(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), 'roundtrip.mid')
    expect(roundTrip.title).toBe('MIDI Round Trip')
    expect(roundTrip.tracks.map(track => [track.id, track.type, track.program, track.channel])).toEqual([
      ['Lead', 'pitched', 73, 2],
      ['Drums', 'percussion', 0, 10],
    ])
    expect(roundTrip.tempoChanges.map(change => [change.quarterPosition, Math.round(change.bpm)])).toEqual([[0, 120], [4, 90]])
    expect(roundTrip.timeSignatureChanges.map(change => [change.quarterPosition, change.numerator, change.denominator])).toEqual([[0, 4, 4], [4, 3, 4]])
    expect(roundTrip.keyChanges.map(change => [change.quarterPosition, change.key])).toEqual([[0, 'C_major'], [4, 'G_major']])
    expect(roundTrip.events.filter(event => event.type === 'note' || event.type === 'drum')).toHaveLength(5)
    expect(roundTrip.events.find(event => event.type === 'cc' && event.controller === 64)?.value).toBe(127)
    expect(roundTrip.events.find(event => event.type === 'bend')?.value).toBe(2048)
    expect(roundTrip.events.find(event => event.type === 'marker')?.label).toBe('Intro')
    expect(roundTrip.quarterLength).toBe(7)
  })

  it('turns an imported MIDI into editable, strictly valid LMNL', () => {
    const source = parseLMNL(SOURCE)
    const bytes = exportMidi(source)
    const imported = importMidi(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), 'roundtrip.mid')
    const text = serializeLMNL(imported)
    const validation = validateLMNL(text)
    expect(validation.diagnostics).toHaveLength(0)
    expect(text).toContain('NOTE C4')
    expect(text).toContain('DRUM [kick,crash]')
    expect(text).toContain('BPM: 90')
    expect(text).toContain('SIG: 3/4')
    expect(text).toContain('KEY: G_major')

    const converted = parseLMNL(text)
    expect(converted.source).toBe('lmnl')
    expect(converted.events.filter(event => event.type === 'note' || event.type === 'drum').map(event => [event.type, event.pitch, event.quarterPosition, event.quarterDuration, event.velocity]))
      .toEqual(imported.events.filter(event => event.type === 'note' || event.type === 'drum').map(event => [event.type, event.pitch, event.quarterPosition, event.quarterDuration, event.velocity]))
  })

  it('normalizes a small shared header offset without creating a phantom bar', () => {
    const bytes = new Uint8Array(writeMidi({
      header: { format: 1, numTracks: 2, ticksPerBeat: 960 },
      tracks: [
        [
          { deltaTime: 7, type: 'setTempo', microsecondsPerBeat: 535714 },
          { deltaTime: 0, type: 'timeSignature', numerator: 1, denominator: 4, metronome: 24, thirtyseconds: 8 },
          { deltaTime: 0, type: 'keySignature', key: 0, scale: 0 },
          { deltaTime: 960, type: 'timeSignature', numerator: 3, denominator: 4, metronome: 24, thirtyseconds: 8 },
          { deltaTime: 0, type: 'endOfTrack' },
        ],
        [
          { deltaTime: 0, type: 'trackName', text: 'Lead' },
          { deltaTime: 0, type: 'programChange', channel: 0, programNumber: 73 },
          { deltaTime: 963, type: 'noteOn', channel: 0, noteNumber: 60, velocity: 100 },
          { deltaTime: 960, type: 'noteOff', channel: 0, noteNumber: 60, velocity: 0 },
          { deltaTime: 0, type: 'endOfTrack' },
        ],
      ],
    }))
    const imported = importMidi(bytes.buffer, 'offset.mid')
    expect(imported.timeSignatureChanges.map(change => [change.quarterPosition, change.numerator, change.denominator])).toEqual([[0, 1, 4], [1, 3, 4]])
    expect(imported.barMap.slice(0, 2).map(bar => [bar.quarterStart, bar.quarterLength])).toEqual([[0, 1], [1, 3]])
    expect(imported.events.find(event => event.type === 'note')?.quarterPosition).toBe(1.003125)

    const converted = parseLMNL(serializeLMNL(imported))
    expect(converted.events.find(event => event.type === 'note')?.quarterPosition).toBeCloseTo(1.003125, 10)
  })

  it('preserves timed program changes through editable LMNL and playback export', () => {
    const bytes = new Uint8Array(writeMidi({
      header: { format: 1, numTracks: 2, ticksPerBeat: 96 },
      tracks: [
        [{ deltaTime: 0, type: 'setTempo', microsecondsPerBeat: 500000 }, { deltaTime: 0, type: 'endOfTrack' }],
        [
          { deltaTime: 0, type: 'trackName', text: 'Changing Lead' },
          { deltaTime: 0, type: 'programChange', channel: 0, programNumber: 40 },
          { deltaTime: 0, type: 'noteOn', channel: 0, noteNumber: 60, velocity: 100 },
          { deltaTime: 96, type: 'noteOff', channel: 0, noteNumber: 60, velocity: 0 },
          { deltaTime: 0, type: 'programChange', channel: 0, programNumber: 73 },
          { deltaTime: 0, type: 'noteOn', channel: 0, noteNumber: 62, velocity: 100 },
          { deltaTime: 96, type: 'noteOff', channel: 0, noteNumber: 62, velocity: 0 },
          { deltaTime: 0, type: 'programChange', channel: 0, programNumber: 40 },
          { deltaTime: 0, type: 'noteOn', channel: 0, noteNumber: 64, velocity: 100 },
          { deltaTime: 96, type: 'noteOff', channel: 0, noteNumber: 64, velocity: 0 },
          { deltaTime: 0, type: 'endOfTrack' },
        ],
      ],
    }))
    const imported = importMidi(bytes.buffer, 'programs.mid')
    expect(imported.events.filter(event => event.type === 'program').map(event => [event.quarterPosition, event.program])).toEqual([[0, 40], [1, 73], [2, 40]])

    const text = serializeLMNL(imported)
    expect(text.match(/ PROGRAM /g)).toHaveLength(3)
    expect(validateLMNL(text).diagnostics).toHaveLength(0)
    const converted = parseLMNL(text)
    const playback = importMidi(exportMidi(converted).buffer, 'playback.mid')
    expect(playback.events.filter(event => event.type === 'program').map(event => [event.quarterPosition, event.program])).toEqual([[0, 40], [1, 73], [2, 40]])
    expect(playback.events.filter(event => event.type === 'note').map(event => [event.pitch, event.quarterPosition])).toEqual([[60, 0], [62, 1], [64, 2]])
  })

  it('preserves MIDI Port as an extended logical channel', () => {
    const bytes = new Uint8Array(writeMidi({
      header: { format: 1, numTracks: 2, ticksPerBeat: 96 },
      tracks: [
        [{ deltaTime: 0, type: 'endOfTrack' }],
        [
          { deltaTime: 0, type: 'portPrefix', port: 1 },
          { deltaTime: 0, type: 'trackName', text: 'Port B Lead' },
          { deltaTime: 0, type: 'programChange', channel: 0, programNumber: 73 },
          { deltaTime: 0, type: 'noteOn', channel: 0, noteNumber: 72, velocity: 100 },
          { deltaTime: 96, type: 'noteOff', channel: 0, noteNumber: 72, velocity: 0 },
          { deltaTime: 0, type: 'endOfTrack' },
        ],
      ],
    }))
    const imported = importMidi(bytes.buffer, 'ports.mid')
    expect(imported.tracks[0].channel).toBe(17)
    const text = serializeLMNL(imported)
    expect(text).toContain('channel: 17')
    expect(validateLMNL(text).diagnostics).toHaveLength(0)
    const exported = exportMidi(parseLMNL(text))
    const raw = parseMidi(exported)
    expect(raw.tracks[1].find(event => event.type === 'portPrefix')).toMatchObject({ port: 1 })
    expect(importMidi(exported.buffer, 'ports-roundtrip.mid').tracks[0].channel).toBe(17)
  })

  it('does not let a controller-only track emit a false Program 0 override', () => {
    const song = parseLMNL(`META:
  title: "Controller Track"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched | program: 65 | channel: 1
  - id: Controls | type: pitched | program: 0 | channel: 1
BAR 1:
  Lead:
    - @1.0 NOTE C4 1.0
  Controls:
    - @1.0 CC 11 100`)
    const raw = parseMidi(exportMidi(song))
    const programs = raw.tracks.flat().filter(event => event.type === 'programChange')
    expect(programs).toHaveLength(1)
    expect(programs[0]).toMatchObject({ channel: 0, programNumber: 65 })
  })

  it('maps SD-80 banks and A/B device parts to audible GM-compatible tracks', () => {
    const bytes = new Uint8Array(writeMidi({
      header: { format: 1, numTracks: 3, ticksPerBeat: 96 },
      tracks: [
        [{ deltaTime: 0, type: 'trackName', text: 'SD-80 setup' }, { deltaTime: 0, type: 'endOfTrack' }],
        [
          { deltaTime: 0, type: 'trackName', text: 'B: SynBass' },
          { deltaTime: 0, type: 'controller', channel: 0, controllerType: 0, value: 80 },
          { deltaTime: 0, type: 'controller', channel: 0, controllerType: 32, value: 0 },
          { deltaTime: 0, type: 'programChange', channel: 0, programNumber: 125 },
          { deltaTime: 0, type: 'noteOn', channel: 0, noteNumber: 36, velocity: 100 },
          { deltaTime: 96, type: 'noteOff', channel: 0, noteNumber: 36, velocity: 0 },
          { deltaTime: 0, type: 'endOfTrack' },
        ],
        [
          { deltaTime: 0, type: 'trackName', text: 'A: SynStrings' },
          { deltaTime: 0, type: 'programChange', channel: 9, programNumber: 50 },
          { deltaTime: 0, type: 'noteOn', channel: 9, noteNumber: 60, velocity: 100 },
          { deltaTime: 96, type: 'noteOff', channel: 9, noteNumber: 60, velocity: 0 },
          { deltaTime: 0, type: 'endOfTrack' },
        ],
      ],
    }))
    const imported = importMidi(bytes.buffer, 'parts.sd80.mid')
    expect(imported.tracks.map(track => [track.id, track.type, track.program, track.channel])).toEqual([
      ['B SynBass', 'pitched', 38, 17],
      ['A SynStrings', 'pitched', 50, 10],
    ])
    expect(imported.events.filter(event => event.type === 'cc').map(event => [event.controller, event.value])).toEqual([[0, 0], [32, 0]])
    expect(imported.events.filter(event => event.type === 'program').map(event => event.program).sort()).toEqual([38, 50])
    const playback = importMidi(exportMidi(parseLMNL(serializeLMNL(imported))).buffer, 'playback.mid')
    expect(playback.events.filter(event => event.type === 'note')).toHaveLength(2)
    expect(new Set(playback.tracks.filter(track => track.type === 'pitched').map(track => track.channel)).size).toBe(2)
  })
})
