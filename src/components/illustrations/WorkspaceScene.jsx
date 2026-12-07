import { Bar, Card, El, Glyph, IconChip, Links, Pill, Spark, Text } from './kit.jsx'

const BARS = [42, 64, 50, 82, 68]

// Step 2 · Your agency hub: the workspace in the middle, clients / projects / campaigns around it.
export default function WorkspaceScene({ data }) {
  const w = data.workspace
  const name = w.name.trim()
  const services = w.services.length
  return (
    <>
      <Links paths={[
        { d: 'M 34 22 C 34 32, 40 30, 40 38', end: [40, 38], i: 3 },
        { d: 'M 70 24 C 70 32, 62 30, 62 38', end: [62, 38], i: 4 },
        { d: 'M 24 76 C 24 70, 34 70, 36 64', end: [36, 64], i: 5 },
        { d: 'M 76 78 C 76 70, 66 70, 64 64', end: [64, 64], i: 6 },
      ]} />
      <El x={26} y={34} w={48} i={0} float="a">
        <Card className="il-hub">
          <span className="il-row">
            <span className="il-logo"><Glyph name="chart" /></span>
            <span className="il-stack">{name ? <Text size="md">{name}</Text> : <Bar w={70} tone="dark" />}<Text size="xs" muted>Agency workspace</Text></span>
          </span>
          <span className="il-chart">{BARS.map((h, k) => <span key={k} style={{ height: `${h}%`, '--k': k }} />)}</span>
          <span className="il-row il-row--split"><Bar w={40} /><Pill on>Live</Pill></span>
        </Card>
      </El>
      <El x={8} y={8} w={34} i={1} float="b">
        <Card className="il-mini"><IconChip icon="icon-client" /><span className="il-stack"><Text size="sm">Clients</Text><Bar w={70} /></span></Card>
      </El>
      <El x={58} y={10} w={34} i={2} float="c">
        <Card className="il-mini"><IconChip icon="icon-project" /><span className="il-stack"><Text size="sm">Projects</Text><Bar w={60} /></span></Card>
      </El>
      <El x={6} y={76} w={38} i={3} float="c">
        <Card className="il-mini"><IconChip glyph="megaphone" /><span className="il-stack"><Text size="sm">Campaigns</Text><Bar w={74} /></span></Card>
      </El>
      <El x={60} y={78} w={32} i={4} float="b">
        <Card className="il-mini il-mini--pill"><Text size="sm">{services ? `${services} service${services > 1 ? 's' : ''}` : 'Services'}</Text></Card>
      </El>
      <Spark x={90} y={52} tone="violet" i={7} />
      <Spark x={6} y={56} tone="pink" i={8} s={1.1} />
    </>
  )
}
