import { useEffect, useRef, useState } from 'react'
import Backdrop from '../components/Backdrop.jsx'
import { Brand, Waves, asset } from '../components/ui.jsx'
import Network from '../components/HubNetwork.jsx'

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

function Hub() {
  const ref = useRef(null)
  const core = useRef(null)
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
        <Network coreRef={core} />
        <div ref={core} className="abs hub-core" {...tiltHandlers()} style={{ left: '40.85%', width: 151, height: 151, top: 'calc(50% - 12.5px)', transform: 'translateY(-50%) rotate(90deg)' }}>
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
          <header className="card__header"><Brand /><a className="welcome__about" href="#about">About</a></header>
          <div className="welcome__content">
            <div>
              <h1 id="step-title" tabIndex={-1}>
                Your <span className="grad-word">Agency.</span> One Connected Workspace.
              </h1>
              <p>Send designs to clients, get feedback and approval, and keep your team’s tasks in one place.</p>
            </div>
            <div className="welcome__actions">
              <button type="button" className="btn-hero" onClick={onStart}>Get Started</button>
              <button type="button" className="btn-hero btn-hero--ghost" onClick={onSignIn}>Sign In</button>
            </div>
            <p className="welcome__client">Invited by your agency? <a href="#client-portal">I’m a client</a></p>
          </div>
        </section>
        <Hub />
      </main>
    </>
  )
}
