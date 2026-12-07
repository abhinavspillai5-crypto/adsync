import { useEffect, useRef, useState } from 'react'
import Backdrop, { useFrameScale } from '../components/Backdrop.jsx'
import { asset } from '../components/ui.jsx'

// Figma "onboarding splash" (node 1246:5662): three 1440×1024 frames played in order, with the
// timings from the Figma motion data. Each frame's own timeline starts when that frame mounts.
//   1. "splash for logo" (5.2s): four guide lines frame the mark, it grows, the centre fragment
//      expands into the gradient tile and the group slides 200px left.
//   2. "splash for text" (5.6s): the tile's mark turns 180°, "Adsync" springs in letter by
//      letter, then the tile slides right, shrinks and fades.
//   3. "splash for text" (4.1s of its 6s timeline): the wordmark alone assembles in random
//      letter order, then shrinks and fades. The next screen is Welcome.
const PHASES = [5200, 5600, 4100]
const WORD = 'Adsync'.split('')
const RANDOM_ORDER = [3, 0, 5, 1, 4, 2] // Figma "RANDOM" character order, fixed so every visit matches

// The 3×3 logo fragments inside the 71×70 "box" (x, top) in Figma px; the centre one is the tile.
const FRAGMENTS = [[65, 0], [31.79, 0.04], [1.79, 0.04], [0, 32], [0, 64], [32, 64], [65, 64], [65, 31]]

function LogoFrame() {
  return (
    <>
      <div className="sp1-lines">
        <i className="sp1-line sp1-line--top" />
        <i className="sp1-line sp1-line--bottom" />
        <i className="sp1-line sp1-line--left" />
        <i className="sp1-line sp1-line--right" />
      </div>
      <div className="sp1-box">
        {FRAGMENTS.map(([x, y], i) => <i key={i} className="sp1-frag" style={{ left: x, top: y }} />)}
        <i className="sp1-frag sp1-frag--core" />
      </div>
      <img className="sp1-mark" alt="" src={asset('splash-logo')} width="124" height="124" />
      <img className="sp1-halo" alt="" src={asset('splash-halo')} width="220" height="220" />
    </>
  )
}

function TileFrame() {
  return (
    <>
      <div className="splash__word sp2-word" aria-hidden="true">
        {WORD.map((c, i) => <span key={i} style={{ animationDelay: `${590 + i * 250}ms` }}>{c}</span>)}
      </div>
      <div className="splash__tile">
        <div className="splash__tile-bg" />
        <img className="splash__mark" alt="" src={asset('logo-mark')} width="75" height="75" />
      </div>
    </>
  )
}

function WordFrame() {
  return (
    <div className="splash__word sp3-word" aria-hidden="true">
      {WORD.map((c, i) => <span key={i} style={{ animationDelay: `${RANDOM_ORDER.indexOf(i) * 315}ms` }}>{c}</span>)}
    </div>
  )
}

export default function Splash({ onDone }) {
  const fit = useFrameScale('fit')
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [phase, setPhase] = useState(reduce ? 1 : 0)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    const onDone = () => done.current()
    const timers = []
    if (reduce) {
      // No motion: show the logo + wordmark frame briefly, then continue.
      timers.push(setTimeout(onDone, 1200))
    } else {
      let at = 0
      PHASES.forEach((ms, i) => {
        at += ms
        timers.push(setTimeout(i === PHASES.length - 1 ? onDone : () => setPhase(i + 1), at))
      })
    }
    const key = (e) => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') onDone() }
    window.addEventListener('keydown', key)
    return () => { timers.forEach(clearTimeout); window.removeEventListener('keydown', key) }
  }, [reduce])

  return (
    <>
      <Backdrop variant="splash" />
      <div className="splash" onClick={onDone} role="img" aria-label="Adsync">
        <div className="splash__stage" key={phase} style={{ '--fit': Math.max(fit, 0.42) }}>
          {phase === 0 ? <LogoFrame /> : phase === 1 ? <TileFrame /> : <WordFrame />}
        </div>
      </div>
      <button type="button" className="splash__skip" onClick={onDone}>Skip intro</button>
    </>
  )
}
