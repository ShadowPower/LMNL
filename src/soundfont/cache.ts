import { openDB, type DBSchema } from 'idb'
import type { SoundFontMetadata } from './types'

const CACHE_NAME = 'lmnl-soundfonts-v1'
const DB_NAME = 'lmnl-studio'

interface LMNLDatabase extends DBSchema {
  soundfonts: {
    key: string
    value: SoundFontMetadata
    indexes: { 'by-last-used': number }
  }
}

const memoryBuffers = new Map<string, ArrayBuffer>()
let databasePromise: ReturnType<typeof openDB<LMNLDatabase>> | undefined

function database() {
  if (databasePromise) return databasePromise
  databasePromise = openDB<LMNLDatabase>(DB_NAME, 1, {
    upgrade(db) {
      const store = db.createObjectStore('soundfonts', { keyPath: 'cacheKey' })
      store.createIndex('by-last-used', 'lastUsedAt')
    },
  }).catch(error => { databasePromise = undefined; throw error })
  return databasePromise
}

export async function getCachedSoundFont(cacheKey: string): Promise<ArrayBuffer | undefined> {
  const memory = memoryBuffers.get(cacheKey)
  if (memory) return memory.slice(0)
  if (!('caches' in globalThis)) return undefined
  const response = await (await caches.open(CACHE_NAME)).match(cacheKey)
  if (!response) return undefined
  const buffer = await response.arrayBuffer()
  memoryBuffers.set(cacheKey, buffer)
  return buffer.slice(0)
}

export async function putCachedSoundFont(cacheKey: string, buffer: ArrayBuffer, metadata: SoundFontMetadata): Promise<void> {
  memoryBuffers.set(cacheKey, buffer)
  if ('caches' in globalThis) {
    const cache = await caches.open(CACHE_NAME)
    await cache.put(cacheKey, new Response(buffer.slice(0), { headers: { 'Content-Type': 'audio/soundfont', 'Content-Length': String(buffer.byteLength), 'X-LMNL-SHA256': metadata.hash } }))
  }
  const db = await database()
  await db.put('soundfonts', metadata)
}

export async function touchSoundFont(cacheKey: string): Promise<SoundFontMetadata | undefined> {
  const db = await database()
  const metadata = await db.get('soundfonts', cacheKey)
  if (metadata) { metadata.lastUsedAt = Date.now(); await db.put('soundfonts', metadata) }
  return metadata
}

export async function listCachedSoundFonts(): Promise<SoundFontMetadata[]> {
  const db = await database()
  return (await db.getAll('soundfonts')).sort((a, b) => b.lastUsedAt - a.lastUsedAt)
}

export async function deleteCachedSoundFont(cacheKey: string): Promise<void> {
  memoryBuffers.delete(cacheKey)
  if ('caches' in globalThis) await (await caches.open(CACHE_NAME)).delete(cacheKey)
  const db = await database(); await db.delete('soundfonts', cacheKey)
}

export async function clearSoundFontCache(): Promise<void> {
  memoryBuffers.clear()
  if ('caches' in globalThis) await caches.delete(CACHE_NAME)
  const db = await database(); await db.clear('soundfonts')
}
