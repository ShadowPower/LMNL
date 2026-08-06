export interface SoundFontManifestEntry {
  id: string
  name: string
  url: string
  bytes?: number
  sha256?: string
  format: 'sf2' | 'sf3'
  version: string
  license?: string
}

export interface SoundFontManifest {
  version: number
  defaultId: string
  soundfonts: SoundFontManifestEntry[]
}

export interface SoundFontMetadata extends SoundFontManifestEntry {
  cacheKey: string
  size: number
  hash: string
  createdAt: number
  lastUsedAt: number
  source: 'network' | 'local' | 'bundled'
}

export type SoundFontLoadStage = 'checking-cache' | 'downloading' | 'verifying' | 'parsing' | 'preparing' | 'ready'

export interface SoundFontProgress {
  stage: SoundFontLoadStage
  label: string
  received?: number
  total?: number
  percent?: number
}

export interface LoadedSoundFont {
  buffer: ArrayBuffer
  metadata: SoundFontMetadata
  fromCache: boolean
}
