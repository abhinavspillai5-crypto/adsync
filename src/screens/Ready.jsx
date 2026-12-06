import OnboardingCard from '../components/OnboardingCard.jsx'
import { asset } from '../components/ui.jsx'

const NEXT = [
  { icon: 'icon-client', title: 'Add your first client', desc: 'Keep contacts and briefs in one place' },
  { icon: 'icon-project', title: 'Create your first project', desc: 'Turn a brief into a trackable campaign' },
  { icon: 'icon-team', title: 'Invite more teammates', desc: 'Assign work and approvals together' },
]

export default function Ready({ data, onStartOver, onNextRelease }) {
  const name = data.workspace.name.trim() || 'Your workspace'
  const invited = data.team.invites.length
  return (
    <OnboardingCard onStartOver={onStartOver}>
      <img className="confetti" alt="" aria-hidden="true" src={asset('confetti')} />
      <div className="card__body card__body--center">
        <div className="ready">
          <div className="badge pop" aria-hidden="true">
            <img alt="" src={asset('badge-ring-outer')} width="130" height="130" style={{ left: 0, top: 0 }} />
            <img alt="" src={asset('badge-ring-inner')} width="100" height="100" style={{ left: 15, top: 15 }} />
            <div className="badge__check"><img alt="" src={asset('icon-check-white')} width="36" height="36" /></div>
          </div>
          <h1 id="step-title" tabIndex={-1}>Your agency workspace is ready.</h1>
          <p>
            {name} is set up.{invited ? ` ${invited} invitation${invited > 1 ? 's' : ''} sent.` : ''} Next: add your first client.
          </p>
          <div className="next-steps">
            {NEXT.map((s) => (
              <button key={s.title} type="button" className="next-step" onClick={() => onNextRelease(s.title)}>
                <span className="next-step__icon"><img alt="" src={asset(s.icon)} width="20" height="20" /></span>
                <span className="next-step__text"><b>{s.title}</b><span>{s.desc}</span></span>
                <img alt="" src={asset('icon-chevron-right')} width="18" height="18" />
              </button>
            ))}
          </div>
          <div className="ready__actions">
            <button type="button" className="btn btn--pill" onClick={() => onNextRelease('Dashboard')}>Go to dashboard</button>
            <button type="button" className="link-btn" onClick={() => onNextRelease('Product tour')}>Take a quick tour</button>
          </div>
        </div>
      </div>
    </OnboardingCard>
  )
}
