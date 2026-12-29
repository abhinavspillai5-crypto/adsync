import OnboardingCard from '../components/OnboardingCard.jsx'
import Confetti from '../components/Confetti.jsx'
import { asset } from '../components/ui.jsx'

const NEXT = [
  { icon: 'icon-client', title: 'Add your first client', desc: 'Keep contacts and briefs in one place' },
  { icon: 'icon-project', title: 'Create your first project', desc: 'Turn a brief into a trackable campaign' },
  { icon: 'icon-team', title: 'Invite more teammates', desc: 'Assign work and approvals together' },
]

// Celebration pieces around the check: a one-time burst plus a few slow floaters.
// Decorative only, and only drawn when motion is allowed (see motion.css).
const BURST = Array.from({ length: 14 }, (_, i) => ({
  angle: (360 / 14) * i + (i % 2 ? 9 : -6),
  dist: 74 + (i % 3) * 16,
  tone: ['violet', 'pink', 'blue', 'orange'][i % 4],
  shape: i % 3 === 0 ? 'bar' : 'dot',
  delay: (i % 4) * 22,
}))
const FLOATERS = [
  { x: -118, y: -18, s: 6, tone: 'violet', d: 0 },
  { x: 112, y: -34, s: 5, tone: 'pink', d: -1.6 },
  { x: -88, y: 70, s: 4, tone: 'blue', d: -3.1 },
  { x: 96, y: 62, s: 6, tone: 'orange', d: -2.2 },
  { x: -34, y: -84, s: 4, tone: 'pink', d: -0.8 },
  { x: 40, y: -88, s: 5, tone: 'blue', d: -3.7 },
]

const Arrow = () => (
  <svg className="btn-go__arrow" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d="M3.5 9h10.5M10 4.5 14.5 9 10 13.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Ready({ data, onStartOver, onNextRelease, onDashboard, launching, cloud }) {
  const name = data.workspace.name.trim() || 'Your workspace'
  const invited = data.team.invites.length
  return (
    <OnboardingCard onStartOver={onStartOver}>
      <Confetti />
      <div className="card__body card__body--center">
        <div className="ready">
          <div className="badge pop" aria-hidden="true">
            <img alt="" src={asset('badge-ring-outer')} width="130" height="130" style={{ left: 0, top: 0 }} />
            <img alt="" src={asset('badge-ring-inner')} width="100" height="100" style={{ left: 15, top: 15 }} />
            <div className="badge__check"><img alt="" src={asset('icon-check-white')} width="36" height="36" /></div>
            <span className="badge__wave" />
            <span className="badge__burst">
              {BURST.map((b, i) => (
                <i
                  key={i}
                  className={`burst burst--${b.tone} burst--${b.shape}`}
                  style={{ '--a': `${b.angle}deg`, '--r': `${b.dist}px`, '--bd': `${b.delay}ms` }}
                />
              ))}
            </span>
            {FLOATERS.map((f, i) => (
              <span
                key={i}
                className={`floater floater--${f.tone}`}
                style={{ '--x': `${f.x}px`, '--y': `${f.y}px`, width: f.s, height: f.s, animationDelay: `1.1s, ${f.d}s` }}
              />
            ))}
          </div>
          <h1 id="step-title" tabIndex={-1}>Your agency workspace is ready.</h1>
          <p>
            {name} is set up.{invited ? ` ${invited} teammate${invited > 1 ? 's' : ''} added.` : ''} Next: add your first client.
          </p>
          {cloud && invited > 0 && <p className="ready__tell">ADSYNC doesn’t email your team. <a className="dp-inline" href={`https://wa.me/?text=${encodeURIComponent(`I’ve added you to ${name} on ADSYNC. Open ${window.location.origin}${window.location.pathname}#client-portal/team and create your account with the email I invited.`)}`} target="_blank" rel="noopener noreferrer">Tell them on WhatsApp</a></p>}
          <div className="next-steps">
            {NEXT.map((s) => (
              <button key={s.title} type="button" className="next-step" onClick={() => onNextRelease(s.title)}>
                <span className="next-step__icon"><img alt="" src={asset(s.icon)} width="20" height="20" /></span>
                <span className="next-step__text"><b>{s.title}</b><span>{s.desc}</span></span>
                <img className="next-step__chev" alt="" src={asset('icon-chevron-right')} width="18" height="18" />
              </button>
            ))}
          </div>
          <div className="ready__actions">
            <button
              type="button"
              className={`btn btn--pill btn-go${launching ? ' is-launching' : ''}`}
              aria-busy={launching ? 'true' : undefined}
              onClick={onDashboard}
            >
              <span className="btn-go__label">Go to dashboard</span>
              <Arrow />
              <span className="btn-go__spinner" aria-hidden="true" />
            </button>
            {!cloud && <button type="button" className="link-btn" onClick={() => onNextRelease('Product tour')}>Take a quick tour</button>}
          </div>
        </div>
      </div>
    </OnboardingCard>
  )
}
