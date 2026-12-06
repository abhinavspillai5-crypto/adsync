import { useEffect, useState } from 'react'

const A = (name) => `./assets/${name}.svg`

// Scale factor so the 1440×1024 Figma frame covers (or fits) the viewport.
export function useFrameScale(mode = 'cover') {
  const calc = () => {
    const sx = window.innerWidth / 1440
    const sy = window.innerHeight / 1024
    return mode === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy)
  }
  const [s, setS] = useState(calc)
  useEffect(() => {
    const on = () => setS(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return s
}

// A blurred glow ellipse: outer box from Figma, image overflowing by the blur margin.
// `liquid liquid--N` gives each glow its own slow drift and morph (styles/liquid.css).
function Glow({ src, box, inset, blend, n }) {
  return (
    <div className={`abs liquid liquid--${n}${blend ? ' soft-light' : ''}`} style={box}>
      <img alt="" src={A(src)} className="abs liquid__blob" style={{ inset, maxWidth: 'none', width: 'auto', height: 'auto' }} />
    </div>
  )
}

// Glow geometry shared by every onboarding frame (Figma "Decorative background glows").
const STEP_GLOWS = [
  { src: 'glow-4', box: { left: 389, top: -260, width: 1121, height: 1068 }, inset: '-29.13% -27.75%', blend: true },
  { src: 'glow-3', box: { left: -416, top: -432, width: 1200, height: 1078 }, inset: '-37.11% -33.33%' },
  { src: 'glow-2', box: { left: -257, top: -655, width: 1190, height: 1122 }, inset: '-40.67% -38.34%' },
  { src: 'glow-1', box: { left: 653, top: -434, width: 1121, height: 1068 }, inset: '-41.81% -39.83%' },
]

const SPLASH_GLOWS = [
  { src: 'glow-4', box: { left: 594, top: -11, width: 1121, height: 1068 }, inset: '-29.13% -27.75%', blend: true },
  { src: 'glow-3', box: { left: -381, top: 232, width: 1200, height: 1078 }, inset: '-37.11% -33.33%' },
  { src: 'glow-2', box: { left: -124, top: -610, width: 1190, height: 1122 }, inset: '-40.67% -38.34%' },
  { src: 'glow-1', box: { left: 858, top: -185, width: 1121, height: 1068 }, inset: '-41.81% -39.83%' },
]

function Stars({ src = 'stars', blend = true }) {
  // Figma: 1433-wide frame, group inset -4.12% -25.6% -65.71% -25.14%
  return (
    <div className={`abs${blend ? ' soft-light' : ''}`} style={{ left: -360.3, top: -42.2, width: 2160, height: 1739 }}>
      <img alt="" src={A(src)} className="fill" />
    </div>
  )
}

function Shape({ src, left, top, size }) {
  return (
    <div className="abs rot90" style={{ left, top, width: size, height: size }}>
      <img alt="" src={A(src)} className="fill" />
    </div>
  )
}

export default function Backdrop({ variant = 'steps' }) {
  const s = useFrameScale('cover')
  return (
    <div className={`backdrop backdrop--${variant}`} aria-hidden="true">
      <div className="frame" style={{ '--cover': s }}>
        {variant === 'splash' ? (
          <>
            <Glow {...SPLASH_GLOWS[0]} n={1} />
            <Glow {...SPLASH_GLOWS[1]} n={2} />
            <div className="abs soft-light" style={{ left: -410, top: -445, width: 1026, height: 1026 }}>
              <img alt="" src={A('splash-group-1')} className="abs" style={{ inset: '-3.36%', width: '106.72%', height: '106.72%', maxWidth: 'none' }} />
            </div>
            <div className="abs soft-light" style={{ left: 555 + (1336 - 1026) / 2, top: 359 + (1336 - 1026) / 2, width: 1026, height: 1026, transform: 'rotate(22deg)' }}>
              <img alt="" src={A('splash-group-2')} className="abs" style={{ inset: '-3.36%', width: '106.72%', height: '106.72%', maxWidth: 'none' }} />
            </div>
            <Glow {...SPLASH_GLOWS[2]} n={3} />
            <Glow {...SPLASH_GLOWS[3]} n={4} />
            <Stars src="splash-stars" blend={false} />
          </>
        ) : (
          <>
            {STEP_GLOWS.map((g, i) => <Glow key={g.src} {...g} n={i + 1} />)}
            {variant === 'welcome' ? (
              <>
                <Shape src="welcome-shape" left={939} top={687} size={600} />
                <Shape src="welcome-shape" left={446} top={-300} size={600} />
                <Stars src="welcome-stars" />
              </>
            ) : (
              <>
                <Shape src="shape" left={-111} top={-280} size={839} />
                <Shape src="shape" left={808} top={308} size={839} />
                <Stars />
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
