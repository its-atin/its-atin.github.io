const picker = document.getElementById('theme')
const choices = Array.from(picker.querySelectorAll('button'))
function showChoices(open) {
  picker.classList.toggle('open', open)
  for (const button of choices) {
    const selected = button.dataset.mode === themeMode
    button.inert = !open && !selected
    button.setAttribute('aria-pressed', String(selected))
    const label = button.title
    button.setAttribute('aria-label', open ? label : 'Change theme, currently ' + label)
    if (selected) button.setAttribute('aria-expanded', String(open))
    else button.removeAttribute('aria-expanded')
  }
}
showChoices(false)
for (const button of choices) {
  button.addEventListener('click', (event) => {
    if (!picker.classList.contains('open')) {
      showChoices(true)
      if (event.detail === 0) choices[0].focus()
      return
    }
    themeMode = button.dataset.mode
    try {
      if (themeMode === 'system') localStorage.removeItem(themeKey)
      else localStorage.setItem(themeKey, themeMode)
    } catch {}
    applyTheme()
    showChoices(false)
    button.focus({ preventScroll: true })
  })
}
picker.addEventListener('keydown', (event) => {
  if (!picker.classList.contains('open')) return
  if (event.key === 'Escape') {
    choices.find((button) => button.dataset.mode === themeMode).focus()
    showChoices(false)
  } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    const index = choices.indexOf(document.activeElement)
    const delta = event.key === 'ArrowRight' ? 1 : -1
    choices[(index + delta + choices.length) % choices.length].focus()
  }
})
function dismissChoices(event) {
  if (picker.classList.contains('open') && !picker.contains(event.target)) showChoices(false)
}
document.addEventListener('pointerdown', dismissChoices)
document.addEventListener('focusin', dismissChoices)
