'use strict'

const assert = require('node:assert/strict')
const { exportMidi, formatLMNL, importMidi, parseLMNL, serializeLMNL, validateLMNL } = require('./lmnl.js')

const VALID = `META:
  title: "Test # One"
  bpm: 120
  key: F#_minor
  sig: 4/4

TRACKS:
  - id: Lead | type: pitched | program: 73 | channel: 17
  - id: Drums | type: percussion | channel: 10

DRUM_MAP:
  shaker: 70

BAR 1:
  BPM @2.5: 96
  KEY @3.0: G_major
  HARMONY: "F#m"
  Lead:
    - @1.0 NOTE F#4 1.0 dyn=mf
    - @2.0 CHORD [A4,C#5] 0.5 voice=2
    - @2.5 TUPLET 3:2 [C4,D4,E4] 1.0
    - @3.5 CC 64 127
    - @4.0 BEND -2048
    - @4.5 PROGRAM 40
  Drums:
    - @1.0 DRUM [kick,shaker]
    - @4.0 DRUM crash 1.0 tie=next

BAR 2:
  SIG: 7/8
  Lead:
    - @1.0 MARK "Verse"
    - @1.0 NOTE C4+50c 3.5
  Drums:
    - @1.0 DRUM crash 1.0
`

const valid = validateLMNL(VALID)
assert.equal(valid.valid, true)
assert.deepEqual(valid.diagnostics, [])
assert.equal(valid.summary.bars, 2)
assert.equal(valid.summary.tracks, 2)
assert.equal(valid.summary.events, 11)

const BROKEN = `META:
  title: Broken
  bpm: 0
  key: C_major
  sig: 4/4
TRACKS:
  - id: Piano | type: pitched | program: 200
BAR 2:
  piano:
    - @5.0 NOTES c4 0 dyn=loud
`
const broken = validateLMNL(BROKEN)
assert.equal(broken.valid, false)
for (const code of ['E111', 'E112', 'E128', 'W103', 'E150', 'E202', 'E203']) {
  assert.ok(broken.diagnostics.some(item => item.code === code), `missing ${code}`)
}
assert.ok(broken.diagnostics.find(item => item.code === 'E203').suggestion.includes('NOTE'))

const semantic = validateLMNL(`META:
  title: "Semantic"
  bpm: 120
  key: C_major
  sig: 3/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  Lead:
    - @1.0 TUPLET 3:2 [C4,D4] 1.0
    - @2.0 NOTE B9 3.0 voice=0 dyn=mf dyn=f
    - @3.0 CC 64 200
`)
for (const code of ['E252', 'E302', 'E403', 'W201', 'E262']) {
  assert.ok(semantic.diagnostics.some(item => item.code === code), `missing ${code}`)
}

const formatted = formatLMNL(` META:
title: "Format"  
bpm: 120
key: C_major
sig: 4/4
TRACKS:
- id: Lead | type: pitched
BAR 1:
Lead:
- @1.0 NOTE C4 1.0   `)
assert.equal(formatted, `META:
  title: "Format"
  bpm: 120
  key: C_major
  sig: 4/4

TRACKS:
  - id: Lead | type: pitched

BAR 1:
  Lead:
    - @1.0 NOTE C4 1.0
`)
assert.equal(formatLMNL(formatted), formatted)

const wording = validateLMNL(`META:
  title: "Wording"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Lead | type: pitched
BAR 1:
  Lead:
    - @1.0 NOTE C4 1.0 art=pizzicato
    - @3.0 REST 2.5
    - @3.5 REST 1.0
`)
assert.equal(wording.diagnostics.find(item => item.code === 'W401').message, '“pizzicato”不是 LMNL 的内置演奏法。')
assert.equal(wording.diagnostics.find(item => item.code === 'W201').suggestion, '在小节线处截断这段休止；如需明确下一小节的休止，再从下一小节的 @1.0 另写一段。')
assert.match(wording.diagnostics.find(item => item.code === 'W501').suggestion, /休止区间不应重叠/)

const scriptSource = require('node:fs').readFileSync(require.resolve('./lmnl.js'), 'utf8')
assert.equal(scriptSource.includes(String.fromCharCode(92, 117)), false)
assert.equal([...scriptSource].some(character => {
  const code = character.codePointAt(0)
  return code === 65533 || (code >= 55296 && code <= 57343)
}), false)
assert.ok(scriptSource.includes('`“${value}”不是 LMNL 的内置演奏法。`'))

const parsed = parseLMNL(VALID)
const midi = exportMidi(parsed)
assert.equal(Buffer.from(midi).subarray(0, 4).toString('ascii'), 'MThd')
const arrayBuffer = midi.buffer.slice(midi.byteOffset, midi.byteOffset + midi.byteLength)
const imported = importMidi(arrayBuffer, 'roundtrip.mid')
assert.equal(imported.title, 'Test # One')
assert.deepEqual(imported.tracks.map(track => [track.id, track.type, track.program, track.channel]), [
  ['Lead', 'pitched', 0, 17],
  ['Lead 2', 'pitched', 40, 17],
  ['Drums', 'percussion', 0, 10],
])
assert.ok(imported.events.some(event => event.type === 'cc' && event.controller === 64 && event.value === 127))
assert.ok(imported.events.some(event => event.type === 'bend' && event.value === -2048))
assert.ok(imported.events.some(event => event.type === 'program' && event.program === 40))
assert.ok(imported.events.some(event => event.type === 'marker' && event.label === 'Verse'))
const serialized = serializeLMNL(imported)
assert.deepEqual(validateLMNL(serialized).diagnostics, [])
assert.equal(formatLMNL(serialized), serialized)

process.stdout.write('lmnl.js tests passed\n')
