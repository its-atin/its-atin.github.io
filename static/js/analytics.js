;(() => {
  const { host, endpoint } = document.currentScript.dataset
  if (location.host !== host || location.protocol !== 'https:' || window.top !== window) return

  const disabled = new Set() // Add individual event names here to suppress them.
  const seen = new Set()
  const tracker = document.createElement('script')
  tracker.src = 'https://gc.zgo.at/count.js'
  tracker.async = true
  tracker.dataset.goatcounter = endpoint

  // GoatCounter handles pageviews. Only the portfolio events need a listener.
  tracker.onload = () => {
    const gc = window.goatcounter
    if (gc?.count) listen(gc)
  }
  document.head.append(tracker)

  function listen(gc) {
    function record(name, once = false) {
      if (!name || disabled.has(name) || seen.has(name)) return
      if (once) seen.add(name)
      gc.count({ path: name, title: name, event: true })
    }

    const links = {
      'nav a[href="/cv/"]': 'cv-nav',
      '.hero a[href="/cv/"]': 'cv-home',
      '.hero .links a[href^="mailto:"]': 'contact-home',
      '.hero p a[href^="mailto:"]': 'contact-hello',
      '.about-contact a[href^="mailto:"]': 'contact-about',
      '.hero a[aria-label="GitHub"]': 'social-github',
      '.hero a[aria-label="LinkedIn"]': 'social-linkedin',
      '.hero a[aria-label="Codeforces"], .ach-peak a': 'social-codeforces',
    }
    for (const [selector, name] of Object.entries(links)) {
      for (const link of document.querySelectorAll(selector)) link.dataset.event = name
    }
    function click(event) {
      const link = event.target.closest('a')
      if (!link) return
      if (link.matches('.homepage a[href="/updates/"]')) record('updates-all', true)
      else record(link.dataset.event)
    }
    document.addEventListener('click', click, true)
    document.addEventListener('auxclick', (e) => {
      if (e.button === 1) click(e)
    }, true)

    const misc = document.querySelector('.ach-misc')
    misc?.addEventListener('toggle', () => {
      if (misc.open) record('achievements-misc', true)
    })
    const viewer = document.querySelector('.diagram-viewer')
    const diagrams = {
      'SoC architecture': 'architecture',
      'DMA data flow': 'dma',
      'Pipeline timing': 'timing',
      'Digit recognition': 'digits',
    }
    if (viewer) {
      document.addEventListener('click', (e) => {
        if (!viewer.open || !e.target.closest('.diagram-open')) return
        const svg = viewer.querySelector('.diagram-scroll svg')
        const kind = diagrams[svg?.dataset.diagram]
        if (svg?.matches('.vdb-flow')) record('diagram-vectordb', true)
        else if (kind) record('diagram-risc-' + kind, true)
      })
    }
  }
})()
