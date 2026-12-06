import { useEffect } from 'react'
import Backdrop, { useFrameScale } from '../components/Backdrop.jsx'
import { asset } from '../components/ui.jsx'

// Timeline from Figma motion data: 5.6s. Mark spins 180°, "Adsync" types in per character
// (590ms start, 250ms stagger), then the tile slides right, shrinks and fades.
const DURATION = 5600

export default function Splash({ onDone }) {
  const fit = useFrameScale('fit')
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(onDone, reduce ? 600 : DURATION)
    const key = (e) => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') onDone() }
    window.addEventListener('keydown', key)
    return () => { clearTimeout(t); window.removeEventListener('keydown', key) }
  }, [onDone])

  return (
    <>
      <Backdrop variant="splash" />
      <div className="splash" onClick={onDone} role="img" aria-label="Adsync">
        <div className="splash__stage" style={{ '--fit': Math.max(fit, 0.42) }}>
          <div className="splash__word" aria-hidden="true">
            {'Adsync'.split('').map((c, i) => (
              <span key={i} style={{ animationDelay: `${590 + i * 250}ms` }}>{c}</span>
            ))}
          </div>
          <div className="splash__tile">
            <div className="splash__tile-bg" />
            <img className="splash__mark" alt="" src={asset('logo-mark')} width="75" height="75" />
          </div>
        </div>
      </div>
      <button type="button" className="splash__skip" onClick={onDone}>Skip intro</button>
    </>
  )
}
