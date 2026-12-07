import { Card, Check, El, Glyph, Pill, Spark, Text, Toggle } from './kit.jsx'

// Step 3 · Make it yours: workflow settings that mirror the toggles in the form.
export default function PreferencesScene({ data }) {
  const p = data.prefs
  const rows = [
    ['Project approval', p.projectApproval],
    ['Client approval', p.clientApproval],
    ['Creative review', p.creativeReview],
  ]
  return (
    <>
      <El x={14} y={14} w={60} i={0} float="a">
        <Card className="il-settings">
          <span className="il-row il-row--split"><Text size="md">Workflow</Text><Pill>{p.assignment.split(' ')[0]}</Pill></span>
          {rows.map(([label, on], k) => (
            <span key={label} className={`il-setting${on ? ' is-on' : ''}`} style={{ '--k': k }}>
              <Text size="sm">{label}</Text><Toggle on={on} />
            </span>
          ))}
        </Card>
      </El>
      <El x={70} y={8} w={17} i={1} float="b">
        <span className="il-gear"><Glyph name="gear" /></span>
      </El>
      <El x={36} y={66} w={56} i={2} float="c">
        <Card className="il-flow">
          <Text size="sm">Approval flow</Text>
          <span className="il-steps">
            <span className="il-step is-done" style={{ '--k': 0 }}>Brief</span>
            <span className="il-step is-done" style={{ '--k': 1 }}>Review</span>
            <span className="il-step il-step--check" style={{ '--k': 2 }}><Check size={6.5} i={6} /></span>
          </span>
        </Card>
      </El>
      <El x={6} y={74} w={26} i={3} float="b">
        <Card className="il-mini il-mini--pill"><Text size="sm">{p.digest === 'Off' ? 'Digest off' : p.digest.split(' ')[0] + ' digest'}</Text></Card>
      </El>
      <Spark x={8} y={38} tone="blue" i={6} />
      <Spark x={90} y={52} tone="pink" i={7} s={1.1} />
    </>
  )
}
