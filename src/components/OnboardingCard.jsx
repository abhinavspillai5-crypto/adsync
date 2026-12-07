import Backdrop from './Backdrop.jsx'
import { Brand, StartOver, Waves, Progress } from './ui.jsx'
import StepArt from './illustrations/StepArt.jsx'

// The shared step layout: progress, intro, form panel and actions on the left; the step's
// illustration on the right (stacked above the form on small screens).
export default function OnboardingCard({ step, label, title, sub, ink, panel, panelTight, actions, onStartOver, data, children }) {
  return (
    <>
      <Backdrop variant="steps" />
      <main className="page">
        <section className="card" aria-labelledby="step-title">
          <Waves />
          <header className="card__header">
            <Brand />
            <StartOver onClick={onStartOver} />
          </header>
          {children ?? (
            <div className={`card__body${data ? ' card__body--art' : ''}`}>
              <Progress step={step} label={label} />
              <div className={`intro${ink ? ' intro--ink' : ''}`}>
                <h1 id="step-title" tabIndex={-1}>{title}</h1>
                <p>{sub}</p>
              </div>
              <div className={`panel${panelTight ? ' panel--tight' : ''}`}>{panel}</div>
              <div className="actions">{actions}</div>
              {data && <StepArt step={step} data={data} />}
            </div>
          )}
        </section>
      </main>
    </>
  )
}
