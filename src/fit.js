import { useLayoutEffect } from 'react'

// Onboarding (welcome → ready) never scrolls the page: the card is scaled down just enough to fit
// the window, and body[data-fit] (styles/fit.css) locks the page scroll. The scale is applied with
// the `scale` property, so the screens' own enter/leave transforms are untouched.
//
// If the window is so small that the card would need to shrink below FIT_MIN, text would become
// unreadable, so the lock is released and the page scrolls normally instead. Nothing is ever cut off.
export const FIT_MIN = 0.6

export function useFitToScreen(active, key) {
  useLayoutEffect(() => {
    if (!active) return undefined
    const body = document.body
    let el = null
    let ro = null
    let raf = 0

    const apply = () => {
      const next = document.querySelector('.page > .card, .welcome')
      if (next !== el) { ro?.disconnect(); el = next; if (el) ro?.observe(el) }
      if (!el) return
      const vw = window.innerWidth
      const vh = window.innerHeight
      const gap = el.classList.contains('card') ? (vw < 1000 ? 24 : 48) : 0 // the page padding around the card
      body.dataset.fit = 'on'
      // The card's width depends on the scale (so text reflows as on a wider screen), and its height
      // depends on its width: a few passes settle it.
      let s = 1
      for (let i = 0; i < 5; i++) {
        el.style.setProperty('--fit', String(s))
        const h = el.offsetHeight // layout height; not affected by `scale`
        const want = Math.min(1, (vh - gap) / h)
        if (Math.abs(want - s) < 0.004) { s = want; break }
        s = want
      }
      if (s < FIT_MIN) { // too small to read: let the page scroll instead
        delete body.dataset.fit
        el.style.setProperty('--fit', '1')
      } else {
        el.style.setProperty('--fit', String(Math.round(s * 1000) / 1000))
      }
    }
    const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(apply) }

    ro = new ResizeObserver(queue) // content grew or shrank (errors, invites, accordions)
    apply()
    window.addEventListener('resize', queue)
    window.visualViewport?.addEventListener('resize', queue)
    document.fonts?.ready.then(queue)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', queue)
      window.visualViewport?.removeEventListener('resize', queue)
      delete body.dataset.fit
      el?.style.removeProperty('--fit')
    }
  }, [active, key])
}
