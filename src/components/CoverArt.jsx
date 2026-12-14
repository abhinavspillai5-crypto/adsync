import { useRef, useState } from 'react'
import Poster, { COVER_PHOTO } from './Poster.jsx'
import { useDemo } from '../demo/store.jsx'

// A cover that users can replace. The default is the drawn poster; an uploaded picture replaces it.
// Demo-safe: the file is read and shrunk in the browser, kept in memory only (never uploaded, never stored),
// and only raster images are accepted (no SVG, which could carry script).
const OK = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 8 * 1024 * 1024
const MAX_SIDE = 1600

function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * k)
      c.height = Math.round(img.naturalHeight * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be read as an image.')) }
    img.src = url
  })
}

export default function CoverArt({ id, poster, wide = false, label, editable = true, fallback = null }) {
  const { covers, setCover, clearCover, can } = useDemo()
  const input = useRef(null)
  const [err, setErr] = useState('')
  const photo = COVER_PHOTO[id]
  const custom = covers[id]
  const allowed = editable && can('editCover')

  const pick = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!OK.includes(f.type)) return setErr('Use a JPG, PNG or WebP image.')
    if (f.size > MAX_BYTES) return setErr('That image is over 8 MB. Pick a smaller one.')
    try { setCover(id, await shrink(f)); setErr('') } catch (x) { setErr(x.message) }
  }

  return (
    <>
      {custom
        ? <img className={`cover-img no-dark ${wide ? 'cover-img--wide' : ''}`} src={custom} alt={label || ''} />
        : photo
          ? <img className="cover-img no-dark" src={photo.src} style={{ objectPosition: (wide && photo.wide) || photo.pos }} alt={label || ''} loading="lazy" />
          : fallback ? fallback : <>
            {wide
              ? <><Poster ratio="wide" className="poster--wide" {...poster} label={label} /><Poster className="poster--card" {...poster} label="" /></>
              : <Poster {...poster} label={label} />}
          </>}
      {allowed && (
        <span className="cover-tools" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cover-btn" onClick={() => input.current?.click()} title="Demo only: the picture stays in this browser tab and is not uploaded">
            {custom ? 'Change cover' : 'Upload cover'}
          </button>
          {custom && <button type="button" className="cover-btn cover-btn--ghost" onClick={() => { clearCover(id); setErr('') }}>Reset</button>}
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} />
        </span>
      )}
      {err && <span className="cover-err" role="alert">{err}</span>}
    </>
  )
}

// Small read-only version for list rows: an uploaded cover, else the photo, else the drawn poster.
export function CoverThumb({ id, poster, label, fallback = null }) {
  const { covers } = useDemo()
  const custom = covers[id]
  const photo = COVER_PHOTO[id]
  if (custom) return <img className="cover-img no-dark" src={custom} alt="" />
  if (photo) return <img className="cover-img no-dark" src={photo.src} style={{ objectPosition: photo.pos }} alt="" loading="lazy" />
  if (!poster && fallback) return fallback
  return <Poster {...poster} thumb label={label || ''} />
}
