export type TrackType = 'pitched' | 'percussion'

export interface Track {
  id: string
  type: TrackType
  program: number
  channel?: number
  color: string
}

export interface TimelineEvent {
  id: string
  type: 'note' | 'drum' | 'cc' | 'bend' | 'program' | 'marker'
  sourceKind?: 'NOTE' | 'CHORD' | 'REST' | 'DRUM' | 'TUPLET' | 'CC' | 'BEND' | 'PROGRAM' | 'MARK'
  trackId: string
  quarterPosition: number
  quarterDuration: number
  pitch: number
  velocity: number
  controller?: number
  value?: number
  program?: number
  channel?: number
  voice?: number
  articulation?: string
  tieNext?: boolean
  cents?: number
  line: number
  sourceLines?: number[]
  bar: number
  label?: string
}

export interface Harmony {
  bar: number
  position: number
  absolutePosition: number
  label: string
}

export interface TempoChange {
  quarterPosition: number
  bpm: number
  bar: number
  line: number
}

export interface TimeSignatureChange {
  quarterPosition: number
  numerator: number
  denominator: number
  bar: number
  line: number
}

export interface KeyChange {
  quarterPosition: number
  key: string
  bar: number
  line: number
}

export interface BarInfo {
  number: number
  quarterStart: number
  quarterLength: number
  bpm: number
  signature: [number, number]
  key: string
  line: number
}

export interface ParseIssue {
  line: number
  column?: number
  endColumn?: number
  code?: string
  severity: 'error' | 'warning'
  message: string
  suggestion?: string
}

export interface Song {
  title: string
  bpm: number
  key: string
  signature: [number, number]
  tracks: Track[]
  events: TimelineEvent[]
  harmonies: Harmony[]
  tempoChanges: TempoChange[]
  timeSignatureChanges: TimeSignatureChange[]
  keyChanges: KeyChange[]
  barMap: BarInfo[]
  bars: number
  quarterLength: number
  issues: ParseIssue[]
  source: 'lmnl' | 'midi'
}
