import { deleteCachedSoundFont, getCachedSoundFont, putCachedSoundFont, touchSoundFont } from './cache'
import type { LoadedSoundFont, SoundFontManifest, SoundFontManifestEntry, SoundFontMetadata, SoundFontProgress } from './types'
import { publicAssetUrl } from '../publicAsset'

const emit = (callback: ((progress: SoundFontProgress) => void) | undefined, progress: SoundFontProgress) => callback?.(progress)

let defaultSoundFontTask: Promise<LoadedSoundFont> | undefined
let defaultSoundFontProgress: SoundFontProgress | undefined
const defaultSoundFontListeners = new Set<(progress: SoundFontProgress) => void>()

function emitDefaultSoundFont(progress: SoundFontProgress) {
  defaultSoundFontProgress = progress
  defaultSoundFontListeners.forEach(listener => {
    try { listener(progress) }
    catch { /* One UI observer must not interrupt the shared download. */ }
  })
}

export async function sha256(buffer: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', buffer)
  return [...new Uint8Array(hash)].map(value => value.toString(16).padStart(2, '0')).join('')
}

function cacheKey(entry: Pick<SoundFontManifestEntry, 'id' | 'sha256' | 'version'>) {
  return new URL(`/__lmnl_sf2__/${encodeURIComponent(entry.id)}/${entry.sha256 || entry.version}`, location.origin).href
}

export async function loadManifest(signal?: AbortSignal): Promise<SoundFontManifest> {
  const response = await fetch(publicAssetUrl('soundfonts/manifest.json'), { signal })
  if (!response.ok) throw new Error(`SoundFont manifest 加载失败：HTTP ${response.status}`)
  return response.json()
}

/**
 * Starts loading the bundled default SoundFont without initializing Web Audio.
 * All callers share one task, so startup preloading and the first playback never
 * download the same file twice.
 */
export function preloadDefaultSoundFont(onProgress?: (progress: SoundFontProgress) => void): Promise<LoadedSoundFont> {
  if (onProgress) {
    defaultSoundFontListeners.add(onProgress)
    if (defaultSoundFontProgress) onProgress(defaultSoundFontProgress)
  }
  if (!defaultSoundFontTask) {
    emitDefaultSoundFont({ stage: 'checking-cache', label: '正在准备内置 TimGM 6MB 音源…' })
    defaultSoundFontTask = (async () => {
      const manifest = await loadManifest()
      const entry = manifest.soundfonts.find(item => item.id === manifest.defaultId)
      if (!entry) throw new Error('SoundFont manifest 中没有默认音源')
      return loadSoundFont(entry, emitDefaultSoundFont)
    })().catch(error => {
      defaultSoundFontTask = undefined
      defaultSoundFontProgress = undefined
      throw error
    })
  }
  const task = defaultSoundFontTask
  return onProgress ? task.finally(() => defaultSoundFontListeners.delete(onProgress)) : task
}

/** Invalidates the session task after the persistent SoundFont cache is cleared. */
export function resetDefaultSoundFontPreload(): void {
  defaultSoundFontTask = undefined
  defaultSoundFontProgress = undefined
}

export async function loadSoundFont(entry: SoundFontManifestEntry, onProgress?: (progress: SoundFontProgress) => void, signal?: AbortSignal): Promise<LoadedSoundFont> {
  const key = cacheKey(entry)
  emit(onProgress, { stage: 'checking-cache', label: '正在检查 SoundFont 缓存…' })
  try {
    const loaded = await loadCachedSoundFont(key)
    if (loaded) {
      emit(onProgress, { stage: 'ready', label: `已从缓存载入 ${loaded.metadata.name}`, received: loaded.buffer.byteLength, total: loaded.buffer.byteLength, percent: 100 })
      return loaded
    }
  } catch { /* Cache failures must not prevent the bundled/network fallback. */ }

  const resourceUrl = publicAssetUrl(entry.url)
  const response = await fetch(resourceUrl, { signal, cache: 'no-store' })
  if (!response.ok) throw new Error(`SoundFont 下载失败：HTTP ${response.status} ${response.statusText}`)
  const total = entry.bytes || Number(response.headers.get('Content-Length')) || undefined
  const reader = response.body?.getReader()
  const chunks: Uint8Array[] = []
  let received = 0
  if (reader) {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value); received += value.byteLength
      emit(onProgress, { stage: 'downloading', label: `正在下载 ${entry.name}…`, received, total, percent: total ? Math.min(100, received / total * 100) : undefined })
    }
  } else {
    const value = new Uint8Array(await response.arrayBuffer()); chunks.push(value); received = value.byteLength
  }
  if (total && received !== total) throw new Error(`SoundFont 大小不匹配：预期 ${total} 字节，收到 ${received} 字节`)
  const bytes = new Uint8Array(received)
  let offset = 0
  chunks.forEach(chunk => { bytes.set(chunk, offset); offset += chunk.byteLength })
  const buffer = bytes.buffer
  emit(onProgress, { stage: 'verifying', label: '正在校验 SoundFont 完整性…', received, total: total || received })
  const hash = await sha256(buffer)
  if (entry.sha256 && hash !== entry.sha256.toLowerCase()) throw new Error(`SoundFont SHA-256 不匹配：预期 ${entry.sha256}，实际 ${hash}`)
  const now = Date.now()
  const metadata: SoundFontMetadata = { ...entry, url: resourceUrl, cacheKey: key, size: received, hash, createdAt: now, lastUsedAt: now, source: new URL(resourceUrl).origin === location.origin ? 'bundled' : 'network' }
  try { await putCachedSoundFont(key, buffer, metadata) }
  catch { /* Playback can continue when persistent browser storage is unavailable. */ }
  emit(onProgress, { stage: 'ready', label: `${entry.name} 已下载并缓存`, received, total: total || received, percent: 100 })
  return { buffer: buffer.slice(0), metadata, fromCache: false }
}

export async function loadCachedSoundFont(key: string): Promise<LoadedSoundFont | undefined> {
  const cached = await getCachedSoundFont(key)
  if (!cached) return undefined
  const metadata = await touchSoundFont(key)
  if (!metadata) {
    await deleteCachedSoundFont(key)
    return undefined
  }
  const validSize = !metadata.size || metadata.size === cached.byteLength
  const validHash = !metadata.hash || await sha256(cached) === metadata.hash.toLowerCase()
  if (!validSize || !validHash) {
    await deleteCachedSoundFont(key)
    return undefined
  }
  return { buffer: cached, metadata, fromCache: true }
}

export async function loadLocalSoundFont(file: File, onProgress?: (progress: SoundFontProgress) => void): Promise<LoadedSoundFont> {
  if (!/\.sf2$/i.test(file.name)) throw new Error('当前 FluidSynth 构建仅支持 .sf2 SoundFont 文件')
  emit(onProgress, { stage: 'verifying', label: `正在读取 ${file.name}…`, received: 0, total: file.size })
  const buffer = await file.arrayBuffer()
  const hash = await sha256(buffer)
  const id = `local-${hash.slice(0, 16)}`, key = cacheKey({ id, sha256: hash, version: hash.slice(0, 12) }), now = Date.now()
  const metadata: SoundFontMetadata = { id, name: file.name, url: key, bytes: file.size, sha256: hash, format: 'sf2', version: hash.slice(0, 12), cacheKey: key, size: file.size, hash, createdAt: now, lastUsedAt: now, source: 'local' }
  try { await putCachedSoundFont(key, buffer, metadata) }
  catch { /* The selected file remains usable for this session without persistence. */ }
  emit(onProgress, { stage: 'ready', label: `${file.name} 已缓存`, received: file.size, total: file.size, percent: 100 })
  return { buffer: buffer.slice(0), metadata, fromCache: false }
}

export async function loadSoundFontFromUrl(url: string, onProgress?: (progress: SoundFontProgress) => void, signal?: AbortSignal): Promise<LoadedSoundFont> {
  const parsed = new URL(url)
  const filename = decodeURIComponent(parsed.pathname.split('/').pop() || 'remote.sf2')
  if (!/\.sf2$/i.test(filename)) throw new Error('URL 必须指向 .sf2 文件')
  return loadSoundFont({ id: `url-${await sha256(new TextEncoder().encode(url).buffer).then(value => value.slice(0, 16))}`, name: filename, url, format: 'sf2', version: 'remote' }, onProgress, signal)
}
