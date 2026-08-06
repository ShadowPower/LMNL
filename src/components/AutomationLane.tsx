import { useEffect, useMemo, useRef, useState } from 'react'
import type { Song, TimelineEvent } from '../lmnl/types'
import { barPositionToQuarter, quarterToBarPosition } from '../lmnl/timeline'

type Lane = 'velocity' | 'cc' | 'bend'

export default function AutomationLane({ song, selectedTrack, viewportBarStart, viewportBarSpan, onSelect }: { song: Song; selectedTrack: string | null; viewportBarStart: number; viewportBarSpan: number; onSelect: (event: TimelineEvent) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [lane, setLane] = useState<Lane>('velocity')
  const [sizeVersion, setSizeVersion] = useState(0)
  const ccNumbers = useMemo(() => [...new Set(song.events.filter(event => event.type === 'cc').map(event => event.controller ?? 0))].sort((a, b) => a - b), [song])
  const [controller, setController] = useState(64)
  const visibleEvents = useMemo(() => song.events.filter(event => {
    if (selectedTrack && event.trackId !== selectedTrack) return false
    if (lane === 'velocity') return event.type === 'note' || event.type === 'drum'
    if (lane === 'cc') return event.type === 'cc' && event.controller === controller
    return event.type === 'bend'
  }), [song, selectedTrack, lane, controller])

  useEffect(() => {
    const parent = canvas.current?.parentElement
    if (!parent) return
    const observer = new ResizeObserver(() => setSizeVersion(version => version + 1))
    observer.observe(parent)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (ccNumbers.length && !ccNumbers.includes(controller)) setController(ccNumbers[0])
  }, [ccNumbers, controller])

  useEffect(() => {
    const el = canvas.current, parent = el?.parentElement
    if (!el || !parent) return
    const dpr = devicePixelRatio || 1, width = parent.clientWidth, height = parent.clientHeight
    el.width = width * dpr; el.height = height * dpr; el.style.width = `${width}px`; el.style.height = `${height}px`
    const ctx = el.getContext('2d')!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = '#0c1421'; ctx.fillRect(0, 0, width, height)
    if (lane === 'bend') { ctx.strokeStyle = '#334158'; ctx.beginPath(); ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2); ctx.stroke() }
    const barFor = (quarter: number) => quarterToBarPosition(song.barMap, song.signature, quarter)
    const xFor = (quarter: number) => (barFor(quarter) - viewportBarStart) / Math.max(.001, viewportBarSpan) * width
    const ordered = visibleEvents.filter(event => {
      const barPosition = barFor(event.quarterPosition)
      return barPosition >= viewportBarStart && barPosition <= viewportBarStart + viewportBarSpan
    }).sort((a, b) => a.quarterPosition - b.quarterPosition)
    if (lane === 'velocity') {
      ordered.forEach(event => {
        const x = xFor(event.quarterPosition), h = Math.max(2, event.velocity / 127 * (height - 4))
        ctx.fillStyle = song.tracks.find(track => track.id === event.trackId)?.color || '#7c6ff2'; ctx.globalAlpha = .72
        const eventBars = barFor(event.quarterPosition + event.quarterDuration) - barFor(event.quarterPosition)
        ctx.fillRect(x, height - h, Math.max(2, eventBars / viewportBarSpan * width), h)
      })
    } else {
      ctx.strokeStyle = lane === 'cc' ? '#55d5a2' : '#f0bf68'; ctx.lineWidth = 1.5; ctx.beginPath()
      ordered.forEach((event, index) => {
        const x = xFor(event.quarterPosition)
        const normalized = lane === 'cc' ? (event.value ?? 0) / 127 : ((event.value ?? 0) + 8192) / 16383
        const y = height - 2 - normalized * (height - 4)
        if (index === 0) ctx.moveTo(x, y); else if (lane === 'cc') { const previous = ordered[index - 1]; ctx.lineTo(x, height - 2 - ((previous.value ?? 0) / 127) * (height - 4)); ctx.lineTo(x, y) } else ctx.lineTo(x, y)
      }); ctx.stroke()
      ordered.forEach(event => { const x = xFor(event.quarterPosition), normalized = lane === 'cc' ? (event.value ?? 0) / 127 : ((event.value ?? 0) + 8192) / 16383; ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(x, height - 2 - normalized * (height - 4), 2.5, 0, Math.PI * 2); ctx.fill() })
    }
    ctx.globalAlpha = 1
  }, [song, visibleEvents, lane, viewportBarStart, viewportBarSpan, sizeVersion])

  const click = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const barPosition = viewportBarStart + event.nativeEvent.offsetX / event.currentTarget.clientWidth * viewportBarSpan
    const quarter = barPositionToQuarter(song.barMap, song.signature, barPosition)
    const tolerance = viewportBarSpan * 8 / Math.max(1, event.currentTarget.clientWidth)
    const hit = visibleEvents.reduce<TimelineEvent | undefined>((best, item) => Math.abs(quarterToBarPosition(song.barMap, song.signature, item.quarterPosition) - barPosition) < Math.abs(best ? quarterToBarPosition(song.barMap, song.signature, best.quarterPosition) - barPosition : Infinity) ? item : best, undefined)
    if (hit && Math.abs(quarterToBarPosition(song.barMap, song.signature, hit.quarterPosition) - barPosition) <= tolerance && Number.isFinite(quarter)) onSelect(hit)
  }

  return <div className="automation-lane">
    <div className="lane-tabs">
      <button className={lane === 'velocity' ? 'active' : ''} title="力度" aria-label="力度" onClick={() => setLane('velocity')}>VEL</button>
      <button className={lane === 'cc' ? 'active' : ''} title="控制器" aria-label="控制器" onClick={() => setLane('cc')}>CC</button>
      <button className={lane === 'bend' ? 'active' : ''} title="弯音" aria-label="弯音" onClick={() => setLane('bend')}>PB</button>
      {lane === 'cc' && <select aria-label="控制器编号" value={controller} onChange={event => setController(Number(event.target.value))}>{ccNumbers.length ? ccNumbers.map(number => <option key={number} value={number}>#{number}</option>) : <option value="64">无数据</option>}</select>}
    </div>
    <div className="lane-canvas"><canvas ref={canvas} onClick={click} aria-label={`${lane} 控制器视图`}/></div>
  </div>
}
