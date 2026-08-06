import { AudioSample, AudioSampleSource, BufferTarget, Output, Quality, WebMOutputFormat } from 'mediabunny'

type EncodeMessage = {
  type: 'encode'
  left: ArrayBuffer
  right: ArrayBuffer
  sampleRate: number
  bitrate: number
}

let cancelled = false

self.onmessage = async (event: MessageEvent<EncodeMessage | { type: 'cancel' }>) => {
  if (event.data.type === 'cancel') {
    cancelled = true
    return
  }
  cancelled = false
  try {
    const left = new Float32Array(event.data.left)
    const right = new Float32Array(event.data.right)
    if (left.length !== right.length) throw new Error('PCM 左右声道长度不一致')

    const target = new BufferTarget()
    const output = new Output({ format: new WebMOutputFormat(), target })
    let encodedFrames = 0
    const source = new AudioSampleSource({
      codec: 'opus',
      quality: new Quality({ bitrate: event.data.bitrate }),
      onEncodedSample: sample => {
        encodedFrames += sample.numberOfFrames
        self.postMessage({ type: 'progress', stage: 'encoding', frames: encodedFrames, totalFrames: left.length })
      },
    })
    output.addAudioTrack(source)
    await output.start()

    const chunkFrames = 48_000
    for (let offset = 0; offset < left.length; offset += chunkFrames) {
      if (cancelled) throw new DOMException('任务已取消', 'AbortError')
      const frames = Math.min(chunkFrames, left.length - offset)
      const planar = new Float32Array(frames * 2)
      planar.set(left.subarray(offset, offset + frames), 0)
      planar.set(right.subarray(offset, offset + frames), frames)
      const sample = new AudioSample({
        data: planar,
        format: 'f32-planar',
        numberOfChannels: 2,
        sampleRate: event.data.sampleRate,
        timestamp: offset / event.data.sampleRate,
      })
      await source.add(sample)
      sample.close()
    }

    self.postMessage({ type: 'progress', stage: 'packaging' })
    await output.finalize()
    if (!target.buffer) throw new Error('WebM 封装未产生输出')
    ;(self.postMessage as unknown as (message: unknown, transfer: Transferable[]) => void)(
      { type: 'encoded', buffer: target.buffer },
      [target.buffer],
    )
  } catch (error) {
    self.postMessage({
      type: 'error',
      name: error instanceof Error ? error.name : 'Error',
      message: error instanceof Error ? error.message : String(error),
    })
  }
}

export {}
