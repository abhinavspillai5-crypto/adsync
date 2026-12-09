// Sample performance history for the charts: eight weekly points per campaign, generated from
// each campaign's own totals so the lines always add up to the numbers shown elsewhere.
// Deterministic (no randomness) so the demo looks the same on every visit.
export const WEEKS = ['16 Sep', '23 Sep', '30 Sep', '7 Oct', '14 Oct', '21 Oct', '28 Oct', '4 Nov']
export const METRICS = [
  { key: 'spend', label: 'Spend', fmt: 'inr' },
  { key: 'reach', label: 'Reach', fmt: 'num' },
  { key: 'conversions', label: 'Conversions', fmt: 'num' },
]
const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)

function weights(seed, n, shape) {
  const w = Array.from({ length: n }, (_, i) => {
    const wob = 0.82 + (((hash(seed) >> (i * 3)) & 7) / 7) * 0.36 // 0.82–1.18
    const ramp = shape === 'ramp' ? 0.5 + i / (n - 1) : shape === 'fade' ? 1.5 - i / (n - 1) : 1
    return wob * ramp
  })
  const sum = w.reduce((a, b) => a + b, 0)
  return w.map((x) => x / sum)
}

// Campaigns that started later only have points from their start week on.
function startIndex(c) {
  const m = /(\d+)\s+(\w{3})/.exec(c.start)
  if (!m) return 0
  const day = Number(m[1])
  const month = ['Sep', 'Oct', 'Nov'].indexOf(m[2])
  const t = month * 31 + day // rough ordering is enough here
  const idx = WEEKS.findIndex((w) => { const [d, mo] = w.split(' '); return ['Sep', 'Oct', 'Nov'].indexOf(mo) * 31 + Number(d) + 6 >= t })
  return idx < 0 ? WEEKS.length - 1 : idx
}

export function series(c) {
  const from = startIndex(c)
  const n = WEEKS.length - from
  const out = WEEKS.map((label) => ({ label, spend: 0, reach: 0, conversions: 0 }))
  if (!c.spend || n < 1) return out
  const spendW = weights(`${c.id}s`, n, 'flat')
  const reachW = weights(`${c.id}r`, n, 'ramp')
  const convW = weights(`${c.id}c`, n, c.roas < 2 ? 'fade' : 'ramp')
  for (let i = 0; i < n; i++) {
    out[from + i].spend = Math.round(c.spend * spendW[i])
    out[from + i].reach = Math.round(c.reach * reachW[i])
    out[from + i].conversions = Math.round(c.conversions * convW[i])
  }
  return out
}
