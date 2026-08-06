import { AudioWorkletNodeSynthesizer, waitForReady } from 'js-synthesizer'
import { exportMidi } from '../midi'
import { loadManifest, loadSoundFont } from '../soundfont/loader'
import type { LoadedSoundFont, SoundFontProgress } from '../soundfont/types'
import type { Song, TimelineEvent } from '../lmnl/types'
import { publicAssetUrl } from '../publicAsset'

export interface PlaybackMix {
  muted: Set<string>
  solos: Set<string>
  volumes: Record<string, number>
}

export class AudioEngine {
  private context?: AudioContext
  private master?: GainNode
  private analyser?: AnalyserNode
  private synth?: AudioWorkletNodeSynthesizer
  private soundFontId?: number
  private soundFontHash?: string
  private soundFontBuffer?: ArrayBuffer
  private soundFontName?: string
  private initializing?: Promise<void>
  private defaultLoading?: Promise<LoadedSoundFont>
  private soundFontLoadVersion = 0
  private playbackVersion = 0
  private playerQueue: Promise<void> = Promise.resolve()

  get audioContext() { return this.context }
  get ready() { return Boolean(this.synth && this.soundFontId !== undefined) }
  get loadedSoundFontHash() { return this.soundFontHash }
  get loadedSoundFontName() { return this.soundFontName }
  getSoundFontBuffer() { return this.soundFontBuffer?.slice(0) }
  getAnalyser() { return this.analyser }

  async init(volume: number, onProgress?: (progress: SoundFontProgress) => void) {
    await this.initialize(volume)
    this.setMaster(volume)
    if (this.soundFontId === undefined) await this.loadDefaultSoundFont(onProgress)
    if (this.context?.state === 'suspended') await this.context.resume()
  }

  async initialize(volume: number) {
    if (!this.initializing) {
      this.initializing = this.initializeAudioGraph(volume).catch(async error => {
        this.synth?.close()
        try { await this.context?.close() } catch { /* The context may already be closed. */ }
        this.synth = undefined; this.context = undefined; this.master = undefined; this.analyser = undefined; this.initializing = undefined
        throw error
      })
    }
    await this.initializing
    this.setMaster(volume)
    if (this.context?.state === 'suspended') await this.context.resume()
  }

  private async initializeAudioGraph(volume: number) {
    this.context = new AudioContext({ latencyHint: 'interactive' })
    this.master = this.context.createGain()
    this.master.gain.value = volume
    this.analyser = this.context.createAnalyser()
    this.analyser.fftSize = 256
    this.analyser.smoothingTimeConstant = .72
    this.analyser.connect(this.master).connect(this.context.destination)
    await waitForReady()
    await this.context.audioWorklet.addModule(publicAssetUrl('vendor/libfluidsynth-2.4.6.js'))
    await this.context.audioWorklet.addModule(publicAssetUrl('vendor/js-synthesizer.worklet.js'))
    this.synth = new AudioWorkletNodeSynthesizer()
    this.synth.init(this.context.sampleRate, { midiChannelCount: 256, polyphony: 1024 })
    this.synth.createAudioNode(this.context).connect(this.analyser)
    this.synth.setGain(.65)
  }

  async loadDefaultSoundFont(onProgress?: (progress: SoundFontProgress) => void): Promise<LoadedSoundFont> {
    if (!this.defaultLoading) this.defaultLoading = (async () => {
      const manifest = await loadManifest()
      const entry = manifest.soundfonts.find(item => item.id === manifest.defaultId)
      if (!entry) throw new Error('SoundFont manifest 中没有默认音源')
      return loadSoundFont(entry, onProgress)
    })().catch(error => { this.defaultLoading = undefined; throw error })
    const loaded = await this.defaultLoading
    await this.useSoundFont(loaded, onProgress)
    return loaded
  }

  async useSoundFont(loaded: LoadedSoundFont, onProgress?: (progress: SoundFontProgress) => void) {
    if (!this.synth) throw new Error('音频引擎尚未初始化')
    if (loaded.metadata.format !== 'sf2') throw new Error('当前 FluidSynth 构建只启用 .sf2；.sf3 需要 libsndfile 构建')
    if (this.soundFontHash === loaded.metadata.hash && this.soundFontId !== undefined) return
    const synth = this.synth
    const version = ++this.soundFontLoadVersion
    onProgress?.({ stage: 'parsing', label: `正在解析 ${loaded.metadata.name}…` })
    const previousId = this.soundFontId
    const nextId = await synth.loadSFont(loaded.buffer.slice(0))
    if (version !== this.soundFontLoadVersion || synth !== this.synth) {
      try { await synth.unloadSFontAsync(nextId) } catch { /* The synthesizer may have been closed. */ }
      return
    }
    this.soundFontId = nextId
    this.soundFontHash = loaded.metadata.hash
    this.soundFontBuffer = loaded.buffer.slice(0)
    this.soundFontName = loaded.metadata.name
    if (previousId !== undefined && previousId !== nextId) {
      try { await this.synth.unloadSFontAsync(previousId) }
      catch { /* The newly loaded SoundFont remains active even if cleanup fails. */ }
    }
    onProgress?.({ stage: 'preparing', label: '正在准备 GM Preset…' })
    this.synth.midiProgramReset()
    for (let channel = 9; channel < 256; channel += 16) this.synth.midiSetChannelType(channel, true)
    onProgress?.({ stage: 'ready', label: `${loaded.metadata.name} 已就绪`, received: loaded.metadata.size, total: loaded.metadata.size, percent: 100 })
  }

  setMaster(value: number) {
    if (this.master) this.master.gain.setTargetAtTime(Math.max(0, Math.min(1, value)), this.master.context.currentTime, .02)
  }

  private playableSong(song: Song, mix: PlaybackMix): Song {
    const hasSolo = mix.solos.size > 0
    const activeTracks = new Set(song.tracks.filter(track => !mix.muted.has(track.id) && (!hasSolo || mix.solos.has(track.id))).map(track => track.id))
    const events: TimelineEvent[] = song.events.filter(event => activeTracks.has(event.trackId)).map(event => {
      if (event.type !== 'note' && event.type !== 'drum') return event
      const volume = mix.volumes[event.trackId] ?? .8
      return { ...event, velocity: Math.max(1, Math.min(127, Math.round(event.velocity * volume))) }
    })
    return { ...song, tracks: song.tracks.filter(track => activeTracks.has(track.id)), events }
  }

  async play(song: Song, fromQuarter: number, mix: PlaybackMix, loop = false): Promise<boolean> {
    if (!this.synth) throw new Error('音频引擎尚未初始化')
    const version = ++this.playbackVersion
    const run = this.playerQueue.then(async () => {
      if (version !== this.playbackVersion || !this.synth) return false
      this.synth.stopPlayer()
      this.synth.midiAllSoundsOff()
      await this.synth.resetPlayer()
      if (version !== this.playbackVersion) return false
      const midi = exportMidi(this.playableSong(song, mix))
      await this.synth.addSMFDataToPlayer(midi.buffer.slice(midi.byteOffset, midi.byteOffset + midi.byteLength))
      if (version !== this.playbackVersion) return false
      this.synth.seekPlayer(Math.max(0, Math.round(fromQuarter * 480)))
      this.synth.setPlayerLoop(loop ? -1 : 1)
      await this.synth.playPlayer()
      if (version !== this.playbackVersion) {
        this.synth.stopPlayer(); this.synth.midiAllSoundsOff(); return false
      }
      return true
    })
    this.playerQueue = run.then(() => undefined, () => undefined)
    return run
  }

  pause() {
    this.playbackVersion += 1
    this.synth?.stopPlayer()
    this.synth?.midiAllSoundsOff()
  }

  stop() {
    this.playbackVersion += 1
    this.synth?.stopPlayer()
    this.synth?.midiAllSoundsOff()
  }

  close() {
    this.soundFontLoadVersion += 1
    this.stop()
    this.synth?.close()
    void this.context?.close()
    this.synth = undefined; this.context = undefined; this.master = undefined; this.analyser = undefined; this.initializing = undefined; this.defaultLoading = undefined
    this.soundFontId = undefined; this.soundFontBuffer = undefined; this.soundFontName = undefined; this.soundFontHash = undefined; this.playerQueue = Promise.resolve()
  }
}
