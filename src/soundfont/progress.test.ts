import { describe, expect, it } from 'vitest'
import { formatBytes, formatSoundFontProgress } from './progress'

describe('SoundFont progress', () => {
  it('shows a live percentage and transferred bytes while downloading', () => {
    expect(formatSoundFontProgress({
      stage: 'downloading',
      label: '正在下载 TimGM 6MB…',
      received: 3 * 1024 ** 2,
      total: 6 * 1024 ** 2,
      percent: 50,
    })).toBe('正在下载 TimGM 6MB… 50%（3.0 MB / 6.0 MB）')
  })

  it('keeps stage labels unchanged outside the transfer stage', () => {
    expect(formatSoundFontProgress({ stage: 'verifying', label: '正在校验 SoundFont 完整性…', percent: 100 }))
      .toBe('正在校验 SoundFont 完整性…')
    expect(formatBytes(1536)).toBe('2 KB')
  })
})
