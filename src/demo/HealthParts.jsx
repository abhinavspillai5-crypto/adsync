import { bandOf } from './health.js'

// Small ring with the score inside. Colour comes from the band; the number is always shown, so colour is never the only cue.
export function HealthDial({ score, size = 54 }) {
  const b = bandOf(score), r = size / 2 - 5, c = 2 * Math.PI * r
  return (
    <span className="hl-dial" style={{ width: size, height: size }} role="img" aria-label={`Health ${score} out of 100, ${b.key}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e8e8f0" strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={b.color} strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} className="hl-arc" />
      </svg>
      <b style={{ fontSize: Math.round(size * 0.29) }}>{score}</b>
    </span>
  )
}

export function HealthCard({ h }) {
  const total = h.us + h.them
  return (
    <div className="hl-card">
      <div className="hl-head">
        <HealthDial score={h.score} size={72} />
        <span><b>{h.band.key}</b><small>{total ? `${100 - h.score} points lost` : 'Nothing is pulling the score down'}</small></span>
      </div>
      {total > 0 && (
        <>
          <div className="hl-split" role="img" aria-label={`${h.us} points from our side, ${h.them} from the client's side`}>
            <span style={{ flex: h.us || 0.001 }} className="hl-us" /><span style={{ flex: h.them || 0.001 }} className="hl-them" />
          </div>
          <p className="hl-key"><i className="hl-us" /> Our side {h.us} <i className="hl-them" /> Client's side {h.them}</p>
        </>
      )}
      <ul className="hl-list">
        {h.reasons.map((r) => <li key={r.text}><span className={`hl-pt hl-pt--${r.side}`}>−{r.points}</span><span>{r.text}<small>{r.side === 'us' ? 'Ours to fix' : 'Waiting on the client'}</small></span></li>)}
      </ul>
      <p className="hl-next"><b>Next step</b> {h.next}</p>
    </div>
  )
}
