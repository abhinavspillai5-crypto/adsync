// ADSYNC illustration kit: the shared building blocks every onboarding scene is made from.
// One stage (a square measured in % of its width), one card style, one avatar style, one line
// style, one check. Scenes only arrange these, so all five read as one illustration system.
// Motion lives in styles/illustrations.css: elements enter in order of their `i` (stagger index),
// float gently when `float` is set, and lines/checks draw in.
import { asset } from '../ui.jsx'

const pct = (v) => (v == null ? undefined : `${v}%`)

// A positioned element on the stage. x / y / w / h are % of the stage; `i` orders the entrance;
// `from` gives a starting offset (in % of the stage) for scenes that assemble from scattered pieces.
export function El({ x, y, w, h, i = 0, float, from, className = '', children, style }) {
  return (
    <div
      className={`il-el ${className}`}
      style={{
        left: pct(x), top: pct(y), width: pct(w), height: pct(h), '--i': i,
        ...(from ? { '--fx': `${from[0]}cqw`, '--fy': `${from[1]}cqw` } : null),
        ...style,
      }}
    >
      <div className={`il-float${float ? ` il-float--${float}` : ''}`}>{children}</div>
    </div>
  )
}

// The one card style used everywhere.
export function Card({ className = '', children }) {
  return <div className={`il-card ${className}`}>{children}</div>
}

// A placeholder text line.
export const Bar = ({ w = 60, tone = '' }) => <span className={`il-bar${tone ? ` il-bar--${tone}` : ''}`} style={{ width: `${w}%` }} />

// Real text, clipped to one line, in the illustration's own small type scale.
export const Text = ({ children, size = 'md', muted }) => (
  <span className={`il-text il-text--${size}${muted ? ' il-text--muted' : ''}`}>{children}</span>
)

const TONES = ['violet', 'pink', 'blue', 'peach', 'ink']
export const toneOf = (n) => TONES[Math.abs(n) % TONES.length]

export function Avatar({ text, tone = 'violet', size = 12, ring }) {
  return (
    <span className={`il-avatar il-avatar--${tone}${ring ? ' il-avatar--ring' : ''}`} style={{ width: `${size}cqw`, height: `${size}cqw`, fontSize: `${size * 0.36}cqw` }}>
      {text}
    </span>
  )
}

// Small inline glyphs for things the asset set has no icon for. Same 1.7 stroke as the assets.
const GLYPHS = {
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="3" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /><circle cx="12" cy="15.5" r="1.2" /></>,
  mail: <><rect x="3.5" y="6" width="17" height="12.5" rx="3" /><path d="m4.5 7.5 7.5 5.5 7.5-5.5" /></>,
  megaphone: <><path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1Z" /><path d="M17 9.5a3.5 3.5 0 0 1 0 5" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M18 6l-1.6 1.6M7.6 16.4 6 18M18 18l-1.6-1.6M7.6 7.6 6 6" /></>,
  rocket: <><path d="M12 3c3 2 4.5 5.5 4.5 9.5L14 16h-4l-2.5-3.5C7.5 8.5 9 5 12 3Z" /><circle cx="12" cy="9.5" r="1.6" /><path d="M10 16l-1 4 3-1.5 3 1.5-1-4" /></>,
  chart: <><path d="M4 19.5h16" /><path d="M7 16v-4M11 16V8M15 16v-6M19 16V5.5" /></>,
}
export const Glyph = ({ name }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{GLYPHS[name]}</svg>
)

// Round icon chip: existing ADSYNC icon assets or a glyph, on the brand icon-chip gradient.
export function IconChip({ icon, glyph, size = 9 }) {
  return (
    <span className="il-chip" style={{ width: `${size}cqw`, height: `${size}cqw` }}>
      {icon ? <img alt="" src={asset(icon)} /> : <Glyph name={glyph} />}
    </span>
  )
}

export function Toggle({ on }) {
  return <span className={`il-toggle${on ? ' is-on' : ''}`}><span /></span>
}

export function Pill({ children, on }) {
  return <span className={`il-pill${on ? ' is-on' : ''}`}>{children}</span>
}

// The success mark: gradient disc with a check that draws in (i = when).
export function Check({ size = 12, i = 0, pulse }) {
  return (
    <span className={`il-check${pulse ? ' il-check--pulse' : ''}`} style={{ width: `${size}cqw`, height: `${size}cqw`, '--i': i }}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <path d="M10.5 18.75 15.75 24 25.5 13.5" pathLength="1" />
      </svg>
    </span>
  )
}

// Connection lines in stage coordinates (0–100). Each path draws in at its own `i`.
export function Links({ paths, dots = true }) {
  return (
    <svg className="il-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {paths.map((p, k) => (
        <g key={k} style={{ '--i': p.i ?? k }}>
          <path d={p.d} pathLength="1" />
        </g>
      ))}
      {dots && paths.map((p, k) => p.end && (
        <circle key={`d${k}`} cx={p.end[0]} cy={p.end[1]} r=".9" style={{ '--i': (p.i ?? k) + 2 }} />
      ))}
    </svg>
  )
}

// A decorative sparkle dot. Only a couple per scene.
export const Spark = ({ x, y, tone = 'violet', i = 0, s = 1.4 }) => (
  <span className={`il-spark il-spark--${tone}`} style={{ left: `${x}%`, top: `${y}%`, width: `${s}cqw`, height: `${s}cqw`, '--i': i }} />
)
