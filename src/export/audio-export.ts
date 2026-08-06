import { exportMidi } from '../midi'
import { durationSeconds } from '../lmnl/timeline'
import type { Song } from '../lmnl/types'
import { publicAssetUrl } from '../publicAsset'

export interface AudioExportProgress {
  stage: 'preparing' | 'rendering' | 'encoding' | 'packaging' | 'complete'
  label: string
  percent?: number
}

export interface AudioExportOptions {
  sampleRate?: number
  bitrate?: number
  signal?: AbortSignal
  onProgress?: (progress: AudioExportProgress) => void
}

export interface AudioExportCapability {
  webCodecs: boolean
  opus: boolean
  reason?: string
}

export async function detectAudioExportCapability(): Promise<AudioExportCapability> {
  if (!('AudioEncoder' in globalThis) || !('AudioData' in globalThis)) {
    return { webCodecs: false, opus: false, reason: '当前浏览器不支持 WebCodecs AudioEncoder' }
  }
  try {
    const result = await AudioEncoder.isConfigSupported({ codec: 'opus', sampleRate: 48_000, numberOfChannels: 2, bitrate: 160_000 })
    return { webCodecs: true, opus: Boolean(result.supported), reason: result.supported ? undefined : '当前浏览器没有可用的 Opus 编码器' }
  } catch (error) {
    return { webCodecs: true, opus: false, reason: error instanceof Error ? error.message : 'Opus 能力检测失败' }
  }
}

interface WorkerMessage { type?: string; name?: string; message?: string; [key: string]: unknown }

function runWorker<T>(worker: Worker, payload: unknown, transfer: Transferable[], signal: AbortSignal | undefined, onMessage: (data: WorkerMessage) => T | undefined): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => {
      worker.postMessage({ type: 'cancel' })
      worker.terminate()
      reject(new DOMException('任务已取消', 'AbortError'))
    }
    if (signal?.aborted) return abort()
    signal?.addEventListener('abort', abort, { once: true })
    worker.onerror = event => { cleanup(); reject(new Error(event.message || 'Worker 执行失败')) }
    worker.onmessage = event => {
      try {
        if (event.data.type === 'error') {
          cleanup()
          const error = new Error(String(event.data.message || 'Worker 执行失败'))
          error.name = String(event.data.name || 'Error')
          reject(error)
          return
        }
        const result = onMessage(event.data)
        if (result !== undefined) { cleanup(); resolve(result) }
      } catch (error) {
        cleanup(); reject(error)
      }
    }
    const cleanup = () => {
      signal?.removeEventListener('abort', abort)
      worker.terminate()
    }
    try { worker.postMessage(payload, transfer) }
    catch (error) { cleanup(); reject(error) }
  })
}

export async function exportAudio(song: Song, soundFont: ArrayBuffer, options: AudioExportOptions = {}): Promise<Blob> {
  const sampleRate = options.sampleRate ?? 48_000
  const bitrate = options.bitrate ?? 160_000
  const midiBytes = exportMidi(song)
  const midi = midiBytes.buffer.slice(midiBytes.byteOffset, midiBytes.byteOffset + midiBytes.byteLength) as ArrayBuffer
  options.onProgress?.({ stage: 'preparing', label: '正在准备 SoundFont…' })

  const renderWorker = new Worker(publicAssetUrl('vendor/audio-renderer.worker.js'))
  const pcm = await runWorker<{ left: ArrayBuffer; right: ArrayBuffer; sampleRate: number }>(
    renderWorker,
    { type: 'render', midi, soundFont, sampleRate, durationSeconds: durationSeconds(song), tailSeconds: 3 },
    [midi, soundFont],
    options.signal,
    data => {
      if (data.type === 'progress') options.onProgress?.({ stage: 'rendering', label: '正在离线渲染音频…', percent: Math.min(100, Number(data.frames) / Number(data.totalFrames) * 100) })
      if (data.type === 'rendered') return { left: data.left as ArrayBuffer, right: data.right as ArrayBuffer, sampleRate: Number(data.sampleRate) }
    },
  )

  const encodeWorker = new Worker(new URL('./audio-encoder.worker.ts', import.meta.url), { type: 'module' })
  const encoded = await runWorker<ArrayBuffer>(
    encodeWorker,
    { type: 'encode', left: pcm.left, right: pcm.right, sampleRate: pcm.sampleRate, bitrate },
    [pcm.left, pcm.right],
    options.signal,
    data => {
      if (data.type === 'progress' && data.stage === 'encoding') options.onProgress?.({ stage: 'encoding', label: '正在编码 Opus…', percent: Math.min(100, Number(data.frames) / Number(data.totalFrames) * 100) })
      if (data.type === 'progress' && data.stage === 'packaging') options.onProgress?.({ stage: 'packaging', label: '正在封装 WebM…' })
      if (data.type === 'encoded') return data.buffer as ArrayBuffer
    },
  )
  options.onProgress?.({ stage: 'complete', label: '音频导出完成', percent: 100 })
  return new Blob([encoded], { type: 'audio/webm;codecs=opus' })
}

export function estimatePcmBytes(seconds: number, sampleRate = 48_000) {
  return Math.ceil((seconds + 3) * sampleRate * 2 * Float32Array.BYTES_PER_ELEMENT)
}
