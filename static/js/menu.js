;(() => {
  const toggle = document.querySelector('.menu-toggle')
  const nav = document.getElementById('main-nav')
  const close = () => toggle.setAttribute('aria-expanded', 'false')
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
  })
  function dismiss(event) {
    if (!toggle.contains(event.target) && !nav.contains(event.target)) close()
  }
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close()
      toggle.focus()
    }
  })
  nav.addEventListener('click', close)
  matchMedia('(max-width:680px)').addEventListener('change', close)
  toggle.hidden = false
})()
