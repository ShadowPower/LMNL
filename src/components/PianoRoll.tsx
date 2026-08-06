import { useEffect, useRef, useState } from 'react'
import type { Song, TimelineEvent } from '../lmnl/types'
import { barPositionToQuarter, quarterToBarPosition } from '../lmnl/timeline'

interface HitRegion { event: TimelineEvent; x: number; y: number; width: number; height: number }

interface Props {
  song: Song
  position: number
  selectedTrack: string | null
  selected?: TimelineEvent
  onSelect: (event: TimelineEvent) => void
  zoom: number
  onZoom: (zoom: number) => void
  follow: boolean
  onViewportChange?: (start: number, span: number, barStart: number, barSpan: number) => void
  highContrast: boolean
}

const blackKeys = new Set([1, 3, 6, 8, 10])
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const MIN_ZOOM = .125
const MAX_ZOOM = 8
const LABEL_WIDTH = 88

export default function PianoRoll({ song, position, selectedTrack, selected, onSelect, zoom, onZoom, follow, onViewportChange, highContrast }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const hits = useRef<HitRegion[]>([])
  const drag = useRef<{ x: number; start: number; moved: boolean }>()
  const [sizeVersion, setSizeVersion] = useState(0)
  const [viewStart, setViewStart] = useState(0)
  const totalBars = Math.max(song.barMap.length, quarterToBarPosition(song.barMap, song.signature, song.quarterLength), 1)
  const visibleBars = 8 / clamp(zoom, MIN_ZOOM, MAX_ZOOM)
  const maxStart = Math.max(0, totalBars - visibleBars)

  useEffect(() => {
    const start = barPositionToQuarter(song.barMap, song.signature, viewStart)
    const end = barPositionToQuarter(song.barMap, song.signature, viewStart + visibleBars)
    onViewportChange?.(start, end - start, viewStart, visibleBars)
  }, [song.barMap, song.signature, viewStart, visibleBars, onViewportChange])

  useEffect(() => {
    const parent = canvas.current?.parentElement
    if (!parent) return
    const observer = new ResizeObserver(() => setSizeVersion(version => version + 1))
    observer.observe(parent)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    setViewStart(value => clamp(value, 0, maxStart))
  }, [zoom, maxStart])

  useEffect(() => {
    if (!follow || maxStart <= 0) return
    const barPosition = quarterToBarPosition(song.barMap, song.signature, position)
    const margin = visibleBars * 0.14
    setViewStart(start => barPosition < start + margin
      ? clamp(barPosition - margin, 0, maxStart)
      : barPosition > start + visibleBars - margin
        ? clamp(barPosition - visibleBars + margin, 0, maxStart)
        : start)
  }, [position, follow, visibleBars, maxStart, zoom, song.barMap, song.signature])

  useEffect(() => {
    if (!selected || maxStart <= 0) return
    const margin = visibleBars * .08
    const eventStart = quarterToBarPosition(song.barMap, song.signature, selected.quarterPosition)
    const eventEnd = quarterToBarPosition(song.barMap, song.signature, selected.quarterPosition + selected.quarterDuration)
    setViewStart(start => eventStart < start + margin
      ? clamp(eventStart - margin, 0, maxStart)
      : eventEnd > start + visibleBars - margin
        ? clamp(eventEnd - visibleBars + margin, 0, maxStart)
        : start)
  }, [selected?.id, selected?.quarterPosition, selected?.quarterDuration, visibleBars, maxStart, song.barMap, song.signature])

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      if (event.ctrlKey || event.metaKey) {
        const rect = el.getBoundingClientRect()
        const anchor = clamp((event.clientX - rect.left - LABEL_WIDTH) / Math.max(1, rect.width - LABEL_WIDTH), 0, 1)
        const anchorBar = viewStart + anchor * visibleBars
        const nextZoom = clamp(zoom * (event.deltaY > 0 ? .5 : 2), MIN_ZOOM, MAX_ZOOM)
        const nextSpan = 8 / nextZoom
        onZoom(nextZoom)
        setViewStart(clamp(anchorBar - anchor * nextSpan, 0, Math.max(0, totalBars - nextSpan)))
      } else {
        const delta = (event.deltaX || event.deltaY) / Math.max(180, el.clientWidth) * visibleBars
        setViewStart(value => clamp(value + delta, 0, maxStart))
      }
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [viewStart, visibleBars, maxStart, zoom, totalBars, onZoom])

  useEffect(() => {
    const el = canvas.current, parent = el?.parentElement
    if (!el || !parent) return
    const dpr = devicePixelRatio || 1, width = parent.clientWidth, height = parent.clientHeight
    el.width = width * dpr; el.height = height * dpr; el.style.width = `${width}px`; el.style.height = `${height}px`
    const ctx = el.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    const keyboard = LABEL_WIDTH, header = 62, plotWidth = Math.max(1, width - keyboard)
    const scale = plotWidth / visibleBars
    const quarterX = (quarter: number) => keyboard + (quarterToBarPosition(song.barMap, song.signature, quarter) - viewStart) * scale
    const filtered = song.events.filter(event => !selectedTrack || event.trackId === selectedTrack)
    const pitched = filtered.filter(event => event.type === 'note')
    const drums = filtered.filter(event => event.type === 'drum')
    const drumOnly = Boolean(selectedTrack && song.tracks.find(track => track.id === selectedTrack)?.type === 'percussion')
    const drumNames = [...new Map(drums.map(event => [event.pitch, event.label || `GM ${event.pitch}`])).entries()].sort((a, b) => b[0] - a[0])
    const drumHeight = drumOnly ? height - header : drums.length ? Math.min(100, (height - header) * .3) : 0
    const noteHeight = Math.max(0, height - header - drumHeight)
    const pitches = pitched.map(event => event.pitch)
    let minPitch = clamp((pitches.length ? Math.min(...pitches) : 48) - 3, 0, 127)
    let maxPitch = clamp((pitches.length ? Math.max(...pitches) : 72) + 3, 0, 127)
    if (maxPitch - minPitch < 23) { const pad = (23 - (maxPitch - minPitch)) / 2; minPitch = clamp(Math.floor(minPitch - pad), 0, 104); maxPitch = minPitch + 23 }
    const noteLane = noteHeight / Math.max(1, maxPitch - minPitch + 1)
    const drumLane = drumHeight / Math.max(1, drumNames.length)
    const hitRegions: HitRegion[] = []

    ctx.fillStyle = highContrast ? '#020407' : '#09101b'; ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = highContrast ? '#080d14' : '#101827'; ctx.fillRect(0, 0, width, header)
    ctx.strokeStyle = '#2a364a'; ctx.beginPath(); ctx.moveTo(0, header - .5); ctx.lineTo(width, header - .5); ctx.stroke()
    ctx.font = '10px ui-monospace, monospace'; ctx.textBaseline = 'middle'

    if (!drumOnly) {
      for (let pitch = minPitch; pitch <= maxPitch; pitch++) {
        const y = header + (maxPitch - pitch) * noteLane
        ctx.fillStyle = highContrast ? (blackKeys.has(pitch % 12) ? '#03070c' : '#131d2b') : (blackKeys.has(pitch % 12) ? '#0b1320' : '#111a29')
        ctx.fillRect(keyboard, y, plotWidth, noteLane)
        ctx.strokeStyle = pitch % 12 === 0 ? (highContrast ? '#71819a' : '#2d394d') : (highContrast ? '#34455d' : '#1b2637')
        ctx.beginPath(); ctx.moveTo(keyboard, y); ctx.lineTo(width, y); ctx.stroke()
        if (pitch % 12 === 0) { ctx.fillStyle = '#8593a8'; ctx.fillText(`C${Math.floor(pitch / 12) - 1}`, 10, y + noteLane / 2) }
      }
    }

    if (drumHeight) {
      const top = height - drumHeight
      ctx.fillStyle = '#0d1720'; ctx.fillRect(0, top, width, drumHeight)
      drumNames.forEach(([pitch, name], index) => {
        const y = top + index * drumLane
        ctx.fillStyle = index % 2 ? '#0d1720' : '#111d28'; ctx.fillRect(keyboard, y, plotWidth, drumLane)
        ctx.strokeStyle = '#243242'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
        ctx.fillStyle = '#95a4b5'; ctx.font = '9px ui-sans-serif'; ctx.fillText(name.length > 14 ? `${name.slice(0, 13)}…` : name, 7, y + drumLane / 2)
      })
    }

    song.barMap.forEach((bar, barPosition) => {
      if (barPosition + 1 < viewStart || barPosition > viewStart + visibleBars) return
      const x = keyboard + (barPosition - viewStart) * scale
      if (x >= keyboard && x <= width) {
        ctx.strokeStyle = highContrast ? '#a9b7ca' : '#536079'; ctx.lineWidth = highContrast ? 1.7 : 1.25; ctx.beginPath(); ctx.moveTo(x, header); ctx.lineTo(x, height); ctx.stroke()
        ctx.fillStyle = '#b1bccb'; ctx.font = '600 10px ui-monospace'; ctx.fillText(String(bar.number), x + 5, 10)
      }
      const beatLength = 4 / bar.signature[1]
      for (let beat = 1; beat < bar.signature[0]; beat++) {
        const bx = quarterX(bar.quarterStart + beat * beatLength)
        if (bx < keyboard || bx > width) continue
        ctx.strokeStyle = '#283449'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx, header); ctx.lineTo(bx, height); ctx.stroke()
      }
    })

    const annotations = [
      ...song.tempoChanges.map(change => ({ q: change.quarterPosition, text: `${change.bpm} BPM`, color: '#55d5a2' })),
      ...song.timeSignatureChanges.map(change => ({ q: change.quarterPosition, text: `${change.numerator}/${change.denominator}`, color: '#f0bf68' })),
      ...song.events.filter(event => event.type === 'marker').map(event => ({ q: event.quarterPosition, text: event.label || 'Marker', color: '#ee8090' })),
    ].sort((a, b) => a.q - b.q)
    annotations.forEach((item, index) => {
      const x = quarterX(item.q)
      if (x < keyboard - LABEL_WIDTH || x > width) return
      ctx.fillStyle = item.color; ctx.fillRect(x, 18 + index % 2 * 13, 2, 10)
      ctx.fillStyle = item.color; ctx.font = '8px ui-monospace'; ctx.fillText(item.text, x + 4, 23 + index % 2 * 13)
    })
    song.harmonies.forEach((harmony, index) => {
      const next = song.harmonies[index + 1]?.absolutePosition ?? song.barMap.find(bar => bar.number === harmony.bar)?.quarterStart! + (song.barMap.find(bar => bar.number === harmony.bar)?.quarterLength ?? 1)
      const x = quarterX(harmony.absolutePosition), end = quarterX(next)
      if (end < keyboard || x > width) return
      ctx.fillStyle = '#6963c9'; ctx.fillRect(Math.max(keyboard, x), 43, Math.max(2, end - Math.max(keyboard, x) - 1), 15)
      ctx.fillStyle = '#fff'; ctx.font = '9px ui-monospace'; ctx.fillText(harmony.label, Math.max(keyboard, x) + 5, 50.5)
    })

    pitched.forEach(event => {
      const eventStart = quarterToBarPosition(song.barMap, song.signature, event.quarterPosition)
      const eventEnd = quarterToBarPosition(song.barMap, song.signature, event.quarterPosition + event.quarterDuration)
      if (drumOnly || event.pitch < minPitch || event.pitch > maxPitch || eventEnd < viewStart || eventStart > viewStart + visibleBars) return
      const rawX = quarterX(event.quarterPosition), rawEnd = quarterX(event.quarterPosition + event.quarterDuration)
      const x = Math.max(keyboard, rawX), y = header + (maxPitch - event.pitch) * noteLane + 1
      const eventWidth = Math.max(3, Math.min(width, rawEnd) - x - 1), eventHeight = Math.max(2, noteLane - 2)
      const track = song.tracks.find(item => item.id === event.trackId)
      ctx.globalAlpha = .5 + event.velocity / 254; ctx.fillStyle = track?.color || '#7c6ff2'; ctx.fillRect(x, y, eventWidth, eventHeight)
      if (selected?.id === event.id) { ctx.globalAlpha = 1; ctx.shadowColor = '#c9c5ff'; ctx.shadowBlur = 7; ctx.strokeStyle = '#fff'; ctx.strokeRect(x - 1, y - 1, eventWidth + 2, eventHeight + 2); ctx.shadowBlur = 0 }
      hitRegions.push({ event, x, y, width: eventWidth, height: eventHeight })
    })
    drums.forEach(event => {
      const row = drumNames.findIndex(([pitch]) => pitch === event.pitch)
      const eventStart = quarterToBarPosition(song.barMap, song.signature, event.quarterPosition)
      if (row < 0 || eventStart < viewStart || eventStart > viewStart + visibleBars) return
      const x = quarterX(event.quarterPosition), y = height - drumHeight + row * drumLane + drumLane / 2
      const radius = clamp(2.5 + event.velocity / 42, 3, Math.max(3, drumLane * .38))
      const track = song.tracks.find(item => item.id === event.trackId)
      ctx.globalAlpha = .55 + event.velocity / 280; ctx.fillStyle = track?.color || '#e78578'; ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill()
      if (selected?.id === event.id) { ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke() }
      hitRegions.push({ event, x: x - radius - 2, y: y - radius - 2, width: radius * 2 + 4, height: radius * 2 + 4 })
    })
    ctx.globalAlpha = 1
    const playX = quarterX(position)
    if (playX >= keyboard && playX <= width) { ctx.strokeStyle = '#42d392'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(playX, 0); ctx.lineTo(playX, height); ctx.stroke(); ctx.fillStyle = '#42d392'; ctx.beginPath(); ctx.moveTo(playX - 5, 0); ctx.lineTo(playX + 5, 0); ctx.lineTo(playX, 8); ctx.fill() }
    hits.current = hitRegions
  }, [song, position, selectedTrack, selected, visibleBars, viewStart, sizeVersion, highContrast])

  const pointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, start: viewStart, moved: false }
  }
  const pointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return
    const delta = event.clientX - drag.current.x
    if (Math.abs(delta) > 3) drag.current.moved = true
    setViewStart(clamp(drag.current.start - delta / Math.max(1, event.currentTarget.clientWidth - LABEL_WIDTH) * visibleBars, 0, maxStart))
  }
  const pointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const currentDrag = drag.current; drag.current = undefined
    if (currentDrag?.moved) return
    const rect = event.currentTarget.getBoundingClientRect(), x = event.clientX - rect.left, y = event.clientY - rect.top
    const hit = [...hits.current].reverse().find(region => x >= region.x && x <= region.x + region.width && y >= region.y && y <= region.y + region.height)
    if (hit) onSelect(hit.event)
  }
  const pointerCancel = (event: React.PointerEvent<HTMLCanvasElement>) => {
    drag.current = undefined
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  return <canvas ref={canvas} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerCancel} aria-label="钢琴卷帘" />
}
