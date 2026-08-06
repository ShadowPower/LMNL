const STORAGE_KEY = 'lmnl-soundfont'

export interface SoundFontPreference {
  cacheKey?: string
  name: string
  size: number
  hash: string
}

export function readSoundFontPreference(): SoundFontPreference | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!value || typeof value !== 'object') return null
    const candidate = value as Record<string, unknown>
    if (typeof candidate.name !== 'string' || typeof candidate.hash !== 'string' || typeof candidate.size !== 'number') return null
    return {
      cacheKey: typeof candidate.cacheKey === 'string' ? candidate.cacheKey : undefined,
      name: candidate.name,
      size: candidate.size,
      hash: candidate.hash,
    }
  } catch {
    return null
  }
}

export function writeSoundFontPreference(preference: SoundFontPreference | null): void {
  try {
    if (preference) localStorage.setItem(STORAGE_KEY, JSON.stringify(preference))
    else localStorage.removeItem(STORAGE_KEY)
  } catch { /* The current session can still use the selected SoundFont. */ }
}
