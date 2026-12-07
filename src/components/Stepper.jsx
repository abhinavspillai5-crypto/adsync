import { useLayoutEffect, useRef } from 'react'

// Labels shown in the numbered stepper, in order. Step n of the onboarding flow
// (Account, Workspace, Preferences, Team, Review) highlights entry n here.
export const STEPPER_LABELS = ['Account', 'Personal Details', 'Agency Details', 'Preferences', 'Completion']

// Remembers the step shown just before, so the white pill can glide from there.
let lastStep = 0
let lastUnmount = -Infinity

// Horizontal numbered stepper: the current step sits in a white pill with a yellow number;
// other steps have outlined numbers and muted labels, joined by thin connector lines.
export default function Stepper({ step }) {
  const listRef = useRef(null)
  const pillRef = useRef(null)
  const from = useRef(null)

  useLayoutEffect(() => {
    const list = listRef.current
    const pill = pillRef.current
    const place = (n) => {
      const item = list.querySelector(`[data-step="${n}"]`)
      if (!item) return false
      pill.style.width = `${item.offsetWidth}px`
      pill.style.transform = `translateX(${item.offsetLeft}px)`
      return true
    }
    // Read the previous step here, not during render: the old stepper's cleanup
    // (which records it) runs in the same commit, just before this effect.
    if (from.current === null) from.current = performance.now() - lastUnmount < 1000 ? lastStep : 0
    // start on the previous step, then glide to this one
    pill.style.transition = 'none'
    const moved = from.current && from.current !== step && place(from.current)
    if (!moved) place(step)
    void pill.offsetWidth
    pill.style.transition = ''
    if (moved) requestAnimationFrame(() => place(step))
    // keep the current step in view when the stepper scrolls (small screens)
    const cur = list.querySelector(`[data-step="${step}"]`)
    const box = list.parentElement
    if (cur && box.scrollWidth > box.clientWidth) box.scrollLeft = cur.offsetLeft - (box.clientWidth - cur.offsetWidth) / 2

    // re-measure when the web font arrives or any step changes size
    const snap = () => place(step) // keeps the transition, so it never cuts a glide short
    const ro = new ResizeObserver(snap)
    ro.observe(list)
    list.querySelectorAll('.stepper__item').forEach((el) => ro.observe(el))
    document.fonts?.ready.then(() => { if (list.isConnected) snap() })
    lastStep = step
    return () => { ro.disconnect(); lastUnmount = performance.now() }
  }, [step])

  return (
    <nav className="stepper" aria-label={`Onboarding progress: step ${step} of ${STEPPER_LABELS.length}`}>
      <ol className="stepper__list" ref={listRef}>
        <li className="stepper__pill" ref={pillRef} aria-hidden="true" />
        {STEPPER_LABELS.map((label, i) => {
          const n = i + 1
          const state = n === step ? 'is-current' : n < step ? 'is-done' : ''
          return (
            <li key={label} className={`stepper__item ${state}`} data-step={n} aria-current={n === step ? 'step' : undefined}>
              <span className="stepper__num">{n}</span>
              <span className="stepper__label">{label}</span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
