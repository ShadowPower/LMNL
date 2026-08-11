import { useEffect, useRef } from 'react'
import { basicSetup } from 'codemirror'
import { EditorView, keymap, Decoration, scrollPastEnd, type DecorationSet } from '@codemirror/view'
import { EditorState, StateEffect, StateField } from '@codemirror/state'
import { indentWithTab } from '@codemirror/commands'
import { lintGutter, setDiagnostics, type Diagnostic } from '@codemirror/lint'
import type { ParseIssue } from '../lmnl/types'
import { lmnlSyntax } from '../lmnl/language'

const setActive = StateEffect.define<number[]>()
const activeField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    for (const effect of transaction.effects) if (effect.is(setActive)) {
      const lines = [...new Set(effect.value)].filter(line => line > 0 && line <= transaction.state.doc.lines)
      return Decoration.set(lines.map(line => Decoration.line({ class: 'cm-active-event' }).range(transaction.state.doc.line(line).from)), true)
    }
    return value.map(transaction.changes)
  },
  provide: field => EditorView.decorations.from(field),
})

export default function Editor({ value, onChange, activeLines, followLine, issues, fontSize, onLineSelect }: { value: string; onChange: (value: string) => void; activeLines: number[]; followLine: number; issues: ParseIssue[]; fontSize: number; onLineSelect?: (line: number) => void }) {
  const host = useRef<HTMLDivElement>(null), view = useRef<EditorView>(), syncing = useRef(false)
  const onChangeRef = useRef(onChange), onLineSelectRef = useRef(onLineSelect)
  onChangeRef.current = onChange
  onLineSelectRef.current = onLineSelect
  useEffect(() => {
    if (!host.current) return
    view.current = new EditorView({ parent: host.current, state: EditorState.create({ doc: value, extensions: [
      basicSetup, keymap.of([indentWithTab]), lmnlSyntax, activeField, lintGutter(), scrollPastEnd(), EditorView.lineWrapping,
      EditorView.updateListener.of(update => {
        if (update.docChanged && !syncing.current) onChangeRef.current(update.state.doc.toString())
        if (update.selectionSet && update.view.hasFocus) onLineSelectRef.current?.(update.state.doc.lineAt(update.state.selection.main.head).number)
      }),
      EditorView.theme({
        '&': { height: '100%', background: '#0d1423' },
        '.cm-scroller': { fontFamily: '"SFMono-Regular", Consolas, monospace', fontSize: 'var(--editor-font-size)' },
        '.cm-content': { padding: '14px 0', caretColor: '#ffffff' },
        '.cm-gutters': { background: '#0b111e', color: '#516079', border: 'none' },
        '.cm-tooltip-hover, .cm-tooltip.cm-tooltip-lint': {
          maxWidth: 'min(420px, calc(100vw - 24px))',
          overflow: 'hidden',
          border: '1px solid #3a465b',
          borderRadius: '4px',
          backgroundColor: '#161f30',
          color: '#e7ecf5',
          boxShadow: '0 8px 24px #050810b3',
          fontFamily: 'Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          fontSize: '11px',
          lineHeight: '1.5',
        },
        '.cm-tooltip-lint .cm-diagnostic': { padding: '7px 10px', borderLeftWidth: '3px' },
        '.cm-tooltip-lint .cm-diagnostic-error': { borderLeftColor: '#ff6b7a' },
        '.cm-tooltip-lint .cm-diagnostic-warning': { borderLeftColor: '#e4b85c' },
        '.cm-tooltip-lint .cm-diagnosticText': { color: '#e7ecf5' },
        '.cm-activeLine': { background: '#19243a' },
        '.cm-activeLineGutter': { background: '#26344b', color: '#eef3fa' },
        '.cm-active-event': { background: '#2c2956 !important', boxShadow: 'inset 3px 0 #8c82ff' },
        '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#ffffff', borderLeftWidth: '2px' },
        '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': { background: '#33415c !important' },
        '&.cm-focused': { outline: 'none' },
      }, { dark: true })
    ] }) })
    return () => view.current?.destroy()
  }, [])
  useEffect(() => {
    if (!view.current || view.current.state.doc.toString() === value) return
    syncing.current = true
    view.current.dispatch({
      changes: { from: 0, to: view.current.state.doc.length, insert: value },
      effects: EditorView.scrollIntoView(0, { y: 'start' }),
    })
    syncing.current = false
  }, [value])
  useEffect(() => {
    if (!view.current) return
    view.current.dispatch({ effects: setActive.of(activeLines) })
  }, [activeLines])
  useEffect(() => {
    if (!view.current || !followLine) return
    const line = view.current.state.doc.line(Math.min(followLine, view.current.state.doc.lines))
    view.current.dispatch({ effects: EditorView.scrollIntoView(line.from, { y: 'start', yMargin: 0 }) })
  }, [followLine])
  useEffect(() => {
    if (!view.current) return
    const diagnostics: Diagnostic[] = issues.map(issue => {
      const line = view.current!.state.doc.line(Math.min(Math.max(1, issue.line), view.current!.state.doc.lines))
      const from = Math.min(line.to, line.from + Math.max(0, (issue.column ?? 1) - 1))
      const to = Math.max(from + (from < line.to ? 1 : 0), Math.min(line.to, line.from + Math.max(issue.column ?? 1, issue.endColumn ?? issue.column ?? 1)))
      return { from, to, severity: issue.severity, message: issue.suggestion ? `${issue.message}\n建议：${issue.suggestion}` : issue.message }
    })
    view.current.dispatch(setDiagnostics(view.current.state, diagnostics))
  }, [issues])
  return <div className="editor-host" ref={host} style={{ '--editor-font-size': `${fontSize}px` } as React.CSSProperties}/>
}
