import type { SoundFontProgress } from './types'

export function formatBytes(bytes: number): string {
  return bytes >= 1024 ** 2 ? `${(bytes / 1024 ** 2).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`
}

export function formatSoundFontProgress(progress: SoundFontProgress): string {
  if (progress.stage !== 'downloading' || progress.received === undefined) return progress.label
  const percent = progress.percent === undefined ? '' : ` ${Math.round(progress.percent)}%`
  const transferred = progress.total === undefined
    ? formatBytes(progress.received)
    : `${formatBytes(progress.received)} / ${formatBytes(progress.total)}`
  return `${progress.label}${percent}（${transferred}）`
}
