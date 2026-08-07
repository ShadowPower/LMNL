import type { Song } from './types'

export interface MinimapSegment {
  id: string
  left: number
  width: number
  background: string
}

const gradient = (colors: string[]) => {
  if (colors.length <= 1) return colors[0] || '#7c6ff2'
  const size = 100 / colors.length
  return `linear-gradient(90deg, ${colors.map((color, index) => `${color} ${index * size}% ${(index + 1) * size}%`).join(', ')})`
}

export function minimapQuarterAtClientX(clientX: number, bounds: Pick<DOMRect, 'left' | 'width'>, quarterLength: number): number {
  const ratio = bounds.width > 0 ? Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width)) : 0
  return ratio * Math.max(0, quarterLength)
}

export function buildMinimapSegments(song: Pick<Song, 'events' | 'tracks' | 'quarterLength'>, maxSegments = 512): MinimapSegment[] {
  const length = Math.max(1, song.quarterLength)
  const colors = new Map(song.tracks.map(track => [track.id, track.color]))
  if (song.events.length <= maxSegments) return song.events.map(event => ({
    id: event.id,
    left: event.quarterPosition / length * 100,
    width: Math.max(.2, event.quarterDuration / length * 100),
    background: colors.get(event.trackId) || '#7c6ff2',
  }))

  const bins = Array.from({ length: maxSegments }, () => new Set<string>())
  for (const event of song.events) {
    const start = Math.max(0, Math.min(maxSegments - 1, Math.floor(event.quarterPosition / length * maxSegments)))
    const eventEnd = Math.max(event.quarterPosition, event.quarterPosition + event.quarterDuration)
    const end = Math.max(start, Math.min(maxSegments - 1, Math.floor(eventEnd / length * maxSegments)))
    const color = colors.get(event.trackId) || '#7c6ff2'
    for (let index = start; index <= end; index++) bins[index].add(color)
  }
  return bins.flatMap((bin, index) => bin.size ? [{
    id: `bin-${index}`,
    left: index / maxSegments * 100,
    width: 100 / maxSegments,
    background: gradient([...bin]),
  }] : [])
}
