import { describe, expect, it } from 'vitest'
import { buildMinimapSegments, minimapQuarterAtClientX } from './minimap'
import type { Song } from './types'

const event = (index: number, quarterPosition: number) => ({
  id: `event-${index}`, type: 'note' as const, trackId: index % 2 ? 'B' : 'A', quarterPosition,
  quarterDuration: 1, pitch: 60, velocity: 90, line: index + 1, bar: Math.floor(quarterPosition / 4) + 1,
})

describe('timeline minimap', () => {
  it('maps the viewport client coordinate instead of a clicked child offset', () => {
    const bounds = { left: 100, width: 400 }
    expect(minimapQuarterAtClientX(300, bounds, 32)).toBe(16)
    expect(minimapQuarterAtClientX(50, bounds, 32)).toBe(0)
    expect(minimapQuarterAtClientX(550, bounds, 32)).toBe(32)
  })

  it('covers the complete song while capping long arrangements', () => {
    const song = {
      tracks: [
        { id: 'A', type: 'pitched' as const, program: 0, color: '#111111' },
        { id: 'B', type: 'pitched' as const, program: 0, color: '#eeeeee' },
      ],
      events: Array.from({ length: 2200 }, (_, index) => event(index, index / 10)),
      quarterLength: 220,
    } satisfies Pick<Song, 'events' | 'tracks' | 'quarterLength'>
    const segments = buildMinimapSegments(song)
    expect(segments.length).toBeLessThanOrEqual(512)
    expect(segments[0].left).toBe(0)
    expect(segments.at(-1)!.left + segments.at(-1)!.width).toBeCloseTo(100)
  })
})
