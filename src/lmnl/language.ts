import { HighlightStyle, StreamLanguage, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'

const lmnlLanguage = StreamLanguage.define({
  token(stream) {
    if (stream.eatSpace()) return null
    if (stream.match(/"(?:[^"\\]|\\.)*"/)) return 'string'
    if (stream.match(/[A-G](?:#|b)?_(?:major|minor)\b/)) return 'atom'
    if (stream.match(/[A-G](?:#|b)?-?\d(?:[+-]\d+c)?\b/)) return 'atom'
    if (stream.match(/#.*$/)) return 'comment'
    if (stream.match(/(?:META|TRACKS|DRUM_MAP)(?=:)/)) return 'typeName'
    if (stream.match(/BAR(?=\s+\d+\s*:)/)) return 'heading'
    if (stream.match(/(?:NOTE|CHORD|REST|DRUM|TUPLET|CC|BEND|PROGRAM|MARK)\b/)) return 'keyword'
    if (stream.match(/(?:HARMONY|BPM|SIG|KEY)(?=\s*(?:@[^:]+)?\s*:)/)) return 'propertyName'
    if (stream.match(/(?:title|bpm|key|sig|id|type|program|channel)(?=\s*:)/)) return 'propertyName'
    if (stream.match(/(?:dyn|art|voice|tie)(?==)/)) return 'propertyName'
    if (stream.match(/(?:pitched|percussion|next|ppp|pp|mp|mf|fff|ff|staccato|tenuto|accent|marcato|fermata)\b/)) return 'atom'
    if (stream.match(/@[0-9]+(?:\.[0-9]+)?/)) return 'number'
    if (stream.match(/\b\d+(?:\.\d+)?\b/)) return 'number'
    if (stream.match(/[\[\]|,:=@]/)) return 'operator'
    if (stream.match(/[A-Za-z_][\w-]*(?=\s*:)/)) return 'variableName'
    if (stream.match(/[A-Za-z_][\w-]*/)) return 'variableName'
    stream.next()
    return null
  },
})

const lmnlHighlight = HighlightStyle.define([
  { tag: tags.typeName, color: '#7ee0b2', fontWeight: '700' },
  { tag: tags.heading, color: '#f2c66d', fontWeight: '700' },
  { tag: tags.keyword, color: '#a9a2ff', fontWeight: '700' },
  { tag: tags.propertyName, color: '#76c8ef' },
  { tag: tags.atom, color: '#ed9e78' },
  { tag: tags.number, color: '#a8d57b' },
  { tag: tags.string, color: '#e8c986' },
  { tag: tags.variableName, color: '#d9e1ec' },
  { tag: tags.operator, color: '#7e8da4' },
  { tag: tags.comment, color: '#637188', fontStyle: 'italic' },
])

export const lmnlSyntax = [lmnlLanguage, syntaxHighlighting(lmnlHighlight)]
