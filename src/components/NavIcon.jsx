// Sidebar icons, drawn once with currentColor so they can have two states:
//   not selected  regular outline (stroke only)
//   selected      full fill: the shapes fill with the text colour and the detail lines become
//                 cut-outs in --nav-knock (styles/side.css)
// s = body shape (fills when selected), l = inner detail (becomes a cut-out), t = detail that
// sits outside the body (keeps the icon colour).
const ICONS = {
  'nav-database': (
    <>
      <ellipse className="s" cx="12" cy="6" rx="8" ry="3" /><path className="s" d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6c0 1.7-3.6 3-8 3S4 7.7 4 6z" />
      <path className="l" d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  'nav-layout-dashboard': (
    <>
      <rect className="s" x="3" y="3" width="7.5" height="9.5" rx="2" /><rect className="s" x="13.5" y="3" width="7.5" height="5.5" rx="2" />
      <rect className="s" x="13.5" y="11.5" width="7.5" height="9.5" rx="2" /><rect className="s" x="3" y="15.5" width="7.5" height="5.5" rx="2" />
    </>
  ),
  'nav-users': (
    <>
      <circle className="s" cx="9" cy="8" r="3.6" /><path className="s" d="M2.6 20c0-3.5 2.8-6 6.4-6s6.4 2.5 6.4 6z" />
      <path className="t" d="M16 4.6a3.4 3.4 0 0 1 0 6.6M18 14.4c2.1.6 3.6 2.4 3.6 5.1" />
    </>
  ),
  'nav-folder': (
    <>
      <path className="s" d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6c.5 0 .9.2 1.2.6l1 1.4h8.2A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      <path className="l" d="M3 10.2h18" />
    </>
  ),
  'nav-target': (
    <>
      <circle className="s" cx="12" cy="12" r="9" /><circle className="l" cx="12" cy="12" r="5.2" /><path className="l dot" d="M12 12h.01" />
    </>
  ),
  'nav-check-square': (
    <>
      <rect className="s" x="3" y="3" width="18" height="18" rx="4.5" /><path className="l" d="M8 12.5l3 3 5-6" />
    </>
  ),
  'nav-calendar-days': (
    <>
      <rect className="s" x="3" y="5" width="18" height="16" rx="3.5" /><path className="t" d="M8 3v4M16 3v4" />
      <path className="l" d="M3 10h18" /><path className="l dot" d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
    </>
  ),
  'nav-circle-check': (
    <>
      <circle className="s" cx="12" cy="12" r="9" /><path className="l" d="M8 12.5l3 3 5-6" />
    </>
  ),
  'nav-send': (
    <>
      <path className="s" d="M21.5 2.5 2.5 9.8l7.2 3 3 7.2z" /><path className="l" d="M21.5 2.5 9.7 12.8" />
    </>
  ),
  'nav-megaphone': (
    <>
      <path className="s" d="M3.5 9.5v5a1 1 0 0 0 1 1H8l8.5 4.5V4L8 8.5H4.5a1 1 0 0 0-1 1z" />
      <path className="t" d="M19.8 9.2v5.6M8.2 15.8l1.2 4.2" />
    </>
  ),
  'nav-chart-no-axes-combined': (
    <>
      <rect className="s" x="4" y="12" width="3.8" height="8.5" rx="1.2" /><rect className="s" x="10.1" y="8" width="3.8" height="12.5" rx="1.2" />
      <rect className="s" x="16.2" y="10.5" width="3.8" height="10" rx="1.2" /><path className="t" d="M4 6.5l5-3 4 2 7-3" />
    </>
  ),
  'nav-file-text': (
    <>
      <path className="s" d="M6 3h8l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /><path className="l" d="M8.5 12.5h7M8.5 16h5" />
    </>
  ),
  'nav-image': (
    <>
      <rect className="s" x="3" y="4" width="18" height="16" rx="3.5" /><circle className="l" cx="8.5" cy="9.5" r="1.6" />
      <path className="l" d="M3.5 17l5-5 4 4 3-3 5 5" />
    </>
  ),
  'nav-team': (
    <>
      <circle className="s" cx="9" cy="8" r="3.6" /><path className="s" d="M2.6 20c0-3.5 2.8-6 6.4-6s6.4 2.5 6.4 6z" />
      <circle className="s" cx="17.5" cy="8.5" r="2.6" /><path className="t" d="M18 13.6c2 .5 3.5 2.3 3.5 4.9" />
    </>
  ),
  'nav-invoices': (
    <>
      <path className="s" d="M5.5 3h13v18l-2.2-1.6-2.1 1.6-2.2-1.6-2.1 1.6-2.2-1.6L5.5 21z" /><path className="l" d="M9 8h6M9 11.5h6M9 15h3.5" />
    </>
  ),
  'nav-settings': (
    <>
      <path className="s" d="M12 2.8l1.7.5.5 2.1 1.7.9 2-.7 1.5 1.5-.7 2 .9 1.7 2.1.5.5 1.7-.5 1.7-2.1.5-.9 1.7.7 2-1.5 1.5-2-.7-1.7.9-.5 2.1-1.7.5-1.7-.5-.5-2.1-1.7-.9-2 .7-1.5-1.5.7-2-.9-1.7-2.1-.5L2.8 12l.5-1.7 2.1-.5.9-1.7-.7-2L6.9 4.6l2 .7 1.7-.9.5-2.1z" />
      <circle className="l" cx="12" cy="12" r="3" />
    </>
  ),
}

export default function NavIcon({ name }) {
  return (
    <svg className="ni" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  )
}
