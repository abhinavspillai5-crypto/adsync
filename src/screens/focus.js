// After a failed submit, move focus to the first invalid control so keyboard and screen-reader users land on it.
export function focusFirstError() {
  requestAnimationFrame(() => {
    const el = document.querySelector('[aria-invalid="true"]')
    if (!el) return
    const target = el.matches('input, select, button') ? el : el.querySelector('button, input')
    target?.focus()
    target?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })
}
