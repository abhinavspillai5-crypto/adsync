import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDemo } from './store.jsx'
import {
  AVAILABILITY, CAL_CLIENTS, CAL_NOW, CAL_TODAY, CATEGORIES, DAY3, DAYS, MON3, MONTHS, PEOPLE, TAG,
  addDays, ampm, hm, hm12, hourLabel, iso, parse, weekStart,
} from './calendar-data.js'

const VIEWS = ['month', 'week', 'day']
const person = (id) => PEOPLE.find((p) => p.id === id) || { id, name: id, tone: 'np' }
const byTime = (a, b) => (a.cat === 'deadline') - (b.cat === 'deadline') || a.start - b.start
const monthChips = (a, b) => (b.cat === 'deadline') - (a.cat === 'deadline') || a.start - b.start

// ---------- icons ----------
const I = {
  left: <path d="M12.5 15 7.5 10l5-5" />,
  right: <path d="m7.5 15 5-5-5-5" />,
  down: <path d="m5 7.5 5 5 5-5" />,
  search: <><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 3.3 3.3" /></>,
  filter: <><path d="M3 6h9M15.5 6H17M3 14h2M8.5 14H17" /><circle cx="13.75" cy="6" r="1.75" /><circle cx="6.75" cy="14" r="1.75" /></>,
  link: <><path d="M8.5 11.5a3 3 0 0 0 4.24 0l2.5-2.5a3 3 0 0 0-4.24-4.24l-.75.75" /><path d="M11.5 8.5a3 3 0 0 0-4.24 0l-2.5 2.5a3 3 0 0 0 4.24 4.24l.75-.75" /></>,
  plus: <path d="M10 4.5v11M4.5 10h11" />,
  video: <><rect x="2.5" y="5.5" width="10.5" height="9" rx="2" /><path d="m13 9 4.5-2.5v7L13 11" /></>,
  close: <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />,
  check: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
  edit: <path d="M12.5 4.5 15.5 7.5 7.5 15.5H4.5v-3l8-8Z" />,
  trash: <path d="M4.5 6h11M8 6V4.5h4V6M6 6l.7 9.5h6.6L14 6" />,
}
const Icon = ({ n, s = 20 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[n]}</svg>
)
const Dots = () => <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="4.5" cy="10" r="1.9" fill="currentColor" /><circle cx="10" cy="10" r="1.9" fill="currentColor" /><circle cx="15.5" cy="10" r="1.9" fill="currentColor" /></svg>

const Avatar = ({ id, size }) => <span className={`cal-av cal-av--${person(id).tone}`} style={size ? { width: size, height: size } : undefined} title={person(id).name}>{id}</span>
const Faces = ({ ids, max = 4 }) => (
  <span className="cal-faces">
    {ids.slice(0, max).map((id) => <Avatar key={id} id={id} />)}
    {ids.length > max && <span className="cal-av cal-av--more">+{ids.length - max}</span>}
  </span>
)

// ---------- liquid press: a soft blob that spreads from the pointer on anything .lq ----------
function useLiquidPress() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const on = (e) => {
      const t = e.target.closest?.('.lq')
      if (!t || t.disabled) return
      const r = t.getBoundingClientRect()
      const size = Math.max(r.width, r.height) * 2.4
      const s = document.createElement('span')
      s.className = 'lq-ripple'
      s.style.cssText = `left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px;width:${size}px;height:${size}px`
      t.appendChild(s)
      s.addEventListener('animationend', () => s.remove())
    }
    document.addEventListener('pointerdown', on)
    return () => document.removeEventListener('pointerdown', on)
  }, [])
}

// ---------- glass pop-up: grows out of whatever opened it, melts away on close ----------
function Glass({ anchor, modal, label, className = '', onClose, children }) {
  const ref = useRef()
  const [leaving, setLeaving] = useState(false)
  const [pos, setPos] = useState(null)
  const done = useRef(false)
  const close = useCallback(() => {
    if (done.current) return
    done.current = true
    setLeaving(true)
    setTimeout(() => { onClose(); anchor?.el?.isConnected && anchor.el.focus?.({ preventScroll: true }) }, 210)
  }, [onClose, anchor])

  useEffect(() => {
    const on = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close() } }
    window.addEventListener('keydown', on, true)
    return () => window.removeEventListener('keydown', on, true)
  }, [close])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const W = window.innerWidth, H = window.innerHeight
    if (modal || !anchor || W < 760) {
      const r = el.getBoundingClientRect()
      const ox = anchor ? anchor.rect.left + anchor.rect.width / 2 - r.left : r.width / 2
      const oy = anchor ? anchor.rect.top + anchor.rect.height / 2 - r.top : r.height / 2
      setPos({ origin: `${ox}px ${oy}px` })
    } else {
      const a = anchor.rect, w = el.offsetWidth, h = el.offsetHeight
      let left = a.right + 12
      if (left + w > W - 12) left = a.left - w - 12
      if (left < 12) left = Math.min(Math.max(12, a.left), W - w - 12)
      const top = Math.max(12, Math.min(a.top - 8, H - h - 12))
      setPos({ left, top, origin: `${a.left + a.width / 2 - left}px ${a.top + a.height / 2 - top}px` })
    }
    requestAnimationFrame(() => el.querySelector('[data-autofocus], button, input')?.focus({ preventScroll: true }))
  }, [anchor, modal])

  const style = pos ? { left: pos.left, top: pos.top, '--origin': pos.origin } : { visibility: 'hidden' }
  return createPortal(
    <>
      <div className={`cal-scrim${modal ? ' cal-scrim--modal' : ''}${leaving ? ' is-leaving' : ''}`} onClick={close} />
      <div
        ref={ref} role="dialog" aria-modal={modal ? 'true' : undefined} aria-label={label}
        className={`glass cal-pop cal-ui${modal ? ' cal-pop--modal' : ''}${pos?.left == null ? ' cal-pop--center' : ''}${leaving ? ' is-leaving' : ''} ${className}`}
        style={style}
      >
        <span className="glass__liquid" aria-hidden="true" />
        {children(close)}
      </div>
    </>,
    document.body,
  )
}

// Measured sliding pill for Month / Week / Day: it stretches like a droplet while it moves.
function ViewSwitch({ view, onChange }) {
  const wrap = useRef()
  const [ind, setInd] = useState(null)
  const [moving, setMoving] = useState(false)
  useLayoutEffect(() => {
    const measure = () => {
      const b = wrap.current?.querySelector(`[data-view="${view}"]`)
      if (b) setInd({ left: b.offsetLeft, width: b.offsetWidth })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [view])
  const pick = (v) => {
    if (v === view) return
    setMoving(true); setTimeout(() => setMoving(false), 480)
    onChange(v)
  }
  return (
    <div className="cal-views" role="tablist" aria-label="Calendar view" ref={wrap}>
      {ind && <span className={`cal-views__pill${moving ? ' is-moving' : ''}`} style={{ transform: `translateX(${ind.left}px)`, width: ind.width }} aria-hidden="true" />}
      {VIEWS.map((v) => (
        <button key={v} role="tab" data-view={v} aria-selected={view === v} className={`lq${view === v ? ' is-on' : ''}`} onClick={() => pick(v)}>
          {v[0].toUpperCase() + v.slice(1)}
        </button>
      ))}
    </div>
  )
}

// ====================================================================================
export default function Calendar({ view: viewProp, go, notify }) {
  useLiquidPress()
  const demo = useDemo()
  const view = VIEWS.includes(viewProp) ? viewProp : 'month'
  const [cursor, setCursor] = useState(CAL_TODAY)
  const [dir, setDir] = useState(0)
  const [query, setQuery] = useState('')
  const [cats, setCats] = useState(() => new Set(CATEGORIES.map((c) => c.id)))
  const [who, setWho] = useState(null)
  const [pop, setPop] = useState(null) // { kind, anchor, ... }
  const [fresh, setFresh] = useState(null)
  const [leavingIds, setLeavingIds] = useState(() => new Set())
  const [connected, setConnected] = useState({})

  const open = (kind, e, extra = {}) => {
    const el = e?.currentTarget
    setPop({ kind, anchor: el ? { el, rect: el.getBoundingClientRect() } : null, ...extra })
  }

  const events = useMemo(() => {
    const q = query.trim().toLowerCase()
    return demo.events.filter((e) => cats.has(e.cat)
      && (!who || e.people.includes(who))
      && (!q || `${e.title} ${e.client} ${e.project} ${TAG[e.cat]}`.toLowerCase().includes(q)))
  }, [demo.events, cats, who, query])
  const on = (date) => events.filter((e) => e.date === date)

  const setView = (v) => go(`content-calendar/${v}`)
  const step = (k) => {
    setDir(k)
    const d = parse(cursor)
    if (view === 'month') { d.setDate(1); d.setMonth(d.getMonth() + k); setCursor(iso(d)) } else setCursor(addDays(cursor, view === 'week' ? 7 * k : k))
  }
  const jump = (date, v) => { setDir(date < cursor ? -1 : 1); setCursor(date); if (v && v !== view) setView(v) }

  const cur = parse(cursor)
  const ws = weekStart(cursor)
  const we = addDays(ws, 6)
  const label = view === 'month'
    ? `${MONTHS[cur.getMonth()]} ${cur.getFullYear()}`
    : view === 'week'
      ? (parse(ws).getMonth() === parse(we).getMonth()
        ? `${MON3[parse(ws).getMonth()]} ${parse(ws).getDate()} – ${parse(we).getDate()}, ${parse(we).getFullYear()}`
        : `${MON3[parse(ws).getMonth()]} ${parse(ws).getDate()} – ${MON3[parse(we).getMonth()]} ${parse(we).getDate()}, ${parse(we).getFullYear()}`)
      : `${DAYS[cur.getDay()]}, ${cur.getDate()} ${MON3[cur.getMonth()]} ${cur.getFullYear()}`

  // ---------- actions (all in memory) ----------
  const remove = (ev) => {
    setLeavingIds((s) => new Set(s).add(ev.id))
    setTimeout(() => { demo.removeEvent(ev.id); setLeavingIds((s) => { const n = new Set(s); n.delete(ev.id); return n }) }, 320)
    notify(`“${ev.title}” deleted · demo only, reload to restore`)
  }
  const save = (ev) => {
    const isNew = !demo.events.some((x) => x.id === ev.id)
    demo.saveEvent(ev)
    setFresh(ev.id); setTimeout(() => setFresh(null), 1600)
    jump(ev.date)
    notify(isNew ? `“${ev.title}” added to ${parse(ev.date).getDate()} ${MON3[parse(ev.date).getMonth()]} · demo only` : `“${ev.title}” updated`)
  }
  const join = (ev) => notify(`Demo: “${ev.title}” has no real meeting link`)
  const chipCls = (ev) => `cal-ev cal-ev--${ev.cat}${ev.done ? ' is-done' : ''}${fresh === ev.id ? ' is-new' : ''}${leavingIds.has(ev.id) ? ' is-leaving' : ''}${pop?.ev?.id === ev.id ? ' is-active' : ''}`
  const openEvent = (ev) => (e) => { e.stopPropagation(); open('event', e, { ev }) }
  const createAt = (date, start) => (e) => open('create', e, { draft: { date, start: start ?? 600, end: (start ?? 600) + 60 } })

  const filtersOn = cats.size < CATEGORIES.length || who

  return (
    <section className="dp cal cal-ui" aria-labelledby="step-title">
      <div className="cal-hero">
      <div className="cal-top">
        <h1 id="step-title" tabIndex={-1}>Calendar</h1>
        <div className="cal-nav">
          <button className="cal-round lq" aria-label={`Previous ${view}`} onClick={() => step(-1)}><Icon n="left" s={18} /></button>
          <button className="cal-round lq" aria-label={`Next ${view}`} onClick={() => step(1)}><Icon n="right" s={18} /></button>
          <button className="cal-btn lq" onClick={(e) => jump(CAL_TODAY)}>Today</button>
          <button className="cal-label lq" aria-haspopup="dialog" onClick={(e) => open('picker', e)}>
            <span key={label} className="cal-label__text">{label}</span><Icon n="down" s={18} />
          </button>
        </div>
        <ViewSwitch view={view} onChange={setView} />
      </div>

      <div className="cal-tools">
        <label className="cal-search">
          <Icon n="search" s={18} />
          <input type="search" placeholder="Search events, clients, projects" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search events" />
        </label>
        <button className={`cal-btn lq${filtersOn ? ' is-on' : ''}`} aria-haspopup="dialog" onClick={(e) => open('filter', e)}>
          <Icon n="filter" s={18} /> Filter{filtersOn ? <span className="cal-count">{CATEGORIES.length - cats.size + (who ? 1 : 0)}</span> : null}
        </button>
        <span className="cal-tools__gap" />
        <button className="cal-btn cal-btn--ghost lq" aria-haspopup="dialog" aria-label="Connect Calendar" onClick={(e) => open('connect', e)}><Icon n="link" s={18} /> <span className="cal-hide-sm">Connect Calendar</span></button>
        <button className="cal-btn cal-btn--dark lq" aria-haspopup="dialog" onClick={createAt(view === 'month' ? (cursor.slice(0, 7) === CAL_TODAY.slice(0, 7) ? CAL_TODAY : cursor) : cursor, 600)}><Icon n="plus" s={18} /> Create Event</button>
      </div>

      </div>

      <div className="cal-team">
        <b>Team availability</b>
        {AVAILABILITY.map((id) => {
          const p = person(id)
          return (
            <button key={id} className={`cal-team__p lq${who === id ? ' is-on' : ''}`} aria-pressed={who === id} onClick={() => setWho(who === id ? null : id)} title={who === id ? 'Show everyone' : `Show ${p.name}’s events`}>
              <Avatar id={id} size={28} />
              <span><b>{p.name}</b><small className={p.status === 'In meeting' ? 'is-busy' : ''}>{p.status}</small></span>
            </button>
          )
        })}
        {who && <button className="cal-team__clear lq" onClick={() => setWho(null)}>Showing {person(who).name} · clear</button>}
      </div>

      <div className="cal-legend" role="group" aria-label="Event types">
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`lq${cats.has(c.id) ? '' : ' is-off'}`} aria-pressed={cats.has(c.id)}
            onClick={() => setCats((s) => { const n = new Set(s); n.has(c.id) ? n.delete(c.id) : n.add(c.id); return n.size ? n : new Set(CATEGORIES.map((x) => x.id)) })}>
            <i className={`cal-dot cal-dot--${c.id}`} />{c.label}
          </button>
        ))}
      </div>

      <div key={`${view}-${view === 'month' ? cursor.slice(0, 7) : view === 'week' ? ws : cursor}`} className="cal-stage" style={{ '--dir': dir }}>
        {view === 'month' && <Month cursor={cursor} on={on} chipCls={chipCls} openEvent={openEvent} createAt={createAt}
          openDay={(date) => jump(date, 'day')} more={(date, e) => open('day', e, { date })} />}
        {view === 'week' && <Week ws={ws} on={on} chipCls={chipCls} openEvent={openEvent} createAt={createAt} openDay={(date) => jump(date, 'day')} />}
        {view === 'day' && <Day date={cursor} list={on(cursor).sort(byTime)} all={demo.events} chipCls={chipCls} openEvent={openEvent} createAt={createAt} join={join} />}
      </div>

      {pop?.kind === 'event' && (
        <Glass anchor={pop.anchor} label={pop.ev.title} className="cal-pop--event" onClose={() => setPop((p) => (p === pop ? null : p))}>
          {(close) => {
            const ev = demo.events.find((x) => x.id === pop.ev.id) || pop.ev
            const d = parse(ev.date)
            return (
              <>
                <div className={`cal-pop__band cal-pop__band--${ev.cat}`} />
                <div className="cal-pop__head">
                  <span className={`cal-tag cal-tag--${ev.cat}`}>{TAG[ev.cat]}</span>
                  <button className="cal-x lq" aria-label="Close" onClick={close}><Icon n="close" s={18} /></button>
                </div>
                <h2 className={ev.done ? 'is-done' : ''}>{ev.title}</h2>
                <p className="cal-pop__when">{DAYS[d.getDay()]}, {d.getDate()} {MON3[d.getMonth()]} · {ev.cat === 'deadline' ? `due ${hm(ev.start)}` : `${hm(ev.start)} – ${hm(ev.end)}`}</p>
                <p className="cal-pop__meta">{ev.client} · {ev.project}</p>
                <div className="cal-pop__people">
                  {ev.people.map((id) => <span key={id}><Avatar id={id} /> {person(id).name}</span>)}
                </div>
                <div className="cal-pop__actions">
                  {(ev.cat === 'meeting' || ev.cat === 'internal') && <button className="cal-btn cal-btn--dark lq" data-autofocus onClick={() => join(ev)}><Icon n="video" s={18} /> Join</button>}
                  <button className={`cal-btn lq${ev.done ? ' is-on' : ''}`} onClick={() => demo.toggleEventDone(ev.id)}><Icon n="check" s={18} /> {ev.done ? 'Done' : 'Mark done'}</button>
                  <button className="cal-btn lq" onClick={() => setPop({ kind: 'create', anchor: pop.anchor, draft: ev })}><Icon n="edit" s={18} /> Edit</button>
                  <button className="cal-btn cal-btn--danger lq" aria-label="Delete event" onClick={() => { close(); remove(ev) }}><Icon n="trash" s={18} /></button>
                </div>
              </>
            )
          }}
        </Glass>
      )}

      {pop?.kind === 'day' && (
        <Glass anchor={pop.anchor} label={`Events on ${pop.date}`} className="cal-pop--day" onClose={() => setPop((p) => (p === pop ? null : p))}>
          {(close) => {
            const d = parse(pop.date)
            return (
              <>
                <div className="cal-pop__head">
                  <h2>{DAYS[d.getDay()]} <span>{d.getDate()} {MON3[d.getMonth()]}</span></h2>
                  <button className="cal-x lq" aria-label="Close" onClick={close}><Icon n="close" s={18} /></button>
                </div>
                <div className="cal-pop__list">
                  {on(pop.date).sort(byTime).map((ev, i) => (
                    <button key={ev.id} className={`${chipCls(ev)} cal-ev--row lq`} style={{ '--i': i }} onClick={(e) => setPop({ kind: 'event', ev, anchor: { el: e.currentTarget, rect: e.currentTarget.getBoundingClientRect() } })}>
                      <b>{ev.title}</b><small>{hm(ev.start)}</small>
                    </button>
                  ))}
                </div>
                <button className="cal-btn cal-btn--wide lq" onClick={() => { close(); jump(pop.date, 'day') }}>Open day view</button>
              </>
            )
          }}
        </Glass>
      )}

      {pop?.kind === 'picker' && (
        <Glass anchor={pop.anchor} label="Choose month" className="cal-pop--picker" onClose={() => setPop((p) => (p === pop ? null : p))}>
          {(close) => <Picker cursor={cursor} pick={(date) => { close(); jump(date) }} />}
        </Glass>
      )}

      {pop?.kind === 'filter' && (
        <Glass anchor={pop.anchor} label="Filter events" className="cal-pop--filter" onClose={() => setPop((p) => (p === pop ? null : p))}>
          {(close) => (
            <>
              <div className="cal-pop__head"><h2>Filter</h2><button className="cal-x lq" aria-label="Close" onClick={close}><Icon n="close" s={18} /></button></div>
              <p className="cal-pop__sub">Event types</p>
              {CATEGORIES.map((c) => (
                <label key={c.id} className="cal-toggle">
                  <i className={`cal-dot cal-dot--${c.id}`} />{c.label}
                  <input type="checkbox" checked={cats.has(c.id)} onChange={() => setCats((s) => { const n = new Set(s); n.has(c.id) ? n.delete(c.id) : n.add(c.id); return n })} />
                  <span className="cal-switch" aria-hidden="true" />
                </label>
              ))}
              <p className="cal-pop__sub">People</p>
              <div className="cal-chips">
                {PEOPLE.map((p) => (
                  <button key={p.id} className={`lq${who === p.id ? ' is-on' : ''}`} aria-pressed={who === p.id} onClick={() => setWho(who === p.id ? null : p.id)}><Avatar id={p.id} size={22} /> {p.name}</button>
                ))}
              </div>
              <div className="cal-pop__actions">
                <button className="cal-btn lq" onClick={() => { setCats(new Set(CATEGORIES.map((x) => x.id))); setWho(null) }}>Clear all</button>
                <button className="cal-btn cal-btn--dark lq" onClick={close}>Show {events.length} events</button>
              </div>
            </>
          )}
        </Glass>
      )}

      {pop?.kind === 'connect' && (
        <Glass anchor={pop.anchor} modal label="Connect a calendar" className="cal-pop--connect" onClose={() => setPop((p) => (p === pop ? null : p))}>
          {(close) => (
            <>
              <div className="cal-pop__head"><h2>Connect Calendar</h2><button className="cal-x lq" aria-label="Close" onClick={close}><Icon n="close" s={18} /></button></div>
              <p className="cal-pop__meta">Sync meetings from your team’s calendars. In the public demo nothing is connected: no sign-in opens and no data leaves this page.</p>
              {[['google', 'Google Calendar', 'G'], ['outlook', 'Outlook', 'O'], ['apple', 'Apple Calendar', 'A'], ['ics', 'ICS link', '⌁']].map(([id, name, mark], i) => (
                <div key={id} className="cal-provider" style={{ '--i': i }}>
                  <span className={`cal-provider__mark cal-provider__mark--${id}`}>{mark}</span>
                  <b>{name}</b>
                  <button
                    className={`cal-btn lq${connected[id] === 'on' ? ' is-on' : ''}${connected[id] === 'busy' ? ' is-busy' : ''}`}
                    disabled={connected[id] === 'busy'}
                    onClick={() => {
                      if (connected[id] === 'on') { setConnected((c) => ({ ...c, [id]: null })); return }
                      setConnected((c) => ({ ...c, [id]: 'busy' }))
                      setTimeout(() => { setConnected((c) => ({ ...c, [id]: 'on' })); notify(`Demo: ${name} sync is simulated, no account was connected`) }, 900)
                    }}
                  >
                    {connected[id] === 'on' ? <><Icon n="check" s={16} /> Preview</> : connected[id] === 'busy' ? <span className="cal-spin" aria-label="Connecting" /> : 'Connect'}
                  </button>
                </div>
              ))}
            </>
          )}
        </Glass>
      )}

      {pop?.kind === 'create' && (
        <Glass anchor={pop.anchor} modal label={pop.draft.id ? 'Edit event' : 'Create event'} className="cal-pop--create" onClose={() => setPop((p) => (p === pop ? null : p))}>
          {(close) => <EventForm draft={pop.draft} onSave={(ev) => { close(); save(ev) }} close={close} />}
        </Glass>
      )}
    </section>
  )
}

// ---------- Month ----------
function Month({ cursor, on, chipCls, openEvent, createAt, openDay, more }) {
  const c = parse(cursor)
  const first = new Date(c.getFullYear(), c.getMonth(), 1)
  const days = new Date(c.getFullYear(), c.getMonth() + 1, 0).getDate()
  const lead = first.getDay()
  const cells = Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => {
    const d = i - lead + 1
    return d >= 1 && d <= days ? iso(new Date(c.getFullYear(), c.getMonth(), d)) : null
  })
  return (
    <div className="cal-month" role="grid" aria-label="Month">
      <div className="cal-month__head" role="row">{DAY3.map((d) => <span key={d} role="columnheader">{d}</span>)}</div>
      <div className="cal-month__grid">
        {cells.map((date, i) => {
          if (!date) return <div key={i} className="cal-cell is-empty" role="gridcell" />
          const list = on(date).sort(monthChips)
          const shown = list.slice(0, 2)
          return (
            <div key={date} className={`cal-cell${date === CAL_TODAY ? ' is-today' : ''}`} role="gridcell" style={{ '--i': i }} title="Click empty space to add an event"
              onClick={(e) => (list.length && window.innerWidth < 760 ? more(date, e) : createAt(date, 600)(e))}>
              <button className="cal-cell__n lq" aria-label={`Open ${date}`} onClick={(e) => { e.stopPropagation(); openDay(date) }}>{parse(date).getDate()}</button>
              {shown.map((ev) => (
                <button key={ev.id} className={`${chipCls(ev)} lq`} onClick={openEvent(ev)}>{ev.title}</button>
              ))}
              {list.length > 2 && <button className="cal-more lq" onClick={(e) => { e.stopPropagation(); more(date, e) }}>+{list.length - 2} more</button>}
              {list.length > 0 && <span className="cal-cell__dots" aria-hidden="true">{list.slice(0, 4).map((ev) => <i key={ev.id} className={`cal-dot cal-dot--${ev.cat}`} />)}</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Side-by-side lanes for events that overlap in time (week + day views).
function lanes(list) {
  const out = new Map()
  let cluster = [], ends = [], end = -1
  const flush = () => { cluster.forEach((e) => { out.get(e.id).n = ends.length }); cluster = []; ends = []; end = -1 }
  ;[...list].sort((a, b) => a.start - b.start || b.end - a.end).forEach((e) => {
    if (cluster.length && e.start >= end) flush()
    let l = ends.findIndex((x) => x <= e.start)
    if (l < 0) { l = ends.length; ends.push(e.end) } else ends[l] = e.end
    out.set(e.id, { l, n: 1 }); cluster.push(e); end = Math.max(end, e.end)
  })
  flush()
  return out
}

// ---------- Week ----------
const W_START = 8, W_END = 19, W_ROW = 54
function Week({ ws, on, chipCls, openEvent, createAt, openDay }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i))
  const hours = Array.from({ length: W_END - W_START }, (_, i) => W_START + i)
  const scroller = useRef()
  useEffect(() => { if (scroller.current) scroller.current.scrollTop = 0 }, [])
  return (
    <div className="cal-week">
      <div className="cal-week__scroll" ref={scroller}>
        <div className="cal-week__inner">
          <div className="cal-week__head">
            <span />
            {days.map((d) => (
              <button key={d} className={`lq${d === CAL_TODAY ? ' is-today' : ''}`} onClick={() => openDay(d)}>{DAY3[parse(d).getDay()]} {parse(d).getDate()}</button>
            ))}
          </div>
          <div className="cal-week__body" style={{ height: hours.length * W_ROW }}>
            <div className="cal-week__gutter">{hours.map((h) => <span key={h} style={{ top: (h - W_START) * W_ROW }}>{hourLabel(h)}</span>)}</div>
            {days.map((d, col) => (
              <div key={d} className={`cal-week__col${d === CAL_TODAY ? ' is-today' : ''}`}
                onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); const m = W_START * 60 + Math.floor(((e.clientY - r.top) / W_ROW) * 2) * 30; createAt(d, Math.min(m, (W_END - 1) * 60))(e) }}>
                {(() => { const L = lanes(on(d)); return on(d).map((ev, i) => {
                  const top = ((ev.start - W_START * 60) / 60) * W_ROW + 2
                  const h = Math.max(((ev.end - ev.start) / 60) * W_ROW - 4, 26)
                  return (
                    <button key={ev.id} className={`${chipCls(ev)} cal-ev--block lq`} style={{ top, height: h, '--i': col + i, '--l': L.get(ev.id).l, '--n': L.get(ev.id).n }} onClick={openEvent(ev)} title={`${ev.title} · ${hm(ev.start)} – ${hm(ev.end)}`}>
                      <b>{ev.title}</b>
                      {h >= 36 && ev.cat !== 'deadline' && L.get(ev.id).n < 3 && <small>{hm(ev.start)} – {hm(ev.end)}</small>}
                    </button>
                  )
                }) })()}
                {d === CAL_TODAY && <span className="cal-now" style={{ top: ((CAL_NOW - W_START * 60) / 60) * W_ROW }} aria-label="Now" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------- Day ----------
const D_START = 8, D_END = 20, D_ROW = 100
function Day({ date, list, all, chipCls, openEvent, createAt, join }) {
  const hours = Array.from({ length: D_END - D_START }, (_, i) => D_START + i)
  const L = lanes(list)
  const isToday = date === CAL_TODAY
  const next = isToday ? list.find((e) => e.start > CAL_NOW && e.cat !== 'deadline') : list.find((e) => e.cat !== 'deadline')
  const tomorrow = addDays(date, 1)
  const glance = [
    ['Meetings', list.filter((e) => e.cat === 'meeting' || e.cat === 'internal').length],
    ['Approvals', list.filter((e) => e.cat === 'design' && /approval/i.test(e.title)).length],
    ['Launches', list.filter((e) => e.cat === 'campaign').length],
    ['Deadlines due tomorrow', all.filter((e) => e.date === tomorrow && e.cat === 'deadline').length],
  ]
  const scroller = useRef()
  useEffect(() => { if (scroller.current && isToday) scroller.current.scrollTop = 0 }, [isToday])
  return (
    <div className="cal-day">
      <div className="cal-day__scroll" ref={scroller}>
        <div className="cal-day__body" style={{ height: hours.length * D_ROW }}
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); createAt(date, Math.min(D_START * 60 + Math.floor(((e.clientY - r.top) / D_ROW) * 2) * 30, (D_END - 1) * 60))(e) }}>
          {hours.map((h) => <span key={h} className="cal-day__hour" style={{ top: (h - D_START) * D_ROW }}>{hourLabel(h)}</span>)}
          {list.map((ev, i) => {
            const top = ((ev.start - D_START * 60) / 60) * D_ROW + 2
            const h = Math.max(((ev.end - ev.start) / 60) * D_ROW - 4, 48)
            const lane = L.get(ev.id)
            return (
              <div key={ev.id} role="button" tabIndex={0} className={`${chipCls(ev)} cal-ev--card${lane.n > 1 ? ' is-split' : ''} lq`} style={{ top, height: h, '--i': i, '--l': lane.l, '--n': lane.n }}
                onClick={openEvent(ev)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openEvent(ev)(e))}>
                <div className="cal-ev__main">
                  <p><b>{ev.title}</b> <span className="cal-tag">{TAG[ev.cat]}</span></p>
                  {h > 56 && <small>{ev.cat === 'deadline' ? `Due ${hm(ev.start)}` : `${hm(ev.start)} – ${hm(ev.end)}`} · {ev.client === 'Internal' ? 'Internal' : ev.client.split(' ')[0]} · {ev.project}</small>}
                </div>
                <Faces ids={ev.people} />
                {(ev.cat === 'meeting' || ev.cat === 'internal') && (
                  <button className="cal-btn cal-btn--dark cal-btn--sm lq" onClick={(e) => { e.stopPropagation(); join(ev) }}><Icon n="video" s={16} /> Join</button>
                )}
                <button className="cal-round cal-round--flat lq" aria-label={`More for ${ev.title}`} onClick={openEvent(ev)}><Dots /></button>
              </div>
            )
          })}
          {isToday && <span className="cal-now cal-now--day" style={{ top: ((CAL_NOW - D_START * 60) / 60) * D_ROW }}><b>{hm(CAL_NOW)}</b></span>}
          {!list.length && <p className="cal-day__empty">Nothing scheduled. Click anywhere on the timeline to add an event.</p>}
        </div>
      </div>
      <aside className="cal-day__side">
        <div className="cal-card cal-card--next">
          <small>Up next</small>
          {next ? (
            <>
              <h3>{next.title}</h3>
              <p>{hm12(next.start)} – {hm12(next.end)} {ampm(next.end)}{isToday ? ` · starts in ${next.start - CAL_NOW} min` : ''}</p>
              <button className="cal-btn cal-btn--dark lq" onClick={() => join(next)}><Icon n="video" s={18} /> Join meeting</button>
            </>
          ) : <p>No more events today.</p>}
        </div>
        <div className="cal-card">
          <small>Today at a glance</small>
          {glance.map(([k, v]) => <p key={k} className="cal-card__row"><span>{k}</span><b>{v}</b></p>)}
        </div>
      </aside>
    </div>
  )
}

// ---------- month picker ----------
function Picker({ cursor, pick }) {
  const [year, setYear] = useState(parse(cursor).getFullYear())
  const m = parse(cursor).getMonth()
  return (
    <>
      <div className="cal-pop__head">
        <button className="cal-round lq" aria-label="Previous year" onClick={() => setYear(year - 1)}><Icon n="left" s={18} /></button>
        <h2 key={year} className="cal-year">{year}</h2>
        <button className="cal-round lq" aria-label="Next year" onClick={() => setYear(year + 1)}><Icon n="right" s={18} /></button>
      </div>
      <div className="cal-months">
        {MON3.map((name, i) => (
          <button key={name} style={{ '--i': i }} className={`lq${i === m && year === parse(cursor).getFullYear() ? ' is-on' : ''}${year === 2026 && i === 10 ? ' is-now' : ''}`} onClick={() => pick(iso(new Date(year, i, 1)))}>{name}</button>
        ))}
      </div>
      <button className="cal-btn cal-btn--wide lq" onClick={() => pick(CAL_TODAY)}>Jump to today</button>
    </>
  )
}

// ---------- create / edit ----------
function EventForm({ draft, onSave, close }) {
  const [f, setF] = useState({ title: '', cat: 'meeting', client: 'Internal', project: '', people: ['AB'], ...draft, start: hm(draft.start).padStart(5, '0'), end: hm(draft.end).padStart(5, '0') })
  const [err, setErr] = useState('')
  const [shake, setShake] = useState(0)
  const set = (k) => (e) => { setErr(''); setF({ ...f, [k]: e.target ? e.target.value : e }) }
  const toMin = (t) => { const [a, b] = t.split(':').map(Number); return a * 60 + b }
  const submit = (e) => {
    e.preventDefault()
    const msg = !f.title.trim() ? 'Give the event a title' : !f.date ? 'Pick a date' : toMin(f.end) <= toMin(f.start) ? 'End time must be after the start' : ''
    if (msg) { setErr(msg); setShake((s) => s + 1); return }
    onSave({ ...f, id: draft.id || `ev-${Date.now()}`, title: f.title.trim(), project: f.project.trim() || 'General', start: toMin(f.start), end: toMin(f.end), done: draft.done || false })
  }
  return (
    <form onSubmit={submit} className={shake ? 'is-shaking' : ''} key={shake} noValidate>
      <div className="cal-pop__head"><h2>{draft.id ? 'Edit event' : 'Create event'}</h2><button type="button" className="cal-x lq" aria-label="Close" onClick={close}><Icon n="close" s={18} /></button></div>
      <label className="cal-field"><span>Title</span><input data-autofocus value={f.title} onChange={set('title')} placeholder="e.g. Moodboard review" /></label>
      <div className="cal-field"><span>Type</span>
        <div className="cal-chips">
          {CATEGORIES.map((c) => (
            <button type="button" key={c.id} className={`lq${f.cat === c.id ? ' is-on' : ''}`} aria-pressed={f.cat === c.id} onClick={() => setF({ ...f, cat: c.id })}><i className={`cal-dot cal-dot--${c.id}`} />{TAG[c.id]}</button>
          ))}
        </div>
      </div>
      <div className="cal-row3">
        <label className="cal-field"><span>Date</span><input type="date" value={f.date} onChange={set('date')} /></label>
        <label className="cal-field"><span>Start</span><input type="time" step="900" value={f.start} onChange={set('start')} /></label>
        <label className="cal-field"><span>End</span><input type="time" step="900" value={f.end} onChange={set('end')} /></label>
      </div>
      <div className="cal-row2">
        <label className="cal-field"><span>Client</span><select value={f.client} onChange={set('client')}>{CAL_CLIENTS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="cal-field"><span>Project</span><input value={f.project} onChange={set('project')} placeholder="Optional" /></label>
      </div>
      <div className="cal-field"><span>People</span>
        <div className="cal-chips">
          {PEOPLE.map((p) => {
            const onP = f.people.includes(p.id)
            return <button type="button" key={p.id} className={`lq${onP ? ' is-on' : ''}`} aria-pressed={onP} onClick={() => setF({ ...f, people: onP ? f.people.filter((x) => x !== p.id) : [...f.people, p.id] })}><Avatar id={p.id} size={22} /> {p.name}</button>
          })}
        </div>
      </div>
      {err && <p className="cal-err" role="alert">{err}</p>}
      <div className="cal-pop__actions">
        <span className="cal-pop__note">Demo only · resets on reload</span>
        <button type="button" className="cal-btn lq" onClick={close}>Cancel</button>
        <button type="submit" className="cal-btn cal-btn--dark lq">{draft.id ? 'Save changes' : 'Create event'}</button>
      </div>
    </form>
  )
}
