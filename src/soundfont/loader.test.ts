import { afterEach, describe, expect, it, vi } from 'vitest'
import { preloadDefaultSoundFont, resetDefaultSoundFontPreload } from './loader'
import type { SoundFontProgress } from './types'

afterEach(() => {
  resetDefaultSoundFontPreload()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('default SoundFont preload', () => {
  it('shares one manifest and SF2 request while reporting streamed progress to every caller', async () => {
    const sf2 = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x73, 0x66, 0x62, 0x6b])
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('/soundfonts/manifest.json')) {
        return Response.json({
          version: 1,
          defaultId: 'test-sf2',
          soundfonts: [{ id: 'test-sf2', name: 'Test SF2', url: 'soundfonts/test.sf2', bytes: sf2.byteLength, format: 'sf2', version: '1' }],
        })
      }
      return new Response(sf2, { headers: { 'Content-Length': String(sf2.byteLength) } })
    })
    vi.stubGlobal('document', { baseURI: 'https://lmnl.test/app/' })
    vi.stubGlobal('location', new URL('https://lmnl.test/app/'))
    vi.stubGlobal('fetch', fetchMock)

    const firstProgress: SoundFontProgress[] = []
    const secondProgress: SoundFontProgress[] = []
    const [first, second] = await Promise.all([
      preloadDefaultSoundFont(progress => firstProgress.push(progress)),
      preloadDefaultSoundFont(progress => secondProgress.push(progress)),
    ])

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(first).toBe(second)
    expect(first.metadata.name).toBe('Test SF2')
    expect(firstProgress.some(progress => progress.stage === 'downloading' && progress.percent === 100)).toBe(true)
    expect(secondProgress.some(progress => progress.stage === 'downloading' && progress.received === sf2.byteLength)).toBe(true)
    expect(firstProgress.at(-1)).toMatchObject({ stage: 'ready', percent: 100 })
    expect(secondProgress.at(-1)).toMatchObject({ stage: 'ready', percent: 100 })
  })
})
