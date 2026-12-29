import { useEffect, useRef, useState } from 'react'
import Backdrop from '../components/Backdrop.jsx'
import { asset } from '../components/ui.jsx'
import '../styles/about.css'

// Public About page: #about. Scroll story: words blur in, cards drift at their own speed, a phone with the team in orbit.
// No invented customers, quotes or numbers; every mock screen is marked as sample data.

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Sample artwork for the cards: [picture, title, line]
const CARDS = {
  approve: ['diwali', 'Diwali poster, v2', 'Approved by the client'],
  note: ['serum', '“Make the logo bigger.”', 'A note pinned on the design'],
  task: ['coffee', 'Cold coffee reel', 'Designer, copywriter, owner'],
  send: ['monsoon', 'Monsoon campaign', 'Sent on WhatsApp, no login'],
}
const SECTIONS = [['ab-story', 'Our story'], ['ab-teams', 'For teams'], ['ab-clients', 'For clients'], ['ab-maker', 'Made by']]
const art = (name) => `./assets/about/${name}.webp`

function Mock({ id, className = '', ...rest }) {
  const [pic, title, line] = CARDS[id]
  return (
    <figure className={`ab-mock ${className}`} {...rest}>
      <span className="ab-mock__pic"><img className={pic === 'coffee' ? 'ab-zoom' : undefined} src={art(pic)} alt="" width="560" height="700" /></span>
      <figcaption><b>{title}</b><span>{line}</span></figcaption>
    </figure>
  )
}

// Words that come into focus one after another when the line scrolls into view.
function Words({ as: Tag = 'h2', text, className = '', ...rest }) {
  return (
    <Tag className={`ab-words ${className}`} data-reveal aria-label={text.replace(/\n/g, ' ')} {...rest}>
      {text.split('\n').map((row, r, rows) => {
        const before = rows.slice(0, r).join(' ').split(' ').filter(Boolean).length
        return (
          <span className="ab-row" key={row} aria-hidden="true">
            {row.split(' ').map((w, i) => <span key={i} className="ab-w" style={{ '--i': before + i }}>{w} </span>)}
          </span>
        )
      })}
    </Tag>
  )
}

// Reveals [data-reveal] once, and moves [data-speed] things a little slower or faster than the page.
function useScrollStory() {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    const items = root.querySelectorAll('[data-reveal]')
    if (!('IntersectionObserver' in window) || still()) { items.forEach((el) => el.classList.add('is-in')); return undefined }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } })
    }, { threshold: 0.08 })
    items.forEach((el) => io.observe(el))
    const moving = [...root.querySelectorAll('[data-speed]')]
    let frame = 0
    const move = () => {
      frame = 0
      const mid = window.innerHeight / 2
      for (const el of moving) {
        const box = el.parentElement.getBoundingClientRect() // the parent doesn't move, so this can't feed back
        const off = Math.max(-300, Math.min(300, box.top + box.height / 2 - mid))
        el.style.setProperty('--y', `${(off * Number(el.dataset.speed)).toFixed(1)}px`)
      }
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(move) }
    move()
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    window.addEventListener('resize', onScroll)
    return () => { io.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll, { capture: true }); window.removeEventListener('resize', onScroll) }
  }, [])
  return ref
}

export default function About() {
  const ref = useScrollStory()
  const [here, setHere] = useState('') // the section being read, marked in the header
  useEffect(() => { document.title = 'About us · ADSYNC' }, [])
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined
    const seen = new Set()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)))
      setHere(SECTIONS.map(([id]) => id).find((id) => seen.has(id)) || '')
    }, { rootMargin: '-40% 0px -50% 0px' })
    SECTIONS.forEach(([id]) => io.observe(document.getElementById(id)))
    return () => io.disconnect()
  }, [])
  const jump = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }) }

  return (
    <div className="ab" ref={ref}>
      <Backdrop variant="steps" />
      <div className="ab-sheet">
        <header className="ab-top">
          <a className="ab-brand" href="#welcome">ADSYNC</a>
          <nav aria-label="About page">
            {SECTIONS.map(([id, label]) => (
              <a key={id} href="#about" onClick={jump(id)} aria-current={here === id ? 'true' : undefined}>{label}</a>
            ))}
          </nav>
          <a className="btn-hero ab-cta-sm" href="#account">Get started</a>
        </header>

        <main>
          <section className="ab-hero" aria-labelledby="step-title">
            <p className="ab-eyebrow" data-reveal>About us</p>
            <Words as="h1" id="step-title" tabIndex={-1} text="Design. Approve. Deliver." />
            <span className="ab-logo" data-reveal style={{ '--d': '300ms' }}><img src={asset('logo-mark')} alt="" width="34" height="34" /></span>
            <p className="ab-one" data-reveal style={{ '--d': '400ms' }}>All in one place, from the first draft to the client’s yes.</p>
            <div className="ab-gallery" aria-hidden="true">
              {['send', 'approve', 'task', 'note'].map((id, i) => (
                <div key={id} data-speed={[0.05, -0.04, 0.03, -0.05][i]}><Mock id={id} data-reveal style={{ '--d': `${450 + i * 90}ms` }} /></div>
              ))}
            </div>
            <small className="ab-sample">Sample artwork</small>
          </section>

          <section className="ab-belief">
            <p className="ab-small" data-reveal>ADSYNC was made with a simple belief:</p>
            <Words as="h2" className="ab-split" text={'Agencies deserve calm\nClients deserve clarity'} />
          </section>

          <section id="ab-story" className="ab-pair">
            <p className="ab-text" data-reveal>Agency work is scattered: feedback in chats, approvals in email, budgets in a spreadsheet. Days go by asking “did the client say yes?”</p>
            <div className="ab-duo" aria-hidden="true">
              <div data-speed="-0.04"><Mock id="note" /></div>
              <div data-speed="0.05"><Mock id="approve" /></div>
            </div>
          </section>

          <section className="ab-pair ab-pair--phone">
            <div className="ab-orbit" role="img" aria-label="A phone showing a sample ADSYNC dashboard, with the team around it">
              <div className="ab-ring">
                {['AK', 'MI', 'TS', 'NP', 'LM', 'RV'].map((n, i) => <span key={n} style={{ '--a': `${i * 60}deg` }}><i>{n}</i></span>)}
              </div>
              <div className="ab-phone" aria-hidden="true">
                <b>Dashboard</b>
                <span className="ab-phone__btn">Send a design +</span>
                <span className="ab-phone__row"><img src={art('diwali')} alt="" />Diwali poster · waiting</span>
                <span className="ab-phone__row"><img src={art('coffee')} alt="" />Coffee reel · approved</span>
                <span className="ab-phone__row"><img src={art('monsoon')} alt="" />Monsoon · with client</span>
                <small>Sample data</small>
              </div>
            </div>
            <div className="ab-text" data-reveal>
              <p>So ADSYNC puts it in one connected place. The team sends a design, the client opens a link and decides, and the answer is saved with a name, a time and a version.</p>
              <p>No more hunting through chats. Everyone sees what is waiting, and on whom.</p>
            </div>
          </section>

          <section id="ab-teams" className="ab-teams">
            <div className="ab-head">
              <Words text={'ADSYNC is for every\ncreative team.'} />
              <p className="ab-text" data-reveal style={{ '--d': '300ms' }}>Designers, copywriters, editors and managers: each person sees their own work, and the owner sees all of it.</p>
            </div>
            <div className="ab-scatter" aria-hidden="true">
              {['task', 'send', 'note', 'approve'].map((id, i) => (
                <div key={id} data-speed={[0.03, -0.04, 0.04, -0.03][i]}><Mock id={id} data-reveal style={{ '--d': `${i * 110}ms` }} /></div>
              ))}
            </div>
          </section>

          <section id="ab-clients" className="ab-pair ab-clients">
            <div className="ab-head">
              <Words text={'And for clients,\na front-row seat\nto the work.'} />
              <p className="ab-text" data-reveal style={{ '--d': '400ms' }}>They see the design before it goes live, pin a comment on the picture, and approve from their phone.</p>
            </div>
            <div className="ab-fan" data-reveal aria-hidden="true">
              <Mock id="send" /><Mock id="note" /><Mock id="approve" />
            </div>
          </section>

          <section className="ab-data" aria-labelledby="ab-data-h">
            <Words id="ab-data-h" text="How we treat your data" />
            <ul>
              {[['Your workspace is yours.', 'When you sign in, your workspace is saved to your own account, not shared with other agencies.'],
                ['Samples are yours to try.', 'A new workspace starts with one made-up client. It is marked Sample, and you can remove it with one button.'],
                ['No secrets in the browser.', 'The app only ships a public key. Anything sensitive stays on the server.']].map(([t, d], i) => (
                <li key={t} data-reveal style={{ '--d': `${i * 120}ms` }}><b>{t}</b>{d}</li>
              ))}
            </ul>
          </section>

          <section id="ab-maker" className="ab-maker">
            <div className="ab-maker__photo" data-reveal>
              <img src="./assets/byabhibee.webp" alt="Illustrated portrait of byabhibee" width="560" height="560" loading="lazy" />
            </div>
            <div className="ab-maker__story">
              <Words text="Hi, I’m byabhibee." />
              <div className="ab-text" data-reveal style={{ '--d': '300ms' }}>
                <p>I’m a UI/UX student. ADSYNC started with my B2B project, where I was designing for an agency. That’s when the idea hit me: help agencies manage their work.</p>
                <p>So I dug into the problems they face, worked out what would fix them, and built this app around it.</p>
              </div>
            </div>
          </section>

          <section className="ab-final" aria-labelledby="ab-final-h">
            <Words id="ab-final-h" text={'Like the story?\nSet up your workspace.'} />
            <div className="ab-final__actions" data-reveal style={{ '--d': '300ms' }}>
              <a className="btn-hero" href="#account">Get started</a>
              <a className="btn-hero btn-hero--ghost" href="#welcome">Back to home</a>
            </div>
          </section>
        </main>

        <footer className="ab-foot">
          <div className="ab-wordmark" data-reveal aria-hidden="true">
            {/* drawn in SVG so the name always fills the width exactly */}
            <svg viewBox="0 0 1000 220" focusable="false">
              <defs>
                <linearGradient id="ab-word-fill" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#ff7700" /><stop offset=".55" stopColor="#faa4ff" /><stop offset="1" stopColor="#6e99ff" />
                </linearGradient>
              </defs>
              <text x="500" y="196" textAnchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs" fill="url(#ab-word-fill)">ADSYNC</text>
            </svg>
          </div>
          <p>© {new Date().getFullYear()} ADSYNC · Designed by byabhibee</p>
        </footer>
      </div>
    </div>
  )
}
