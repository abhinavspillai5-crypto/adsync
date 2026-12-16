// The agency size picked in onboarding (src/data.js AGENCY_SIZES) decides how much team machinery a task shows.
// solo: nobody to hand work to, so the team part is hidden. small / mid: the normal task team. large (30+): search first,
// a scrolling list, and "add a whole team" front and centre.
export const MAX_TEAM = 200
export const tierOf = (size = '') => {
  const s = String(size)
  if (/just me/i.test(s)) return 'solo'
  if (/31[–-]99|30\+|100\+|200/.test(s)) return 'large'
  if (/6[–-]15|16[–-]30/.test(s)) return 'mid'
  return 'small' // 2–5 members, or not set
}
