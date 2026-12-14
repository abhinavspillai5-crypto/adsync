import { useId } from 'react'

// Original poster / cover artwork for the sample brands, drawn as layered SVG (gradient field, glow,
// grain, a hero illustration, headline, sub-line and a call-to-action pill). It is used as the cover
// on Assets and on the campaign page. No stock images or real brands: everything here is invented.
// `ratio` picks the frame: 'card' (16:10) or 'wide' (a cover banner).

const BRANDS = {
  monsoon: { a: '#ffa63d', b: '#ff4f6d', c: '#7a1d3a', ink: '#fff', accent: '#ffe27a', art: 'umbrella', cta: 'Shop now' },
  lumen: { a: '#efe4ff', b: '#ffc9e6', c: '#9b7bd8', ink: '#3a2a6b', accent: '#ffffff', art: 'bottle', cta: 'Discover' },
  kite: { a: '#2b2f9e', b: '#6a4df0', c: '#10123a', ink: '#fff', accent: '#6ff2b2', art: 'phone', cta: 'Install' },
  saffron: { a: '#ffb02e', b: '#e8502f', c: '#7a1f12', ink: '#fff', accent: '#fff2c4', art: 'bowl', cta: 'Order now' },
  northwind: { a: '#37c6c0', b: '#2563c9', c: '#0b2a5e', ink: '#fff', accent: '#ffe9a8', art: 'peaks', cta: 'Book now' },
  brewhaus: { a: '#a8693f', b: '#3d2314', c: '#1d0f08', ink: '#fff', accent: '#ffd9a6', art: 'cup', cta: 'Visit us' },
}

function Art({ kind, uid, b }) {
  switch (kind) {
    case 'umbrella':
      return (
        <g>
          <ellipse cx="0" cy="88" rx="62" ry="9" fill="#000" opacity=".18" />
          <g fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2"><ellipse cx="0" cy="88" rx="38" ry="5" /><ellipse cx="0" cy="88" rx="56" ry="8" strokeOpacity=".3" /></g>
          <path d="M2 -6v78a14 14 0 0 1-28 0" fill="none" stroke="#2a1420" strokeWidth="7" strokeLinecap="round" />
          <path d="M-86 -2a86 86 0 0 1 172 0q-14 -14 -28.7 0q-14.3 -14 -28.6 0q-14.3 -14 -28.7 0q-14.3 -14 -28.6 0q-14.3 -14 -28.7 0q-14.3 -14 -28.7 0z" transform="translate(0 0)" fill={`url(#${uid}-um)`} />
          <path d="M0 -84v82M-30 -78q-8 36 -28 76M30 -78q8 36 28 76" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2.5" />
          <path d="M-30 -78q-8 36 -28 76q14 -14 28.6 0q-4 -34 4 -72z M30 -78q8 36 28 76q-14 -14 -28.6 0q4 -34 -4 -72z" fill="#fff" opacity=".9" />
          <path d="M-70 -45a86 86 0 0 1 60 -38" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
          <circle cx="0" cy="-88" r="4.5" fill="#2a1420" />
          {[[-92, 20], [-70, 46], [86, 12], [72, 52], [100, -34], [-100, -40]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y}q5 8 0 12q-5 -4 0 -12z`} fill="#fff" opacity=".8" />
          ))}
        </g>
      )
    case 'bottle':
      return (
        <g>
          <ellipse cx="0" cy="92" rx="50" ry="8" fill="#5a3b9a" opacity=".22" />
          <rect x="-32" y="-14" width="64" height="104" rx="18" fill={`url(#${uid}-gl)`} />
          <rect x="-32" y="-14" width="64" height="104" rx="18" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
          <rect x="-22" y="30" width="44" height="46" rx="7" fill="#fff" opacity=".92" />
          <rect x="-15" y="40" width="30" height="5" rx="2.5" fill="#9b7bd8" /><rect x="-15" y="51" width="22" height="3.5" rx="1.7" fill="#c9b6f0" /><rect x="-15" y="59" width="26" height="3.5" rx="1.7" fill="#c9b6f0" />
          <path d="M-24 -4v70" stroke="#fff" strokeOpacity=".75" strokeWidth="5" strokeLinecap="round" />
          <rect x="-13" y="-30" width="26" height="18" rx="4" fill="#2a1f4d" />
          <path d="M-9 -30c0 -22 18 -22 18 -44a9 9 0 0 0 -18 0z" fill="#2a1f4d" transform="translate(0 0) scale(1 .8) translate(0 -18)" />
          <path d="M0 -72v-12" stroke="#2a1f4d" strokeWidth="9" strokeLinecap="round" />
          <path d="M0 8c10 14 14 22 14 30a14 14 0 0 1 -28 0c0 -8 4 -16 14 -30z" fill="#ffd36b" opacity=".85" transform="translate(0 -8) scale(.55)" />
          {[[-70, -50, 9], [74, -20, 6], [-62, 30, 5], [66, 50, 8]].map(([x, y, r], i) => (
            <path key={i} d={`M${x} ${y - r}q1 ${r - 1} ${r} ${r}q-${r - 1} 1 -${r} ${r}q-1 -${r - 1} -${r} -${r}q${r - 1} -1 ${r} -${r}z`} fill="#fff" />
          ))}
        </g>
      )
    case 'phone':
      return (
        <g>
          <g transform="rotate(-14 40 -50)"><path d="M-6 -86l26 24-26 40-26-40z" fill={b.accent} /><path d="M-6 -86l26 24h-52z" fill="#fff" opacity=".35" /><path d="M-6 -86v64" stroke="#10123a" strokeOpacity=".25" strokeWidth="2" /><path d="M-6 -22c-6 18 6 26 -4 44s-8 14 -2 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="2 5" strokeLinecap="round" transform="translate(0 0)" /></g>
          <ellipse cx="0" cy="96" rx="52" ry="7" fill="#000" opacity=".3" />
          <rect x="-46" y="-30" width="92" height="126" rx="16" fill="#0e1030" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
          <rect x="-40" y="-22" width="80" height="110" rx="11" fill={`url(#${uid}-sc)`} />
          <rect x="-12" y="-27" width="24" height="3.5" rx="1.7" fill="#fff" opacity=".4" />
          <text x="-32" y="-2" fontSize="8" fontWeight="600" fill="#fff" opacity=".7" style={{ fontFamily: 'var(--font)' }}>Portfolio</text>
          <text x="-32" y="16" fontSize="15" fontWeight="800" fill="#fff" style={{ fontFamily: 'var(--font)' }}>₹1,24,500</text>
          <path d="M-32 54l14-12 12 8 14-20 14 10 14-18" fill="none" stroke={b.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-32 54l14-12 12 8 14-20 14 10 14-18V76h-68z" fill={b.accent} opacity=".16" />
          <rect x="-32" y="70" width="64" height="12" rx="6" fill="#fff" opacity=".92" /><text x="0" y="79" fontSize="7" fontWeight="700" textAnchor="middle" fill="#2b2f9e" style={{ fontFamily: 'var(--font)' }}>Invest</text>
          {[[-78, 10, 14], [76, 38, 10], [70, -50, 7]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={b.accent} opacity=".85" />)}
        </g>
      )
    case 'bowl':
      return (
        <g>
          <ellipse cx="0" cy="90" rx="70" ry="9" fill="#000" opacity=".22" />
          <g fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="4" strokeLinecap="round"><path d="M-22 -22c-10 -14 10 -22 0 -40s8 -20 0 -34" /><path d="M6 -26c-10 -14 10 -22 0 -40s8 -20 0 -34" /><path d="M32 -20c-10 -14 10 -22 0 -40s8 -20 0 -34" /></g>
          <path d="M-84 12h168a84 84 0 0 1 -168 0z" fill={`url(#${uid}-bw)`} />
          <ellipse cx="0" cy="12" rx="84" ry="14" fill="#7a1f12" /><ellipse cx="0" cy="12" rx="76" ry="10" fill="#f58a1f" />
          <ellipse cx="-24" cy="10" rx="20" ry="5" fill="#ffd36b" opacity=".85" /><ellipse cx="22" cy="14" rx="16" ry="4.5" fill="#ffe9a8" opacity=".8" />
          {[[-44, 12], [4, 8], [40, 11], [-8, 17], [58, 15]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.2" fill={i % 2 ? '#c2351a' : '#fff2c4'} />)}
          <path d="M-70 38q70 42 140 0" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
          <path d="M52 -10l44 -34M60 -4l44 -34" stroke="#3a1a0e" strokeWidth="4" strokeLinecap="round" />
        </g>
      )
    case 'peaks':
      return (
        <g>
          <circle cx="42" cy="-52" r="30" fill={b.accent} opacity=".95" /><circle cx="42" cy="-52" r="44" fill={b.accent} opacity=".2" />
          <path d="M-100 80l56 -118 36 56 28 -40 80 102z" fill="#0b2a5e" opacity=".55" />
          <path d="M-100 80l60 -92 30 44 36 -76 74 124z" fill={`url(#${uid}-mt)`} />
          <path d="M-8 -20l-14 22 14 -6 10 8z M56 -48l-9 20 9 -5 8 6z" fill="#fff" opacity=".9" />
          <path d="M-100 80h200v18h-200z" fill="#0b2a5e" opacity=".5" />
          <path d="M-86 -62c30 -40 80 -52 120 -34" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="1 7" strokeLinecap="round" />
          <path d="M44 -96l32 -14 -14 36 -8 -12 -22 -6z" fill="#fff" transform="rotate(14 54 -92)" />
        </g>
      )
    default:
      return (
        <g>
          <ellipse cx="0" cy="92" rx="76" ry="9" fill="#000" opacity=".3" />
          <ellipse cx="0" cy="82" rx="74" ry="12" fill="#f4e6d6" /><ellipse cx="0" cy="80" rx="58" ry="8" fill="#dcc3a6" />
          <path d="M-50 -4h100l-8 70a30 14 0 0 1 -84 0z" fill="#fff" /><path d="M-50 -4h100l-3 24h-94z" fill="#e9d7c3" />
          <ellipse cx="0" cy="-4" rx="50" ry="10" fill="#3a1d10" /><ellipse cx="-12" cy="-6" rx="22" ry="3.5" fill="#8a5434" opacity=".8" />
          <path d="M50 8h10a20 20 0 0 1 0 40h-14" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
          <path d="M-36 6v50" stroke="#fff" strokeOpacity=".9" strokeWidth="5" strokeLinecap="round" />
          <g fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round"><path d="M-18 -18c-10 -14 10 -22 0 -40" /><path d="M10 -20c-10 -14 10 -22 0 -40" /></g>
          {[[-82, 40, 20], [84, 22, -30], [-70, -30, 50], [92, -34, 80]].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="9" ry="6" fill="#3a1d10" /><path d="M-8 0q8 -4 16 0" stroke="#8a5434" strokeWidth="1.5" fill="none" /></g>
          ))}
        </g>
      )
  }
}

export default function Poster({ brand = 'monsoon', title, lines, sub, tag, cta, play = false, ratio = 'card', label, className = '', thumb = false }) {
  const uid = useId().replace(/:/g, '')
  const b = BRANDS[brand] || BRANDS.monsoon
  const H = 200
  const s = ratio === 'wide' ? 1.24 : 1
  const W = ratio === 'wide' ? 1100 : 320
  const HH = H * s
  const head = lines || [title || 'Campaign']
  const font = { fontFamily: 'var(--font)' }
  const tx = 24 * s
  const artX = W - (ratio === 'wide' ? 150 : 84) * s
  const cta_ = cta || b.cta
  return (
    <svg className={`poster no-dark ${className}`} viewBox={`0 0 ${W} ${HH}`} preserveAspectRatio={ratio === 'wide' ? 'xMinYMid slice' : 'xMidYMid slice'} role="img" aria-label={label || `${head.join(' ')} poster`}>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={b.a} /><stop offset="1" stopColor={b.b} /></linearGradient>
        <radialGradient id={`${uid}-gw`} cx=".78" cy=".45" r=".55"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${uid}-vg`} cx=".5" cy=".5" r=".8"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor={b.c} stopOpacity=".45" /></radialGradient>
        <linearGradient id={`${uid}-um`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff5a4d" /><stop offset="1" stopColor="#b3122f" /></linearGradient>
        <linearGradient id={`${uid}-gl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".5" stopColor="#ffd9ec" stopOpacity=".85" /><stop offset="1" stopColor="#c7a6f5" stopOpacity=".9" /></linearGradient>
        <linearGradient id={`${uid}-sc`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3fe0" /><stop offset="1" stopColor="#1b1c6b" /></linearGradient>
        <linearGradient id={`${uid}-bw`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff7e6" /><stop offset="1" stopColor="#f0cf9a" /></linearGradient>
        <linearGradient id={`${uid}-mt`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b8cff" /><stop offset="1" stopColor="#1c3f9e" /></linearGradient>
        <filter id={`${uid}-gr`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .55 0" /></filter>
        <filter id={`${uid}-sh`} x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity=".28" /></filter>
      </defs>
      <rect width={W} height={HH} fill={`url(#${uid}-bg)`} />
      <rect width={W} height={HH} fill={`url(#${uid}-gw)`} />
      {brand === 'monsoon' && <g stroke="#fff" strokeOpacity=".28" strokeWidth="1.6" strokeLinecap="round">{Array.from({ length: 34 }, (_, i) => { const x = (i * 53) % W, y = (i * 37) % (H * 1.25); return <path key={i} d={`M${x} ${y}l-6 16`} /> })}</g>}
      {brand === 'northwind' && <g fill="#fff" fillOpacity=".5">{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 61) % W} cy={(i * 23) % 80} r={0.8 + (i % 3) * 0.6} />)}</g>}
      {brand === 'lumen' && <g fill="#fff" fillOpacity=".5">{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i * 59) % W} cy={(i * 41) % 200} r={3 + (i % 4) * 3} />)}</g>}
      {brand === 'kite' && <g fill="#fff" fillOpacity=".1">{Array.from({ length: 12 }, (_, i) => { const x = (i * 71) % W, y = (i * 43) % 200; return <path key={i} d={`M${x} ${y - 9}l9 9-9 9-9-9z`} /> })}</g>}
      <rect width={W} height={HH} fill={`url(#${uid}-vg)`} />
      <g transform={`translate(${artX} ${100 * s}) scale(${s * (ratio === 'wide' ? 0.95 : 0.72)})`} filter={`url(#${uid}-sh)`}><Art kind={b.art} uid={uid} b={b} /></g>
      {tag && (
        <g transform={`translate(${tx} ${22 * s})`}>
          <rect width={tag.length * 6.2 * s + 18 * s} height={17 * s} rx={8.5 * s} fill="#fff" fillOpacity=".22" stroke="#fff" strokeOpacity=".5" />
          <text x={9 * s} y={12 * s} fontSize={9 * s} fontWeight="700" letterSpacing={0.8 * s} fill={b.ink} style={font}>{tag.toUpperCase()}</text>
        </g>
      )}
      {head.map((t, i) => (
        <text key={i} x={tx} y={(tag ? 70 : 64) * s + i * 27 * s} fontSize={25 * s} fontWeight="800" letterSpacing={-0.5 * s} fill={b.ink} style={font}>{t}</text>
      ))}
      {sub && <text x={tx} y={((tag ? 70 : 64) + head.length * 27 + 2) * s} fontSize={10.5 * s} fontWeight="600" fill={b.ink} fillOpacity=".85" style={font}>{sub}</text>}
      {!thumb && <g transform={`translate(${tx} ${160 * s})`}>
        <rect width={(cta_.length * 6.4 + 26) * s} height={22 * s} rx={11 * s} fill={brand === 'lumen' ? '#3a2a6b' : '#fff'} />
        <text x={13 * s} y={14.8 * s} fontSize={9.5 * s} fontWeight="800" fill={brand === 'lumen' ? '#fff' : b.c} style={font}>{cta_} →</text>
      </g>}
      <rect width={W} height={HH} filter={`url(#${uid}-gr)`} opacity=".22" style={{ mixBlendMode: 'overlay' }} />
      {play && (
        <g transform={`translate(${W / 2} ${HH / 2})`}>
          <circle r={22 * s} fill="#000" fillOpacity=".35" /><circle r={22 * s} fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="2" />
          <path d={`M${-6 * s} ${-9 * s}l${16 * s} ${9 * s}l${-16 * s} ${9 * s}z`} fill="#fff" />
        </g>
      )}
    </svg>
  )
}

// What each sample asset / campaign poster says. Copy is invented for the demo.
export const ASSET_POSTER = {
  as1: { brand: 'monsoon', tag: 'Hero banner', lines: ['Monsoon', 'Sale'], sub: 'Up to 40% off' },
  as2: { brand: 'monsoon', tag: 'Story', lines: ['Rain, but', 'make it chic'], sub: 'Swipe up to shop', cta: 'Swipe up' },
  as3: { brand: 'brewhaus', tag: 'Brand kit', lines: ['Brew. Pour.', 'Repeat.'], sub: 'Pattern kit', cta: 'View kit' },
  as4: { brand: 'lumen', tag: 'Lookbook', lines: ['Glow', 'Serum'], sub: 'Vitamin C · 30 ml · Vol. 1' },
  as5: { brand: 'kite', tag: 'Video · 15s', lines: ['Invest in', '2 taps'], sub: 'Kite · install the app', play: true },
  as6: { brand: 'saffron', tag: 'Reels', lines: ['Winter', 'Menu'], sub: 'Hot bowls from ₹249', play: true },
}
export const CAMPAIGN_POSTER = {
  'c-monsoon-ig': { brand: 'monsoon', tag: 'Instagram', lines: ['Monsoon', 'Launch'], sub: 'Up to 40% off · this week only' },
  'c-monsoon-yt': { brand: 'monsoon', tag: 'YouTube', lines: ['Monsoon', 'Launch'], sub: 'Watch the film', play: true, cta: 'Watch' },
  'c-monsoon-meta': { brand: 'monsoon', tag: 'Meta ads', lines: ['Monsoon', 'Launch'], sub: 'Rain-ready, shop the edit' },
  'c-festive': { brand: 'monsoon', tag: 'Reels', lines: ['Festive', 'is coming'], sub: 'A sneak peek, coming soon', cta: 'Remind me' },
  'c-lumen-glow': { brand: 'lumen', tag: 'Creators', lines: ['Glow', 'Serum'], sub: 'Real skin, real results' },
  'c-kite-search': { brand: 'kite', tag: 'Google Ads', lines: ['Invest in', '2 taps'], sub: 'Kite · free to install' },
  'c-northwind': { brand: 'northwind', tag: 'Meta ads', lines: ['Monsoon', 'Getaways'], sub: 'Northwind Travel · from ₹9,999' },
  'c-saffron': { brand: 'saffron', tag: 'Instagram', lines: ['Winter', 'Menu'], sub: 'Warm bowls, long evenings' },
}

// Real photographs for the covers that have one (AI-generated sample images, no real brands or people).
// Everything else keeps the drawn poster. `pos` is the focal point used when the frame crops the photo.
const MONSOON = { src: './assets/covers/monsoon-hero.jpg', pos: '50% 26%' }
const GLOW = { src: './assets/covers/glow-serum.jpg', pos: '50% 62%', wide: '50% 34%' }
export const COVER_PHOTO = { as1: MONSOON, 'c-monsoon-ig': MONSOON, as4: GLOW, 'c-lumen-glow': GLOW }
