;(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches) return
  const pending = new Set(document.querySelectorAll('.page-body.homepage > section'))
  const key = (panel) =>
    'atin-home-reveal-' + (panel.querySelector('.highlight') ? 'highlights' : 'updates')
  try {
    for (const panel of pending) {
      if (sessionStorage.getItem(key(panel))) pending.delete(panel)
    }
  } catch {
    return
  }
  if (!pending.size) return
  const listeners = new AbortController()
  const options = { passive: true, signal: listeners.signal }
  function update() {
    const showAll = motion.matches || document.documentElement.scrollHeight <= innerHeight + 1
    for (const panel of pending) {
      const inView = scrollY > 0 && panel.getBoundingClientRect().top <= innerHeight
      if (showAll || inView || panel.contains(document.activeElement)) {
        try {
          sessionStorage.setItem(key(panel), 'seen')
        } catch {}
        panel.classList.remove('await-scroll')
        panel.classList.add('revealed')
        pending.delete(panel)
      }
    }
    if (!pending.size) listeners.abort()
  }
  for (const panel of pending) panel.classList.add('await-scroll')
  for (const event of ['scroll', 'resize', 'pageshow', 'focusin']) {
    window.addEventListener(event, update, options)
  }
  motion.addEventListener('change', update, options)
  update()
})()
