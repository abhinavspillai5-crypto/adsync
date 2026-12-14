// Generated from the Figma frame "dashbord home" (1246:2697) and adapted by hand.
// Every card keeps its exact Figma geometry; styles/dashboard.css handles the
// responsive layout and interaction states. Assets live in public/assets/dash.

import TaskStack from './TaskStack.jsx'
import BrandArt from '../../components/BrandArt.jsx'
import SchedulePop from './SchedulePop.jsx'
import { useRef, useState } from 'react'
import { CAMPAIGNS, PROJECTS } from '../../demo/data.js'
import { useDemo } from '../../demo/store.jsx'

const D = (f) => `./assets/dash/${f}`

export function TaskBoard({ className, style }) {
  return (
    <div className={className} style={style}>
      <button style={{ position: "absolute", backgroundColor: "#fff", display: "block", cursor: "pointer", top: "0", right: "0", bottom: "67.57%", left: "0", overflow: "hidden", borderRadius: 24 }} data-name="Task · Approve Monsoon hero banner">
        <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "1.28", left: 14, color: "#202020", fontSize: 16, textAlign: "left", top: 19, whiteSpace: "nowrap" }}>
          Approve Monsoon hero banner
        </p>
        <div style={{ position: "absolute", backgroundColor: "#ffb2b2", height: 23, left: "auto", right: 36, overflow: "hidden", borderRadius: 12, top: 12, width: 114 }} data-name="Project · Monsoon Launch">
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 400, lineHeight: "1.28", left: 10, fontSize: 12, color: "#bc0000", textAlign: "left", top: 4, whiteSpace: "nowrap" }}>
            Monsoon Launch
          </p>
        </div>
        <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 400, lineHeight: "0", left: 14, color: "#202020", fontSize: 12, textAlign: "left", top: 60, whiteSpace: "nowrap" }}>
          <span style={{ lineHeight: "1.28", color: "red" }}>Due today</span>
          <span style={{ lineHeight: "1.28" }}>{` · 11 Nov 2026`}</span>
        </p>
        <div style={{ position: "absolute", display: "contents", left: "auto", right: 137, top: 54 }}>
          <div style={{ position: "absolute", left: "auto", right: 120, width: 30, height: 30, top: 54 }} data-name="Team member 1">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-1.png")} width="30" />
          </div>
          <div style={{ position: "absolute", left: "auto", right: 99, width: 30, height: 30, top: 54 }} data-name="Team member 2">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-2.png")} width="30" />
          </div>
          <div style={{ position: "absolute", left: "auto", right: 78, width: 30, height: 30, top: 54 }} data-name="Team member 3">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-3.png")} width="30" />
          </div>
          <div style={{ position: "absolute", left: "auto", right: 57, width: 30, height: 30, top: 54 }} data-name="Team member 4">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-4.png")} width="30" />
          </div>
          <div style={{ position: "absolute", backgroundColor: "#202020", left: "auto", right: 36, borderRadius: 15, width: 30, height: 30, top: 54 }} data-name="4 more members" />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "'Inter', var(--font)", fontWeight: 400, lineHeight: "1.28", left: "auto", right: 47, fontSize: 10, textAlign: "left", color: "#fff", top: 62, whiteSpace: "nowrap" }}>
            +4
          </p>
        </div>
      </button>
      <div style={{ position: "absolute", backgroundColor: "#fff", borderColor: "#f7f7f7", borderLeftWidth: 2, borderLeftStyle: "solid", borderRightWidth: 2, borderRightStyle: "solid", borderStyle: "solid", borderTopWidth: 2, borderTopStyle: "solid", top: "23.24%", right: "0", bottom: "44.32%", left: "0", overflow: "hidden", borderRadius: 24 }} data-name="Task · Send Q4 report to Lumen">
        <div style={{ position: "absolute", display: "contents", left: "auto", right: 76, top: 52 }}>
          <div style={{ position: "absolute", left: "auto", right: 57, width: 30, height: 30, top: 54 }} data-name="Team member 1">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-1.png")} width="30" />
          </div>
          <div style={{ position: "absolute", left: "auto", right: 36, width: 30, height: 30, top: 54 }} data-name="Team member 2">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-2.png")} width="30" />
          </div>
        </div>
        <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 400, lineHeight: "1.28", left: 12, color: "#202020", fontSize: 12, top: 58, whiteSpace: "nowrap" }}>
          Tomorrow · 12 Nov 2026
        </p>
        <div style={{ position: "absolute", backgroundColor: "#e8effe", height: 23, left: "auto", right: 38, overflow: "hidden", borderRadius: 12, top: 10, width: 114 }} data-name="Project · Monsoon Launch">
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 400, lineHeight: "1.28", left: 7, color: "#2563eb", fontSize: 12, top: 4, whiteSpace: "nowrap" }}>
            Lumen · Reporting
          </p>
        </div>
        <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "1.28", left: 12, color: "#202020", fontSize: 16, top: 17, whiteSpace: "nowrap" }}>
          Send Q4 report to Lumen
        </p>
      </div>
      <div style={{ position: "absolute", backgroundColor: "#ffeedc", borderColor: "#f7f7f7", borderLeftWidth: 2, borderLeftStyle: "solid", borderRightWidth: 2, borderRightStyle: "solid", borderStyle: "solid", borderTopWidth: 2, borderTopStyle: "solid", top: "45.95%", right: "0", bottom: "21.62%", left: "0", overflow: "hidden", borderRadius: 24 }} data-name="Task · Brief the festive script">
        <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "1.28", left: 12, color: "#202020", fontSize: 18, top: 17, whiteSpace: "nowrap" }}>
          Brief the festive script
        </p>
        <div style={{ position: "absolute", display: "contents", left: "auto", right: 97, top: 52 }}>
          <div style={{ position: "absolute", left: "auto", right: 78, width: 30, height: 30, top: 54 }} data-name="Team member 1">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-5.png")} width="30" />
          </div>
          <div style={{ position: "absolute", left: "auto", right: 57, width: 30, height: 30, top: 54 }} data-name="Team member 2">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-6.png")} width="30" />
          </div>
          <div style={{ position: "absolute", left: "auto", right: 36, width: 30, height: 30, top: 54 }} data-name="Team member 3">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-7.png")} width="30" />
          </div>
        </div>
        <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 400, lineHeight: "1.28", left: 12, color: "#202020", fontSize: 12, top: 58, whiteSpace: "nowrap" }}>
          Thu, 12 Nov 2026
        </p>
        <div style={{ position: "absolute", backgroundColor: "#fff", height: 23, left: "auto", right: 38, overflow: "hidden", borderRadius: 12, top: 10, width: 114 }} data-name="Project · Monsoon Launch">
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 400, lineHeight: "1.28", left: 18, color: "#f70", fontSize: 12, top: 4, whiteSpace: "nowrap" }}>
            Festive Teaser
          </p>
        </div>
      </div>
      <div style={{ position: "absolute", backgroundColor: "#fff", borderWidth: 2, borderStyle: "solid", borderColor: "#f7f7f7", top: "67.57%", right: "0", bottom: "0", left: "0", overflow: "hidden", borderRadius: 24 }} data-name="Task · Review influencer shortlist">
        <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "1.28", left: 12, color: "#202020", fontSize: 16, top: 17, whiteSpace: "nowrap" }}>
          Review influencer shortlist
        </p>
        <div style={{ position: "absolute", display: "contents", left: "auto", right: 76, top: 52 }}>
          <div style={{ position: "absolute", left: "auto", right: 57, width: 30, height: 30, top: 54 }} data-name="Team member 1">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-1.png")} width="30" />
          </div>
          <div style={{ position: "absolute", left: "auto", right: 36, width: 30, height: 30, top: 54 }} data-name="Team member 2">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} height="30" src={D("team-member-2.png")} width="30" />
          </div>
        </div>
        <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "1.28", left: 12, color: "#202020", fontSize: 13, top: 58, whiteSpace: "nowrap" }}>
          Fri, 13 Nov 2026
        </p>
        <div style={{ position: "absolute", backgroundColor: "#fcc6ff", height: 23, left: "auto", right: 38, overflow: "hidden", borderRadius: 12, top: 14, width: 114 }} data-name="Project · Monsoon Launch">
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 400, lineHeight: "1.28", left: 6, color: "#c800d2", fontSize: 13, top: 3, whiteSpace: "nowrap" }}>
            Monsoon Launch
          </p>
        </div>
      </div>
    </div>
  );
}

// Everything clickable in the frame names a release-2 screen; the parent decides what that does.
const ACTIONABLE = '[role="link"], [role="button"], .dz-kpi, .dz-card, .dz-tasks > button, [data-name^="Button"], [data-name^="Event"]'
const labelOf = (el) => {
  const named = el.getAttribute('data-name')
  if (named?.startsWith('Task · ')) return named.slice(7)
  const text = (el.innerText || '').split('\n').map((s) => s.trim()).filter(Boolean)
  return text[0] || 'This view'
}

export default function DashboardContent({ onNav, notify, filters = {} }) {
  // Headline figures come from the same sample data (and live approval state) as the other pages.
  const { approvals } = useDemo()
  const activeProjects = PROJECTS.filter((p) => p.status !== 'Completed')
  const atRiskProjects = activeProjects.filter((p) => p.status === 'At risk').length
  const liveCampaigns = CAMPAIGNS.filter((c) => c.status === 'Live').length
  const pending = approvals.filter((a) => !a.decision)
  const clientPending = pending.filter((a) => a.stage === 'Client review').length
  const [ev, setEv] = useState(null) // { id, el, pinned }
  const leave = useRef(0)
  const show = (el, pinned) => { clearTimeout(leave.current); setEv((cur) => ({ id: el.dataset.ev, el, pinned: pinned || (cur?.id === el.dataset.ev && cur.pinned) })) }
  const hide = () => { clearTimeout(leave.current); leave.current = setTimeout(() => setEv((cur) => (cur?.pinned ? cur : null)), 160) }
  const act = (e) => {
    const arrow = e.target.closest('.dz-ev-arrow, [data-name^="Event"]')
    if (arrow) { // events open their details in place; only "View all" goes to the calendar
      const a = arrow.matches('.dz-ev-arrow') ? arrow : arrow.querySelector('.dz-ev-arrow')
      if (a) setEv((cur) => (cur?.id === a.dataset.ev && cur.pinned ? null : { id: a.dataset.ev, el: a, pinned: true }))
      return
    }
    const el = e.target.closest(ACTIONABLE)
    if (el) onNav?.(labelOf(el), el)
  }
  const over = (e) => { const a = e.target.closest?.('.dz-ev-arrow'); if (a) show(a, false) }
  const out = (e) => { if (e.target.closest?.('.dz-ev-arrow')) hide() }
  const key = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="link"], [role="button"]')) {
      e.preventDefault()
      act(e)
    }
  }
  return (
    <div className="dz-frame" onClick={act} onKeyDown={key} onPointerOver={over} onPointerOut={out} onFocus={over}>
      {ev && <SchedulePop ev={ev} onClose={() => setEv(null)} onEnter={() => clearTimeout(leave.current)} onLeave={hide} onCalendar={() => { onNav?.('Open in calendar', ev.el); setEv(null) }} notify={notify} />}
      <div className="dz dz--heroglow" style={{ position: "absolute", height: 77, left: 42, top: 38, width: 1030 }}>
        <div style={{ position: "absolute", height: 74, left: 18, top: 16, width: 1012 }}>
          <div style={{ position: "absolute", top: "-76.35%", right: "-5.58%", bottom: "-76.35%", left: "-5.58%" }}>
            <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265694.svg")} />
          </div>
        </div>
      </div>
      <div className="dz dz--hero" style={{ position: "absolute", backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 2, borderStyle: "solid", borderColor: "#fff", height: 116, left: "calc(50% - 0.5px)", borderRadius: 18, boxShadow: "0px 0px 4.7px 0px rgba(0,0,0,0.15)", top: 25, width: 1074, transform: "translateX(-50%)" }} data-name="Section">
        <div style={{ wordBreak: "break-word", position: "absolute", display: "contents", left: 28, top: 26, whiteSpace: "nowrap" }}>
          <h1 id="step-title" tabIndex={-1} style={{ position: "absolute", margin: 0, fontFamily: "var(--font)", fontWeight: 700, lineHeight: "35.342px", left: 30, color: "#14141f", fontSize: 33.598, top: 28 }}>
            Agency Workspace
          </h1>
          <p style={{ position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "24px", left: 30, color: "#4b4b5c", fontSize: 14.932, top: 64 }}>
            Your campaigns, projects, and team performance at a glance.
          </p>
        </div>
        <div style={{ position: "absolute", display: "flex", gap: 4, alignItems: "center", left: 580, top: 38 }}>
          <div className="dz-pill" role="button" tabIndex={0} style={{ backgroundColor: "black", borderWidth: 2, borderStyle: "solid", borderColor: "#fff", display: "flex", gap: 6, height: 35, alignItems: "center", paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, position: "relative", borderRadius: 24, flexShrink: 0 }}>
            <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 700, justifyContent: "center", lineHeight: "0", position: "relative", flexShrink: 0, fontSize: 12, color: "#fff", whiteSpace: "nowrap" }}>
              <p style={{ lineHeight: "normal" }}>{filters.range || "Last 30 days"}</p>
            </div>
            <div style={{ position: "relative", flexShrink: 0, width: 16, height: 16 }} data-name="Iconly/Regular/Light/Arrow - Down 2">
              <div style={{ position: "absolute", top: "35.42%", right: "20.83%", bottom: "35.41%", left: "20.83%" }} data-name="Arrow - Down 2">
                <div style={{ position: "absolute", top: "-16.08%", right: "-8.03%", bottom: "-16.06%", left: "-8.04%" }}>
                  <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-down-2.svg")} />
                </div>
              </div>
            </div>
          </div>
          <div className="dz-pill" role="button" tabIndex={0} style={{ backgroundColor: "#000", borderWidth: 2, borderStyle: "solid", borderColor: "#fff", display: "flex", gap: 6, height: 35, alignItems: "center", paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, position: "relative", borderRadius: 24, flexShrink: 0 }}>
            <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 700, justifyContent: "center", lineHeight: "0", position: "relative", flexShrink: 0, fontSize: 12, color: "#fff", whiteSpace: "nowrap" }}>
              <p style={{ lineHeight: "normal" }}>{filters.client || "All clients"}</p>
            </div>
            <div style={{ position: "relative", flexShrink: 0, width: 16, height: 16 }} data-name="Iconly/Regular/Light/Arrow - Down 2">
              <div style={{ position: "absolute", top: "35.42%", right: "20.83%", bottom: "35.41%", left: "20.83%" }} data-name="Arrow - Down 2">
                <div style={{ position: "absolute", top: "-16.08%", right: "-8.03%", bottom: "-16.06%", left: "-8.04%" }}>
                  <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-down-2.svg")} />
                </div>
              </div>
            </div>
          </div>
          <div className="dz-pill" role="button" tabIndex={0} style={{ backgroundColor: "black", borderWidth: 2, borderStyle: "solid", borderColor: "#fff", display: "flex", gap: 6, height: 35, alignItems: "center", paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, position: "relative", borderRadius: 24, flexShrink: 0 }}>
            <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 700, justifyContent: "center", lineHeight: "0", position: "relative", flexShrink: 0, fontSize: 12, color: "#fff", whiteSpace: "nowrap" }}>
              <p style={{ lineHeight: "normal" }}>{filters.project || "All projects"}</p>
            </div>
            <div style={{ position: "relative", flexShrink: 0, width: 16, height: 16 }} data-name="Iconly/Regular/Light/Arrow - Down 2">
              <div style={{ position: "absolute", top: "35.42%", right: "20.83%", bottom: "35.41%", left: "20.83%" }} data-name="Arrow - Down 2">
                <div style={{ position: "absolute", top: "-16.08%", right: "-8.03%", bottom: "-16.06%", left: "-8.04%" }}>
                  <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-down-2.svg")} />
                </div>
              </div>
            </div>
          </div>
          <div className="dz-pill" role="button" tabIndex={0} style={{ backgroundColor: "#fff", borderWidth: 2, borderStyle: "solid", borderColor: "#fff", display: "flex", gap: 6, height: 35, alignItems: "center", paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, position: "relative", borderRadius: 24, flexShrink: 0 }}>
            <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 700, justifyContent: "center", lineHeight: "0", position: "relative", flexShrink: 0, fontSize: 12, color: "#000", whiteSpace: "nowrap" }}>
              <p style={{ lineHeight: "normal" }}>New Project</p>
            </div>
            <div style={{ position: "relative", flexShrink: 0, width: 16, height: 16 }} data-name="Plus">
              <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("plus.svg")} />
            </div>
          </div>
        </div>
      </div>
      <div className="dz dz--kpis" style={{ position: "absolute", display: "flex", gap: 15.76, alignItems: "center", left: "calc(50% + 0.5px)", paddingLeft: 5.253, paddingRight: 5.253, paddingTop: 7.88, paddingBottom: 7.88, top: 161, width: 1074, transform: "translateX(-50%)" }}>
        <div className="dz-kpi" style={{ height: 197.001, position: "relative", flexShrink: 0, width: 252.566 }}>
          <div style={{ position: "absolute", height: 197.001, left: 3.51, top: 0, width: 249.855 }}>
            <div style={{ position: "absolute", top: "-0.67%", right: "-0.53%", bottom: "-0.67%", left: "-0.53%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-3.svg")} />
            </div>
          </div>
          <div style={{ position: "absolute", backgroundColor: "#eceae5", height: 10.507, left: 14.01, borderRadius: 11.953, top: 132.65, width: 227.208 }} data-name="Progress track bg">
            <div style={{ position: "absolute", height: 10.507, left: 0, borderRadius: 11.953, top: 0, width: 170.734, backgroundImage: "linear-gradient(187.91151636910126deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} data-name="Progress fill" />
          </div>
          <div style={{ position: "absolute", left: 13.61, width: 40.411, height: 40.411, top: 8.08 }} data-name="Container" />
          <div style={{ position: "absolute", height: 37.38, left: 74.23, top: 1.01, width: 181.847 }}>
            <div style={{ position: "absolute", top: "-1.76%", right: "-0.36%", bottom: "-1.76%", left: "-0.64%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-2.svg")} />
            </div>
          </div>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "20.205px", left: 114.64, color: "#17191f", fontSize: 16.164, top: 10.11, whiteSpace: "nowrap" }}>
            Active Projects
          </p>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", left: 15.33, fontSize: 41.148, color: "#000", top: 61.73, whiteSpace: "nowrap" }}>
            {activeProjects.length}
          </p>
          <div style={{ wordBreak: "break-word", position: "absolute", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 600, justifyContent: "center", lineHeight: "0", left: 14.01, fontSize: 13.133, color: "rgba(0,0,0,0.6)", top: 120.95, whiteSpace: "nowrap", transform: "translateY(-50%)" }}>
            <p>
              <span style={{ lineHeight: "normal", color: "#6a7597" }}>{`${activeProjects.length - atRiskProjects} on track`}</span>
              <span style={{ lineHeight: "normal" }}>{`, `}</span>
              <span style={{ lineHeight: "normal", color: "#bc0000" }}>{`${atRiskProjects} at risk`}</span>
            </p>
          </div>
          <div style={{ position: "absolute", backgroundColor: "#fff", borderWidth: 1, borderStyle: "solid", borderColor: "#fff", display: "flex", height: 34.147, alignItems: "center", justifyContent: "center", left: 138.78, paddingLeft: 7.88, paddingRight: 7.88, paddingTop: 5.253, paddingBottom: 5.253, borderRadius: 274.488, top: 161.54, width: 116.887 }}>
            <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "13.133px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 13.133, whiteSpace: "nowrap" }}>
              View projects
            </p>
          </div>
          <div style={{ position: "absolute", display: "flex", alignItems: "center", left: 14.01, width: 40.411, height: 40.411, top: 8.08 }} data-name="Container">
            <div style={{ display: "flex", alignItems: "center", position: "relative", flexShrink: 0, width: 40.411, height: 40.411 }} data-name="Card title row">
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", borderRadius: 8.061, flexShrink: 0, width: 40.411, height: 40.411, backgroundImage: "linear-gradient(246.11480276512432deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} data-name="Icon tile">
                <div style={{ position: "relative", flexShrink: 0, width: 24.246, height: 24.246 }} data-name="FolderSimple">
                  <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("folder-simple.svg")} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="dz-kpi" style={{ height: 197.001, position: "relative", flexShrink: 0, width: 252.566 }}>
          <div style={{ position: "absolute", height: 197.001, left: 3.5, top: 0, width: 249.855 }}>
            <div style={{ position: "absolute", top: "-0.67%", right: "-0.53%", bottom: "-0.67%", left: "-0.53%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-4.svg")} />
            </div>
          </div>
          <div style={{ position: "absolute", display: "contents", left: 139.18, top: 78.8 }}>
            <div style={{ position: "absolute", height: 11.82, left: 139.18, top: 122.14, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 0, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265734.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 39.4, alignItems: "center", justifyContent: "center", left: 198.28, top: 94.56, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 39.4, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 1, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265739.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 32.834, alignItems: "center", justifyContent: "center", left: 204.85, top: 101.13, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 32.834, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 2, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265744.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 55.16, alignItems: "center", justifyContent: "center", left: 211.42, top: 78.8, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 55.16, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 3, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265745.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 18.387, alignItems: "center", justifyContent: "center", left: 217.99, top: 115.57, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 18.387, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 4, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265746.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 36.774, alignItems: "center", justifyContent: "center", left: 224.55, top: 97.18, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 36.774, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 5, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265747.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 47.28, alignItems: "center", justifyContent: "center", left: 231.12, top: 86.68, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 47.28, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 6, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265748.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 45.967, alignItems: "center", justifyContent: "center", left: 237.68, top: 88, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 45.967, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 7, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265749.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", height: 23.64, left: 145.75, top: 110.32, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 8, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265735.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 32.834, alignItems: "center", justifyContent: "center", left: 191.72, top: 101.13, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 32.834, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 9, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265744.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", height: 32.834, left: 152.32, top: 101.13, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 10, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265736.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 36.774, alignItems: "center", justifyContent: "center", left: 185.15, top: 97.18, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 36.774, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 11, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265747.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", height: 19.7, left: 158.88, top: 114.26, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 12, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265737.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 19.7, alignItems: "center", justifyContent: "center", left: 178.58, top: 114.26, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 19.7, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 13, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265742.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", height: 14.447, left: 165.45, top: 119.51, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 14, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265738.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 14.447, alignItems: "center", justifyContent: "center", left: 172.02, top: 119.51, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 14.447, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 15, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265743.svg")} />
                </div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", display: "flex", alignItems: "center", left: 13.61, width: 40.411, height: 40.411, top: 8.08 }} data-name="Container">
            <div style={{ display: "flex", alignItems: "center", position: "relative", flexShrink: 0, width: 40.411, height: 40.411 }} data-name="Container">
              <div style={{ display: "flex", alignItems: "center", position: "relative", flexShrink: 0, width: 40.411, height: 40.411 }} data-name="Card title row">
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", borderRadius: 8.061, flexShrink: 0, width: 40.411, height: 40.411, backgroundImage: "linear-gradient(246.11480276512432deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} data-name="Icon tile">
                  <div style={{ position: "relative", flexShrink: 0, width: 24.246, height: 24.246 }} data-name="Megaphone">
                    <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("megaphone.svg")} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", height: 37.38, left: 74.22, top: 1.01, width: 181.847 }}>
            <div style={{ position: "absolute", top: "-1.76%", right: "-0.36%", bottom: "-1.76%", left: "-0.64%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-2.svg")} />
            </div>
          </div>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", left: 15.33, fontSize: 41.148, color: "#000", top: 61.73, whiteSpace: "nowrap" }}>
            {liveCampaigns}
          </p>
          <div style={{ wordBreak: "break-word", position: "absolute", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 600, justifyContent: "center", lineHeight: "0", left: 14.92, fontSize: 13.133, color: "rgba(0,0,0,0.6)", top: 128.95, width: 111.634, transform: "translateY(-50%)" }}>
            <p>
              <span style={{ lineHeight: "normal", color: "#158961" }}>{`${liveCampaigns} live`}</span>
              <span style={{ lineHeight: "normal" }}>{` of ${CAMPAIGNS.length} campaigns`}</span>
            </p>
          </div>
          <div style={{ position: "absolute", backgroundColor: "#fff", borderWidth: 1, borderStyle: "solid", borderColor: "#fff", display: "flex", height: 34.147, alignItems: "center", justifyContent: "center", left: 138.78, paddingLeft: 7.88, paddingRight: 7.88, paddingTop: 5.253, paddingBottom: 5.253, borderRadius: 274.488, top: 161.54, width: 116.887 }}>
            <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "13.133px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 13.133, whiteSpace: "nowrap" }}>
              View campaigns
            </p>
          </div>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "20.205px", left: 102.91, color: "#17191f", fontSize: 16.164, top: 9.19, whiteSpace: "nowrap" }}>{`Active Campaigns `}</p>
        </div>
        <div className="dz-kpi" style={{ height: 197.001, position: "relative", flexShrink: 0, width: 252.566 }}>
          <div style={{ position: "absolute", height: 197.001, left: 3.51, top: 0, width: 249.855 }}>
            <div style={{ position: "absolute", top: "-0.67%", right: "-0.53%", bottom: "-0.67%", left: "-0.53%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-4.svg")} />
            </div>
          </div>
          <div style={{ position: "absolute", display: "flex", alignItems: "center", left: 13.61, width: 40.411, height: 40.411, top: 8.08 }} data-name="Container">
            <div style={{ display: "flex", alignItems: "center", position: "relative", flexShrink: 0, width: 40.411, height: 40.411 }} data-name="Container">
              <div style={{ display: "flex", alignItems: "center", position: "relative", flexShrink: 0, width: 40.411, height: 40.411 }} data-name="Card title row">
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", borderRadius: 8.061, flexShrink: 0, width: 40.411, height: 40.411, backgroundImage: "linear-gradient(246.11480276512432deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} data-name="Icon tile">
                  <div style={{ position: "relative", flexShrink: 0, width: 23.64, height: 23.64 }} data-name="CheckSquareOffset">
                    <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("check-square-offset.svg")} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", height: 37.38, left: 74.22, top: 1.01, width: 181.847 }}>
            <div style={{ position: "absolute", top: "-1.76%", right: "-0.36%", bottom: "-1.76%", left: "-0.64%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-2.svg")} />
            </div>
          </div>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", left: 15.33, fontSize: 41.148, color: "#000", top: 61.73, whiteSpace: "nowrap" }}>
            {pending.length}
          </p>
          <div style={{ wordBreak: "break-word", position: "absolute", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 600, justifyContent: "center", lineHeight: "0", left: 15.83, fontSize: 13.133, color: "rgba(0,0,0,0.6)", top: 134.08, whiteSpace: "nowrap", transform: "translateY(-50%)" }}>
            <p style={{ lineHeight: "normal" }}>{`${clientPending} awaiting clients review`}</p>
          </div>
          <div style={{ wordBreak: "break-word", position: "absolute", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 600, justifyContent: "center", lineHeight: "0", left: 104, color: "#ff8500", fontSize: 13.133, top: 69.73, whiteSpace: "nowrap", transform: "translateY(-50%)" }}>
            <ul>
              <li style={{ listStyleType: "disc", marginLeft: 16 }}>
                <span style={{ lineHeight: "normal" }}>Need attention</span>
              </li>
            </ul>
          </div>
          <div style={{ position: "absolute", backgroundColor: "#fff", borderWidth: 1, borderStyle: "solid", borderColor: "#fff", display: "flex", height: 34.147, alignItems: "center", justifyContent: "center", left: 138.78, paddingLeft: 7.88, paddingRight: 7.88, paddingTop: 5.253, paddingBottom: 5.253, borderRadius: 274.488, top: 161.54, width: 116.887 }}>
            <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "13.133px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 13.133, whiteSpace: "nowrap" }}>
              View approvals
            </p>
          </div>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "20.205px", left: 98.57, color: "#17191f", fontSize: 16.164, top: 9.19, whiteSpace: "nowrap" }}>
            Pending Approvals
          </p>
        </div>
        <div className="dz-kpi" style={{ height: 197.001, position: "relative", flexShrink: 0, width: 252.566 }}>
          <div style={{ position: "absolute", height: 197.001, left: 3.51, top: 0, width: 249.855 }}>
            <div style={{ position: "absolute", top: "-0.67%", right: "-0.53%", bottom: "-0.67%", left: "-0.53%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-4.svg")} />
            </div>
          </div>
          <div style={{ position: "absolute", display: "contents", left: 139.69, top: 78.8 }}>
            <div style={{ position: "absolute", height: 11.82, left: 139.69, top: 122.14, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 0, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265740.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 39.4, alignItems: "center", justifyContent: "center", left: 198.79, top: 94.56, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 39.4, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 1, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265741.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 32.834, alignItems: "center", justifyContent: "center", left: 205.36, top: 101.13, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 32.834, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 2, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265750.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 55.16, alignItems: "center", justifyContent: "center", left: 211.93, top: 78.8, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 55.16, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 3, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265751.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 18.387, alignItems: "center", justifyContent: "center", left: 218.49, top: 115.57, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 18.387, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 4, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265752.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 36.774, alignItems: "center", justifyContent: "center", left: 225.06, top: 97.18, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 36.774, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 5, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265753.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 47.28, alignItems: "center", justifyContent: "center", left: 231.63, top: 86.68, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 47.28, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 6, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265754.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", display: "flex", height: 45.967, alignItems: "center", justifyContent: "center", left: 238.19, top: 88, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 45.967, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 7, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265755.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", height: 23.64, left: 146.26, top: 110.32, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 8, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265756.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 32.834, alignItems: "center", justifyContent: "center", left: 192.22, top: 101.13, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 32.834, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 9, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265750.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", height: 32.834, left: 152.82, top: 101.13, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 10, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265757.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 36.774, alignItems: "center", justifyContent: "center", left: 185.66, top: 97.18, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 36.774, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 11, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265753.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", height: 19.7, left: 159.39, top: 114.26, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 12, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265758.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 19.7, alignItems: "center", justifyContent: "center", left: 179.09, top: 114.26, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 19.7, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 13, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265759.svg")} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", height: 14.447, left: 165.96, top: 119.51, width: 3.94 }}>
              <img alt="" className="dz-bar" style={{ "--i": 14, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265760.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", height: 14.447, alignItems: "center", justifyContent: "center", left: 172.52, top: 119.51, width: 3.94 }}>
              <div style={{ flex: "none", transform: "scaleY(-1) rotate(180deg)" }}>
                <div style={{ height: 14.447, position: "relative", width: 3.94 }}>
                  <img alt="" className="dz-bar" style={{ "--i": 15, position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265761.svg")} />
                </div>
              </div>
            </div>
          </div>
          <div style={{ wordBreak: "break-word", position: "absolute", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 600, justifyContent: "center", lineHeight: "0", left: 15.43, fontSize: 13.133, color: "rgba(0,0,0,0.6)", top: 128.95, width: 111.634, transform: "translateY(-50%)" }}>
            <p>
              <span style={{ lineHeight: "normal", color: "#158961" }}>+10.4%</span>
              <span style={{ lineHeight: "normal" }}>{` vs. previous month`}</span>
            </p>
          </div>
          <div style={{ position: "absolute", display: "flex", alignItems: "center", left: 13.61, width: 40.411, height: 40.411, top: 8.08 }} data-name="Container">
            <div style={{ display: "flex", alignItems: "center", position: "relative", flexShrink: 0, width: 40.411, height: 40.411 }} data-name="Container">
              <div style={{ display: "flex", alignItems: "center", position: "relative", flexShrink: 0, width: 40.411, height: 40.411 }} data-name="Card title row">
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", borderRadius: 8.061, flexShrink: 0, width: 40.411, height: 40.411, backgroundImage: "linear-gradient(246.11480276512432deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} data-name="Icon tile">
                  <div style={{ position: "relative", flexShrink: 0, width: 23.64, height: 23.64 }} data-name="Wallet">
                    <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("wallet.svg")} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", height: 37.38, left: 74.23, top: 1.01, width: 181.847 }}>
            <div style={{ position: "absolute", top: "-1.76%", right: "-0.36%", bottom: "-1.76%", left: "-0.64%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-2.svg")} />
            </div>
          </div>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", left: 15.33, fontSize: 41.148, color: "#000", top: 61.73, whiteSpace: "nowrap" }}>
            ₹15L
          </p>
          <div style={{ position: "absolute", backgroundColor: "#fff", borderWidth: 1, borderStyle: "solid", borderColor: "#fff", display: "flex", height: 34.147, alignItems: "center", justifyContent: "center", left: 138.78, paddingLeft: 7.88, paddingRight: 7.88, paddingTop: 5.253, paddingBottom: 5.253, borderRadius: 274.488, top: 161.54, width: 116.887 }}>
            <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "13.133px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 13.133, whiteSpace: "nowrap" }}>
              View reports
            </p>
          </div>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "20.205px", left: 109.99, color: "#17191f", fontSize: 16.164, top: 9.19, whiteSpace: "nowrap" }}>
            Monthly revenue
          </p>
        </div>
      </div>
      <div className="dz dz--h-campaigns" style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "space-between", left: 37, top: 384, width: 667 }}>
        <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 18, color: "#000", whiteSpace: "nowrap" }}>
          Campaigns
        </p>
        <div style={{ display: "flex", gap: 5, alignItems: "center", overflow: "hidden", paddingLeft: 8, paddingTop: 5, paddingBottom: 5, position: "relative", flexShrink: 0 }} data-name="Link" className="dz-link" role="link" tabIndex={0}>
          <p style={{ wordBreak: "break-word", fontFamily: "'Inter', var(--font)", fontWeight: 600, lineHeight: "16px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 12, whiteSpace: "nowrap" }}>
            See more
          </p>
          <div style={{ position: "relative", flexShrink: 0, width: 14, height: 14 }} data-name="Frame">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame.svg")} />
          </div>
        </div>
      </div>
      <div className="dz dz--campaigns" style={{ position: "absolute", display: "flex", gap: 25, left: 35, top: 425.76 }}>
        <div style={{ position: "absolute", display: "contents", left: 35, top: 426.88 }} data-name="campaigns">
          <div className="dz-card" style={{ position: "relative", flexShrink: 0, height: 228.045, width: 211.359 }}>
            <div style={{ position: "absolute", height: 228.045, left: 0, top: 0, width: 211.359 }}>
              <div style={{ position: "absolute", top: "-0.49%", right: "-0.53%", bottom: "-0.49%", left: "-0.53%" }}>
                <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-5.svg")} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 173.54, width: 26.698, height: 26.698, top: 196.9 }} data-name="DotsThreeOutline">
              <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("dots-three-outline.svg")} />
            </div>
            <div style={{ position: "absolute", overflow: "hidden", height: 100.117, left: 11.13, borderRadius: 16.686, top: 8.9, width: 189.111 }}><BrandArt brand="monsoon" /></div>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", left: 11.13, fontSize: 13.349, color: "#000", top: 114.58, whiteSpace: "nowrap" }}>
              Monsoon Launch
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 300, lineHeight: "normal", left: 11.13, fontSize: 11.124, color: "#000", top: 131.27, whiteSpace: "nowrap" }}>
              Instagram
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "normal", left: 178, fontSize: 11, color: "#000", top: 147.95, whiteSpace: "nowrap" }}>
              25%
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", left: 13.35, fontSize: 10, color: "#158961", top: 147.95, whiteSpace: "nowrap" }}>
              live
            </p>
            <div style={{ position: "absolute", left: 30.04, width: 5.562, height: 5.562, top: 150.73 }}>
              <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("ellipse-8.svg")} />
            </div>
            <div style={{ position: "absolute", backgroundColor: "#eceae5", height: 5.562, left: 11.13, borderRadius: 10.125, top: 161.3, width: 189.111 }} data-name="Progress track bg">
              <div style={{ position: "absolute", height: 5.562, left: 0, borderRadius: 10.125, top: 0, width: 66.745, backgroundImage: "linear-gradient(190.65748771173764deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} data-name="Progress fill" />
            </div>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "normal", left: 11.13, fontSize: 10, lineHeight: "12px", color: "#000", top: 172.43, width: 189 }}><span className="dz-cmeta">10 Oct – 24 Nov</span><span className="dz-cmeta">Next: hero banner · 28 Oct</span></p>
            <div style={{ position: "absolute", backgroundColor: "#f70", borderWidth: 1.112, borderStyle: "solid", borderColor: "#fff", left: 11.13, borderRadius: 16.686, width: 22.248, height: 22.248, top: 196.9 }} />
            <div style={{ position: "absolute", backgroundColor: "#f70", borderWidth: 1.112, borderStyle: "solid", borderColor: "#fff", left: 22.25, borderRadius: 16.686, width: 22.248, height: 22.248, top: 196.9 }} />
          </div>
        </div>
        <div style={{ position: "absolute", display: "contents", left: 271, top: 425.76 }} data-name="campaigns">
          <div className="dz-card" style={{ position: "relative", flexShrink: 0, height: 228.045, width: 211.359 }}>
            <div style={{ position: "absolute", height: 228.045, left: 0, top: 0, width: 211.359 }}>
              <div style={{ position: "absolute", top: "-0.49%", right: "-0.53%", bottom: "-0.49%", left: "-0.53%" }}>
                <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-5.svg")} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 173.54, width: 26.698, height: 26.698, top: 196.9 }} data-name="DotsThreeOutline">
              <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("dots-three-outline.svg")} />
            </div>
            <div style={{ position: "absolute", overflow: "hidden", height: 100.117, left: 11.13, borderRadius: 16.686, top: 8.9, width: 189.111 }}><BrandArt brand="monsoon" /></div>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", left: 11.13, fontSize: 13.349, color: "#000", top: 114.58, whiteSpace: "nowrap" }}>
              Monsoon Launch
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 300, lineHeight: "normal", left: 11.13, fontSize: 11.124, color: "#000", top: 131.27, whiteSpace: "nowrap" }}>
              Instagram
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "normal", left: 178, fontSize: 11, color: "#000", top: 147.95, whiteSpace: "nowrap" }}>
              25%
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", left: 13.35, fontSize: 10, color: "#db7301", top: 147.95, whiteSpace: "nowrap" }}>
              In review
            </p>
            <div style={{ position: "absolute", left: 55, width: 5.562, height: 5.562, top: 150.18 }}>
              <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("ellipse-14.svg")} />
            </div>
            <div style={{ position: "absolute", backgroundColor: "#eceae5", height: 5.562, left: 11.13, borderRadius: 10.125, top: 161.3, width: 189.111 }} data-name="Progress track bg">
              <div style={{ position: "absolute", height: 5.562, left: 0, borderRadius: 10.125, top: 0, width: 66.745, backgroundImage: "linear-gradient(190.65748771173764deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} data-name="Progress fill" />
            </div>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "normal", left: 11.13, fontSize: 10, lineHeight: "12px", color: "#000", top: 172.42, width: 189 }}><span className="dz-cmeta">10 Oct – 24 Nov</span><span className="dz-cmeta">Next: hero banner · 28 Oct</span></p>
            <div style={{ position: "absolute", backgroundColor: "#f70", borderWidth: 1.112, borderStyle: "solid", borderColor: "#fff", left: 11.13, borderRadius: 16.686, width: 22.248, height: 22.248, top: 196.9 }} />
            <div style={{ position: "absolute", backgroundColor: "#f70", borderWidth: 1.112, borderStyle: "solid", borderColor: "#fff", left: 22.25, borderRadius: 16.686, width: 22.248, height: 22.248, top: 196.9 }} />
          </div>
        </div>
        <div style={{ position: "absolute", display: "contents", left: 508, top: 425.76 }} data-name="campaigns">
          <div className="dz-card" style={{ position: "relative", flexShrink: 0, height: 228.045, width: 211.359 }}>
            <div style={{ position: "absolute", height: 228.045, left: 0, top: 0, width: 211.359 }}>
              <div style={{ position: "absolute", top: "-0.49%", right: "-0.53%", bottom: "-0.49%", left: "-0.53%" }}>
                <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-5.svg")} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 173.54, width: 26.698, height: 26.698, top: 196.9 }} data-name="DotsThreeOutline">
              <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("dots-three-outline.svg")} />
            </div>
            <div style={{ position: "absolute", overflow: "hidden", height: 100.117, left: 11.13, borderRadius: 16.686, top: 8.9, width: 189.111 }}><BrandArt brand="monsoon" /></div>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", left: 11.13, fontSize: 13.349, color: "#000", top: 114.58, whiteSpace: "nowrap" }}>
              Monsoon Launch
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 300, lineHeight: "normal", left: 11.13, fontSize: 11.124, color: "#000", top: 131.27, whiteSpace: "nowrap" }}>
              Instagram
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "normal", left: 178, fontSize: 11, color: "#000", top: 147.95, whiteSpace: "nowrap" }}>
              25%
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", left: 13.35, fontSize: 10, color: "#db7301", top: 147.95, whiteSpace: "nowrap" }}>
              In review
            </p>
            <div style={{ position: "absolute", left: 55, width: 5.562, height: 5.562, top: 150.18 }}>
              <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("ellipse-14.svg")} />
            </div>
            <div style={{ position: "absolute", backgroundColor: "#eceae5", height: 5.562, left: 11.13, borderRadius: 10.125, top: 161.3, width: 189.111 }} data-name="Progress track bg">
              <div style={{ position: "absolute", height: 5.562, left: 0, borderRadius: 10.125, top: 0, width: 66.745, backgroundImage: "linear-gradient(190.65748771173764deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} data-name="Progress fill" />
            </div>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "normal", left: 11.13, fontSize: 10, lineHeight: "12px", color: "#000", top: 172.42, width: 189 }}><span className="dz-cmeta">10 Oct – 24 Nov</span><span className="dz-cmeta">Next: hero banner · 28 Oct</span></p>
            <div style={{ position: "absolute", backgroundColor: "#f70", borderWidth: 1.112, borderStyle: "solid", borderColor: "#fff", left: 11.13, borderRadius: 16.686, width: 22.248, height: 22.248, top: 196.9 }} />
            <div style={{ position: "absolute", backgroundColor: "#f70", borderWidth: 1.112, borderStyle: "solid", borderColor: "#fff", left: 22.25, borderRadius: 16.686, width: 22.248, height: 22.248, top: 196.9 }} />
          </div>
        </div>
      </div>
      <div className="dz dz--h-tasks" style={{ position: "absolute", display: "flex", gap: 8, alignItems: "center", left: "calc(50% - 184px)", overflow: "hidden", top: 675, width: 679, transform: "translateX(-50%)" }} data-name="Section / Tasks">
        <p style={{ wordBreak: "break-word", fontFamily: "'Inter', var(--font)", fontWeight: 700, lineHeight: "22px", position: "relative", flexShrink: 0, color: "#17191f", fontSize: 17, letterSpacing: -0.17, whiteSpace: "nowrap" }}>
          Tasks
        </p>
        <div style={{ flex: "1 0 0", height: 1, minWidth: 1, position: "relative" }} data-name="spacer" />
        <div style={{ display: "flex", gap: 5, alignItems: "center", overflow: "hidden", paddingLeft: 8, paddingTop: 5, paddingBottom: 5, position: "relative", flexShrink: 0 }} data-name="Link" className="dz-link" role="link" tabIndex={0}>
          <p style={{ wordBreak: "break-word", fontFamily: "'Inter', var(--font)", fontWeight: 600, lineHeight: "16px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 12, whiteSpace: "nowrap" }}>
            Open board
          </p>
          <div style={{ position: "relative", flexShrink: 0, width: 14, height: 14 }} data-name="Frame">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame.svg")} />
          </div>
        </div>
      </div>
      <TaskStack className="dz dz--tasks" style={{ position: "absolute", height: 370, left: 32, top: 713, width: 680 }} onOpen={(t, el) => onNav?.(t.title, el)} />
      <div className="dz dz--h-assets" style={{ position: "absolute", display: "flex", gap: 8, alignItems: "center", left: "calc(50% - 184px)", overflow: "hidden", top: 1107, width: 679, transform: "translateX(-50%)" }} data-name="Section / Tasks">
        <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 16, color: "#000", whiteSpace: "nowrap" }}>
          Creative Assests
        </p>
        <div style={{ flex: "1 0 0", height: 1, minWidth: 1, position: "relative" }} data-name="spacer" />
        <div style={{ display: "flex", gap: 5, alignItems: "center", overflow: "hidden", paddingLeft: 8, paddingTop: 5, paddingBottom: 5, position: "relative", flexShrink: 0 }} data-name="Link" className="dz-link" role="link" tabIndex={0}>
          <p style={{ wordBreak: "break-word", fontFamily: "'Inter', var(--font)", fontWeight: 600, lineHeight: "16px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 12, whiteSpace: "nowrap" }}>
            Open gallery
          </p>
          <div style={{ position: "relative", flexShrink: 0, width: 14, height: 14 }} data-name="Frame">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame.svg")} />
          </div>
        </div>
      </div>
      <div className="dz dz--banner" style={{ position: "absolute", backgroundColor: "#fff", borderWidth: 1, borderStyle: "solid", borderColor: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", left: 27, overflow: "hidden", paddingLeft: 26, paddingRight: 26, paddingTop: 22, paddingBottom: 22, borderRadius: 22, top: 1145, width: 688 }} data-name="Banner">
        <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-start", lineHeight: "normal", overflow: "hidden", position: "relative", flexShrink: 0, color: "#111", whiteSpace: "nowrap" }} data-name="Frame">
          <p style={{ fontFamily: "var(--font)", fontWeight: 700, position: "relative", flexShrink: 0, fontSize: 18 }}>
            Monsoon asset pack is ready for review
          </p>
          <p style={{ fontFamily: "var(--font)", fontWeight: 500, position: "relative", flexShrink: 0, fontSize: 13 }}>
            5 files waiting on Lumen’s feedback.
          </p>
        </div>
        <div style={{ backgroundColor: "#111", display: "flex", alignItems: "center", overflow: "hidden", paddingLeft: 14, paddingRight: 14, paddingTop: 8, paddingBottom: 8, position: "relative", borderRadius: 30, flexShrink: 0 }} data-name="Button / Review assets">
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 13, color: "#fff", whiteSpace: "nowrap" }}>
            Review assets
          </p>
        </div>
      </div>
      <div className="dz dz--assets" style={{ position: "absolute", display: "flex", gap: 24, alignItems: "center", lineHeight: "0", left: 31, top: 1245 }}>
        <div className="dz-card" style={{ gridTemplateColumns: "max-content", gridTemplateRows: "max-content", display: "inline-grid", placeItems: "start", position: "relative", flexShrink: 0 }} data-name="campaigns">
          <div style={{ gridColumnStart: 1, height: 228, position: "relative", gridRowStart: 1, width: 211.317 }}>
            <div style={{ position: "absolute", height: 228, left: 0, top: 0, width: 211.317 }}>
              <div style={{ position: "absolute", top: "-0.49%", right: "-0.53%", bottom: "-0.49%", left: "-0.53%" }}>
                <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-6.svg")} />
              </div>
            </div>
            <div style={{ position: "absolute", overflow: "hidden", height: 100.098, left: 11.12, borderRadius: 16.683, top: 8.9, width: 189.073 }}><BrandArt brand="monsoon" /></div>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", left: 11.12, fontSize: 13.346, color: "#000", top: 114.56, whiteSpace: "nowrap" }}>
              Monsoon Hero Banner
            </p>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 300, lineHeight: "normal", left: 11.12, fontSize: 11.122, color: "#000", top: 136.8, whiteSpace: "nowrap" }}>
              Ad Banner - v1 - 30 Oct
            </p>
            <div style={{ position: "absolute", backgroundColor: "#d5fff1", borderWidth: 1.112, borderStyle: "solid", borderColor: "#158961", height: 38.927, left: 10.01, borderRadius: 26.693, top: 181.29, width: 190.185 }} />
            <div style={{ position: "absolute", left: 17.79, width: 26.693, height: 26.693, top: 187.96 }}>
              <div style={{ position: "absolute", left: -2.22, width: 28.917, height: 28.917, top: -1.11 }}>
                <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("rectangle-8.svg")} />
              </div>
              <div style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", left: 2.22, width: 17.795, height: 17.795, top: 4.45 }}>
                <div style={{ flex: "none", transform: "rotate(90deg)" }}>
                  <div style={{ position: "relative", width: 17.795, height: 17.795 }} data-name="Iconly/Regular/Light/Arrow - Up">
                    <div style={{ position: "absolute", display: "flex", top: "17.71%", right: "26.04%", bottom: "19.79%", left: "23.76%", alignItems: "center", justifyContent: "center", containerType: "size" }}>
                      <div style={{ flex: "none", height: "100cqh", width: "100cqw", transform: "rotate(180deg)" }}>
                        <div style={{ position: "relative", width: "100%", height: "100%" }} data-name="Arrow - Up">
                          <div style={{ position: "absolute", top: "-7.5%", right: "-9.34%", bottom: "-7.5%", left: "-9.34%" }}>
                            <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-up.svg")} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", left: 80.08, fontSize: 13.346, color: "#000", top: 191.3, whiteSpace: "nowrap" }}>
              Approved
            </p>
          </div>
        </div>
        <div className="dz-card" style={{ gridTemplateColumns: "max-content", gridTemplateRows: "max-content", display: "inline-grid", placeItems: "start", position: "relative", flexShrink: 0 }} data-name="campaigns">
          <div style={{ gridColumnStart: 1, height: 228, position: "relative", gridRowStart: 1, width: 211 }}>
            <div style={{ position: "absolute", height: 228, left: 0, top: 0, width: 211.317 }}>
              <div style={{ position: "absolute", top: "-0.49%", right: "-0.53%", bottom: "-0.49%", left: "-0.53%" }}>
                <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("vector-6.svg")} />
              </div>
            </div>
            <div style={{ position: "absolute", backgroundColor: "#ffdfc3", borderColor: "#f70", borderWidth: 1.112, borderStyle: "solid", height: 38.927, left: 10.01, borderRadius: 26.693, top: 181.29, width: 190.185 }} />
            <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", left: 65.62, fontSize: 13.346, color: "#000", top: 192.41, whiteSpace: "nowrap" }}>
              Client review
            </p>
            <div style={{ position: "absolute", left: 17.79, width: 26.693, height: 26.693, top: 187.96 }}>
              <div style={{ position: "absolute", left: -2.22, width: 28.917, height: 28.917, top: -1.11 }}>
                <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("rectangle-9.svg")} />
              </div>
              <div style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", left: 2.22, width: 17.795, height: 17.795, top: 4.45 }}>
                <div style={{ flex: "none", transform: "rotate(90deg)" }}>
                  <div style={{ position: "relative", width: 17.795, height: 17.795 }} data-name="Iconly/Regular/Light/Arrow - Up">
                    <div style={{ position: "absolute", display: "flex", top: "17.71%", right: "26.04%", bottom: "19.79%", left: "23.76%", alignItems: "center", justifyContent: "center", containerType: "size" }}>
                      <div style={{ flex: "none", height: "100cqh", width: "100cqw", transform: "rotate(180deg)" }}>
                        <div style={{ position: "relative", width: "100%", height: "100%" }} data-name="Arrow - Up">
                          <div style={{ position: "absolute", top: "-7.5%", right: "-9.34%", bottom: "-7.5%", left: "-9.34%" }}>
                            <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-up-1.svg")} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ overflow: "hidden", gridColumnStart: 1, height: 100.098, marginLeft: 11.11, marginTop: 8.9, position: "relative", borderRadius: 16.683, gridRowStart: 1, width: 188.789 }}><BrandArt brand="monsoon" /></div>
          <p style={{ wordBreak: "break-word", gridColumnStart: 1, fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", marginLeft: 11.11, marginTop: 114.55, position: "relative", gridRowStart: 1, fontSize: 13.346, color: "#000", width: 125.811 }}>
            Story Set - Monsoon
          </p>
          <p style={{ wordBreak: "break-word", gridColumnStart: 1, fontFamily: "var(--font)", fontWeight: 300, lineHeight: "normal", marginLeft: 11.11, marginTop: 136.8, position: "relative", gridRowStart: 1, fontSize: 11.122, color: "#000", width: 126.809 }}>
            Social post - v2 - 29 Oct
          </p>
        </div>
        <div className="dz-card" style={{ gridTemplateColumns: "max-content", gridTemplateRows: "max-content", display: "inline-grid", placeItems: "start", position: "relative", flexShrink: 0 }} data-name="campaigns">
          <div style={{ gridColumnStart: 1, height: 228, position: "relative", gridRowStart: 1, width: 211 }}>
            <div style={{ position: "absolute", top: "-0.49%", right: "-0.68%", bottom: "-0.49%", left: "-0.53%" }}>
              <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("frame-2147265765.svg")} />
            </div>
          </div>
          <div style={{ overflow: "hidden", gridColumnStart: 1, height: 100.098, marginLeft: 11.1, marginTop: 8.9, position: "relative", borderRadius: 16.683, gridRowStart: 1, width: 188.789 }}><BrandArt brand="brewhaus" /></div>
          <p style={{ wordBreak: "break-word", gridColumnStart: 1, fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", marginLeft: 11.1, marginTop: 114.55, position: "relative", gridRowStart: 1, fontSize: 13.346, color: "#000", whiteSpace: "nowrap" }}>
            Brand Pattern Kit
          </p>
          <p style={{ wordBreak: "break-word", gridColumnStart: 1, fontFamily: "var(--font)", fontWeight: 300, lineHeight: "normal", marginLeft: 11.1, marginTop: 136.8, position: "relative", gridRowStart: 1, fontSize: 11.122, color: "#000", width: 130.803 }}>
            Brand asset - v3 - 28 Oct
          </p>
          <div style={{ backgroundColor: "#ffdfc3", borderColor: "#f70", borderWidth: 1.112, borderStyle: "solid", gridColumnStart: 1, height: 38.927, marginLeft: 9.99, marginTop: 181.29, position: "relative", borderRadius: 26.693, gridRowStart: 1, width: 189.9 }} />
          <p style={{ wordBreak: "break-word", gridColumnStart: 1, fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", marginLeft: 77.74, marginTop: 193.52, position: "relative", gridRowStart: 1, fontSize: 13.346, color: "#000", width: 54.917 }}>
            In review
          </p>
          <div style={{ gridColumnStart: 1, height: 26.693, marginLeft: 17.77, marginTop: 187.96, position: "relative", gridRowStart: 1, width: 26.653 }}>
            <div style={{ position: "absolute", left: -2.22, width: 28.917, height: 28.917, top: -1.11 }}>
              <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("rectangle-9.svg")} />
            </div>
            <div style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", left: 2.22, width: 17.795, height: 17.795, top: 4.45 }}>
              <div style={{ flex: "none", transform: "rotate(90deg)" }}>
                <div style={{ position: "relative", width: 17.795, height: 17.795 }} data-name="Iconly/Regular/Light/Arrow - Up">
                  <div style={{ position: "absolute", display: "flex", top: "17.71%", right: "26.04%", bottom: "19.79%", left: "23.76%", alignItems: "center", justifyContent: "center", containerType: "size" }}>
                    <div style={{ flex: "none", height: "100cqh", width: "100cqw", transform: "rotate(180deg)" }}>
                      <div style={{ position: "relative", width: "100%", height: "100%" }} data-name="Arrow - Up">
                        <div style={{ position: "absolute", top: "-7.5%", right: "-9.34%", bottom: "-7.5%", left: "-9.34%" }}>
                          <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-up-1.svg")} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="dz dz--h-schedule" style={{ position: "absolute", display: "flex", gap: 4, alignItems: "center", left: "calc(50% + 354px)", overflow: "hidden", top: 384, width: 353, transform: "translateX(-50%)" }} data-name="Section / Today’s schedule">
        <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", position: "relative", flexShrink: 0, color: "#17191f", fontSize: 18, whiteSpace: "nowrap" }}>
          Today’s schedule
        </p>
        <div style={{ height: 1, position: "relative", flexShrink: 0, width: 118 }} data-name="spacer" />
        <div style={{ display: "flex", gap: 5, alignItems: "center", overflow: "hidden", paddingLeft: 8, paddingTop: 5, paddingBottom: 5, position: "relative", flexShrink: 0 }} data-name="Link" className="dz-link" role="link" tabIndex={0}>
          <p style={{ wordBreak: "break-word", fontFamily: "'Inter', var(--font)", fontWeight: 600, lineHeight: "16px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 12, whiteSpace: "nowrap" }}>
            View all
          </p>
          <div style={{ position: "relative", flexShrink: 0, width: 14, height: 14 }} data-name="Frame">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame.svg")} />
          </div>
        </div>
      </div>
      <div className="dz dz--schedule" style={{ position: "absolute", backgroundColor: "rgba(255,255,255,0.86)", borderWidth: 0.941, borderStyle: "solid", borderColor: "#fff", display: "flex", flexDirection: "column", alignItems: "flex-start", left: "calc(50% + 353.99px)", overflow: "hidden", padding: 13.174, borderRadius: 18.82, top: 421.76, width: 366.982, transform: "translateX(-50%)" }} data-name="Card / Schedule">
        <div style={{ display: "flex", gap: 3.764, alignItems: "center", overflow: "hidden", position: "relative", flexShrink: 0, width: "100%" }} data-name="Tabs">
          <div style={{ backgroundColor: "#17191f", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", paddingLeft: 11.292, paddingRight: 11.292, paddingTop: 6.587, paddingBottom: 6.587, position: "relative", borderRadius: 940.038, flexShrink: 0 }} data-name="Tab / All · 4">
            <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "13.174px", position: "relative", flexShrink: 0, fontSize: 10.351, color: "#fff", whiteSpace: "nowrap" }}>
              All · 4
            </p>
          </div>
          <div style={{ backgroundColor: "rgba(236,232,246,0.6)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", paddingLeft: 11.292, paddingRight: 11.292, paddingTop: 6.587, paddingBottom: 6.587, position: "relative", borderRadius: 940.038, flexShrink: 0 }} data-name="Tab / My events">
            <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "13.174px", position: "relative", flexShrink: 0, color: "#6b6f7c", fontSize: 10.351, whiteSpace: "nowrap" }}>
              My events
            </p>
          </div>
          <div style={{ backgroundColor: "rgba(236,232,246,0.6)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", paddingLeft: 11.292, paddingRight: 11.292, paddingTop: 6.587, paddingBottom: 6.587, position: "relative", borderRadius: 940.038, flexShrink: 0 }} data-name="Tab / Clients">
            <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "13.174px", position: "relative", flexShrink: 0, color: "#6b6f7c", fontSize: 10.351, whiteSpace: "nowrap" }}>
              Clients
            </p>
          </div>
          <div style={{ height: 0.941, position: "relative", flexShrink: 0, width: 51.754 }} data-name="spacer" />
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "20.702px", position: "relative", flexShrink: 0, color: "#17191f", fontSize: 16.938, letterSpacing: -0.1694, whiteSpace: "nowrap" }}>
            Wednesday
          </p>
        </div>
        <div style={{ height: 13.174, position: "relative", flexShrink: 0, width: 0.941 }} data-name="gap" />
        <div style={{ height: 271.002, position: "relative", flexShrink: 0, width: "100%" }} data-name="Timeline">
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 0, color: "#121212", fontSize: 11, top: 0, whiteSpace: "nowrap" }}>
            8:00 AM
          </p>
          <div style={{ position: "absolute", backgroundColor: "#ece8f6", height: 0.941, left: 58.34, top: 6.59, width: 280.412 }} data-name="Rectangle" />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 0, color: "#121212", fontSize: 11, top: 36.7, whiteSpace: "nowrap" }}>
            9:00 AM
          </p>
          <div style={{ position: "absolute", backgroundColor: "#ece8f6", height: 0.941, left: 58.34, top: 43.29, width: 280.412 }} data-name="Rectangle" />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 0, color: "#121212", fontSize: 11, top: 73.39, whiteSpace: "nowrap" }}>
            10:00 AM
          </p>
          <div style={{ position: "absolute", backgroundColor: "#ece8f6", height: 0.941, left: 63.04, top: 79.98, width: 280.412 }} data-name="Rectangle" />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 0, color: "#121212", fontSize: 11, top: 110.09, whiteSpace: "nowrap" }}>
            11:00 AM
          </p>
          <div style={{ position: "absolute", backgroundColor: "#ece8f6", height: 0.941, left: 62.1, top: 116.68, width: 280.412 }} data-name="Rectangle" />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 0, color: "#121212", fontSize: 11, top: 146.79, whiteSpace: "nowrap" }}>
            12:00 PM
          </p>
          <div style={{ position: "absolute", backgroundColor: "#ece8f6", height: 0.941, left: 62.1, top: 153.38, width: 280.412 }} data-name="Rectangle" />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 0, color: "#121212", fontSize: 11, top: 183.49, whiteSpace: "nowrap" }}>
            1:00 PM
          </p>
          <div style={{ position: "absolute", backgroundColor: "#ece8f6", height: 0.941, left: 56.46, top: 190.07, width: 280.412 }} data-name="Rectangle" />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 0, color: "#121212", fontSize: 11, top: 220.19, whiteSpace: "nowrap" }}>
            2:00 PM
          </p>
          <div style={{ position: "absolute", backgroundColor: "#ece8f6", height: 0.941, left: 57.4, top: 226.77, width: 280.412 }} data-name="Rectangle" />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 0, color: "#121212", fontSize: 11, top: 256.89, whiteSpace: "nowrap" }}>
            3:00 PM
          </p>
          <div style={{ position: "absolute", backgroundColor: "#ece8f6", height: 0.941, left: 58.34, top: 263.47, width: 280.412 }} data-name="Rectangle" />
          <div style={{ position: "absolute", backgroundColor: "#dff6ec", borderWidth: 0.941, borderStyle: "solid", borderColor: "rgba(21,137,97,0.35)", display: "flex", alignItems: "center", justifyContent: "space-between", left: 98.8, overflow: "hidden", paddingLeft: 9.41, paddingRight: 9.41, paddingTop: 5.646, paddingBottom: 5.646, borderRadius: 23.524, top: 137.38, width: 201.369 }} data-name="Event / Team standup">
            <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", gap: 1.882, alignItems: "flex-start", position: "relative", flexShrink: 0, whiteSpace: "nowrap" }}>
              <p style={{ fontFamily: "var(--font)", fontWeight: 600, lineHeight: "15.997px", position: "relative", flexShrink: 0, color: "#17191f", fontSize: 11.292 }}>
                Team standup
              </p>
              <p style={{ fontFamily: "var(--font)", fontWeight: 400, lineHeight: "13.174px", position: "relative", flexShrink: 0, color: "#158961", fontSize: 10.5 }}>
                12:00 – 12:35 PM · starts in 23 min
              </p>
            </div>
            <div className="dz-ev-arrow" data-ev="e2" role="button" tabIndex={0} aria-haspopup="dialog" aria-label="Details for Team standup" style={{ position: "relative", flexShrink: 0, width: 37.639, height: 37.639, cursor: "pointer" }}>
              <div style={{ position: "absolute", left: 0, width: 37.639, height: 37.639, top: 0 }}>
                <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("ellipse-9.svg")} />
              </div>
              <div style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", left: 2.82, width: 31.938, height: 31.938, top: 2.82 }}>
                <div style={{ flex: "none", transform: "rotate(-45deg)" }}>
                  <div style={{ position: "relative", width: 22.583, height: 22.583 }} data-name="Iconly/Regular/Light/Arrow - Right">
                    <div style={{ position: "absolute", display: "flex", top: "23.76%", right: "17.71%", bottom: "26.04%", left: "19.79%", alignItems: "center", justifyContent: "center", containerType: "size" }}>
                      <div style={{ flex: "none", height: "100cqw", width: "100cqh", transform: "rotate(-90deg)" }}>
                        <div style={{ position: "relative", width: "100%", height: "100%" }} data-name="Arrow - Right">
                          <div style={{ position: "absolute", top: "-5%", right: "-6.22%", bottom: "-5%", left: "-6.22%" }}>
                            <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-right.svg")} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", backgroundColor: "#ffeedc", borderWidth: 0.941, borderStyle: "solid", borderColor: "rgba(255,119,0,0.35)", display: "flex", alignItems: "center", justifyContent: "space-between", left: 122.33, overflow: "hidden", paddingLeft: 9.41, paddingRight: 9.41, paddingTop: 5.646, paddingBottom: 5.646, borderRadius: 23.524, top: 205.13, width: 154.32 }} data-name="Event / Campaign launch">
            <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", gap: 1.882, alignItems: "flex-start", position: "relative", flexShrink: 0, whiteSpace: "nowrap" }}>
              <p style={{ fontFamily: "var(--font)", fontWeight: 600, lineHeight: "14.115px", position: "relative", flexShrink: 0, color: "#17191f", fontSize: 11.292 }}>
                Campaign launch
              </p>
              <p style={{ fontFamily: "var(--font)", fontWeight: 400, lineHeight: "13.174px", position: "relative", flexShrink: 0, color: "#f70", fontSize: 10.5 }}>
                2:00 – 2:45 PM
              </p>
            </div>
            <div className="dz-ev-arrow" data-ev="e3" role="button" tabIndex={0} aria-haspopup="dialog" aria-label="Details for Campaign launch" style={{ position: "relative", flexShrink: 0, width: 37.639, height: 37.639, cursor: "pointer" }}>
              <div style={{ position: "absolute", left: 0, width: 37.639, height: 37.639, top: 0 }}>
                <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("ellipse-10.svg")} />
              </div>
              <div style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", left: 2.82, width: 31.938, height: 31.938, top: 2.82 }}>
                <div style={{ flex: "none", transform: "rotate(-45deg)" }}>
                  <div style={{ position: "relative", width: 22.583, height: 22.583 }} data-name="Iconly/Regular/Light/Arrow - Right">
                    <div style={{ position: "absolute", display: "flex", top: "23.76%", right: "17.71%", bottom: "26.04%", left: "19.79%", alignItems: "center", justifyContent: "center", containerType: "size" }}>
                      <div style={{ flex: "none", height: "100cqw", width: "100cqh", transform: "rotate(-90deg)" }}>
                        <div style={{ position: "relative", width: "100%", height: "100%" }} data-name="Arrow - Right">
                          <div style={{ position: "absolute", top: "-5%", right: "-6.22%", bottom: "-5%", left: "-6.22%" }}>
                            <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-right.svg")} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", backgroundColor: "#e8effe", borderWidth: 0.941, borderStyle: "solid", borderColor: "rgba(37,99,235,0.35)", display: "flex", alignItems: "center", justifyContent: "space-between", left: 64.93, overflow: "hidden", paddingLeft: 9.41, paddingRight: 9.41, paddingTop: 5.646, paddingBottom: 5.646, borderRadius: 23.524, top: 18.82, width: 133.619 }} data-name="Event / Client call">
            <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", gap: 1.882, alignItems: "flex-start", justifyContent: "center", position: "relative", flexShrink: 0, width: 71.514 }}>
              <p style={{ fontFamily: "var(--font)", fontWeight: 600, lineHeight: "14.115px", position: "relative", flexShrink: 0, color: "#17191f", fontSize: 11.292, width: "100%" }}>
                Client call
              </p>
              <p style={{ fontFamily: "var(--font)", fontWeight: 400, lineHeight: "13.174px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 10.5, width: "100%" }}>
                9:00 – 9:45 AM
              </p>
            </div>
            <div className="dz-ev-arrow" data-ev="e1" role="button" tabIndex={0} aria-haspopup="dialog" aria-label="Details for Client call" style={{ position: "relative", flexShrink: 0, width: 37.639, height: 37.639, cursor: "pointer" }}>
              <div style={{ position: "absolute", left: 0, width: 37.639, height: 37.639, top: 0 }}>
                <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("ellipse-11.svg")} />
              </div>
              <div style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", left: 2.82, width: 31.938, height: 31.938, top: 2.82 }}>
                <div style={{ flex: "none", transform: "rotate(-45deg)" }}>
                  <div style={{ position: "relative", width: 22.583, height: 22.583 }} data-name="Iconly/Regular/Light/Arrow - Right">
                    <div style={{ position: "absolute", display: "flex", top: "23.76%", right: "17.71%", bottom: "26.04%", left: "19.79%", alignItems: "center", justifyContent: "center", containerType: "size" }}>
                      <div style={{ flex: "none", height: "100cqw", width: "100cqh", transform: "rotate(-90deg)" }}>
                        <div style={{ position: "relative", width: "100%", height: "100%" }} data-name="Arrow - Right">
                          <div style={{ position: "absolute", top: "-5%", right: "-6.22%", bottom: "-5%", left: "-6.22%" }}>
                            <img alt="" style={{ display: "block", maxWidth: "none", width: "100%", height: "100%" }} src={D("arrow-right.svg")} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", height: 7.528, left: 53.65, top: 129.86, width: 288.866 }} data-name="Union">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("union.svg")} />
          </div>
          <div style={{ position: "absolute", backgroundColor: "#f70", height: 20.702, left: 9.41, borderRadius: 11.292, top: 124.21, width: 39.521 }} />
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "'Inter', var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 19.76, fontSize: 8.5, color: "#fff", top: 124.21, whiteSpace: "nowrap" }}>
            NOW
          </p>
          <p style={{ wordBreak: "break-word", position: "absolute", fontFamily: "'Inter', var(--font)", fontWeight: 500, lineHeight: "13.174px", left: 19.76, fontSize: 8.5, color: "#fff", top: 131.73, whiteSpace: "nowrap" }}>
            11:37
          </p>
        </div>
        <div style={{ height: 13.174, position: "relative", flexShrink: 0, width: 0.941 }} data-name="gap" />
        <div style={{ display: "flex", gap: 7.528, alignItems: "center", overflow: "hidden", position: "relative", flexShrink: 0, width: "100%" }} data-name="Footer">
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "14.115px", position: "relative", flexShrink: 0, color: "#666", fontSize: 10.351, whiteSpace: "nowrap" }}>
            2 completed
          </p>
          <div style={{ flex: "1 0 0", height: 0.941, minWidth: 1, position: "relative" }} data-name="spacer" />
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "14.115px", position: "relative", flexShrink: 0, color: "#666", fontSize: 10.351, whiteSpace: "nowrap" }}>
            2 upcoming
          </p>
        </div>
      </div>
      <div className="dz dz--h-workload" style={{ position: "absolute", display: "flex", gap: 4, alignItems: "center", left: "calc(50% + 354px)", overflow: "hidden", top: 802, width: 353, transform: "translateX(-50%)" }} data-name="Section / Today’s schedule">
        <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", position: "relative", flexShrink: 0, color: "#17191f", fontSize: 18, whiteSpace: "nowrap" }}>
          Team workload
        </p>
        <div style={{ height: 1, position: "relative", flexShrink: 0, width: 140 }} data-name="spacer" />
        <div style={{ display: "flex", gap: 5, alignItems: "center", overflow: "hidden", paddingLeft: 8, paddingTop: 5, paddingBottom: 5, position: "relative", flexShrink: 0 }} data-name="Link" className="dz-link" role="link" tabIndex={0}>
          <p style={{ wordBreak: "break-word", fontFamily: "'Inter', var(--font)", fontWeight: 600, lineHeight: "16px", position: "relative", flexShrink: 0, color: "#2563eb", fontSize: 12, whiteSpace: "nowrap" }}>
            View all
          </p>
          <div style={{ position: "relative", flexShrink: 0, width: 14, height: 14 }} data-name="Frame">
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("frame.svg")} />
          </div>
        </div>
      </div>
      <div className="dz dz--workload" style={{ position: "absolute", backgroundColor: "rgba(255,255,255,0.86)", borderWidth: 0.941, borderStyle: "solid", borderColor: "#fff", display: "flex", flexDirection: "column", gap: 8, alignItems: "center", justifyContent: "center", left: "calc(50% + 353.99px)", overflow: "hidden", padding: 12, borderRadius: 18.82, top: 839.76, width: 366.982, transform: "translateX(-50%)" }} data-name="Card / Schedule">
        <div style={{ gridTemplateColumns: "max-content", gridTemplateRows: "max-content", display: "inline-grid", lineHeight: "0", placeItems: "start", position: "relative", flexShrink: 0 }}>
          <div style={{ gridColumnStart: 1, position: "relative", gridRowStart: 1, width: 240, height: 240 }}>
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("ellipse-12.svg")} />
          </div>
          <div style={{ gridColumnStart: 1, position: "relative", gridRowStart: 1, width: 240, height: 240 }}>
            <img alt="" style={{ position: "absolute", display: "block", top: 0, right: 0, bottom: 0, left: 0, maxWidth: "none", width: "100%", height: "100%" }} src={D("ellipse-13.svg")} />
          </div>
          <p style={{ wordBreak: "break-word", gridColumnStart: 1, fontFamily: "var(--font)", fontWeight: 700, lineHeight: "normal", marginLeft: 88, marginTop: 97, position: "relative", gridRowStart: 1, fontSize: 36, color: "#000", whiteSpace: "nowrap" }}>
            78%
          </p>
        </div>
        <div style={{ height: 13.174, position: "relative", flexShrink: 0, width: 0.941 }} data-name="gap" />
        <div style={{ height: 13.174, position: "relative", flexShrink: 0, width: 0.941 }} data-name="gap" />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", paddingTop: 12, paddingBottom: 12, position: "relative", flexShrink: 0 }} data-name="Footer">
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 500, lineHeight: "14.115px", position: "relative", flexShrink: 0, color: "#666", fontSize: 14, whiteSpace: "nowrap" }}>
            Overall utilization. This shows capacity, not out quality
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", flexShrink: 0, width: 343 }}>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 14, color: "#000", width: 138 }}>
            Designers
          </p>
          <div style={{ backgroundColor: "#eceae5", display: "flex", flexDirection: "column", height: 5, alignItems: "flex-start", paddingRight: 8, position: "relative", borderRadius: 6, flexShrink: 0, width: 150 }}>
            <div style={{ backgroundColor: "#e5484d", height: 5, position: "relative", borderRadius: 6, flexShrink: 0, width: 135 }} />
          </div>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 18, color: "#000", whiteSpace: "nowrap" }}>
            92%
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", flexShrink: 0, width: 343 }}>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 14, color: "#000", width: 138 }}>
            copywriters
          </p>
          <div style={{ backgroundColor: "#eceae5", display: "flex", flexDirection: "column", height: 5, alignItems: "flex-start", justifyContent: "space-between", paddingRight: 8, position: "relative", borderRadius: 6, flexShrink: 0, width: 150 }}>
            <div style={{ height: 5, position: "relative", borderRadius: 6, flexShrink: 0, width: 90, backgroundImage: "linear-gradient(187.15072474691328deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} />
          </div>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 18, color: "#000", whiteSpace: "nowrap" }}>
            66%
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", flexShrink: 0, width: 343 }}>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 14, color: "#000", whiteSpace: "nowrap" }}>
            Campaign managers
          </p>
          <div style={{ backgroundColor: "#eceae5", display: "flex", flexDirection: "column", height: 5, alignItems: "flex-start", paddingRight: 8, position: "relative", borderRadius: 6, flexShrink: 0, width: 150 }}>
            <div style={{ height: 5, position: "relative", borderRadius: 6, flexShrink: 0, width: 108, backgroundImage: "linear-gradient(185.96838826954115deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} />
          </div>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 18, color: "#000", whiteSpace: "nowrap" }}>
            74%
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", flexShrink: 0, width: 343 }}>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 14, color: "#000", width: 138 }}>
            Account managers
          </p>
          <div style={{ backgroundColor: "#eceae5", display: "flex", flexDirection: "column", height: 5, alignItems: "flex-start", paddingRight: 8, position: "relative", borderRadius: 6, flexShrink: 0, width: 149 }}>
            <div style={{ height: 5, position: "relative", borderRadius: 6, flexShrink: 0, width: 92, backgroundImage: "linear-gradient(186.99683191284984deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} />
          </div>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 18, color: "#000", whiteSpace: "nowrap" }}>
            53%
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", flexShrink: 0, width: 343 }}>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 14, color: "#000", width: 138 }}>
            UX Designers
          </p>
          <div style={{ backgroundColor: "#eceae5", display: "flex", flexDirection: "column", height: 5, alignItems: "flex-start", paddingRight: 8, position: "relative", borderRadius: 6, flexShrink: 0, width: 150 }}>
            <div style={{ height: 5, position: "relative", borderRadius: 6, flexShrink: 0, width: 67, backgroundImage: "linear-gradient(189.5657555830357deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} />
          </div>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 18, color: "#000", whiteSpace: "nowrap" }}>
            48%
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", flexShrink: 0, width: 343 }}>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 14, color: "#000", width: 138 }}>
            Product Owners
          </p>
          <div style={{ backgroundColor: "#eceae5", display: "flex", flexDirection: "column", height: 5, alignItems: "flex-start", justifyContent: "space-between", paddingRight: 8, position: "relative", borderRadius: 6, flexShrink: 0, width: 150 }}>
            <div style={{ height: 5, position: "relative", borderRadius: 6, flexShrink: 0, width: 123, backgroundImage: "linear-gradient(185.24487434677235deg, rgb(110, 153, 255) -13%, rgb(250, 164, 255) 55%, rgb(255, 119, 0) 144%)" }} />
          </div>
          <p style={{ wordBreak: "break-word", fontFamily: "var(--font)", fontWeight: 600, lineHeight: "normal", position: "relative", flexShrink: 0, fontSize: 18, color: "#000", whiteSpace: "nowrap" }}>
            87%
          </p>
        </div>
        <div style={{ backgroundColor: "rgba(255,119,0,0.06)", borderWidth: 1, borderStyle: "solid", borderColor: "rgba(255,119,0,0.3)", display: "flex", alignItems: "center", justifyContent: "space-between", overflow: "hidden", padding: 12, position: "relative", borderRadius: 24, flexShrink: 0, width: 341 }} data-name="Footer">
          <div style={{ wordBreak: "break-word", display: "flex", flexDirection: "column", fontFamily: "var(--font)", fontWeight: 500, justifyContent: "center", lineHeight: "0", position: "relative", flexShrink: 0, fontSize: 18, color: "black", width: 311 }}>
            <p style={{ lineHeight: "normal" }}>
              Designers are above 90% capacity.
              <br aria-hidden />
              Check assignments before adding work.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
