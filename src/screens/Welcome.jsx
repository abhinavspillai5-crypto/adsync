import { useEffect, useRef, useState } from 'react'
import Backdrop from '../components/Backdrop.jsx'
import { Brand, Waves, asset } from '../components/ui.jsx'

// Connected-workspace illustration: geometry from the Figma frame (825×1024 box).
const SKEW = 'skewX(5.48deg)'
const CONNECTORS = [
  { src: 'arrow-1', left: '56.48%', right: '26.22%', h: 99.811, y: -79.09, w: 'hypot(84.9893cqw, -69.7055cqh)', ih: 'hypot(15.0107cqw, 30.2945cqh)', t: `rotate(-29.84deg) ${SKEW}`, inset: '-4.38% -1.16%' },
  { src: 'arrow-4', left: '58.29%', right: '15.55%', h: 177.42, y: -13.16, w: 'hypot(-70.3467cqw, -49.0853cqh)', ih: 'hypot(-29.6533cqw, 50.9147cqh)', t: `rotate(29.84deg) scaleX(-1) ${SKEW}`, inset: '-1.47% -0.93%' },
  { src: 'arrow-5', left: '56.73%', right: '21.35%', h: 153.964, y: 61.18, w: 'hypot(-66.8684cqw, 45.0608cqh)', ih: 'hypot(-33.1316cqw, -54.9392cqh)', t: `rotate(150.16deg) ${SKEW}`, inset: '-1.57% -1.16%' },
  { src: 'arrow-3', left: '23.87%', right: '58.67%', h: 142.923, y: -86.13, w: 'hypot(50.033cqw, -28.923cqh)', ih: 'hypot(49.967cqw, 71.077cqh)', t: `rotate(-29.84deg) ${SKEW}`, inset: '-1.26% -1.9% -1.27% -1.9%' },
  { src: 'arrow-2', left: '11.53%', right: '58.61%', h: 218.572, y: 52.36, w: 'hypot(62.5733cqw, 40.4561cqh)', ih: 'hypot(37.4267cqw, -59.5439cqh)', t: `rotate(-150.16deg) scaleX(-1) ${SKEW}`, inset: '-0.99% -0.89%' },
  { src: 'arrow-6', left: '28.09%', right: '58.97%', h: 85.526, y: -25.34, w: 'hypot(-72.8355cqw, -52.1448cqh)', ih: 'hypot(-27.1645cqw, 47.8552cqh)', t: `rotate(29.84deg) scaleX(-1) ${SKEW}`, inset: '-3.14% -1.76%' },
]
const LABELS = [
  { text: 'Clients', left: '10.36%', right: '75.95%', y: -117.88, h: 38.11 },
  { text: 'Team', left: '14.59%', right: '71.72%', y: -26.94, h: 38.11 },
  { text: 'Projects', left: '3.52%', right: '82.79%', y: 75.42, h: 38.11 },
  { text: 'Assets', left: '73.34%', right: '13.26%', y: -100.14, h: 39.27 },
  { text: 'Reports', left: '84.16%', right: '1.73%', y: -15.76, h: 39.27 },
  { text: 'Campaigns', left: '77.77%', right: '3.72%', y: 68.62, h: 39.27 },
]

function insetToSize(inset) {
  const p = inset.split(' ').map((v) => parseFloat(v))
  const [t, r, b, l] = p.length === 2 ? [p[0], p[1], p[0], p[1]] : p
  return { top: `${t}%`, left: `${l}%`, width: `${100 - l - r}%`, height: `${100 - t - b}%` }
}

// Pointer-driven 3D tilt for the workspace tile. The tile's wrapper is rotated 90deg, so the
// screen-space tilt axis (-dy, dx) becomes (dx, dy) in the image's own coordinates.
function tiltHandlers() {
  const set = (el, axis, deg, moving) => {
    el.style.setProperty('--tilt-axis', axis)
    el.style.setProperty('--tilt', `${deg}deg`)
    el.classList.toggle('is-tilting', moving)
  }
  return {
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse') return
      const r = e.currentTarget.getBoundingClientRect()
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 2
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 2
      const mag = Math.min(1, Math.hypot(dx, dy))
      if (mag < 0.01) return
      set(e.currentTarget, `${dx.toFixed(3)} ${dy.toFixed(3)} 0`, (mag * 14).toFixed(2), true)
    },
    onPointerLeave: (e) => set(e.currentTarget, '0 0 1', 0, false),
  }
}

// A floating chip you can pick up. It bobs on its own, leans toward the pointer in 3D, follows a
// drag (leaning into the direction of travel) and springs back to its place when let go, so the
// connector arrows always still meet it. Drag distance is divided by the hub's scale so the chip
// stays under the finger at every screen size.
function HubLabel({ l, i }) {
  const chip = useRef(null)
  const drag = useRef(null)
  const set = (el, x, y, ax, ay, deg) => {
    el.style.setProperty('--dx', `${x}px`)
    el.style.setProperty('--dy', `${y}px`)
    el.style.setProperty('--tilt-axis', `${ax.toFixed(3)} ${ay.toFixed(3)} 0`)
    el.style.setProperty('--tilt', `${deg.toFixed(2)}deg`)
  }
  const lean = (e, el) => { // hover: tilt toward the pointer
    const r = el.getBoundingClientRect()
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2
    set(el, 0, 0, -ny, nx, Math.min(1, Math.hypot(nx, ny)) * 16)
  }
  const down = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const el = e.currentTarget
    const hub = el.closest('.hub')
    const k = hub.getBoundingClientRect().width / hub.offsetWidth || 1
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, k, vx: 0, vy: 0 }
    el.setPointerCapture(e.pointerId)
    el.classList.add('is-drag')
  }
  const move = (e) => {
    const el = e.currentTarget
    const d = drag.current
    if (!d) { if (e.pointerType === 'mouse') lean(e, el); return }
    d.vx = d.vx * 0.6 + (e.clientX - d.lx) * 0.4
    d.vy = d.vy * 0.6 + (e.clientY - d.ly) * 0.4
    d.lx = e.clientX; d.ly = e.clientY
    const mag = Math.min(1, Math.hypot(d.vx, d.vy) / 18)
    set(el, (e.clientX - d.sx) / d.k, (e.clientY - d.sy) / d.k, -d.vy, d.vx, mag * 24)
  }
  const up = (e) => {
    const el = e.currentTarget
    if (!drag.current) return
    drag.current = null
    el.classList.remove('is-drag')
    set(el, 0, 0, 0, 0, 0) // the spring transition on .hub-label__chip brings it home
  }
  return (
    <div className="hub-label" style={{ left: l.left, right: l.right, height: l.h, top: `calc(50% + ${l.y}px)`, '--bob-d': `${-i * 0.9}s`, '--bob-t': `${4.2 + (i % 3) * 0.7}s` }}>
      <div
        className="hub-label__chip" ref={chip}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerLeave={(e) => { if (!drag.current) set(e.currentTarget, 0, 0, 0, 0, 0) }}
      >
        {l.text}
      </div>
    </div>
  )
}

function Hub() {
  const ref = useRef(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    const ro = new ResizeObserver(() => {
      const { width, height } = el.getBoundingClientRect()
      setScale(Math.min(width / 825, Math.max(height, 520) / 1024, 1.25))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="welcome__art" ref={ref} aria-hidden="true">
      <div className="hub" style={{ '--hub': scale }}>
        {CONNECTORS.map((c) => (
          <div key={c.src} className="connector" style={{ left: c.left, right: c.right, height: c.h, top: `calc(50% + ${c.y}px)` }}>
            <div style={{ width: c.w, height: c.ih, transform: c.t }}>
              <img alt="" src={asset(c.src)} style={insetToSize(c.inset)} />
            </div>
          </div>
        ))}
        {LABELS.map((l, i) => <HubLabel key={l.text} l={l} i={i} />)}
        <div className="abs" {...tiltHandlers()} style={{ left: '40.85%', width: 151, height: 151, top: 'calc(50% - 12.5px)', transform: 'translateY(-50%) rotate(90deg)' }}>
          <img alt="" src={asset('workspace-icon')} className="abs" style={{ left: '-16.16%', top: '-16.16%', width: '132.32%', height: '132.32%', maxWidth: 'none' }} />
        </div>
      </div>
    </div>
  )
}

export default function Welcome({ onStart, onSignIn }) {
  return (
    <>
      <Backdrop variant="welcome" />
      <main className="welcome">
        <section className="welcome__left">
          <Waves welcome />
          <header className="card__header"><Brand /></header>
          <div className="welcome__content">
            <div>
              <h1 id="step-title" tabIndex={-1}>
                Your <span className="grad-word">Agency.</span> One Connected Workspace.
              </h1>
              <p>Manage clients, campaigns, creative teams and agency operations in one place.</p>
            </div>
            <div className="welcome__actions">
              <button type="button" className="btn-hero" onClick={onStart}>Get Started</button>
              <button type="button" className="btn-hero btn-hero--ghost" onClick={onSignIn}>Sign In</button>
            </div>
          </div>
        </section>
        <Hub />
      </main>
    </>
  )
}
