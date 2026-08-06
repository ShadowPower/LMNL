import { describe, expect, it } from 'vitest'
import { EXAMPLE } from './example'
import { parseLMNL, pitchToMidi } from './parser'

describe('LMNL parser', () => {
  it('parses the bundled multi-track example', () => {
    const song = parseLMNL(EXAMPLE)
    expect(song.title).toBe('晨光小径')
    expect(song.tracks).toHaveLength(4)
    expect(song.bars).toBe(4)
    expect(song.events.length).toBeGreaterThan(40)
    expect(song.issues.filter(issue => issue.severity === 'error')).toHaveLength(0)
  })

  it('expands chords and reports undeclared tracks', () => {
    const song = parseLMNL(`META:\n  bpm: 120\nTRACKS:\n  - id: Piano | type: pitched\nBAR 1:\n  Piano:\n    - @1.0 CHORD [C4,E4,G4] 1.0\n  Ghost:\n    - @2.0 NOTE C4 1.0`)
    expect(song.events).toHaveLength(3)
    expect(song.issues.some(issue => issue.severity === 'error' && issue.message.includes('未声明'))).toBe(true)
  })

  it('converts scientific pitches', () => {
    expect(pitchToMidi('C4')).toBe(60)
    expect(pitchToMidi('F#3')).toBe(54)
    expect(pitchToMidi('Bb5')).toBe(82)
  })

  it('parses sharp notes and keys while still removing comments', () => {
    const song = parseLMNL(`META:
  title: "Sharp Adventure"
  bpm: 120
  key: F#_minor
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  Lead:
    - @1.0 NOTE F#4 1.0 # keep the accidental
    - @2.0 NOTE C#5 1.0 # NOTE H9 1.0 is only comment text`)
    expect(song.key).toBe('F#_minor')
    expect(song.events.map(event => event.pitch)).toEqual([66, 73])
    expect(song.issues).toHaveLength(0)
  })
})
