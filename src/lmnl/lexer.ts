function isEscaped(text: string, index: number): boolean {
  let backslashes = 0
  for (let cursor = index - 1; cursor >= 0 && text[cursor] === '\\'; cursor--) backslashes++
  return backslashes % 2 === 1
}

function isSharpAccidental(line: string, index: number): boolean {
  if (!/[A-G]/.test(line[index - 1] ?? '')) return false
  const remainder = line.slice(index + 1)
  return /^(?:-?\d(?:[+-]\d+c)?\b|_(?:major|minor)\b)/.test(remainder)
}

/**
 * Removes an LMNL line comment without mistaking a sharp accidental for one.
 *
 * `#` starts a comment outside quoted strings, except when it is the accidental
 * in a scientific pitch (`F#4`, `C#-1`, `G#5+25c`) or key (`F#_minor`).
 */
export function stripLMNLComment(line: string): string {
  let quoted = false
  for (let index = 0; index < line.length; index++) {
    if (line[index] === '"' && !isEscaped(line, index)) quoted = !quoted
    if (line[index] === '#' && !quoted && !isSharpAccidental(line, index)) return line.slice(0, index)
  }
  return line
}
