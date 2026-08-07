import { describe, expect, it } from 'vitest'
import { parseLMNL } from './parser'
import { barAtQuarter, barPositionToQuarter, buildHarmonySegments, durationSeconds, quarterSpanForBars, quarterToBarPosition, quarterToSeconds, secondsToQuarter } from './timeline'

const CHANGING_SONG = `META:
  title: "Changes"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched | program: 73
  - id: Drums | type: percussion
BAR 1:
  Lead:
    - @4.0 NOTE C4 1.0 tie=next
  Drums:
    - @4.0 DRUM crash 1.0 tie=next
BAR 2:
  SIG: 7/8
  Lead:
    - @1.0 NOTE C4 1.0
  Drums:
    - @1.0 DRUM crash 1.0
BAR 3:
  BPM: 60
  Lead:
    - @1.0 NOTE D4 1.0
BAR 4:
  SIG: 3/4
  Lead:
    - @1.0 NOTE E4 3.0`

describe('unified LMNL timeline', () => {
  it('accumulates changing time signatures instead of multiplying the current length', () => {
    const song = parseLMNL(CHANGING_SONG)
    expect(song.barMap.map(bar => bar.quarterStart)).toEqual([0, 4, 7.5, 11])
    expect(song.barMap.map(bar => bar.quarterLength)).toEqual([4, 3.5, 3.5, 3])
    expect(song.quarterLength).toBe(14)
  })

  it('merges tied notes at an exact bar boundary', () => {
    const song = parseLMNL(CHANGING_SONG)
    const tied = song.events.find(event => event.pitch === 60)
    expect(tied?.quarterPosition).toBe(3)
    expect(tied?.quarterDuration).toBe(2)
    expect(tied?.sourceLines).toHaveLength(2)
  })

  it('merges a sustained drum tail split at a bar boundary', () => {
    const song = parseLMNL(CHANGING_SONG)
    const tied = song.events.find(event => event.type === 'drum')
    expect(tied?.quarterPosition).toBe(3)
    expect(tied?.quarterDuration).toBe(2)
    expect(tied?.sourceLines).toHaveLength(2)
  })

  it('converts quarters and seconds through the tempo map', () => {
    const song = parseLMNL(CHANGING_SONG)
    expect(quarterToSeconds(song, 7.5)).toBeCloseTo(3.75)
    expect(quarterToSeconds(song, 11)).toBeCloseTo(7.25)
    expect(durationSeconds(song)).toBeCloseTo(10.25)
    expect(secondsToQuarter(song, 7.25)).toBeCloseTo(11)
  })

  it('preserves tempo and key changes at positions inside a bar', () => {
    const song = parseLMNL(`META:
  title: "Mid-bar changes"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  BPM @2.5: 60
  KEY @3.0: G_major
  Lead:
    - @1.0 NOTE C4 4.0`)
    expect(song.tempoChanges.map(change => [change.quarterPosition, change.bpm])).toEqual([[0, 120], [1.5, 60]])
    expect(song.keyChanges.map(change => [change.quarterPosition, change.key])).toEqual([[0, 'C_major'], [2, 'G_major']])
    expect(quarterToSeconds(song, 4)).toBeCloseTo(3.25)
    expect(song.issues).toHaveLength(0)
  })

  it('uses eight musical bars as the 100% viewport span', () => {
    const song = parseLMNL(CHANGING_SONG)
    expect(quarterSpanForBars(song.barMap, song.signature)).toBe(26)
    expect(quarterSpanForBars([], [4, 4])).toBe(32)
  })

  it('maps changing time signatures onto equal-width bar coordinates', () => {
    const song = parseLMNL(CHANGING_SONG)
    expect(quarterToBarPosition(song.barMap, song.signature, 4)).toBe(1)
    expect(quarterToBarPosition(song.barMap, song.signature, 7.5)).toBe(2)
    expect(barPositionToQuarter(song.barMap, song.signature, 3)).toBe(11)
    expect(barPositionToQuarter(song.barMap, song.signature, 8)).toBe(26)
  })

  it('selects exact bar boundaries and clamps negative playback time', () => {
    const song = parseLMNL(CHANGING_SONG)
    expect(barAtQuarter(song.barMap, -1)?.number).toBe(1)
    expect(barAtQuarter(song.barMap, 7.5)?.number).toBe(3)
    expect(barAtQuarter(song.barMap, 1e6)?.number).toBe(4)
    expect(quarterToBarPosition(song.barMap, song.signature, -2)).toBeCloseTo(-.5)
    expect(secondsToQuarter(song, -3)).toBe(0)
  })

  it('merges equal harmony labels across a bar boundary', () => {
    const song = parseLMNL(`META:
  title: "Harmony merge"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  HARMONY @1.0: "C"
  HARMONY @3.0: "G7"
BAR 2:
  HARMONY @1.0: "G7"
  HARMONY @3.0: "Am"`)

    expect(buildHarmonySegments(song.harmonies, song.barMap)).toEqual([
      { label: 'C', start: 0, end: 2 },
      { label: 'G7', start: 2, end: 6 },
      { label: 'Am', start: 6, end: 8 },
    ])
  })

  it('does not bridge harmony labels across an unmarked start of a bar', () => {
    const song = parseLMNL(`META:
  title: "Harmony gap"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  HARMONY @3.0: "G7"
BAR 2:
  HARMONY @2.0: "G7"`)

    expect(buildHarmonySegments(song.harmonies, song.barMap)).toEqual([
      { label: 'G7', start: 2, end: 4 },
      { label: 'G7', start: 5, end: 8 },
    ])
  })
})
