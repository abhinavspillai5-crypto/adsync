import { CAMPAIGNS, REPORTS, byId, client, inr } from './data.js'

// Downloads are built in the browser from the sample data: no server, no upload.
const safe = (v) => { const s = String(v ?? ''); return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s } // stop spreadsheet formula injection
const cell = (v) => `"${safe(v).replace(/"/g, '""')}"`

export function download(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export const downloadCsv = (name, header, rows) =>
  download(name, `﻿${[header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`, 'text/csv;charset=utf-8')

// ---- minimal PDF writer: A4, Helvetica, text only (Latin-1 safe, so ₹ is written as "INR") ----
const ascii = (s) => String(s ?? '').replace(/₹/g, 'INR ').replace(/[–—]/g, '-').replace(/[·•]/g, '|').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7e]/g, '')
const esc = (s) => ascii(s).replace(/([\\()])/g, '\\$1')

// blocks: [{ text, size?, bold?, gap?, cols?: [{ text, x }] }]
export function makePdf(blocks, { footer = '' } = {}) {
  const pages = [[]]
  let y = 800
  for (const b of blocks) {
    const size = b.size || 11
    y -= (b.gap ?? 0) + size * 1.5
    if (y < 70) { pages.push([]); y = 800 - size * 1.5 }
    const cols = b.cols || [{ text: b.text, x: 56 }]
    for (const c of cols) pages[pages.length - 1].push(`BT /${b.bold ? 'F2' : 'F1'} ${size} Tf ${c.x} ${y.toFixed(1)} Td (${esc(c.text)}) Tj ET`)
  }
  const objs = []
  const add = (s) => objs.push(s) && objs.length
  add('<< /Type /Catalog /Pages 2 0 R >>')
  add(`<< /Type /Pages /Kids [${pages.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] /Count ${pages.length} >>`)
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  pages.forEach((lines, i) => {
    const body = [...lines, `BT /F1 8 Tf 56 36 Td (${esc(footer)}   Page ${i + 1} of ${pages.length}) Tj ET`].join('\n')
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`)
    add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`)
  })
  let out = '%PDF-1.4\n'
  const at = []
  objs.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n` })
  const x = out.length
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}`
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`
  return out
}
const downloadPdf = (name, blocks, footer) => download(name, makePdf(blocks, { footer }), 'application/pdf')
const SAMPLE = 'Sample document from the Adsync public demo - not a real invoice or report'

export function invoicePdf(i) {
  const c = client(i.client)
  downloadPdf(`${i.id}.pdf`, [
    { text: 'ADSYNC Creative Agency', size: 18, bold: true },
    { text: 'Invoice', size: 13, gap: 6 },
    { text: i.id, size: 22, bold: true, gap: 14 },
    { text: 'Billed to', size: 10, bold: true, gap: 18 },
    { text: c.name }, { text: `${c.contact}, ${c.role}` }, { text: c.city },
    { cols: [{ text: 'Issued', x: 56 }, { text: i.issued, x: 150 }], gap: 14 },
    { cols: [{ text: 'Due', x: 56 }, { text: i.due, x: 150 }] },
    { cols: [{ text: 'Status', x: 56 }, { text: i.status, x: 150 }] },
    { cols: [{ text: 'Description', x: 56, }, { text: 'Amount', x: 460 }], bold: true, gap: 26 },
    { cols: [{ text: 'Monthly retainer', x: 56 }, { text: inr(i.amount), x: 460 }], gap: 6 },
    { cols: [{ text: 'Total', x: 56 }, { text: inr(i.amount), x: 460 }], bold: true, size: 13, gap: 16 },
  ], SAMPLE)
}
export const invoiceCsv = (list, name = 'invoices.csv') =>
  downloadCsv(name, ['Invoice', 'Client', 'Issued', 'Due', 'Amount (INR)', 'Status'], list.map((i) => [i.id, client(i.client).name, i.issued, i.due, i.amount, i.status]))

const campaignsOf = (r) => CAMPAIGNS.filter((c) => c.client === r.client)
export function reportCsv(r) {
  downloadCsv(`${r.id}-${r.client}.csv`, ['Campaign', 'Channel', 'Status', 'Spend (INR)', 'Reach', 'Clicks', 'Conversions', 'ROAS'],
    campaignsOf(r).map((c) => [c.name, c.channel, c.status, c.spend, c.reach, c.clicks, c.conversions, c.roas]))
}
export function reportPdf(r) {
  const cs = campaignsOf(r)
  const sum = (k) => cs.reduce((n, c) => n + c[k], 0)
  downloadPdf(`${r.id}-${r.client}.pdf`, [
    { text: 'ADSYNC Creative Agency', size: 12, bold: true },
    { text: r.title, size: 20, bold: true, gap: 8 },
    { text: `${client(r.client).name} | ${r.period}`, gap: 4 },
    { cols: [{ text: 'Spend', x: 56 }, { text: inr(sum('spend')), x: 200 }], gap: 18, bold: true },
    { cols: [{ text: 'Reach', x: 56 }, { text: String(sum('reach')), x: 200 }] },
    { cols: [{ text: 'Conversions', x: 56 }, { text: String(sum('conversions')), x: 200 }] },
    { cols: [{ text: 'Campaign', x: 56 }, { text: 'Channel', x: 230 }, { text: 'Spend', x: 340 }, { text: 'Conv.', x: 430 }, { text: 'ROAS', x: 490 }], bold: true, gap: 24 },
    ...cs.map((c) => ({ cols: [{ text: c.name, x: 56 }, { text: c.channel, x: 230 }, { text: inr(c.spend), x: 340 }, { text: String(c.conversions), x: 430 }, { text: `${c.roas}x`, x: 490 }], gap: 4 })),
  ], SAMPLE)
}
export const reportsCsv = () => downloadCsv('reports.csv', ['Report', 'Client', 'Period', 'Status', 'Updated'],
  REPORTS.map((r) => [r.title, client(r.client).name, r.period, r.status, r.updated]))
export const reportById = (id) => byId(REPORTS, id)
