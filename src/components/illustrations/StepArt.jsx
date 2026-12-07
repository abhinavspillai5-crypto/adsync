import AccountScene from './AccountScene.jsx'
import WorkspaceScene from './WorkspaceScene.jsx'
import PreferencesScene from './PreferencesScene.jsx'
import TeamScene from './TeamScene.jsx'
import LaunchScene from './LaunchScene.jsx'

// One entry per onboarding step: the scene and its short caption.
export const SCENES = {
  1: { Scene: AccountScene, title: 'Your agency identity', text: 'One secure profile for everything your agency runs.' },
  2: { Scene: WorkspaceScene, title: 'Your agency hub', text: 'Clients, projects and campaigns, connected in one place.' },
  3: { Scene: PreferencesScene, title: 'Make it yours', text: 'Approvals and alerts that match how your team already works.' },
  4: { Scene: TeamScene, title: 'Better together', text: 'Bring in your creatives and account leads to collaborate.' },
  5: { Scene: LaunchScene, title: 'Ready for takeoff', text: 'Everything’s in place. Launch when you’re ready.' },
}

// The illustration column: same background, stage and caption for every step.
export default function StepArt({ step, data }) {
  const s = SCENES[step]
  if (!s || !data) return null
  const { Scene } = s
  return (
    <aside className="ob-art">
      <div className="ob-art__bg" aria-hidden="true"><span /><span /></div>
      <div className="ob-art__stage" aria-hidden="true"><Scene data={data} /></div>
      <div className="ob-art__caption">
        <p className="ob-art__title">{s.title}</p>
        <p className="ob-art__text">{s.text}</p>
      </div>
    </aside>
  )
}
