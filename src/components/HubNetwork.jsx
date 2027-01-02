import { useLayoutEffect, useRef } from 'react'
import NavIcon from './NavIcon.jsx'

// The welcome screen's connected workspace: six chips linked to the central tile. The chips float,
// lean toward the pointer in 3D and can be picked up. The lines are drawn live from each chip to the
// tile, so they stretch and swing with the chip, the tile is tugged toward whatever is pulled, and on
// release everything springs home (a flick throws the chip, which overshoots and settles).
// Positions are in the Figma 825×1024 frame; drag distance is divided by the hub's on-screen scale.

const W = 825
const MID = 512
const CORE = { x: 0.4085 * W + 75.5, y: MID - 12.5 } // centre of the workspace tile
const CHIPS = [
  { text: 'Clients', icon: 'nav-users', left: 10.36, right: 75.95, y: -117.88, h: 38.11 },
  { text: 'Team', icon: 'nav-team', left: 14.59, right: 71.72, y: -26.94, h: 38.11 },
  { text: 'Tasks', icon: 'nav-check-square', left: 3.52, right: 82.79, y: 75.42, h: 38.11 },
  { text: 'Approvals', icon: 'nav-circle-check', left: 73.34, right: 13.26, y: -100.14, h: 39.27 },
  { text: 'Designs', icon: 'nav-image', left: 84.16, right: 1.73, y: -15.76, h: 39.27 },
  { text: 'Feedback', icon: 'nav-send', left: 77.77, right: 3.72, y: 68.62, h: 39.27 },
].map((c) => ({ ...c, cx: ((c.left + (100 - c.left - c.right) / 2) / 100) * W, cy: MID + c.y }))

const K = 150 // spring stiffness
const C = 11 // damping: under-damped, so a released chip overshoots once or twice
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Network({ coreRef }) {
  const chipEls = useRef([])
  const lineEls = useRef([])
  const flowEls = useRef([])
  const sim = useRef({ n: CHIPS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, drag: null })), raf: 0, last: 0 })

  const draw = () => {
    const { n } = sim.current
    // the tile is tugged a little toward whatever is pulled
    let hx = 0
    let hy = 0
    n.forEach((p) => { hx += p.x; hy += p.y })
    hx = Math.max(-16, Math.min(16, hx * 0.08))
    hy = Math.max(-16, Math.min(16, hy * 0.08))
    coreRef.current?.style.setProperty('--hx', `${hx.toFixed(2)}px`)
    coreRef.current?.style.setProperty('--hy', `${hy.toFixed(2)}px`)
    const tx = CORE.x + hx
    const ty = CORE.y + hy
    CHIPS.forEach((c, i) => {
      const p = n[i]
      const el = chipEls.current[i]
      if (!el) return // unmounted between frames
      el.style.setProperty('--dx', `${p.x.toFixed(2)}px`)
      el.style.setProperty('--dy', `${p.y.toFixed(2)}px`)
      const sp = Math.hypot(p.vx, p.vy)
      if (p.drag || sp > 6) {
        el.style.setProperty('--tilt-axis', `${(-p.vy / (sp || 1)).toFixed(3)} ${(p.vx / (sp || 1)).toFixed(3)} 0`)
        el.style.setProperty('--tilt', `${Math.min(26, sp * 0.034).toFixed(2)}deg`)
      }
      // chip → tile, leaving the chip and entering the tile sideways; the control points lag the
      // chip's velocity so the line swings like a rope
      const x0 = c.cx + p.x
      const y0 = c.cy + p.y
      const dx = tx - x0
      const d = `M${x0.toFixed(1)} ${y0.toFixed(1)}C${(x0 + dx * 0.5 - p.vx * 0.05).toFixed(1)} ${(y0 - p.vy * 0.06).toFixed(1)} ${(tx - dx * 0.5 - p.vx * 0.03).toFixed(1)} ${(ty - p.vy * 0.03).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`
      lineEls.current[i]?.setAttribute('d', d)
      flowEls.current[i]?.setAttribute('d', d)
    })
  }

  const step = (t) => {
    const s = sim.current
    const dt = Math.min(0.034, (t - s.last) / 1000 || 0.016)
    s.last = t
    let moving = false
    s.n.forEach((p, i) => {
      if (p.drag) {
        p.vx *= 0.86 // a held chip that stops moving stops swinging
        p.vy *= 0.86
        moving = true
        return
      }
      for (let k = 0; k < 2; k++) { // two sub-steps keep the spring stable at 30fps
        const h = dt / 2
        p.vx += (-K * p.x - C * p.vx) * h
        p.vy += (-K * p.y - C * p.vy) * h
        p.x += p.vx * h
        p.y += p.vy * h
      }
      if (Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.vx) + Math.abs(p.vy) < 0.15) {
        p.x = p.y = p.vx = p.vy = 0
        chipEls.current[i]?.style.setProperty('--tilt', '0deg')
      } else moving = true
    })
    draw()
    s.raf = moving ? requestAnimationFrame(step) : 0
    if (!moving) chipEls.current.forEach((el) => el?.classList.remove('is-springing'))
  }
  const run = () => {
    const s = sim.current
    if (s.raf) return
    s.last = performance.now()
    s.raf = requestAnimationFrame(step)
  }

  useLayoutEffect(() => { draw(); return () => cancelAnimationFrame(sim.current.raf) }, [])

  const down = (e, i) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const el = e.currentTarget
    const hub = el.closest('.hub')
    const k = hub.getBoundingClientRect().width / hub.offsetWidth || 1
    const p = sim.current.n[i]
    p.drag = { sx: e.clientX - p.x * k, sy: e.clientY - p.y * k, lx: e.clientX, ly: e.clientY, lt: performance.now(), k }
    el.setPointerCapture(e.pointerId)
    el.classList.add('is-drag', 'is-springing')
    lineEls.current[i]?.classList.add('is-hot')
    run()
  }
  const move = (e, i) => {
    const el = e.currentTarget
    const p = sim.current.n[i]
    const d = p.drag
    if (!d) {
      if (e.pointerType === 'mouse') { // hover: lean toward the pointer
        const r = el.getBoundingClientRect()
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2
        el.style.setProperty('--tilt-axis', `${(-ny).toFixed(3)} ${nx.toFixed(3)} 0`)
        el.style.setProperty('--tilt', `${(Math.min(1, Math.hypot(nx, ny)) * 16).toFixed(2)}deg`)
      }
      return
    }
    const now = performance.now()
    const dt = Math.max(8, now - d.lt) / 1000
    p.vx = p.vx * 0.5 + ((e.clientX - d.lx) / d.k / dt) * 0.5
    p.vy = p.vy * 0.5 + ((e.clientY - d.ly) / d.k / dt) * 0.5
    d.lx = e.clientX; d.ly = e.clientY; d.lt = now
    p.x = (e.clientX - d.sx) / d.k
    p.y = (e.clientY - d.sy) / d.k
    draw()
  }
  const up = (e, i) => {
    const p = sim.current.n[i]
    if (!p.drag) return
    p.drag = null
    e.currentTarget.classList.remove('is-drag')
    lineEls.current[i]?.classList.remove('is-hot')
    if (reduced()) { p.x = p.y = p.vx = p.vy = 0; draw(); return }
    p.vx = Math.max(-1400, Math.min(1400, p.vx)) // a flick throws it, then the spring pulls it home
    p.vy = Math.max(-1400, Math.min(1400, p.vy))
    run()
  }
  const leave = (e, i) => {
    if (sim.current.n[i].drag) return
    e.currentTarget.style.setProperty('--tilt', '0deg')
  }

  return (
    <>
      <svg className="hub-lines" viewBox={`0 0 ${W} 1024`} width={W} height="1024" aria-hidden="true">
        {CHIPS.map((c, i) => (
          <g key={c.text} style={{ '--i': i }}>
            <path ref={(el) => { lineEls.current[i] = el }} className="hub-line" pathLength="1" />
            <path ref={(el) => { flowEls.current[i] = el }} className="hub-flow" />
          </g>
        ))}
      </svg>
      <span className="hub-pulse" aria-hidden="true" style={{ left: CORE.x, top: CORE.y }} />
      {CHIPS.map((c, i) => (
        <div key={c.text} className="hub-label" style={{ left: `${c.left}%`, right: `${c.right}%`, height: c.h, top: `calc(50% + ${c.y}px)`, '--bob-d': `${-i * 0.9}s`, '--bob-t': `${4.2 + (i % 3) * 0.7}s` }}>
          <div
            className="hub-label__chip" ref={(el) => { chipEls.current[i] = el }}
            onPointerDown={(e) => down(e, i)} onPointerMove={(e) => move(e, i)} onPointerUp={(e) => up(e, i)} onPointerCancel={(e) => up(e, i)} onPointerLeave={(e) => leave(e, i)}
          >
            <span className="hub-ico"><NavIcon name={c.icon} /></span>{c.text}
          </div>
        </div>
      ))}
    </>
  )
}
