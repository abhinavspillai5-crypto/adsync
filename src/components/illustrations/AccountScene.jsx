import { initials } from '../../data.js'
import { Avatar, Bar, Card, Check, El, IconChip, Pill, Spark, Text } from './kit.jsx'

// Step 1 · Your agency identity: a profile card that fills in as the form does.
export default function AccountScene({ data }) {
  const a = data.account
  const name = a.name.trim()
  const via = a.provider === 'google' ? 'Google' : a.provider === 'apple' ? 'Apple' : ''
  return (
    <>
      <El x={20} y={16} w={60} i={0} float="a">
        <Card className="il-profile">
          <span className="il-profile__banner" />
          <span className="il-profile__avatar"><Avatar text={name ? initials(name) : 'AB'} tone="violet" size={17} ring /></span>
          <span className="il-profile__body">
            {name ? <Text size="lg">{name}</Text> : <Bar w={56} tone="dark" />}
            {a.email.trim() ? <Text size="sm" muted>{a.email.trim()}</Text> : <Bar w={70} />}
            <span className="il-row il-row--center">
              <Pill on={Boolean(a.role)}>{a.role || 'Agency role'}</Pill>
            </span>
            <span className="il-divider" />
            <span className="il-row il-row--split">
              <span className="il-stat"><Text size="lg">12</Text><Text size="xs" muted>Clients</Text></span>
              <span className="il-stat"><Text size="lg">28</Text><Text size="xs" muted>Projects</Text></span>
              <span className="il-stat"><Text size="lg">6</Text><Text size="xs" muted>Team</Text></span>
            </span>
          </span>
        </Card>
      </El>
      <El x={70} y={12} i={3}><Check size={11} i={4} /></El>
      <El x={6} y={70} w={40} i={2} float="b">
        <Card className="il-mini">
          <IconChip glyph="lock" />
          <span className="il-stack"><Text size="sm">{via ? `Verified with ${via}` : 'Secure account'}</Text><Bar w={80} /></span>
        </Card>
      </El>
      <Spark x={86} y={44} tone="pink" i={5} />
      <Spark x={12} y={32} tone="blue" i={6} s={1.1} />
    </>
  )
}
