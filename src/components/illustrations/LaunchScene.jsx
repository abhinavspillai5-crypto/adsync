import { initials } from '../../data.js'
import { Avatar, Bar, Card, Check, El, Glyph, IconChip, Pill, Spark, Text, toneOf } from './kit.jsx'

// Step 5 · Ready for takeoff: the workspace assembles, then the check lands.
export default function LaunchScene({ data }) {
  const w = data.workspace
  const invites = data.team.invites
  const faces = invites.length ? invites.slice(0, 4).map((i) => initials(i.email.split('@')[0])) : ['RK', 'SM', 'NP', 'JT']
  return (
    <>
      <El x={39} y={6} i={4} className="il-success"><Check size={22} i={5} pulse /></El>
      <El x={76} y={10} w={12} i={6} float="b"><span className="il-launch"><Glyph name="rocket" /></span></El>
      <El x={6} y={38} w={42} i={0} from={[-10, 6]} float="a">
        <Card className="il-mini il-mini--tall">
          <span className="il-row"><IconChip icon="icon-project" size={8} /><Text size="sm">Projects</Text></span>
          <span className="il-progress"><span style={{ width: '72%' }} /></span>
          <span className="il-progress"><span style={{ width: '46%' }} /></span>
        </Card>
      </El>
      <El x={52} y={38} w={42} i={1} from={[10, 6]} float="c">
        <Card className="il-mini il-mini--tall">
          <span className="il-row"><IconChip icon="icon-client" size={8} /><Text size="sm">Clients</Text></span>
          <Bar w={80} /><Bar w={56} />
        </Card>
      </El>
      <El x={16} y={68} w={68} i={2} from={[0, 10]} float="b">
        <Card className="il-mini il-mini--team">
          <span className="il-stack">{w.name.trim() ? <Text size="md">{w.name.trim()}</Text> : <Bar w={60} tone="dark" />}<Text size="xs" muted>Workspace ready</Text></span>
          <span className="il-faces">{faces.map((t, k) => <Avatar key={k} text={t} tone={toneOf(k + 1)} size={6.4} />)}</span>
          <Pill on>Launch</Pill>
        </Card>
      </El>
      <Spark x={24} y={16} tone="pink" i={7} />
      <Spark x={92} y={34} tone="blue" i={8} s={1.1} />
    </>
  )
}
