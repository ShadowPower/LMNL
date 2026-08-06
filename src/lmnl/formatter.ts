export function formatLMNL(source: string): string {
  const output: string[] = []
  let section: 'none' | 'meta' | 'tracks' | 'drum_map' | 'bar' = 'none'

  const blank = () => {
    if (output.length && output.at(-1) !== '') output.push('')
  }

  for (const rawLine of source.replace(/\r/g, '').split('\n')) {
    const trimmed = rawLine.trim()
    if (!trimmed) continue

    if (trimmed === 'META:' || trimmed === 'TRACKS:' || trimmed === 'DRUM_MAP:') {
      blank()
      output.push(trimmed)
      section = trimmed === 'META:' ? 'meta' : trimmed === 'TRACKS:' ? 'tracks' : 'drum_map'
      continue
    }
    if (/^BAR\s+\d+:$/.test(trimmed)) {
      blank()
      output.push(trimmed)
      section = 'bar'
      continue
    }

    if (section === 'bar') output.push(`${trimmed.startsWith('-') ? '    ' : '  '}${trimmed}`)
    else if (section === 'meta' || section === 'tracks' || section === 'drum_map') output.push(`  ${trimmed}`)
    else output.push(trimmed)
  }

  while (output.at(-1) === '') output.pop()
  return `${output.join('\n')}\n`
}
