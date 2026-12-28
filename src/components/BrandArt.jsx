import { useDemo } from '../demo/store.jsx'
// Original artwork for the sample brands: a coloured field, a pattern that fits the brand and a
// white badge with a simple mark and the name. Used on campaign and asset cards instead of a flat
// colour block. Pure SVG: nothing to download, scales to any card.
const BRANDS = {
  monsoon: { name: 'Monsoon', a: '#ff9a3c', b: '#ff5e7a', ink: '#c2410c', pattern: 'rain', mark: 'umbrella' },
  lumen: { name: 'Lumen', a: '#8fb4ff', b: '#d5a6ff', ink: '#4a3fb8', pattern: 'dots', mark: 'drop' },
  saffron: { name: 'Saffron', a: '#ffb86b', b: '#ff7ab0', ink: '#b4306b', pattern: 'rings', mark: 'leaf' },
  kite: { name: 'Kite', a: '#7a8cff', b: '#b784ff', ink: '#3b2fa8', pattern: 'diamonds', mark: 'kite' },
  northwind: { name: 'Northwind', a: '#5fd0c0', b: '#5f9bff', ink: '#0d6b6b', pattern: 'waves', mark: 'compass' },
  brewhaus: { name: 'Brewhaus', a: '#d99a6c', b: '#8a5a3c', ink: '#5a3418', pattern: 'beans', mark: 'cup' },
}

export const PATTERNS = ['rain', 'dots', 'rings', 'diamonds', 'waves', 'beans']
export const MARKS = ['umbrella', 'drop', 'leaf', 'kite', 'compass', 'cup', 'star', 'bolt', 'heart', 'bag']
export const PRESET_KEYS = Object.keys(BRANDS)
export const presetLook = (key) => { const b = BRANDS[key] || BRANDS.monsoon; return { a: b.a, b: b.b, pattern: b.pattern, mark: b.mark, name: b.name } }
// The custom look saved on a client row (null when it has none, so the sample brand is used instead).
export const lookOf = (c) => (c ? cleanLook({ a: c.brand_a, b: c.brand_b, pattern: c.brand_pattern, mark: c.brand_mark, name: c.brand_label || c.name }) : null)
// A starting look made from the client's name, so a new client never borrows a sample brand. Edit it any time.
export function autoLook(name) {
  const n = String(name || '').trim()
  let h = 0
  for (const ch of n) h = (h * 31 + ch.codePointAt(0)) >>> 0
  const hex = (hue, sat, light) => {
    const a = (sat / 100) * Math.min(light / 100, 1 - light / 100)
    const f = (k) => { const t = (k + hue / 30) % 12; const c = light / 100 - a * Math.max(-1, Math.min(t - 3, 9 - t, 1)); return Math.round(c * 255).toString(16).padStart(2, '0') }
    return `#${f(0)}${f(8)}${f(4)}`
  }
  const hue = h % 360
  return { a: hex(hue, 78, 72), b: hex((hue + 40) % 360, 70, 62), pattern: PATTERNS[h % PATTERNS.length], mark: MARKS[(h >>> 4) % MARKS.length], name: n.slice(0, 24) }
}
export const isHex = (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)
// A look is valid only if every part is on the allowed lists; anything else is ignored (never rendered).
export const cleanLook = (l) => (l && isHex(l.a) && isHex(l.b) && PATTERNS.includes(l.pattern) && MARKS.includes(l.mark)
  ? { a: l.a, b: l.b, pattern: l.pattern, mark: l.mark, name: String(l.name || '').trim().slice(0, 24) } : null)
// The badge text colour: the second colour, darkened so it stays readable on the white badge.
function darken(hex, k = 0.5) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`
}

function Pattern({ kind }) {
  const W = '#fff'
  switch (kind) {
    case 'rain': return <g stroke={W} strokeOpacity=".4" strokeWidth="2" strokeLinecap="round">{Array.from({ length: 22 }, (_, i) => { const x = (i * 37) % 200, y = (i * 53) % 110; return <path key={i} d={`M${x} ${y}l-5 12`} /> })}</g>
    case 'dots': return <g fill={W} fillOpacity=".35">{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 41) % 200} cy={(i * 29) % 110} r={2 + (i % 4) * 2} />)}</g>
    case 'rings': return <g fill="none" stroke={W} strokeOpacity=".4" strokeWidth="2">{[[30, 25, 22], [170, 85, 28], [150, 15, 12], [20, 90, 14]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
    case 'diamonds': return <g fill={W} fillOpacity=".3">{Array.from({ length: 14 }, (_, i) => { const x = (i * 47) % 200, y = (i * 31) % 110, s = 6 + (i % 3) * 4; return <path key={i} d={`M${x} ${y - s}l${s} ${s}l${-s} ${s}l${-s} ${-s}z`} /> })}</g>
    case 'waves': return <g fill="none" stroke={W} strokeOpacity=".45" strokeWidth="2.2" strokeLinecap="round">{[18, 44, 70, 96].map((y, i) => <path key={i} d={`M-5 ${y}q12.5 -12 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0`} />)}</g>
    default: return <g fill={W} fillOpacity=".3">{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={(i * 43) % 200} cy={(i * 37) % 110} rx="7" ry="4.5" transform={`rotate(${i * 40} ${(i * 43) % 200} ${(i * 37) % 110})`} />)}</g>
  }
}

function Mark({ kind, ink }) {
  const p = { fill: 'none', stroke: ink, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }
  switch (kind) {
    case 'umbrella': return <g {...p}><path d="M-9 1a9 9 0 0 1 18 0z" /><path d="M0 1v8a2.4 2.4 0 0 1-4.8 0" /></g>
    case 'drop': return <g {...p}><path d="M0 -9c5 6 7 9 7 12a7 7 0 0 1-14 0c0-3 2-6 7-12z" /></g>
    case 'leaf': return <g {...p}><path d="M-8 7C-8 -4 0 -9 9 -9c0 9-5 17-14 17" /><path d="M-8 7l8-8" /></g>
    case 'kite': return <g {...p}><path d="M0 -10l8 7-8 12-8-12z" /><path d="M-8 -3h16" /></g>
    case 'compass': return <g {...p}><circle r="9" /><path d="M4 -4l-2 6-6 2 2-6z" /></g>
    case 'star': return <g {...p}><path d="M0 -10l3 6.5 7 .8-5.2 4.8 1.4 7L0 5.6-6.2 9.1l1.4-7L-10 -2.7l7-.8z" transform="scale(.85)" /></g>
    case 'bolt': return <g {...p}><path d="M2 -10l-9 12h7l-2 9 9-12h-7z" /></g>
    case 'heart': return <g {...p}><path d="M0 8C-10 1-9 -8-3 -7.5 -1.5 -7.3 0 -5.5 0 -5.5s1.5-1.8 3-2c6-.5 7 8.5-3 15.5z" /></g>
    case 'bag': return <g {...p}><path d="M-8 -4h16l-1.5 13h-13z" /><path d="M-4 -4a4 4 0 0 1 8 0" /></g>
    default: return <g {...p}><path d="M-8 -4h14v6a7 7 0 0 1-14 0z" /><path d="M6 -2h2a3 3 0 0 1 0 6h-2" /></g>
  }
}

export default function BrandArt({ brand = 'monsoon', className = '', name, look }) {
  // A custom look (from the database, or one chosen in the demo) wins over the built-in sample brand.
  const demoLook = useDemo()?.brandLooks?.[brand]
  const custom = cleanLook(look) || cleanLook(demoLook)
  const b = custom ? { ...custom, ink: darken(custom.b), name: custom.name } : (BRANDS[brand] || BRANDS.monsoon)
  const label = name || b.name || ''
  const w = label.length > 14 ? Math.max(100, 50 + label.length * 4.9) : 100 // the white pill grows with a long name
  const id = `ba-${String(brand).replace(/[^a-zA-Z0-9_-]/g, '')}${custom ? `-${custom.a.slice(1)}${custom.b.slice(1)}` : ''}`
  return (
    <svg className={`brand-art ${className}`} viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${label} brand artwork`} style={{ display: 'block', width: '100%', height: '100%' }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={b.a} /><stop offset="1" stopColor={b.b} /></linearGradient></defs>
      <rect width="200" height="110" fill={`url(#${id})`} />
      <Pattern kind={b.pattern} />
      <g transform="translate(100 55)">
        <rect x={-w / 2} y="-19" width={w} height="38" rx="19" fill="#fff" fillOpacity=".93" />
        <g transform={`translate(${19 - w / 2} 0)`}><Mark kind={b.mark} ink={b.ink} /></g>
        <text x={36 - w / 2} y="5" fontFamily="Urbanist, system-ui, sans-serif" fontWeight="800" fontSize={label.length > 14 ? 8.5 : label.length > 10 ? 10.5 : 13.5} fill={b.ink} letterSpacing="-.2">{label}</text>
      </g>
    </svg>
  )
}
