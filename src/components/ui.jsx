import { useEffect, useId, useState } from 'react'

export const asset = (name) => `./assets/${name}.svg`

// Background waves inside the white card (Figma "Background waves", opacity .35)
const WAVES = [
  { src: 'wave-5', box: '85.6% -437.3% -16.11% 195.47%', img: '-121.38% -7.07%', blend: true },
  { src: 'wave-6', box: '80.69% -215.92% -11.49% -50%', img: '-154.62% -8.49%' },
  { src: 'wave-7', box: '74.32% -261.35% -6.37% -1.52%', img: '-169.46% -9.76%' },
  { src: 'wave-8', box: '80.63% -517.8% -11.14% 275.97%', img: '-174.21% -10.14%' },
]
const WELCOME_WAVES = [
  { src: 'welcome-wave-5', box: '85.6% -437.3% -16.11% 195.47%', img: '-99.57% -14.8%', blend: true },
  { src: 'welcome-wave-6', box: '80.69% -215.92% -11.49% -50%', img: '-126.84% -17.77%' },
  { src: 'welcome-wave-7', box: '74.32% -261.35% -6.37% -1.52%', img: '-139.01% -20.45%' },
  { src: 'welcome-wave-8', box: '80.63% -517.8% -11.14% 275.97%', img: '-142.91% -21.24%' },
]

export function Waves({ welcome = false }) {
  const list = welcome ? WELCOME_WAVES : WAVES
  return (
    <div className="card__waves" aria-hidden="true">
      {list.map((w) => (
        <div key={w.src} className={w.blend ? 'soft-light' : ''} style={{ inset: w.box }}>
          <img alt="" src={asset(w.src)} style={{ inset: w.img, width: 'calc(100% - 2 * ' + w.img.split(' ')[1] + ')', height: 'calc(100% - 2 * ' + w.img.split(' ')[0] + ')' }} />
        </div>
      ))}
    </div>
  )
}

export function Brand() {
  return <div className="brand">ADSYNC</div>
}

export function StartOver({ onClick }) {
  return (
    <button type="button" className="start-over" onClick={onClick}>
      Start over
      <img alt="" src={asset('icon-arrow-start-over')} width="18" height="18" className="flip-x" />
    </button>
  )
}

// Remembers the step shown just before, so only the bars that changed animate.
let lastStep = 0
let lastUnmount = -Infinity

export function Progress({ step, label, of = 5 }) {
  const [from] = useState(() => (performance.now() - lastUnmount < 1000 ? lastStep : 0))
  useEffect(() => {
    lastStep = step
    return () => { lastUnmount = performance.now() }
  }, [step])
  const cls = (n) => {
    if (n <= step) return n > from ? ' is-done is-filling' : ' is-done'
    return n <= from ? ' is-emptying' : ''
  }
  return (
    <div className="progress">
      <div className="progress__bars" role="progressbar" aria-valuemin={1} aria-valuemax={of} aria-valuenow={step} aria-label={`Step ${step} of ${of}`}>
        {Array.from({ length: of }, (_, i) => i + 1).map((n) => (
          <span
            key={n}
            className={`progress__bar${cls(n)}${n === step ? ' is-current' : ''}`}
            style={{ '--i': n > from ? n - from - 1 : from - n }}
          />
        ))}
      </div>
      <p className="progress__label">Step {step} of {of} · {label}</p>
    </div>
  )
}

export function BackButton({ onClick }) {
  return (
    <button type="button" className="btn btn--back" onClick={onClick}>
      <img alt="" src={asset('icon-arrow-back')} width="18" height="18" className="flip-x" />
      Back
    </button>
  )
}

// Eye icon for the password show / hide button (crossed out while the password is visible)
const EyeIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
)

// Labeled text input with inline validation
export function Field({ label, optional, error, pill, children, hint, compact, ...input }) {
  const id = useId()
  const errId = `${id}-err`
  const [shown, setShown] = useState(false) // password fields only
  return (
    <div className={`field${compact ? ' field--compact' : ''}`}>
      <label className={`label${pill ? ' label--bold' : ''}`} htmlFor={id}>
        {label}{optional && <span className="opt"> (optional)</span>}
      </label>
      {input.type === 'password' ? (
        <div className="pw-wrap">
          <input
            id={id}
            className={`input${pill ? ' input--pill' : ''}`}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errId : undefined}
            {...input}
            type={shown ? 'text' : 'password'}
          />
          <button
            type="button" className="pw-toggle" onClick={() => setShown((v) => !v)}
            aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={shown} aria-controls={id}
          >
            <EyeIcon off={shown} />
          </button>
        </div>
      ) : (
        <input
          id={id}
          className={`input${pill ? ' input--pill' : ''}`}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errId : undefined}
          {...input}
        />
      )}
      {hint}
      {error && <p className="error" id={errId}>{error}</p>}
    </div>
  )
}

// Group of selectable chips (single or multi select)
export function ChipGroup({ label, sub, options, value, onChange, multi, grid, pill, error, extra }) {
  const id = useId()
  const isOn = (o) => (multi ? value.includes(o) : value === o)
  const toggle = (o) => {
    if (multi) onChange(isOn(o) ? value.filter((v) => v !== o) : [...value, o])
    else onChange(o)
  }
  return (
    <div className="field" role="group" aria-labelledby={id}>
      <div className={`label${pill ? ' label--bold' : ''}`} id={id}>
        {label}{sub && <span className="opt"> {sub}</span>}
      </div>
      <div className={`chips${grid ? ' chips--grid' : ''}`} aria-invalid={error ? 'true' : undefined}>
        {options.map((o) => (
          <button key={o} type="button" className={`chip${pill ? ' chip--pill' : ''}`} aria-pressed={isOn(o)} onClick={() => toggle(o)}>
            {o}
          </button>
        ))}
        {extra}
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

export function Switch({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)}>
      <img alt="" src={asset(checked ? 'toggle-on' : 'toggle-off')} width="44" height="26" />
    </button>
  )
}

export function ToggleRow({ title, desc, checked, onChange }) {
  return (
    <div className="toggle-row">
      <div>
        <div className="toggle-row__title">{title}</div>
        <div className="toggle-row__desc">{desc}</div>
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  )
}

export function Select({ label, value, onChange, options }) {
  const id = useId()
  return (
    <div className="field field--compact">
      <label className="label label--bold" htmlFor={id} style={{ fontSize: 15, padding: '14px 0 8px' }}>{label}</label>
      <div className="select-wrap">
        <select id={id} className="input input--pill" value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <img alt="" src={asset('icon-chevron-down')} width="18" height="18" />
      </div>
    </div>
  )
}
