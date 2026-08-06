export const EXAMPLE = `META:
  title: "晨光小径"
  bpm: 96
  key: C_major
  sig: 4/4

TRACKS:
  - id: Lead | type: pitched | program: 73
  - id: Piano | type: pitched | program: 0
  - id: Bass | type: pitched | program: 32
  - id: Drums | type: percussion

BAR 1:
  HARMONY: "C"
  Lead:
    - @1.0 NOTE E4 1.0 dyn=mp
    - @2.0 NOTE G4 1.0
    - @3.0 NOTE A4 1.0
    - @4.0 NOTE G4 1.0
  Piano:
    - @1.0 CHORD [C3,E3,G3,C4] 4.0 dyn=mp
  Bass:
    - @1.0 NOTE C2 2.0 dyn=mf
    - @3.0 NOTE G2 2.0
  Drums:
    - @1.0 DRUM [kick,hihat_c] dyn=mf
    - @2.0 DRUM [snare,hihat_c]
    - @3.0 DRUM [kick,hihat_c]
    - @4.0 DRUM [snare,hihat_o]

BAR 2:
  HARMONY: "Am7"
  Lead:
    - @1.0 NOTE E4 2.0 dyn=mp
    - @3.0 NOTE C4 1.0
    - @4.0 NOTE E4 1.0
  Piano:
    - @1.0 CHORD [A2,E3,G3,C4] 4.0 dyn=mp
  Bass:
    - @1.0 NOTE A1 2.0 dyn=mf
    - @3.0 NOTE E2 2.0
  Drums:
    - @1.0 DRUM [kick,hihat_c]
    - @2.0 DRUM [snare,hihat_c]
    - @3.0 DRUM [kick,hihat_c]
    - @4.0 DRUM [snare,hihat_o]

BAR 3:
  HARMONY: "Fmaj7"
  Lead:
    - @1.0 NOTE F4 1.0 dyn=mf
    - @2.0 NOTE A4 1.0
    - @3.0 NOTE C5 2.0
  Piano:
    - @1.0 CHORD [F2,C3,E3,A3] 4.0 dyn=mp
  Bass:
    - @1.0 NOTE F1 2.0 dyn=mf
    - @3.0 NOTE C2 2.0
  Drums:
    - @1.0 DRUM [kick,hihat_c]
    - @2.0 DRUM [snare,hihat_c]
    - @3.0 DRUM [kick,hihat_c]
    - @4.0 DRUM [snare,hihat_c]

BAR 4:
  HARMONY: "G7"
  Lead:
    - @1.0 NOTE B4 1.0 dyn=mf
    - @2.0 NOTE A4 1.0
    - @3.0 NOTE G4 2.0
  Piano:
    - @1.0 CHORD [G2,D3,F3,B3] 4.0 dyn=mf
  Bass:
    - @1.0 NOTE G1 2.0 dyn=mf
    - @3.0 NOTE D2 2.0
  Drums:
    - @1.0 DRUM [kick,hihat_c] dyn=mf
    - @2.0 DRUM [snare,hihat_c]
    - @3.0 DRUM [kick,hihat_c]
    - @4.0 DRUM [snare,hihat_o] dyn=f
`
