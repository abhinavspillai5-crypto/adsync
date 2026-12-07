import Backdrop from './Backdrop.jsx'
import { Brand, StartOver, Waves } from './ui.jsx'
import Stepper from './Stepper.jsx'
import PromptBuilder from './PromptBuilder.jsx'

// The shared step layout: header, progress + intro + actions on the left, form panel on the right.
export default function OnboardingCard({ step, label, title, sub, ink, panel, panelTight, actions, onStartOver, children }) {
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
            <div className="card__body">
              <Stepper step={step} />
              <PromptBuilder />
              <div className={`intro${ink ? ' intro--ink' : ''}`}>
                <h1 id="step-title" tabIndex={-1}>{title}</h1>
                <p>{sub}</p>
              </div>
              <div className={`panel${panelTight ? ' panel--tight' : ''}`}>{panel}</div>
              <div className="actions">{actions}</div>
            </div>
          )}
        </section>
      </main>
    </>
  )
}
