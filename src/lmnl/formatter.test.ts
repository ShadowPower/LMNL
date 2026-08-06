import { describe, expect, it } from 'vitest'
import { formatLMNL } from './formatter'
import { parseLMNL } from './parser'

describe('LMNL formatter', () => {
  it('normalizes indentation, section spacing, trailing whitespace and final newline', () => {
    const source = ` META:
title: "Format me"  
bpm: 120
key: C_major
sig: 4/4


 TRACKS:
- id: Lead | type: pitched
BAR 1:
HARMONY: "C"
Lead:
- @1.0 NOTE C4 1.0   `
    expect(formatLMNL(source)).toBe(`META:
  title: "Format me"
  bpm: 120
  key: C_major
  sig: 4/4

TRACKS:
  - id: Lead | type: pitched

BAR 1:
  HARMONY: "C"
  Lead:
    - @1.0 NOTE C4 1.0
`)
  })

  it('is idempotent and keeps parsed musical meaning', () => {
    const source = `META:
 title: "Stable"
 bpm: 90
 key: D_minor
 sig: 3/4
TRACKS:
 - id: Lead | type: pitched
BAR 1:
 Lead:
 - @1.0 NOTE D4 3.0 dyn=mf`
    const formatted = formatLMNL(source)
    expect(formatLMNL(formatted)).toBe(formatted)
    const before = parseLMNL(source)
    const after = parseLMNL(formatted)
    expect(after.events.map(event => [event.type, event.pitch, event.quarterPosition, event.quarterDuration, event.velocity]))
      .toEqual(before.events.map(event => [event.type, event.pitch, event.quarterPosition, event.quarterDuration, event.velocity]))
  })
})
