// Motion helpers for the onboarding flow. They only add and remove classes on elements
// that already exist; the keyframes live in styles/motion.css, inside a
// prefers-reduced-motion: no-preference block. With motion off nothing changes.

export const LEAVE_MS = 240

// Ready → dashboard handoff timeline (ms from the click). The CSS in motion.css (section 9)
// and dashboard.css (staged entrance) is timed to match.
export const HANDOFF_EXIT = 300 // button pressed; Ready content starts to leave
export const HANDOFF_IRIS = 480 // a pastel iris opens from the button and fills the screen (560ms)
export const HANDOFF_SWAP = 1060 // screen covered: the dashboard mounts under the iris
export const HANDOFF_END = 2600 // entrance done (DASH_ENTER_MS after the swap); overlay (invisible since ~1.5s) removed

export const motionAllowed = () =>
  typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Which backdrop a route uses. Crossing between them fades the whole scene.
export const sceneOf = (route) =>
  route === 'welcome' ? 'welcome' : route === 'splash' ? 'splash' : route === 'dashboard' ? 'dashboard' : 'steps'

function animate(el, cls, delay = 0) {
  if (!el) return
  el.style.setProperty('--d', `${Math.round(delay)}ms`)
  el.classList.remove(cls)
  void el.offsetWidth // restart if the class was still present
  el.classList.add(cls)
  const cleanup = () => {
    el.classList.remove(cls)
    el.style.removeProperty('--d')
  }
  // Remove the class once its animation is done so no transform lingers on the element.
  // Uses the Web Animations API (animationend isn't reliable for every engine), with a timer fallback.
  const anim = el.getAnimations?.().find((a) => a.animationName?.startsWith('m-'))
  if (anim) anim.finished.then(cleanup, () => {})
  else setTimeout(cleanup, delay + 1600)
}

const visible = (el) => el && !el.hidden && el.getClientRects().length > 0

// Staggered entrance: 1 heading + description, 2 fields and cards, 3 supporting content, 4 navigation.
export function playEntrance(root, { wholeScene = false } = {}) {
  if (!root || !motionAllowed()) return

  const group = wholeScene
    ? root.querySelector('.card, .welcome')
    : root.querySelector('.card__body, .welcome__content')
  animate(group, wholeScene ? 'm-scene' : 'm-group')
  if (wholeScene) animate(document.querySelector('.backdrop'), 'm-fade', 0)

  // On Ready the celebration leads: the badge lands first (~520ms), then the words follow.
  const celebrate = Boolean(root.querySelector('.ready'))
  let t = celebrate ? 380 : 70
  // 1. heading + description
  animate(root.querySelector('.progress'), 'm-in', 40)
  animate(root.querySelector('.badge'), 'm-badge', 60)
  animate(root.querySelector('#step-title'), 'm-title', t)
  const sub = root.querySelector('.intro p, .welcome__content p, .ready > p')
  animate(sub, 'm-in', (t += 120))

  // 2. inputs and selection cards (the panel's own blocks, in order)
  const panel = root.querySelector('.panel')
  if (panel) {
    const blocks = [...panel.children]
      .flatMap((k) => (k.tagName === 'FORM' ? [...k.children] : [k]))
      .filter(visible)
    t += 60
    blocks.forEach((b, i) => animate(b, 'm-in', t + Math.min(i, 9) * 50))
    t += Math.min(blocks.length, 10) * 50
  }

  // 3. supporting content
  const support = [...root.querySelectorAll('.next-step')]
  support.forEach((el, i) => animate(el, celebrate ? 'm-card' : 'm-in', t + 60 + i * 70))
  t += support.length ? 60 + support.length * 70 : 0
  root.querySelectorAll('.connector').forEach((el, i) => animate(el, 'm-fade', 220 + i * 60))
  root.querySelectorAll('.hub-label').forEach((el, i) => animate(el, 'm-label', 360 + i * 70))
  animate(root.querySelector('.hub > .abs'), 'm-hub-in', 160)

  // 4. navigation
  root.querySelectorAll('.actions, .ready__actions, .welcome__actions')
    .forEach((el) => animate(el, 'm-in', Math.max(t + 60, 380)))
}
