/* global JSSynth, Module */
'use strict'

const vendorBase = new URL('.', self.location.href)
importScripts(new URL('libfluidsynth-2.4.6.js', vendorBase).href, new URL('js-synthesizer.js', vendorBase).href)

let cancelled = false

const yieldToWorker = () => new Promise(resolve => setTimeout(resolve, 0))

self.onmessage = async event => {
  if (event.data?.type === 'cancel') {
    cancelled = true
    return
  }
  if (event.data?.type !== 'render') return

  cancelled = false
  let synth
  try {
    const { midi, soundFont, sampleRate, durationSeconds, tailSeconds = 3 } = event.data
    JSSynth.Synthesizer.initializeWithFluidSynthModule(Module)
    await JSSynth.Synthesizer.waitForWasmInitialized()
    if (cancelled) throw new DOMException('任务已取消', 'AbortError')

    synth = new JSSynth.Synthesizer()
    synth.init(sampleRate, { initialGain: 0.65, midiChannelCount: 256, polyphony: 1024 })
    await synth.loadSFont(soundFont)
    synth.midiProgramReset()
    for (let channel = 9; channel < 256; channel += 16) synth.midiSetChannelType(channel, true)
    await synth.resetPlayer()
    await synth.addSMFDataToPlayer(midi)
    void synth.playPlayer()

    const chunkFrames = 4096
    const expectedFrames = Math.ceil(durationSeconds * sampleRate)
    const maxFrames = Math.ceil((durationSeconds + tailSeconds) * sampleRate)
    const leftChunks = []
    const rightChunks = []
    let renderedFrames = 0
    let tailFrames = 0

    while (renderedFrames < maxFrames) {
      if (cancelled) throw new DOMException('任务已取消', 'AbortError')
      const frames = Math.min(chunkFrames, maxFrames - renderedFrames)
      const left = new Float32Array(frames)
      const right = new Float32Array(frames)
      synth.render([left, right])
      leftChunks.push(left)
      rightChunks.push(right)
      renderedFrames += frames

      const playerActive = synth.isPlayerPlaying()
      const voicesActive = synth.isPlaying()
      if (!playerActive && renderedFrames >= expectedFrames) {
        tailFrames = voicesActive ? 0 : tailFrames + frames
        if (tailFrames >= sampleRate * 0.35) break
      }
      if (leftChunks.length % 16 === 0) {
        self.postMessage({ type: 'progress', stage: 'rendering', frames: renderedFrames, totalFrames: maxFrames })
        await yieldToWorker()
      }
    }

    const left = new Float32Array(renderedFrames)
    const right = new Float32Array(renderedFrames)
    let offset = 0
    for (let index = 0; index < leftChunks.length; index++) {
      left.set(leftChunks[index], offset)
      right.set(rightChunks[index], offset)
      offset += leftChunks[index].length
    }
    self.postMessage({ type: 'rendered', left: left.buffer, right: right.buffer, sampleRate }, [left.buffer, right.buffer])
  } catch (error) {
    self.postMessage({ type: 'error', name: error?.name || 'Error', message: error?.message || String(error) })
  } finally {
    synth?.close()
  }
}
