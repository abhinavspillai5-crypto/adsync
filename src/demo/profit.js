// Profit per project (demo). Money in = the budget plus any extra-work quotes the client approved.
// Money out = what has been spent so far. Once a project is at least 30% done we forecast the final cost by
// assuming the pace so far continues (spent / progress). Before that it is too early to forecast, so we show the
// margin so far and say so, rather than guess. A forecast, not an accounting figure.
export const EARLY = 30
export const BANDS = [
  { min: 25, key: 'Profitable', tone: 'green' },
  { min: 10, key: 'Thin margin', tone: 'orange' },
  { min: 0, key: 'Barely breaking even', tone: 'red' },
  { min: -Infinity, key: 'Losing money', tone: 'red' },
]
export function projectProfit(p, extras = []) {
  const extra = extras.filter((x) => x.project === p.id && x.status === 'Approved').reduce((n, x) => n + x.amount, 0)
  const revenue = (p.budget || 0) + extra
  const spent = p.spent || 0
  const done = p.status === 'Completed' || p.progress >= 100
  const early = !done && p.progress < EARLY
  const forecast = done || early ? spent : Math.max(spent, Math.round(spent / (p.progress / 100)))
  const profit = revenue - forecast
  const margin = revenue ? Math.round((profit / revenue) * 100) : 0
  const band = BANDS.find((b) => margin >= b.min)
  const short = profit < 0 ? -profit : 0
  return { revenue, extra, spent, forecast, profit, margin, band, early, done, short }
}
