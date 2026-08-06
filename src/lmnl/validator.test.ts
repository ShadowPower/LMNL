import { describe, expect, it } from 'vitest'
import { EXAMPLE } from './example'
import { validateLMNL } from './validator'

describe('LMNL validator', () => {
  it('accepts a complete valid song', () => {
    const result = validateLMNL(EXAMPLE)
    expect(result.valid).toBe(true)
    expect(result.summary.errors).toBe(0)
    expect(result.summary.tracks).toBe(4)
    expect(result.summary.bars).toBe(4)
  })

  it('reports precise structural and event diagnostics', () => {
    const source = `META:
  title: Broken
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Piano | type: pitched | program: 200
BAR 2:
  piano:
    - @5.0 NOTES H4 0 dyn=loud`
    const result = validateLMNL(source)
    expect(result.valid).toBe(false)
    expect(result.diagnostics).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: 'E111', line: 2 }),
      expect.objectContaining({ code: 'E128', line: 7 }),
      expect.objectContaining({ code: 'W103', line: 8 }),
      expect.objectContaining({ code: 'E150', line: 9 }),
      expect.objectContaining({ code: 'E202', line: 10 }),
      expect.objectContaining({ code: 'E203', line: 10 }),
    ]))
    expect(result.diagnostics.every(item => item.column > 0 && item.source.length > 0)).toBe(true)
  })

  it('checks tuplets, ranges, parameters and bar duration', () => {
    const source = `META:
  title: "Checks"
  bpm: 100
  key: C_major
  sig: 3/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  Lead:
    - @1.0 TUPLET 3:2 [C4,D4] 1.0
    - @2.0 NOTE B9 3.0 voice=0
    - @3.0 CC 64 200`
    const result = validateLMNL(source)
    expect(result.diagnostics.map(item => item.code)).toEqual(expect.arrayContaining(['E252', 'E302', 'E403', 'W201', 'E262']))
  })

  it('distinguishes sharp accidentals from line comments', () => {
    const source = `META:
  title: "Sharps"
  bpm: 120
  key: F#_minor
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  Lead:
    - @1.0 NOTE F#4 1.0 # a real line comment
    - @2.0 CHORD [C#4,F#4,A4] 1.0 # NOTE H9 must be ignored`
    const result = validateLMNL(source)
    expect(result.valid).toBe(true)
    expect(result.summary.errors).toBe(0)
    expect(result.summary.warnings).toBe(0)
  })

  it('validates positioned tempo/key changes and rejects positioned signatures', () => {
    const valid = validateLMNL(`META:
  title: "Automation"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  BPM @2.5: 96
  KEY @4.0: G_major
  Lead:
    - @1.0 NOTE C4 1.0`)
    expect(valid.diagnostics).toHaveLength(0)

    const invalid = validateLMNL(`META:
  title: "Bad automation"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  BPM @5.0: 96
  KEY @oops: G_major
  SIG @2.0: 3/4`)
    expect(invalid.diagnostics.map(item => item.code)).toEqual(expect.arrayContaining(['E146', 'E147', 'E148']))
  })

  it('accepts timed program changes and validates their MIDI range', () => {
    const source = `META:
  title: "Programs"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched | program: 40 | channel: 17
BAR 1:
  Lead:
    - @1.0 PROGRAM 73
    - @2.0 PROGRAM 128`
    const result = validateLMNL(source)
    expect(result.diagnostics).toEqual([expect.objectContaining({ code: 'E275', line: 11 })])
  })
})
