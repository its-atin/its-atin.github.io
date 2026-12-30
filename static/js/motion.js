;(() => {
  const logo = document.querySelector('#brand svg')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const ease = 'cubic-bezier(.65,0,.22,1)'
  // Each page renders half the trip. Both halves meet at 90 degrees.
  const halfDuration = { main: 300, detail: 150 }
  const center = 'translate(0,0) scale(1) rotate(90deg)'
  const isDetail = (path) => /^\/projects\/[^/]+\/?$/.test(path)
  const url = new URL(location.href)
  const landing = url.searchParams.get('land')
  if (landing !== null) {
    url.searchParams.delete('land')
    history.replaceState(history.state, '', url)
    document.body.dataset.landing = ''
  }
  if (!logo || !logo.animate) return
  const pages = new Set(document.body.dataset.pages.split(' '))
  let layer
  let leaving = false
  function clear() {
    layer?.remove()
    layer = null
    logo.style.visibility = ''
  }
  function overlay() {
    clear()
    const rect = logo.getBoundingClientRect()
    const mark = logo.cloneNode(true)
    const screen = document.createElement('div')
    layer = document.createElement('div')
    layer.style.cssText = 'position:fixed;inset:0;z-index:100000'
    screen.style.cssText = 'position:absolute;inset:0;background:var(--frame)'
    mark.style.cssText =
      'position:absolute;top:50%;left:50%;width:108px;height:108px;margin:-54px;display:block'
    layer.setAttribute('aria-hidden', 'true')
    layer.append(screen, mark)
    document.body.append(layer)
    logo.style.visibility = 'hidden'
    const dx = rect.left + rect.width / 2 - innerWidth / 2
    const dy = rect.top + rect.height / 2 - innerHeight / 2
    const corner = 'translate(' + dx + 'px,' + dy + 'px) scale(' + rect.width / 108 + ')'
    return { mark, screen, corner }
  }
  if (
    landing !== null &&
    document.documentElement.classList.contains('intro-pending') &&
    !reduced.matches
  ) {
    const duration = landing === 'detail' ? halfDuration.detail : halfDuration.main
    const { mark, screen, corner } = overlay()
    screen.animate([{ opacity: 1 }, { opacity: 0 }], { duration, fill: 'both', easing: 'ease-in-out' })
    mark.animate([{ transform: center }, { transform: corner + ' rotate(180deg)' }], {
      duration,
      easing: ease,
      fill: 'both',
    }).onfinish = clear
  }
  document.addEventListener('click', async (event) => {
    const link = event.target.closest('a[href]')
    if (
      !link ||
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.getAttribute('target') ||
      link.hasAttribute('download')
    )
      return
    const next = new URL(link.getAttribute('href'), document.baseURI)
    if (next.origin !== location.origin || !pages.has(next.pathname)) return
    if (next.pathname === location.pathname) {
      if (!next.hash && next.search === location.search) {
        event.preventDefault()
        if (location.hash) history.replaceState(history.state, '', next)
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
      return
    }
    if (leaving || reduced.matches) return
    event.preventDefault()
    leaving = true
    const trip = isDetail(location.pathname) || isDetail(next.pathname) ? 'detail' : 'main'
    const duration = halfDuration[trip]
    try {
      const { mark, screen, corner } = overlay()
      screen.animate([{ opacity: 0 }, { opacity: 1 }], { duration, fill: 'both', easing: 'ease-in-out' })
      await mark.animate([{ transform: corner + ' rotate(0deg)' }, { transform: center }], {
        duration,
        easing: ease,
        fill: 'both',
      }).finished
      next.searchParams.set('land', trip)
    } finally {
      location.assign(next.href)
    }
  })
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      leaving = false
      clear()
    }
  })
})()
