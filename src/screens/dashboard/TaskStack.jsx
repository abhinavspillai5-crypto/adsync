import { useEffect, useRef, useState } from 'react'
import { client, person, project } from '../../demo/data.js'
import { useDemo } from '../../demo/store.jsx'

// "Task" component from the Figma home frame (instance "task dashborad", 680×370): four cards that
// overlap like a stack. The Figma stack shows one card raised (peach, larger title); here every
// card does that on hover / focus. A click opens the card in place: it rises to the front and
// reveals the task's details with the same actions the Tasks page has. Everything is demo data.

const IDS = ['t1', 't2', 't3', 't4']
const TOPS = [0, 86, 170, 250] // Figma offsets (each card is 120 tall)
const OPEN_H = 250
// Project chip colours and labels from the Figma cards
const CHIP = [
  { label: 'Monsoon Launch', bg: '#ffb2b2', color: '#bc0000' },
  { label: 'Lumen · Reporting', bg: '#e8effe', color: '#2563eb' },
  { label: 'Festive Teaser', bg: '#fff', color: '#f70', ring: true },
  { label: 'Monsoon Launch', bg: '#fcc6ff', color: '#c800d2' },
]
const A = (f) => `./assets/dash/${f}`

export default function TaskStack({ className, style, onOpen }) {
  const { tasks, setTaskStatus } = useDemo()
  const [open, setOpen] = useState(null)
  const root = useRef(null)
  const list = IDS.map((id) => tasks.find((t) => t.id === id)).filter(Boolean)

  useEffect(() => {
    if (!open) return undefined
    const key = (e) => { if (e.key === 'Escape') setOpen(null) }
    const away = (e) => { if (!root.current?.contains(e.target)) setOpen(null) }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', away)
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', away) }
  }, [open])

  return (
    <div className={`${className} dz-tasks dz-stack${open ? ' has-open' : ''}`} style={style} ref={root} onClick={(e) => e.stopPropagation()}>
      {list.map((t, i) => {
        const chip = CHIP[i]
        const isOpen = open === t.id
        const p = project(t.project)
        const done = t.status === 'Done'
        const extra = p ? p.team.filter((m) => !t.people.includes(m)).length : 0
        const top = isOpen ? Math.min(TOPS[i], 370 - OPEN_H) : TOPS[i]
        const today = t.dueKey === 0
        return (
          <div
            key={t.id} data-name={`Task · ${t.title}`}
            className={`dz-stack__card${isOpen ? ' is-open' : ''}${done ? ' is-done' : ''}`}
            style={{ top, height: isOpen ? OPEN_H : 120, zIndex: isOpen ? 20 : i + 1 }}
          >
            <button type="button" className="dz-stack__head" aria-expanded={isOpen} aria-controls={`task-${t.id}`} onClick={() => setOpen(isOpen ? null : t.id)}>
              <span className="dz-stack__title">{t.title}</span>
              <span className={`dz-stack__chip${chip.ring ? ' has-ring' : ''}`} style={{ background: chip.bg, color: chip.color }}>{chip.label}</span>
              <span className="dz-stack__due">
                {today ? <><b>Due today</b>{` · ${t.due.replace(/^Today · /, '')}`}</> : t.due}
              </span>
              <span className="dz-stack__faces" aria-label={`${t.people.length + extra} people`}>
                {t.people.slice(0, 4).map((id) => <img key={id} src={A(`${person(id)?.avatar}.png`)} alt="" width="30" height="30" />)}
                {extra > 0 && <i>+{extra}</i>}
              </span>
            </button>

            <div className="dz-stack__details" id={`task-${t.id}`} hidden={!isOpen}>
              <dl>
                <div><dt>Status</dt><dd><em className={`dz-stack__state is-${t.status.toLowerCase().replace(/\s+/g, '-')}`}>{t.status}</em></dd></div>
                <div><dt>Priority</dt><dd>{t.priority}</dd></div>
                <div><dt>Project</dt><dd>{p?.name}{p && client(p.client) ? ` · ${client(p.client).name}` : ''}</dd></div>
                <div><dt>Assigned</dt><dd>{t.people.map((id) => person(id)?.name.split(' ')[0]).join(', ')}</dd></div>
              </dl>
              {p && (
                <div className="dz-stack__prog" role="meter" aria-label="Project progress" aria-valuenow={p.progress} aria-valuemin={0} aria-valuemax={100}>
                  <span>Project progress</span><i><u style={{ width: `${p.progress}%` }} /></i><b>{p.progress}%</b>
                </div>
              )}
              <div className="dz-stack__actions">
                <button type="button" className="dz-stack__btn" onClick={() => setOpen(null)}>Close</button>
                <button type="button" className="dz-stack__btn" onClick={() => setTaskStatus(t.id, done ? 'To do' : 'Done')}>{done ? 'Reopen' : 'Mark done'}</button>
                <button type="button" className="dz-stack__btn dz-stack__btn--dark" onClick={() => onOpen?.(t, root.current)}>Open task →</button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
