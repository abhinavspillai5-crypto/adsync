import { useState } from 'react'
import BrandArt, { MARKS, PATTERNS, PRESET_KEYS, cleanLook, isHex, presetLook } from './BrandArt.jsx'

// Pick a brand's look: two colours, a pattern, a mark and the name on the badge. Every choice comes from a fixed
// list (or a #rrggbb colour), so nothing arbitrary is ever drawn. onSave gets a validated look.
const LABEL = { rain: 'Rain', dots: 'Dots', rings: 'Rings', diamonds: 'Diamonds', waves: 'Waves', beans: 'Beans', umbrella: 'Umbrella', drop: 'Drop', leaf: 'Leaf', kite: 'Kite', compass: 'Compass', cup: 'Cup', star: 'Star', bolt: 'Bolt', heart: 'Heart', bag: 'Bag' }

export default function BrandLookEditor({ initial, defaultName = '', onSave, onReset, onClose, busy = false }) {
  const [look, setLook] = useState(() => cleanLook(initial) || { ...presetLook('lumen'), name: defaultName.slice(0, 24) })
  const [err, setErr] = useState('')
  const set = (k, v) => setLook((l) => ({ ...l, [k]: v }))
  const submit = (e) => {
    e.preventDefault()
    const clean = cleanLook(look)
    if (!clean) return setErr('Pick two colours, a pattern and a mark.')
    if (!clean.name) return setErr('Give the brand a short name for the badge.')
    setErr(''); onSave(clean)
  }
  return (
    <form className="bl-form" onSubmit={submit} aria-label="Brand look" noValidate>
      <div className="bl-preview"><BrandArt brand="preview" look={look} /></div>
      <div className="bl-fields">
        <label className="dp-field"><span>Name on the badge</span>
          <input value={look.name} maxLength={24} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Pixel & Pine" />
        </label>
        <div className="bl-row">
          <label className="dp-field"><span>Colour 1</span><input type="color" value={isHex(look.a) ? look.a : '#8fb4ff'} onChange={(e) => set('a', e.target.value)} /></label>
          <label className="dp-field"><span>Colour 2</span><input type="color" value={isHex(look.b) ? look.b : '#d5a6ff'} onChange={(e) => set('b', e.target.value)} /></label>
          <label className="dp-field"><span>Pattern</span><select value={look.pattern} onChange={(e) => set('pattern', e.target.value)}>{PATTERNS.map((p) => <option key={p} value={p}>{LABEL[p]}</option>)}</select></label>
          <label className="dp-field"><span>Mark</span><select value={look.mark} onChange={(e) => set('mark', e.target.value)}>{MARKS.map((m) => <option key={m} value={m}>{LABEL[m]}</option>)}</select></label>
        </div>
        <div className="bl-presets" role="group" aria-label="Start from a sample look">
          <small>Start from:</small>
          {PRESET_KEYS.map((k) => {
            const p = presetLook(k)
            return <button key={k} type="button" className="bl-swatch" style={{ background: `linear-gradient(135deg, ${p.a}, ${p.b})` }} aria-label={`Use the ${p.name} look`} title={p.name} onClick={() => setLook((l) => ({ ...p, name: l.name || p.name }))} />
          })}
        </div>
        <div className="md-form__foot">
          <button className="dp-pill" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save brand look'}</button>
          {onReset && <button className="dp-pill dp-pill--light" type="button" onClick={onReset} disabled={busy}>Reset to default</button>}
          {onClose && <button className="dp-link" type="button" onClick={onClose}>Cancel</button>}
          {err && <span className="md-err" role="alert">{err}</span>}
        </div>
      </div>
    </form>
  )
}
