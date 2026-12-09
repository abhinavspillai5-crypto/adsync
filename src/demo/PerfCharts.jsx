import { useId, useMemo, useRef, useState } from 'react'
import { CAMPAIGNS, client, inr, num } from './data.js'
import { METRICS, series } from './series.js'

// Spend / reach / conversions over time, for one campaign or two side by side.
// Plain SVG (no chart library). Sample data only; hover or use the arrow keys to read a week.
const COLORS = ['#7c5cf5', '#ff7a1a']
const fmt = (kind, v) => (kind === 'inr' ? inr(v) : num(v))
const W = 960, H = 290, PAD = { l: 64, r: 20, t: 16, b: 34 }

function Chart({ lines, labels, kind, label }) {
  const uid = useId().replace(/:/g, '')
  const box = useRef(null)
  const [at, setAt] = useState(null)
  const max = Math.max(1, ...lines.flatMap((l) => l.values))
  const top = (() => { const p = 10 ** Math.floor(Math.log10(max)); return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= max) })()
  const x = (i) => PAD.l + (i * (W - PAD.l - PAD.r)) / (labels.length - 1)
  const y = (v) => PAD.t + (1 - v / top) * (H - PAD.t - PAD.b)
  const path = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * top)
  const move = (e) => {
    const r = box.current.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    setAt(Math.max(0, Math.min(labels.length - 1, Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (labels.length - 1)))))
  }
  const key = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setAt((a) => Math.min(labels.length - 1, (a ?? -1) + 1)) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setAt((a) => Math.max(0, (a ?? labels.length) - 1)) }
    else if (e.key === 'Escape') setAt(null)
  }
  const summary = lines.map((l) => `${l.name}: ${fmt(kind, l.values.reduce((a, b) => a + b, 0))} total`).join('; ')
  return (
    <div className="pc" ref={box} onPointerMove={move} onPointerLeave={() => setAt(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} by week. ${summary}`} tabIndex={0} onKeyDown={key} onBlur={() => setAt(null)}>
        <defs>
          {lines.map((l, i) => (
            <linearGradient key={i} id={`${uid}g${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={l.color} stopOpacity=".28" /><stop offset="1" stopColor={l.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="pc-grid" />
            <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="pc-tick">{fmt(kind, Math.round(t))}</text>
          </g>
        ))}
        {labels.map((l, i) => (i % 1 === 0 ? <text key={l} x={x(i)} y={H - 8} textAnchor="middle" className="pc-tick">{l}</text> : null))}
        {lines.length === 1 && <path d={`${path(lines[0].values)} L${x(labels.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#${uid}g0)`} />}
        {lines.map((l, i) => <path key={i} d={path(l.values)} fill="none" stroke={l.color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="pc-line" style={{ '--len': 1200 }} />)}
        {at !== null && (
          <g>
            <line x1={x(at)} x2={x(at)} y1={PAD.t} y2={H - PAD.b} className="pc-cursor" />
            {lines.map((l, i) => <circle key={i} cx={x(at)} cy={y(l.values[at])} r="5" fill="#fff" stroke={l.color} strokeWidth="2.6" />)}
          </g>
        )}
      </svg>
      {at !== null && (
        <div className="pc-tip" style={{ left: `${(x(at) / W) * 100}%` }} role="status">
          <b>Week of {labels[at]}</b>
          {lines.map((l) => <span key={l.name}><i style={{ background: l.color }} />{l.name}: <b>{fmt(kind, l.values[at])}</b></span>)}
        </div>
      )}
    </div>
  )
}

function MetricTabs({ value, onChange }) {
  return (
    <div className="dp-tabs" role="tablist" aria-label="Metric">
      {METRICS.map((m) => <button key={m.key} role="tab" aria-selected={value === m.key} className={value === m.key ? 'is-on' : ''} onClick={() => onChange(m.key)}>{m.label}</button>)}
    </div>
  )
}

export function CampaignPerformance({ c }) {
  const [m, setM] = useState('spend')
  const data = useMemo(() => series(c), [c])
  const meta = METRICS.find((x) => x.key === m)
  if (!c.spend) return <div className="pg-card pc-card"><h2>Performance</h2><p className="dp-muted">No data yet. This campaign hasn’t started.</p></div>
  return (
    <div className="pg-card pc-card">
      <div className="pc-head"><h2>Performance over time</h2><MetricTabs value={m} onChange={setM} /></div>
      <Chart lines={[{ name: c.channel, color: COLORS[0], values: data.map((d) => d[m]) }]} labels={data.map((d) => d.label)} kind={meta.fmt} label={meta.label} />
      <p className="dp-muted pc-note">Weekly {meta.label.toLowerCase()} · sample data</p>
    </div>
  )
}

const label = (c) => `${c.name} · ${c.channel}`
const ROWS = [
  ['Spend', (c) => inr(c.spend), (c) => -c.spend],
  ['Reach', (c) => num(c.reach), (c) => c.reach],
  ['Conversions', (c) => num(c.conversions), (c) => c.conversions],
  ['Cost per conversion', (c) => (c.conversions ? inr(Math.round(c.spend / c.conversions)) : '—'), (c) => (c.conversions ? -c.spend / c.conversions : -Infinity)],
  ['CTR', (c) => `${c.ctr}%`, (c) => c.ctr],
  ['ROAS', (c) => `${c.roas}×`, (c) => c.roas],
]
export function CompareCampaigns() {
  const started = CAMPAIGNS.filter((c) => c.spend > 0)
  const [a, setA] = useState(started[0].id)
  const [b, setB] = useState(started[4]?.id || started[1].id)
  const [m, setM] = useState('conversions')
  const ca = CAMPAIGNS.find((c) => c.id === a), cb = CAMPAIGNS.find((c) => c.id === b)
  const meta = METRICS.find((x) => x.key === m)
  const sa = useMemo(() => series(ca), [ca]), sb = useMemo(() => series(cb), [cb])
  const pick = (value, set, other) => (
    <select value={value} onChange={(e) => set(e.target.value)} aria-label="Campaign">
      {started.map((c) => <option key={c.id} value={c.id} disabled={c.id === other}>{label(c)} — {client(c.client).name}</option>)}
    </select>
  )
  return (
    <div className="dp-card pc-card">
      <div className="dp-card__head"><h2>Compare campaigns</h2><MetricTabs value={m} onChange={setM} /></div>
      <div className="pc-picks">
        <label><i style={{ background: COLORS[0] }} />{pick(a, setA, b)}</label>
        <span aria-hidden="true">vs</span>
        <label><i style={{ background: COLORS[1] }} />{pick(b, setB, a)}</label>
      </div>
      <Chart lines={[{ name: label(ca), color: COLORS[0], values: sa.map((d) => d[m]) }, { name: label(cb), color: COLORS[1], values: sb.map((d) => d[m]) }]}
        labels={sa.map((d) => d.label)} kind={meta.fmt} label={meta.label} />
      <table className="pc-table">
        <thead><tr><th scope="col">Metric</th><th scope="col">{label(ca)}</th><th scope="col">{label(cb)}</th></tr></thead>
        <tbody>
          {ROWS.map(([name, f, score]) => {
            const win = score(ca) === score(cb) ? 0 : score(ca) > score(cb) ? 1 : 2
            return (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td className={win === 1 ? 'is-win' : ''}>{f(ca)}{win === 1 && <span className="sr-only"> (better)</span>}</td>
                <td className={win === 2 ? 'is-win' : ''}>{f(cb)}{win === 2 && <span className="sr-only"> (better)</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="dp-muted pc-note">Highlighted = better on that metric (lower spend and cost per conversion count as better). Sample data.</p>
    </div>
  )
}
