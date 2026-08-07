import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Activity, AlertCircle, Check, CircleHelp, Download, FileAudio, FileMusic, FilePlus2, FileText, FileUp, FolderOpen, Keyboard, ListMusic, Menu, Minus, Music2, PanelRightClose, Pause, Play, Plus, Repeat2, RotateCcw, Save, Settings, SlidersHorizontal, Square, Volume2, X, ZoomIn, ZoomOut } from 'lucide-react'
import Editor from './components/Editor'
import PianoRoll from './components/PianoRoll'
import AutomationLane from './components/AutomationLane'
import { BUILT_IN_DEMOS, type BuiltInDemo } from './lmnl/demos'
import { buildMinimapSegments, minimapQuarterAtClientX } from './lmnl/minimap'
import { formatLMNL } from './lmnl/formatter'
import { midiToPitch, parseLMNL } from './lmnl/parser'
import { serializeLMNL } from './lmnl/serializer'
import type { TimelineEvent } from './lmnl/types'
import { downloadBlob, exportMidi, importMidi } from './midi'
import { AudioEngine } from './player/audioEngine'
import { loadCachedSoundFont, loadLocalSoundFont, loadSoundFontFromUrl, preloadDefaultSoundFont, resetDefaultSoundFontPreload } from './soundfont/loader'
import type { SoundFontMetadata, SoundFontProgress } from './soundfont/types'
import { clearSoundFontCache, deleteCachedSoundFont, listCachedSoundFonts } from './soundfont/cache'
import { barAtQuarter, durationSeconds, localPosition, quarterToSeconds, secondsToQuarter } from './lmnl/timeline'
import { detectAudioExportCapability, estimatePcmBytes, exportAudio, type AudioExportCapability, type AudioExportProgress } from './export/audio-export'
import { readSoundFontPreference, writeSoundFontPreference, type SoundFontPreference } from './soundfont/preference'
import { formatBytes, formatSoundFontProgress } from './soundfont/progress'

type Dialog = 'export' | 'settings' | 'help' | 'menu' | 'demos' | null
const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${(seconds % 60).toFixed(1).padStart(4, '0')}`
const MIN_ZOOM = .125
const MAX_ZOOM = 8
const MIN_EDITOR_FONT_SIZE = 8
const MAX_EDITOR_FONT_SIZE = 20
const DEFAULT_EDITOR_FONT_SIZE = 11
const EDITOR_FONT_STORAGE_KEY = 'lmnl-editor-font-size-v2'
const stepZoom = (current: number, direction: -1 | 1) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, current * (direction < 0 ? .5 : 2)))
const formatZoom = (value: number) => `${Number((value * 100).toFixed(1))}%`
const visibleBarCount = (value: number) => 8 / value
const NEW_LMNL = `META:
  title: "未命名曲目"
  bpm: 120
  key: C_major
  sig: 4/4
TRACKS:
  - id: Music | type: pitched | program: 0
BAR 1:
  Music:
`

function IconButton({ label, children, onClick, active, disabled }: { label: string; children: React.ReactNode; onClick?: () => void; active?: boolean; disabled?: boolean }) {
  return <button className={`icon-button ${active ? 'active' : ''}`} title={label} aria-label={label} onClick={onClick} disabled={disabled}>{children}</button>
}

function App() {
  const [text, setText] = useState('')
  const [documentOpen, setDocumentOpen] = useState(false)
  const song = useMemo(() => parseLMNL(text), [text])
  const [position, setPosition] = useState(0), [playing, setPlaying] = useState(false), [loop, setLoop] = useState(false)
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null), [selected, setSelected] = useState<TimelineEvent>()
  const [selectedFollowLine, setSelectedFollowLine] = useState(0)
  const [muted, setMuted] = useState<Set<string>>(new Set()), [solos, setSolos] = useState<Set<string>>(new Set())
  const [volumes, setVolumes] = useState<Record<string, number>>({}), [master, setMaster] = useState(.78)
  const [zoom, setZoom] = useState(1), [editorOpen, setEditorOpen] = useState(false), [dialog, setDialog] = useState<Dialog>(null)
  const [followPlayhead, setFollowPlayhead] = useState(true)
  const [highContrast, setHighContrast] = useState(false), [reduceMotion, setReduceMotion] = useState(false)
  const [trackWidth, setTrackWidth] = useState(205), [inspectorWidth, setInspectorWidth] = useState(216), [editorWidth, setEditorWidth] = useState(480)
  const [editorFontSize, setEditorFontSize] = useState(() => {
    try { return Math.max(MIN_EDITOR_FONT_SIZE, Math.min(MAX_EDITOR_FONT_SIZE, Number(localStorage.getItem(EDITOR_FONT_STORAGE_KEY)) || DEFAULT_EDITOR_FONT_SIZE)) }
    catch { return DEFAULT_EDITOR_FONT_SIZE }
  })
  const [rollViewport, setRollViewport] = useState({ start: 0, span: 1, barStart: 0, barSpan: 8 })
  const [notice, setNotice] = useState('内置 TimGM 6MB 音源'), [activeTab, setActiveTab] = useState<'roll' | 'editor'>('roll')
  const [dragActive, setDragActive] = useState(false)
  const [soundfontProgress, setSoundfontProgress] = useState<SoundFontProgress | null>(null)
  const [audioCapability, setAudioCapability] = useState<AudioExportCapability | null>(null)
  const [audioTask, setAudioTask] = useState<AudioExportProgress | null>(null)
  const [cachedSoundfonts, setCachedSoundfonts] = useState<SoundFontMetadata[]>([])
  const [soundfontPreference, setSoundfontPreference] = useState<SoundFontPreference | null>(() => readSoundFontPreference())
  const [soundfontUrl, setSoundfontUrl] = useState('')
  const [storageInfo, setStorageInfo] = useState<{ usage: number; quota: number; persisted: boolean }>()
  const [levels, setLevels] = useState([0, 0])
  const fileInput = useRef<HTMLInputElement>(null), sfInput = useRef<HTMLInputElement>(null), engine = useRef(new AudioEngine())
  const dragDepth = useRef(0)
  const exportAbort = useRef<AbortController>()
  const playbackRequest = useRef(0)
  const documentRequest = useRef(0)
  const soundfontRequest = useRef(0)
  const audioPreparation = useRef<Promise<void>>()
  const frame = useRef(0), startTime = useRef(0), startQuarter = useRef(0)
  const meterFrame = useRef(0)
  const duration = durationSeconds(song)
  const minimapSegments = useMemo(() => buildMinimapSegments(song), [song])
  const currentBar = barAtQuarter(song.barMap, position)
  const empty = !documentOpen
  const visibleIssues = empty ? [] : song.issues
  const updateRollViewport = useCallback((start: number, span: number, barStart: number, barSpan: number) => {
    setRollViewport(previous => Math.abs(previous.start - start) < 1e-8
      && Math.abs(previous.span - span) < 1e-8
      && Math.abs(previous.barStart - barStart) < 1e-8
      && Math.abs(previous.barSpan - barSpan) < 1e-8
      ? previous
      : { start, span, barStart, barSpan })
  }, [])
  const reportSoundfont = useCallback((progress: SoundFontProgress) => {
    setSoundfontProgress(progress)
    setNotice(formatSoundFontProgress(progress))
  }, [])

  useEffect(() => { engine.current.setMaster(master) }, [master])
  useEffect(() => {
    try { localStorage.setItem(EDITOR_FONT_STORAGE_KEY, String(editorFontSize)) }
    catch { /* Storage may be disabled; the active session still keeps the setting. */ }
  }, [editorFontSize])
  useEffect(() => () => { cancelAnimationFrame(frame.current); exportAbort.current?.abort(); engine.current.close() }, [])
  useEffect(() => {
    let active = true
    void preloadDefaultSoundFont(progress => { if (active) reportSoundfont(progress) }).catch(error => {
      if (!active) return
      setSoundfontProgress(null)
      setNotice(error instanceof Error ? `内置 TimGM 6MB 音源预下载失败：${error.message}；播放时将重试` : '内置 TimGM 6MB 音源预下载失败；播放时将重试')
    })
    return () => { active = false }
  }, [reportSoundfont])
  useEffect(() => {
    const clampWidths = () => {
      const reserved = window.innerWidth <= 1180 ? 360 : trackWidth + 420
      const editorMaximum = Math.max(320, Math.min(720, window.innerWidth - reserved))
      setEditorWidth(value => Math.min(value, editorMaximum))
    }
    clampWidths()
    window.addEventListener('resize', clampWidths)
    return () => window.removeEventListener('resize', clampWidths)
  }, [trackWidth])
  useEffect(() => {
    if (dialog !== 'export') return
    setAudioCapability(null)
    if (!exportAbort.current) setAudioTask(null)
    void detectAudioExportCapability().then(setAudioCapability)
  }, [dialog])
  useEffect(() => {
    if (!audioTask) return
    setNotice(`${audioTask.label}${audioTask.percent !== undefined ? ` ${Math.round(audioTask.percent)}%` : ''}`)
  }, [audioTask])
  useEffect(() => {
    if (selectedTrack && !song.tracks.some(track => track.id === selectedTrack)) setSelectedTrack(null)
    setSelected(current => current ? song.events.find(event => event.id === current.id) : undefined)
  }, [song.events, song.tracks, selectedTrack])
  useEffect(() => {
    if (dialog !== 'settings') return
    void Promise.all([
      listCachedSoundFonts(),
      navigator.storage?.estimate?.() ?? Promise.resolve({}),
      navigator.storage?.persisted?.() ?? Promise.resolve(false),
    ]).then(([items, estimate, persisted]) => {
      setCachedSoundfonts(items)
      setStorageInfo({ usage: estimate.usage ?? 0, quota: estimate.quota ?? 0, persisted })
    }).catch(() => {
      setCachedSoundfonts([])
      setStorageInfo(undefined)
      setNotice('无法读取浏览器音源缓存')
    })
  }, [dialog, soundfontProgress?.stage])
  useEffect(() => {
    if (!playing) return
    const tick = (now: number) => {
      const nextSeconds = quarterToSeconds(song, startQuarter.current) + (now - startTime.current) / 1000
      let next = secondsToQuarter(song, nextSeconds)
      if (next >= song.quarterLength) {
        if (loop) { next = 0; startQuarter.current = 0; startTime.current = now }
        else { playbackRequest.current += 1; setPlaying(false); setPosition(song.quarterLength); engine.current.stop(); return }
      }
      setPosition(next); frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame.current)
  }, [playing, loop, song])
  useEffect(() => {
    cancelAnimationFrame(meterFrame.current)
    if (!playing) { setLevels([0, 0]); return }
    const analyser = engine.current.getAnalyser()
    if (!analyser) return
    const values = new Uint8Array(analyser.frequencyBinCount)
    const update = () => {
      analyser.getByteFrequencyData(values)
      const low = values.slice(0, Math.max(1, Math.floor(values.length * .45)))
      const high = values.slice(Math.floor(values.length * .25))
      const rms = (data: Uint8Array) => Math.sqrt(data.reduce((sum, value) => sum + value * value, 0) / Math.max(1, data.length)) / 255
      setLevels([rms(low), rms(high)])
      meterFrame.current = requestAnimationFrame(update)
    }
    meterFrame.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(meterFrame.current)
  }, [playing])

  const cancelPlayback = () => { playbackRequest.current += 1; setPlaying(false); engine.current.stop() }
  const setPreferredSoundFont = (preference: SoundFontPreference | null) => {
    setSoundfontPreference(preference)
    writeSoundFontPreference(preference)
  }
  const prepareAudio = async () => {
    if (engine.current.ready) return
    if (!audioPreparation.current) {
      const task = (async () => {
        await engine.current.initialize(master)
        if (soundfontPreference) {
          let key = soundfontPreference.cacheKey
          let cached
          try {
            key ||= (await listCachedSoundFonts()).find(item => item.hash === soundfontPreference.hash)?.cacheKey
            cached = key ? await loadCachedSoundFont(key) : undefined
          } catch { /* An unavailable cache falls back to the bundled SoundFont. */ }
          if (cached) {
            await engine.current.useSoundFont(cached, reportSoundfont)
            if (key !== soundfontPreference.cacheKey) setPreferredSoundFont({ ...soundfontPreference, cacheKey: key })
            return
          }
          setPreferredSoundFont(null)
        }
        await engine.current.loadDefaultSoundFont(reportSoundfont)
      })()
      audioPreparation.current = task
      void task.finally(() => { if (audioPreparation.current === task) audioPreparation.current = undefined }).catch(() => {})
    }
    await audioPreparation.current
  }
  const resetDocumentState = () => {
    cancelPlayback()
    exportAbort.current?.abort()
    setAudioTask(null)
    setPosition(0); setSelected(undefined); setSelectedFollowLine(0); setSelectedTrack(null); setZoom(1)
    setMuted(new Set()); setSolos(new Set()); setVolumes({})
  }

  const play = async () => {
    if (playing) { cancelPlayback(); return }
    if (empty) { setNotice('请先拖入或打开 LMNL / MIDI 文件'); return }
    if (errorCount) { setNotice(`存在 ${errorCount} 个语法错误，修复后才能播放`); return }
    const request = ++playbackRequest.current
    setSelectedFollowLine(0)
    const from = position >= song.quarterLength ? 0 : position
    setPosition(from)
    try {
      await prepareAudio()
      if (request !== playbackRequest.current) return
      const started = await engine.current.play(song, from, { muted, solos, volumes }, loop)
      if (!started || request !== playbackRequest.current) return
      startQuarter.current = from; startTime.current = performance.now(); setPlaying(true)
    } catch (error) {
      if (request !== playbackRequest.current) return
      setNotice(error instanceof Error ? `播放失败：${error.message}` : '播放失败')
      setPlaying(false)
    }
  }
  const stop = () => { cancelPlayback(); setPosition(0) }
  const seek = (quarter: number) => {
    const next = Math.max(0, Math.min(song.quarterLength, quarter)); setPosition(next)
    if (playing) {
      const request = ++playbackRequest.current
      startQuarter.current = next; startTime.current = performance.now()
      void engine.current.play(song, next, { muted, solos, volumes }, loop).then(started => {
        if (!started && request === playbackRequest.current) setPlaying(false)
      }).catch(error => {
        if (request !== playbackRequest.current) return
        setNotice(error instanceof Error ? `定位播放失败：${error.message}` : '定位播放失败'); setPlaying(false)
      })
    }
  }
  const toggleSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) => setter(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next })
  const selectEvent = (event: TimelineEvent) => { setSelected(event); setSelectedFollowLine(event.line) }
  const selectSourceLine = (line: number) => {
    const event = song.events.find(item => item.line === line || item.sourceLines?.includes(line))
    if (event) {
      setSelectedTrack(current => current === null ? null : event.trackId)
      setSelected(event)
    }
  }
  const newDocument = () => {
    documentRequest.current += 1; resetDocumentState(); setText(NEW_LMNL); setDocumentOpen(true)
    setEditorOpen(true); setActiveTab('editor'); setNotice('已新建空白 LMNL 项目')
  }
  const openFile = async (file: File) => {
    const midiFile = /\.midi?$/i.test(file.name)
    const lmnlFile = /\.(?:lmnl|txt)$/i.test(file.name)
    if (!midiFile && !lmnlFile) { setNotice('打开失败：仅支持 .lmnl、.txt、.mid 和 .midi 文件'); return }
    const request = ++documentRequest.current
    try {
      const imported = midiFile ? serializeLMNL(importMidi(await file.arrayBuffer(), file.name)) : undefined
      const source = lmnlFile ? await file.text() : undefined
      if (request !== documentRequest.current) return
      resetDocumentState()
      if (imported) {
        setText(imported); setEditorOpen(true); setActiveTab('roll'); setNotice(`已将 MIDI 转换为可编辑 LMNL：${file.name}`)
      } else {
        setText(source!); setEditorOpen(true); setActiveTab('roll'); setNotice(`已打开 LMNL：${file.name}`)
      }
      setDocumentOpen(true)
    } catch (error) {
      if (request !== documentRequest.current) return
      setNotice(error instanceof Error ? `打开失败：${error.message}` : '打开文件失败')
    }
  }
  const loadDemo = (demo: BuiltInDemo) => {
    documentRequest.current += 1; resetDocumentState(); setText(demo.source); setDocumentOpen(true)
    setEditorOpen(true); setActiveTab('roll'); setDialog(null); setNotice(`已载入 Demo：${demo.title}`)
  }
  const hideEditor = () => { setEditorOpen(false); setActiveTab('roll') }
  const toggleEditor = () => {
    if (editorOpen) hideEditor()
    else { setEditorOpen(true); setActiveTab('editor') }
  }
  const saveLMNL = () => downloadBlob(text, `${song.title || 'untitled'}.lmnl`, 'text/plain;charset=utf-8')
  const formatDocument = () => {
    setText(formatLMNL(text)); setSelected(undefined); setSelectedFollowLine(0); setNotice('LMNL 已按规范格式化')
  }
  const saveMidi = () => downloadBlob(exportMidi(song), `${song.title || 'untitled'}.mid`, 'audio/midi')
  const saveAudio = async () => {
    if (errorCount) { setNotice(`存在 ${errorCount} 个语法错误，修复后才能导出`); return }
    const controller = new AbortController()
    exportAbort.current = controller
    try {
      setAudioTask({ stage: 'preparing', label: '正在准备 SoundFont…' })
      await prepareAudio()
      const soundFont = engine.current.getSoundFontBuffer()
      if (!soundFont) throw new Error('SoundFont 尚未载入')
      const blob = await exportAudio(song, soundFont, { signal: controller.signal, onProgress: setAudioTask })
      downloadBlob(blob, `${song.title || 'untitled'}.webm`, 'audio/webm;codecs=opus')
      setNotice('WebM / Opus 音频已导出')
    } catch (error) {
      const cancelled = error instanceof Error && error.name === 'AbortError'
      setNotice(cancelled ? '音频导出已取消' : error instanceof Error ? `音频导出失败：${error.message}` : '音频导出失败')
      setAudioTask(null)
    } finally {
      if (exportAbort.current === controller) exportAbort.current = undefined
    }
  }
  const cancelAudioExport = () => exportAbort.current?.abort()
  const cacheSoundfont = async (file: File) => {
    const request = ++soundfontRequest.current
    try {
      cancelPlayback()
      const loaded = await loadLocalSoundFont(file, reportSoundfont)
      if (request !== soundfontRequest.current) return
      await engine.current.initialize(master)
      await engine.current.useSoundFont(loaded, reportSoundfont)
      if (request !== soundfontRequest.current || engine.current.loadedSoundFontHash !== loaded.metadata.hash) return
      setPreferredSoundFont({ cacheKey: loaded.metadata.cacheKey, name: file.name, size: file.size, hash: loaded.metadata.hash })
      setCachedSoundfonts(await listCachedSoundFonts().catch(() => []))
      setNotice(`${file.name} 已载入并用于播放`)
    } catch (error) { setNotice(error instanceof Error ? `SoundFont 加载失败：${error.message}` : 'SoundFont 加载失败') }
  }
  const cacheSoundfontUrl = async () => {
    const request = ++soundfontRequest.current
    try {
      cancelPlayback()
      const loaded = await loadSoundFontFromUrl(soundfontUrl.trim(), reportSoundfont)
      if (request !== soundfontRequest.current) return
      await engine.current.initialize(master)
      await engine.current.useSoundFont(loaded, reportSoundfont)
      if (request !== soundfontRequest.current || engine.current.loadedSoundFontHash !== loaded.metadata.hash) return
      setPreferredSoundFont({ cacheKey: loaded.metadata.cacheKey, name: loaded.metadata.name, size: loaded.metadata.size, hash: loaded.metadata.hash })
      setCachedSoundfonts(await listCachedSoundFonts().catch(() => []))
      setSoundfontUrl(''); setNotice(`${loaded.metadata.name} 已载入并用于播放`)
    } catch (error) { setNotice(error instanceof Error ? `URL SoundFont 加载失败：${error.message}` : 'URL SoundFont 加载失败') }
  }
  const removeCachedSoundfont = async (item: SoundFontMetadata) => {
    try {
      await deleteCachedSoundFont(item.cacheKey)
      if (soundfontPreference?.cacheKey === item.cacheKey || soundfontPreference?.hash === item.hash) {
        cancelPlayback()
        setPreferredSoundFont(null)
        await engine.current.initialize(master)
        await engine.current.loadDefaultSoundFont(reportSoundfont)
      }
      setCachedSoundfonts(await listCachedSoundFonts())
      setNotice(`${item.name} 的缓存已删除`)
    } catch (error) {
      setNotice(error instanceof Error ? `删除音源缓存失败：${error.message}` : '删除音源缓存失败')
    }
  }
  const clearCachedSoundfonts = async () => {
    try {
      cancelPlayback()
      await clearSoundFontCache()
      resetDefaultSoundFontPreload()
      setPreferredSoundFont(null)
      setCachedSoundfonts([])
      await engine.current.initialize(master)
      await engine.current.loadDefaultSoundFont(reportSoundfont)
      setNotice('SoundFont 缓存已清空，已切换到内置音源')
    } catch (error) {
      setNotice(error instanceof Error ? `清空音源缓存失败：${error.message}` : '清空音源缓存失败')
    }
  }
  const soundingEvents = useMemo(() => {
    if (!playing) return []
    const soloing = solos.size > 0
    return song.events.filter(event => {
      if (event.type !== 'note' && event.type !== 'drum') return false
      if (muted.has(event.trackId) || (soloing && !solos.has(event.trackId))) return false
      return position >= event.quarterPosition - 1e-7 && position < event.quarterPosition + event.quarterDuration - 1e-7
    })
  }, [muted, playing, position, solos, song.events])
  const activeSourceLines = useMemo(() => {
    const events = playing ? soundingEvents : selected ? [selected] : []
    return [...new Set(events.flatMap(event => event.sourceLines?.length ? event.sourceLines : [event.line]).filter(line => line > 0))]
  }, [playing, selected, soundingEvents])
  const currentEvent = playing ? soundingEvents[0] : selected
  const eventKind = currentEvent?.type === 'drum' ? 'DR' : currentEvent?.type === 'cc' ? 'CC' : currentEvent?.type === 'bend' ? 'PB' : currentEvent?.type === 'program' ? 'PC' : currentEvent?.type === 'marker' ? 'MK' : currentEvent ? midiToPitch(currentEvent.pitch) : ''
  const eventName = currentEvent?.type === 'cc' ? `CC #${currentEvent.controller}` : currentEvent?.type === 'bend' ? 'Pitch Bend' : currentEvent?.type === 'program' ? `Program ${currentEvent.program}` : currentEvent?.type === 'marker' ? currentEvent.label || 'Marker' : currentEvent?.label || (currentEvent ? midiToPitch(currentEvent.pitch) : '')
  const errorCount = visibleIssues.filter(i => i.severity === 'error').length
  const beginResize = (panel: 'tracks' | 'inspector' | 'editor') => (event: React.PointerEvent) => {
    event.preventDefault()
    const startX = event.clientX
    const initial = panel === 'tracks' ? trackWidth : panel === 'editor' ? editorWidth : inspectorWidth
    const move = (moveEvent: PointerEvent) => {
      const delta = panel === 'tracks' ? moveEvent.clientX - startX : startX - moveEvent.clientX
      const minimum = panel === 'editor' ? 320 : 170
      const editorReservedWidth = window.innerWidth <= 1180 ? 360 : trackWidth + 420
      const maximum = panel === 'tracks' ? 360 : panel === 'editor' ? Math.min(720, window.innerWidth - editorReservedWidth) : 340
      const value = Math.max(minimum, Math.min(maximum, initial + delta))
      if (panel === 'tracks') setTrackWidth(value)
      else if (panel === 'editor') setEditorWidth(value)
      else setInspectorWidth(value)
    }
    const end = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); document.body.classList.remove('resizing') }
    document.body.classList.add('resizing'); window.addEventListener('pointermove', move); window.addEventListener('pointerup', end, { once: true })
  }

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const editing = target?.matches('input, textarea, select, [contenteditable="true"], .cm-content')
      if (event.key === 'Escape' && dialog) { setDialog(null); return }
      if (event.key === 'Escape' && selected) { setSelected(undefined); return }
      if (editing || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.code === 'Space') { event.preventDefault(); void play() }
      if (event.key.toLowerCase() === 'l') setLoop(value => !value)
      if (event.key === 'Home') { event.preventDefault(); stop() }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  })

  useEffect(() => {
    if (!playing) return
    const request = ++playbackRequest.current
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          await prepareAudio()
          if (request !== playbackRequest.current) return
          startQuarter.current = position; startTime.current = performance.now()
          const started = await engine.current.play(song, position, { muted, solos, volumes }, loop)
          if (!started && request === playbackRequest.current) setPlaying(false)
        } catch (error) {
          if (request !== playbackRequest.current) return
          setNotice(error instanceof Error ? `混音更新失败：${error.message}` : '混音更新失败')
          setPlaying(false)
        }
      })()
    }, 80)
    return () => clearTimeout(timer)
  }, [muted, solos, volumes, loop, song])

  return <div className={`app-shell ${highContrast ? 'high-contrast' : ''} ${reduceMotion ? 'reduce-motion' : ''}`}
    onDragEnter={event => { event.preventDefault(); dragDepth.current += 1; if ([...event.dataTransfer.items].some(item => item.kind === 'file')) setDragActive(true) }}
    onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' }}
    onDragLeave={event => { event.preventDefault(); dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragActive(false) }}
    onDrop={event => { event.preventDefault(); dragDepth.current = 0; setDragActive(false); const file = event.dataTransfer.files[0]; if (file) void openFile(file) }}>
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Music2 size={18}/></div><span>LMNL</span><strong>Studio</strong></div>
      <div className="top-actions primary-actions">
        <button className="button ghost" onClick={newDocument}><FilePlus2 size={15}/>新建</button>
        <button className="button ghost" onClick={() => fileInput.current?.click()}><FolderOpen size={15}/>打开</button>
        <button className="button ghost" onClick={() => setDialog('demos')}><ListMusic size={15}/>Demo</button>
        <input ref={fileInput} hidden type="file" accept=".lmnl,.txt,.mid,.midi" onChange={e => { const file = e.target.files?.[0]; if (file) void openFile(file); e.target.value = '' }}/>
        <button className="button ghost" onClick={saveLMNL} disabled={empty}><Save size={15}/>保存</button>
        <button className="button ghost" onClick={() => setDialog('export')} disabled={empty}><Download size={15}/>导出</button>
      </div>
      <div className="sound-status" role="status" aria-live="polite" aria-atomic="true" title={notice}><span className="status-dot"/><span>{notice}</span>{audioTask?.percent !== undefined && audioTask.stage !== 'complete' ? <i aria-hidden="true" style={{ width: `${audioTask.percent}%` }}/> : soundfontProgress?.percent !== undefined && soundfontProgress.stage !== 'ready' && <i aria-hidden="true" style={{ width: `${soundfontProgress.percent}%` }}/>}</div>
      <div className="top-actions">
        <IconButton label="帮助" onClick={() => setDialog('help')}><CircleHelp size={17}/></IconButton>
        <IconButton label="设置" onClick={() => setDialog('settings')}><Settings size={17}/></IconButton>
        <IconButton label="菜单" onClick={() => setDialog('menu')}><Menu size={18}/></IconButton>
      </div>
    </header>

    <main className={`workspace ${editorOpen && song.source === 'lmnl' ? 'editor-visible' : ''} ${empty ? 'empty-workspace' : ''}`} style={{ '--track-width': `${trackWidth}px`, '--side-width': `${editorOpen && song.source === 'lmnl' ? editorWidth : inspectorWidth}px` } as CSSProperties}>
      <aside className="track-panel panel">
        <div className="panel-heading"><span>音轨</span><span className="count">{song.tracks.length}</span></div>
        <button className={`track-row all ${selectedTrack === null ? 'selected' : ''}`} onClick={() => { setSelectedTrack(null); setSelected(undefined) }}><span className="track-icon"><Activity size={14}/></span><span className="track-name">所有音轨</span></button>
        <div className="track-list">
          {song.tracks.map(track => <div className={`track-row-wrap ${selectedTrack === track.id ? 'selected' : ''}`} key={track.id}>
            <button className="track-main" onClick={() => { setSelectedTrack(track.id); setSelected(undefined) }}><span className="color-dot" style={{ background: track.color }}/><span className="track-name">{track.id}<small>{track.type === 'percussion' ? '鼓组' : `Program ${track.program}`}</small></span></button>
            <div className="track-controls"><button className={muted.has(track.id) ? 'on' : ''} title="静音" onClick={() => toggleSet(setMuted, track.id)}>M</button><button className={solos.has(track.id) ? 'solo' : ''} title="独奏" onClick={() => toggleSet(setSolos, track.id)}>S</button></div>
            <div className="mini-volume"><Volume2 size={12}/><input type="range" min="0" max="1" step=".01" value={volumes[track.id] ?? .8} onChange={e => setVolumes({ ...volumes, [track.id]: Number(e.target.value) })}/></div>
          </div>)}
        </div>
        <div className="mixer-master"><div><span>主输出</span><small>STEREO</small></div><div className="meter" aria-label="实时输出电平"><i style={{ height: `${Math.max(3, levels[0] * 100)}%` }}/><i style={{ height: `${Math.max(3, levels[1] * 100)}%` }}/></div><input className="vertical-range" type="range" min="0" max="1" step=".01" value={master} onChange={e => setMaster(Number(e.target.value))}/></div>
        <div className="panel-resizer right" role="separator" aria-label="调整音轨面板宽度" aria-orientation="vertical" aria-valuemin={170} aria-valuemax={360} aria-valuenow={trackWidth} tabIndex={0} onPointerDown={beginResize('tracks')} onKeyDown={event => { if (event.key === 'ArrowLeft') setTrackWidth(value => Math.max(170, value - 10)); if (event.key === 'ArrowRight') setTrackWidth(value => Math.min(360, value + 10)) }}/>
      </aside>

      <section className="center-stage">
        <div className="stage-toolbar">
          <div className="mobile-tabs"><button className={activeTab === 'roll' ? 'active' : ''} onClick={() => setActiveTab('roll')}>卷帘</button>{song.source === 'lmnl' && !empty && <button className={activeTab === 'editor' ? 'active' : ''} onClick={() => { setEditorOpen(true); setActiveTab('editor') }}>源码</button>}</div>
          <div className="song-summary"><strong>{song.title}</strong><span>{song.key.replace('_', ' ')}</span><span>{song.signature.join('/')}</span><span>{song.bpm} BPM</span></div>
          {!empty && <label className="track-filter"><Activity size={13}/><span className="sr-only">卷帘显示音轨</span><select aria-label="卷帘显示音轨" value={selectedTrack ?? ''} onChange={event => { setSelectedTrack(event.target.value || null); setSelected(undefined) }}><option value="">全部音轨</option>{song.tracks.map(track => <option key={track.id} value={track.id}>{track.id}{track.type === 'percussion' ? ' · 鼓组' : ''}</option>)}</select>{selectedTrack && <button type="button" aria-label="返回全部音轨" title="返回全部音轨" onClick={() => { setSelectedTrack(null); setSelected(undefined) }}><X size={13}/></button>}</label>}
          <div className="tool-group"><IconButton label="缩小一倍" disabled={zoom <= MIN_ZOOM} onClick={() => setZoom(value => stepZoom(value, -1))}><ZoomOut size={16}/></IconButton><span className="zoom-label" title={`当前显示 ${visibleBarCount(zoom)} 小节；100% 显示 8 小节`}>{formatZoom(zoom)}</span><IconButton label="放大一倍" disabled={zoom >= MAX_ZOOM} onClick={() => setZoom(value => stepZoom(value, 1))}><ZoomIn size={16}/></IconButton></div>
        </div>
        <div className={`roll-wrap ${activeTab === 'editor' ? 'mobile-off' : ''}`} data-viewport-start={rollViewport.start} data-viewport-span={rollViewport.span} data-viewport-bar-start={rollViewport.barStart} data-viewport-bar-span={rollViewport.barSpan}><PianoRoll song={song} position={position} selectedTrack={selectedTrack} selected={selected} onSelect={selectEvent} zoom={zoom} onZoom={setZoom} follow={followPlayhead && !reduceMotion} highContrast={highContrast} onViewportChange={updateRollViewport}/></div>
        <AutomationLane song={song} selectedTrack={selectedTrack} viewportBarStart={rollViewport.barStart} viewportBarSpan={rollViewport.barSpan} onSelect={selectEvent}/>
        <div className="minimap" onClick={event => seek(minimapQuarterAtClientX(event.clientX, event.currentTarget.getBoundingClientRect(), song.quarterLength))}>{minimapSegments.map(segment => <i key={segment.id} style={{ left: `${segment.left}%`, width: `${segment.width}%`, background: segment.background }}/>) }<span style={{ left: `${position / Math.max(1, song.quarterLength) * 100}%` }}/></div>
      </section>

      {(!editorOpen || song.source !== 'lmnl') && <aside className="inspector panel">
        <div className="panel-resizer left" role="separator" aria-label="调整检查器宽度" aria-orientation="vertical" aria-valuemin={170} aria-valuemax={340} aria-valuenow={inspectorWidth} tabIndex={0} onPointerDown={beginResize('inspector')} onKeyDown={event => { if (event.key === 'ArrowLeft') setInspectorWidth(value => Math.min(340, value + 10)); if (event.key === 'ArrowRight') setInspectorWidth(value => Math.max(170, value - 10)) }}/>
        <div className="panel-heading"><span>检查器</span>{selected && !playing ? <IconButton label="清除选择" onClick={() => setSelected(undefined)}><X size={14}/></IconButton> : <SlidersHorizontal size={15}/>}</div>
        {currentEvent ? <div className="inspector-content">
          <div className="event-title"><span className="note-chip">{eventKind}</span><div><strong>{eventName}</strong><small>{currentEvent.trackId}</small></div></div>
          <dl><div><dt>小节</dt><dd>{currentEvent.bar}</dd></div><div><dt>起始</dt><dd>{localPosition(barAtQuarter(song.barMap, currentEvent.quarterPosition), currentEvent.quarterPosition).toFixed(2)}</dd></div>{(currentEvent.type === 'note' || currentEvent.type === 'drum') && <><div><dt>时值</dt><dd>{currentEvent.quarterDuration.toFixed(3)}</dd></div><div><dt>力度</dt><dd>{currentEvent.velocity}</dd></div><div><dt>MIDI 音高</dt><dd>{currentEvent.pitch}</dd></div>{currentEvent.voice !== undefined && <div><dt>声部</dt><dd>{currentEvent.voice}</dd></div>}{currentEvent.cents !== undefined && currentEvent.cents !== 0 && <div><dt>微分音</dt><dd>{currentEvent.cents > 0 ? '+' : ''}{currentEvent.cents}c</dd></div>}</>}{currentEvent.type === 'cc' && <><div><dt>控制器</dt><dd>CC #{currentEvent.controller}</dd></div><div><dt>数值</dt><dd>{currentEvent.value}</dd></div></>}{currentEvent.type === 'bend' && <div><dt>弯音值</dt><dd>{currentEvent.value}</dd></div>}{currentEvent.type === 'program' && <div><dt>音色</dt><dd>Program {currentEvent.program}</dd></div>}{currentEvent.line > 0 && <div><dt>源码行</dt><dd>{currentEvent.line}</dd></div>}</dl>
          {(currentEvent.type === 'note' || currentEvent.type === 'drum') && <div className="velocity-display"><div><span>Velocity</span><b>{currentEvent.velocity}</b></div><div className="bar"><i style={{ width: `${currentEvent.velocity / 127 * 100}%` }}/></div></div>}
          <button className="button wide" onClick={() => seek(currentEvent.quarterPosition)}><RotateCcw size={14}/>定位到事件</button>
        </div> : <div className="empty-inspector"><Keyboard size={28}/><p>选择一个音符</p><span>查看音高、拍位与力度</span></div>}
        <div className="song-stats"><h3>乐曲信息</h3><div><span>小节</span><b>{song.bars}</b></div><div><span>事件</span><b>{song.events.length}</b></div><div><span>时长</span><b>{formatTime(duration)}</b></div><div><span>来源</span><b>{song.source.toUpperCase()}</b></div></div>
      </aside>}

      {song.source === 'lmnl' && editorOpen && <section className={`editor-panel ${activeTab === 'roll' ? 'mobile-off-editor' : ''}`}>
        <div className="panel-resizer left" role="separator" aria-label="调整 LMNL 编辑器宽度" aria-orientation="vertical" aria-valuemin={320} aria-valuemax={Math.max(320, Math.min(720, window.innerWidth - (window.innerWidth <= 1180 ? 360 : trackWidth + 420)))} aria-valuenow={editorWidth} tabIndex={0} onPointerDown={beginResize('editor')} onKeyDown={event => { if (event.key === 'ArrowLeft') setEditorWidth(value => Math.min(Math.max(320, Math.min(720, window.innerWidth - (window.innerWidth <= 1180 ? 360 : trackWidth + 420))), value + 10)); if (event.key === 'ArrowRight') setEditorWidth(value => Math.max(320, value - 10)) }}/>
        <div className="editor-heading"><div><FileText size={14}/><span>LMNL 编辑器</span>{visibleIssues.length ? <span className={`issue-badge ${errorCount ? 'error' : ''}`}><AlertCircle size={12}/>{visibleIssues.length}</span> : <span className="valid-badge"><Check size={12}/>有效</span>}{playing && <span className="playback-badge">BAR {currentBar?.number ?? 1} · {activeSourceLines.length} 行发声</span>}</div><div className="editor-actions"><button title="格式化 LMNL" aria-label="格式化 LMNL" onClick={formatDocument}><ListMusic size={14}/></button><button title="减小编辑器字体" aria-label="减小编辑器字体" disabled={editorFontSize <= MIN_EDITOR_FONT_SIZE} onClick={() => setEditorFontSize(value => Math.max(MIN_EDITOR_FONT_SIZE, value - 1))}><Minus size={14}/></button><span className="editor-font-size" aria-live="polite">{editorFontSize}px</span><button title="增大编辑器字体" aria-label="增大编辑器字体" disabled={editorFontSize >= MAX_EDITOR_FONT_SIZE} onClick={() => setEditorFontSize(value => Math.min(MAX_EDITOR_FONT_SIZE, value + 1))}><Plus size={14}/></button><button title="关闭源码面板" aria-label="关闭源码面板" onClick={hideEditor}><PanelRightClose size={16}/></button></div></div>
        <Editor value={text} onChange={value => { setText(value); setSelected(undefined); setSelectedFollowLine(0) }} activeLines={activeSourceLines} followLine={playing ? currentBar?.line || 0 : selectedFollowLine} issues={visibleIssues} fontSize={editorFontSize} onLineSelect={selectSourceLine}/>
        {visibleIssues.length > 0 && <div className="issue-list">{visibleIssues.slice(0, 4).map((issue, index) => <button key={`${issue.line}-${issue.code}-${index}`} className={issue.severity} onClick={() => selectSourceLine(issue.line)}><span>第 {issue.line} 行</span><b>{issue.message}</b>{issue.suggestion && <small>{issue.suggestion}</small>}</button>)}</div>}
      </section>}
      {(empty || dragActive) && <div className={`drop-workspace ${dragActive ? 'drag-active' : ''}`}>
        <div className="drop-symbol"><FileUp size={30}/></div>
        <h1>{dragActive ? '松开以载入 LMNL / MIDI' : '拖入 LMNL 或 MIDI 文件'}</h1>
        <button className="button open-file" onClick={() => fileInput.current?.click()}><FolderOpen size={15}/>选择文件</button>
      </div>}
    </main>

    <footer className="transport">
      <div className="transport-left"><IconButton label={editorOpen ? '隐藏编辑器' : '显示编辑器'} active={editorOpen} disabled={empty || song.source !== 'lmnl'} onClick={toggleEditor}><FileText size={17}/></IconButton><span className="divider"/><IconButton label="返回开头" disabled={empty} onClick={() => seek(0)}><RotateCcw size={17}/></IconButton></div>
      <div className="transport-center"><IconButton label="停止" onClick={stop} disabled={empty}><Square size={17} fill="currentColor"/></IconButton><button className="play-button" aria-label={playing ? '暂停' : '播放'} onClick={play} disabled={empty}>{playing ? <Pause size={22} fill="currentColor"/> : <Play size={22} fill="currentColor"/>}</button><IconButton label="循环" active={loop} disabled={empty} onClick={() => setLoop(v => !v)}><Repeat2 size={18}/></IconButton></div>
      <div className="time-readout"><b>{formatTime(quarterToSeconds(song, position))}</b><span>/ {formatTime(duration)}</span></div>
      <div className="bar-readout"><span>BAR</span><b>{currentBar?.number ?? 1}</b><i>/</i><span>BEAT</span><b>{Math.floor(localPosition(currentBar, position))}</b></div>
      <div className="scrubber"><input aria-label="播放位置" type="range" min="0" max={song.quarterLength || 1} step=".01" value={position} disabled={empty} onChange={e => seek(Number(e.target.value))}/></div>
      <div className="transport-right"><Volume2 size={16}/><input aria-label="主音量" type="range" min="0" max="1" step=".01" value={master} onChange={e => setMaster(Number(e.target.value))}/></div>
    </footer>

    {dialog && <div className="modal-backdrop" onMouseDown={() => setDialog(null)}><div className="modal" onMouseDown={e => e.stopPropagation()}>
      <div className="modal-heading"><div>{dialog === 'export' ? <Download size={18}/> : dialog === 'settings' ? <Settings size={18}/> : dialog === 'menu' ? <Menu size={18}/> : dialog === 'demos' ? <ListMusic size={18}/> : <CircleHelp size={18}/>}<strong>{dialog === 'export' ? '导出乐曲' : dialog === 'settings' ? '设置' : dialog === 'menu' ? '主菜单' : dialog === 'demos' ? '内置 Demo' : 'LMNL Studio'}</strong></div><IconButton label="关闭" onClick={() => setDialog(null)}><X size={17}/></IconButton></div>
      {dialog === 'export' && <div className="modal-body export-options">
        <button disabled={Boolean(errorCount) || Boolean(audioTask)} onClick={() => { saveMidi(); setDialog(null) }}><span className="file-icon midi"><FileMusic size={24}/></span><span><strong>标准 MIDI</strong><small>{errorCount ? `存在 ${errorCount} 个语法错误` : 'SMF Type 1 · PPQ 480 · 全部音轨'}</small></span><Download size={17}/></button>
        <button className={!audioCapability?.opus || Boolean(audioTask) || Boolean(errorCount) ? 'disabled' : ''} disabled={!audioCapability?.opus || Boolean(audioTask) || Boolean(errorCount)} onClick={() => void saveAudio()}><span className="file-icon audio"><FileAudio size={24}/></span><span><strong>WebM / Opus</strong><small>{errorCount ? `存在 ${errorCount} 个语法错误` : !audioCapability ? '正在检测 Opus 编码能力…' : audioCapability.opus ? `48 kHz · Stereo · 160 kbps · PCM 约 ${formatBytes(estimatePcmBytes(duration))}` : audioCapability.reason}</small></span>{audioCapability?.opus ? <Download size={17}/> : <AlertCircle size={17}/>}</button>
        {audioTask && <div className="export-task"><div><span>{audioTask.label}</span>{audioTask.percent !== undefined && <b>{Math.round(audioTask.percent)}%</b>}</div><progress max="100" value={audioTask.percent ?? undefined}/>{audioTask.stage !== 'complete' && <button className="button danger" onClick={cancelAudioExport}><X size={14}/>取消任务</button>}</div>}
        {estimatePcmBytes(duration) > 512 * 1024 ** 2 && <div className="memory-warning"><AlertCircle size={14}/><span>乐曲较长，离线渲染预计占用 {formatBytes(estimatePcmBytes(duration))} 内存。</span></div>}
        <div className="privacy-note"><Check size={14}/><span>文件仅在浏览器内处理，不会上传。</span></div>
      </div>}
      {dialog === 'settings' && <div className="modal-body settings-body">
        <label className="setting-row"><span><strong>SoundFont 音源</strong><small>{soundfontPreference?.name || '内置 TimGM 6MB'}</small></span><button className="button" onClick={() => sfInput.current?.click()}><FolderOpen size={14}/>选择 .sf2</button><input hidden ref={sfInput} type="file" accept=".sf2" onChange={e => { const file = e.target.files?.[0]; if (file) void cacheSoundfont(file); e.target.value = '' }}/></label>
        <label className="setting-row"><span><strong>主音量</strong><small>{Math.round(master * 100)}%</small></span><input type="range" min="0" max="1" step=".01" value={master} onChange={e => setMaster(Number(e.target.value))}/></label>
        <label className="setting-row"><span><strong>界面跟随</strong><small>播放时自动保持播放头可见</small></span><input type="checkbox" checked={followPlayhead} onChange={event => setFollowPlayhead(event.target.checked)}/></label>
        <label className="setting-row"><span><strong>高对比度卷帘</strong><small>增强网格、小节线与黑白键区分</small></span><input type="checkbox" checked={highContrast} onChange={event => setHighContrast(event.target.checked)}/></label>
        <label className="setting-row"><span><strong>减少动态效果</strong><small>关闭自动跟随和非必要动画</small></span><input type="checkbox" checked={reduceMotion} onChange={event => setReduceMotion(event.target.checked)}/></label>
        <div className="url-soundfont"><input aria-label="SoundFont URL" type="url" placeholder="https://example.com/piano.sf2" value={soundfontUrl} onChange={event => setSoundfontUrl(event.target.value)}/><button className="button" disabled={!soundfontUrl.trim()} onClick={() => void cacheSoundfontUrl()}><Download size={14}/>载入 URL</button></div>
        <div className="cache-heading"><span>音源缓存</span><small>{storageInfo ? `${formatBytes(storageInfo.usage)} / ${formatBytes(storageInfo.quota)}${storageInfo.persisted ? ' · 已持久化' : ''}` : '正在读取…'}</small></div>
        <div className="cache-list">{cachedSoundfonts.length ? cachedSoundfonts.map(item => <div key={item.cacheKey}><span><strong>{item.name}</strong><small>{formatBytes(item.size)} · {item.source === 'local' ? '本地文件' : item.source === 'bundled' ? '内置音源' : '网络 URL'}</small></span><IconButton label={`删除 ${item.name}`} onClick={() => void removeCachedSoundfont(item)}><X size={14}/></IconButton></div>) : <p>尚无缓存音源</p>}</div>
        {!storageInfo?.persisted && navigator.storage?.persist && <button className="button" onClick={() => void navigator.storage.persist().then(persisted => { setStorageInfo(info => info ? { ...info, persisted } : info); setNotice(persisted ? '浏览器已允许持久存储' : '浏览器未授予持久存储') }).catch(() => setNotice('无法申请浏览器持久存储'))}><Save size={14}/>申请持久存储</button>}
        <button className="button danger" disabled={!cachedSoundfonts.length} onClick={() => void clearCachedSoundfonts()}><X size={14}/>清空音源缓存</button>
      </div>}
      {dialog === 'help' && <div className="modal-body help-body"><p>LMNL Studio 是面向文本音乐语言 LMNL 的本地工作台。编辑源码后，卷帘和播放时间线会立即更新。</p><div><kbd>Space</kbd><span>播放 / 暂停</span></div><div><kbd>Esc</kbd><span>取消音符选择</span></div><div><kbd>点击音符</kbd><span>在检查器查看事件</span></div></div>}
      {dialog === 'demos' && <div className="modal-body demo-dialog">{BUILT_IN_DEMOS.map(demo => <button key={demo.id} onClick={() => loadDemo(demo)}><span><strong>{demo.title}</strong><small>{demo.summary}</small></span><Play size={17}/></button>)}</div>}
      {dialog === 'menu' && <div className="modal-body menu-body"><button onClick={() => { setDialog(null); fileInput.current?.click() }}><FolderOpen size={17}/><span>打开 LMNL / MIDI</span></button><button disabled={empty} onClick={() => setDialog('export')}><Download size={17}/><span>导出 MIDI / 音频</span></button><button onClick={() => setDialog('settings')}><Settings size={17}/><span>音源与界面设置</span></button><button onClick={() => setDialog('help')}><CircleHelp size={17}/><span>帮助与快捷键</span></button></div>}
    </div></div>}
  </div>
}

export default App
