import { useEffect, useState } from 'react'
import { portal } from '../lib/supabase.js'

// First and last initial, for anyone without a photo.
export const initials = (name = '', email = '') => {
  const w = (name.trim() || email.split('@')[0]).split(/[\s._-]+/).filter(Boolean)
  return ((w[0]?.[0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase() || '?'
}

// Photos by person id, asked for together: a page of feedback makes one request, not one per comment.
const KEEP = 5 * 60000
const seen = new Map() // id -> { photo, until }
let waiting = null
function photoOf(id) {
  if (!waiting) {
    const batch = { ids: new Set() }
    batch.done = new Promise((r) => setTimeout(r, 30)).then(async () => {
      waiting = null
      const ids = [...batch.ids]
      for (let i = 0; i < ids.length; i += 100) {
        const part = ids.slice(i, i + 100)
        const got = new Map((await portal.faces(part)).map((x) => [x.user_id, x.photo]))
        part.forEach((x) => seen.set(x, { photo: got.get(x) || '', until: Date.now() + KEEP }))
      }
    })
    waiting = batch
  }
  waiting.ids.add(id)
  return waiting.done.then(() => seen.get(id)?.photo || '')
}

// The small round face beside a name on feedback and decisions. The name is always written next to it.
export default function PersonFace({ id, name }) {
  const [photo, setPhoto] = useState(() => seen.get(id)?.photo || '')
  useEffect(() => {
    const hit = seen.get(id)
    setPhoto(hit?.photo || '')
    if (!id || (hit && hit.until > Date.now())) return undefined
    let live = true
    photoOf(id).then((p) => live && setPhoto(p)).catch(() => {}) // initials stay
    return () => { live = false }
  }, [id])
  return <span className="p-face" aria-hidden="true">{photo ? <img src={photo} alt="" /> : initials(name)}</span>
}
export const forgetFaces = () => seen.clear()
