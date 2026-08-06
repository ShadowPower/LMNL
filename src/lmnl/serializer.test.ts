import { describe, expect, it } from 'vitest'
import { parseLMNL } from './parser'
import { serializeLMNL } from './serializer'
import { validateLMNL } from './validator'

const SOURCE = `META:
  title: "Serialization"
  bpm: 120
  key: C_minor
  sig: 4/4
TRACKS:
  - id: Lead1 | type: pitched | program: 73 | channel: 1
  - id: Drums | type: percussion | channel: 10
DRUM_MAP:
  china_cymbal: 52
BAR 1:
  HARMONY: "Cm"
  Lead1:
    - @1.0 NOTE C4 4.0 dyn=90 tie=next
    - @1.0 NOTE Eb4 2.0 dyn=90
    - @1.0 NOTE G4 2.0 dyn=90
    - @2.0 CC 1 40
    - @2.5 CC 1 40
  Drums:
    - @4.0 DRUM china_cymbal 1.0 dyn=110 tie=next
BAR 2:
  BPM @2.5: 90
  KEY @3.0: G_minor
  Lead1:
    - @1.0 PROGRAM 74
    - @1.0 NOTE C4 2.0 dyn=90
  Drums:
    - @1.0 DRUM china_cymbal 1.5 dyn=110`

describe('LMNL serializer', () => {
  it('writes compact chords, safe track ids, automation and cross-bar ties', () => {
    const source = parseLMNL(SOURCE)
    source.tracks[0].id = 'Lead#1'
    source.events.filter(event => event.trackId === 'Lead1').forEach(event => { event.trackId = 'Lead#1' })
    const text = serializeLMNL(source)
    const validation = validateLMNL(text)
    expect(validation.diagnostics).toHaveLength(0)
    expect(text).toContain('- id: Lead 1 | type: pitched')
    expect(text).toContain('CHORD [Eb4,G4] 2.0 dyn=90 voice=2')
    expect(text.match(/CC 1 40/g)).toHaveLength(1)
    expect(text).toContain('BPM @2.5: 90')
    expect(text).toContain('KEY @3.0: G_minor')
    expect(text).toContain('- @1.0 PROGRAM 74')
    expect(text).toContain('DRUM china_cymbal 1.0 dyn=110 tie=next')

    const roundTrip = parseLMNL(text)
    expect(roundTrip.events.find(event => event.type === 'program')?.program).toBe(74)
    expect(roundTrip.events.filter(event => event.type === 'note' || event.type === 'drum').map(event => [event.type, event.pitch, event.quarterPosition, event.quarterDuration, event.velocity]))
      .toEqual(source.events.filter(event => event.type === 'note' || event.type === 'drum').map(event => [event.type, event.pitch, event.quarterPosition, event.quarterDuration, event.velocity]))
  })
})
