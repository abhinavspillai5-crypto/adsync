import { initials } from '../../data.js'
import { Avatar, Card, El, IconChip, Links, Spark, Text, toneOf } from './kit.jsx'

// Seats around the invitation card (x, y of the avatar's top-left, stage %).
const SEATS = [[43, 4], [10, 20], [76, 20], [12, 64], [74, 64]]
const PLACEHOLDER = [['AK', 'Designer'], ['MI', 'Copywriter'], ['TS', 'Account Manager'], ['NP', 'Project Manager'], ['LM', 'Video Editor']]

// Step 4 · Better together: teammates connected to one invitation.
export default function TeamScene({ data }) {
  const invites = data.team.invites
  const people = SEATS.map((s, k) => {
    const inv = invites[k]
    return inv ? [initials(inv.email.split('@')[0]), inv.role] : PLACEHOLDER[k]
  })
  const n = invites.length
  const centre = [50, 50]
  return (
    <>
      <Links paths={SEATS.map(([x, y], k) => {
        const cx = x + 7, cy = y + 7
        return { d: `M ${cx} ${cy} Q ${(cx + centre[0]) / 2} ${cy}, ${centre[0]} ${centre[1]}`, i: 2 + k }
      })} dots={false} />
      <El x={29} y={38} w={42} i={0} float="a">
        <Card className="il-invite">
          <IconChip glyph="mail" size={10} />
          <Text size="md">{n ? `${n} invite${n > 1 ? 's' : ''} ready` : 'Invite your team'}</Text>
          <span className="il-faces">{people.slice(0, 3).map(([t], k) => <Avatar key={k} text={t} tone={toneOf(k + 1)} size={6.2} />)}</span>
        </Card>
      </El>
      {SEATS.map(([x, y], k) => (
        <El key={k} x={x} y={y} i={1 + k} float={['b', 'c', 'a'][k % 3]} className="il-seat">
          <Avatar text={people[k][0]} tone={toneOf(k + 1)} size={14} ring />
          <span className="il-seat__role"><Text size="xs">{people[k][1]}</Text></span>
        </El>
      ))}
      <El x={46} y={84} w={46} i={8}>
        <Card className="il-toast"><span className="il-dot" /><Text size="sm">{n ? `Invite sent to ${invites[n - 1].email.split('@')[0]}` : 'Riya joined the workspace'}</Text></Card>
      </El>
      <Spark x={30} y={10} tone="pink" i={9} s={1.1} />
    </>
  )
}
