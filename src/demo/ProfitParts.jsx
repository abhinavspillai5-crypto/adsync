import { projectProfit } from './profit.js'
import { money as rupees } from './extras.js'
const money = (n) => (n < 0 ? `−${rupees(-n)}` : rupees(n))

export const ProfitChip = ({ pr }) => (
  <span className={`pf-chip pf-chip--${pr.band.tone}`} title={pr.early ? 'Too early to forecast: margin so far' : 'Forecast margin at the current pace'}>
    {pr.margin}%{pr.early ? ' so far' : ''}
  </span>
)

export function ProfitCard({ p, extras }) {
  const pr = projectProfit(p, extras)
  const row = (k, v, cls = '') => <div className={`dp-kv ${cls}`}><span>{k}</span><b>{v}</b></div>
  return (
    <div className="pf-card">
      <p className={`pf-head pf-head--${pr.band.tone}`}><b>{pr.band.key}</b> {pr.early ? `Margin so far is ${pr.margin}%. Too early to forecast: this is under ${30}% done.` : pr.done ? `Finished with a ${pr.margin}% margin.` : `Forecast margin ${pr.margin}% if the pace so far continues.`}</p>
      {row('Budget', money(p.budget))}
      {pr.extra > 0 && row('Approved extra work', `+ ${money(pr.extra)}`)}
      {row('Money in', money(pr.revenue))}
      {row('Spent so far', money(pr.spent))}
      {!pr.early && !pr.done && row('Forecast final cost', money(pr.forecast))}
      {row(pr.done || pr.early ? 'Profit so far' : 'Forecast profit', money(pr.profit), pr.profit < 0 ? 'pf-neg' : '')}
      {pr.short > 0 && !pr.early && <p className="hl-next"><b>To break even</b> quote about {money(pr.short)} of extra work, or cut the remaining effort.</p>}
    </div>
  )
}

// Projects still running that are forecast to lose money or run thin, worst first.
export const profitWatch = (projects, extras) => projects
  .filter((p) => p.status !== 'Completed')
  .map((p) => ({ p, pr: projectProfit(p, extras) }))
  .filter((x) => !x.pr.early && x.pr.margin < 25)
  .sort((a, b) => a.pr.profit - b.pr.profit)
