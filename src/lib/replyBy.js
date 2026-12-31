// Dates are stored as plain YYYY-MM-DD, so they are read and written in the person's own time zone.
const pad = (n) => String(n).padStart(2, '0')
export const isoDay = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
export const longDay = (iso) => (iso ? new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : '')
export const isPast = (iso) => Boolean(iso) && iso < isoDay()
// Days a new link should last: at least the usual 7, long enough to cover the date, never more than 30.
export const linkDays = (iso) => Math.min(30, Math.max(7, iso ? Math.ceil((new Date(`${iso}T00:00`) - Date.now()) / 86400000) + 2 : 7))
export function askText(a, iso, url, reminder) {
  const what = `${a.title} (${a.version})`
  if (!reminder) return `Please review ${what}${iso && !isPast(iso) ? ` by ${longDay(iso)}` : ''}: ${url}`
  const when = !iso ? '' : isPast(iso) ? ` We hoped to hear by ${longDay(iso)}, so today would really help.` : iso === isoDay() ? ' Could you reply today?' : ` Could you reply by ${longDay(iso)}?`
  return `Hi, a gentle reminder: ${what} is waiting for your OK.${when} It takes a minute: ${url}`
}
