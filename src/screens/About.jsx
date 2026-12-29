import { useEffect, useRef } from 'react'
import Backdrop from '../components/Backdrop.jsx'
import '../styles/about.css'

// Public About page: #about. Plain facts about what ADSYNC is and how it treats data.
// No invented customers, team members or numbers.

const PRINCIPLES = [
  { n: '01', title: 'One place per client', body: 'Briefs, campaigns, approvals, meetings and invoices for a client live together, so nobody hunts through chats to find the latest version.' },
  { n: '02', title: 'Approvals leave a trail', body: 'Every sign-off records who approved what and when. When a client asks “who said yes to this?”, the answer is one click away.' },
  { n: '03', title: 'Scope stays honest', body: 'Extra requests are logged as extras with a price, so out-of-scope work is billed instead of quietly absorbed.' },
  { n: '04', title: 'Calm by default', body: 'The workspace shows what needs you today and keeps the rest out of the way. Fewer pings, clearer days.' },
]

const INSIDE = [
  ['Clients', 'Profiles, health and the people you work with.'],
  ['Campaigns', 'Channels, dates, spend and results in one view.'],
  ['Approvals', 'Versioned creative with client review links.'],
  ['Team & tasks', 'Owners, task chains and what is due today.'],
  ['Meetings', 'Agendas and notes tied to the client.'],
  ['Invoices & profit', 'What each project earns after the work is done.'],
]

function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    const items = root.querySelectorAll('[data-reveal]')
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } })
    }, { threshold: 0.15 })
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return ref
}

export default function About() {
  const ref = useReveal()
  useEffect(() => { document.title = 'About · ADSYNC' }, [])
  return (
    <div className="ab" ref={ref}>
      <Backdrop variant="steps" />
      <div className="ab-sheet">
      <header className="ab-top">
        <a className="ab-brand" href="#welcome">ADSYNC</a>
        <nav aria-label="About page">
          {[['ab-why', 'Why'], ['ab-how', 'How we work'], ['ab-data', 'Your data']].map(([id, label]) => (
            <a key={id} href="#about" onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }}>{label}</a>
          ))}
        </nav>
        <a className="btn-hero ab-cta-sm" href="#account">Get started</a>
      </header>

      <main>
        <section className="ab-hero" aria-labelledby="step-title">
          <p className="ab-eyebrow" data-reveal>About ADSYNC</p>
          <h1 id="step-title" tabIndex={-1} data-reveal style={{ '--d': '80ms' }}>
            Agency work, <span className="grad-word">without the chaos.</span>
          </h1>
          <p className="ab-lede" data-reveal style={{ '--d': '160ms' }}>
            ADSYNC is one workspace for agencies to run clients, campaigns, creative approvals and the money side of the work, from the first brief to the final sign-off.
          </p>
        </section>

        <section id="ab-why" className="ab-why" aria-labelledby="ab-why-h">
          <div className="ab-why__text" data-reveal>
            <h2 id="ab-why-h">Why we built it</h2>
            <p>Most agencies run on a pile of tools: a chat app for feedback, a spreadsheet for budgets, email for approvals and a calendar nobody trusts. Work slips between them. Approvals get lost, extra requests go unbilled, and the team spends its best hours chasing status.</p>
            <p>ADSYNC puts that work in one connected place, shaped around how agencies actually run: client by client, campaign by campaign.</p>
          </div>
          <ul className="ab-pains" aria-label="What ADSYNC replaces">
            {['Feedback scattered across chats', 'Approvals buried in email', 'Extra work nobody billed', 'Status meetings about status'].map((t, i) => (
              <li key={t} data-reveal style={{ '--d': `${i * 70}ms` }}><span aria-hidden="true">×</span>{t}</li>
            ))}
          </ul>
        </section>

        <section id="ab-how" className="ab-sec" aria-labelledby="ab-how-h">
          <h2 id="ab-how-h" data-reveal>How we think about the work</h2>
          <div className="ab-grid">
            {PRINCIPLES.map((p, i) => (
              <article key={p.n} className="ab-card" data-reveal style={{ '--d': `${i * 80}ms` }}>
                <span className="ab-num">{p.n}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="ab-sec" aria-labelledby="ab-in-h">
          <h2 id="ab-in-h" data-reveal>What is inside</h2>
          <dl className="ab-inside">
            {INSIDE.map(([t, d], i) => (
              <div key={t} data-reveal style={{ '--d': `${i * 50}ms` }}><dt>{t}</dt><dd>{d}</dd></div>
            ))}
          </dl>
        </section>

        <section id="ab-data" className="ab-data" aria-labelledby="ab-data-h" data-reveal>
          <h2 id="ab-data-h">How we treat your data</h2>
          <ul>
            <li><b>Your workspace is yours.</b> When you sign in, your workspace is saved to your own account, not shared with other agencies.</li>
            <li><b>Samples are yours to try.</b> A new workspace starts with one made-up client. It is marked Sample, and you can remove it with one button.</li>
            <li><b>No secrets in the browser.</b> The app only ships a public key. Anything sensitive stays on the server.</li>
          </ul>
        </section>

        <section className="ab-final" aria-labelledby="ab-final-h" data-reveal>
          <h2 id="ab-final-h">Set up your workspace in a few minutes</h2>
          <p>Add your agency, invite your team and bring in your first client.</p>
          <div className="ab-final__actions">
            <a className="btn-hero" href="#account">Get started</a>
            <a className="btn-hero btn-hero--ghost" href="#welcome">Back to home</a>
          </div>
        </section>
      </main>

      <footer className="ab-foot">© {new Date().getFullYear()} ADSYNC · Built for agencies</footer>
      </div>
    </div>
  )
}
