// Turns any picture the browser can open into a small square JPEG (256 × 256, centre crop) for a profile photo.
// Drawing it again also drops what a phone hides in the file, such as where it was taken.
const SIDE = 256
const MAX = 80000 // same limit as supabase/profile_photo.sql

const fail = (text) => Object.assign(new Error(text), { name: 'PhotoError' })

export async function toProfilePhoto(file) {
  if (file.size > 25 * 1024 * 1024) throw fail('That photo is over 25 MB. Choose a smaller one.')
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode().catch(() => { throw fail('That file couldn’t be opened as a photo. Try a JPG or PNG.') })
    const side = Math.min(img.naturalWidth, img.naturalHeight)
    if (!side) throw fail('That file couldn’t be opened as a photo. Try a JPG or PNG.')
    const c = document.createElement('canvas')
    c.width = SIDE; c.height = SIDE
    const x = c.getContext('2d')
    x.fillStyle = '#fff'
    x.fillRect(0, 0, SIDE, SIDE) // JPEG has no transparency
    x.imageSmoothingQuality = 'high'
    x.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, SIDE, SIDE)
    for (const q of [0.85, 0.7, 0.5, 0.3]) {
      const out = c.toDataURL('image/jpeg', q)
      if (out.length <= MAX) return out
    }
    throw fail('That photo couldn’t be made small enough. Try another one.')
  } finally { URL.revokeObjectURL(url) }
}
