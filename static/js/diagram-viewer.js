;(() => {
  const viewer = document.querySelector('.diagram-viewer')
  if (!viewer?.showModal) return
  const viewport = viewer.querySelector('.diagram-scroll')
  const title = viewer.querySelector('h2')
  const smaller = viewer.querySelector('[data-zoom="out"]')
  const larger = viewer.querySelector('[data-zoom="in"]')
  const mobile = matchMedia('(max-width: 960px), (any-pointer: coarse)')
  const pointers = new Map()
  let current, fitWidth, scale, tap, lastTap

  // Keep the point under the fingers stationary when changing scale.
  function zoom(next, anchor, destination = anchor) {
    const { svg } = current
    const box = viewport.getBoundingClientRect()
    const before = svg.getBoundingClientRect()
    const x = anchor?.x ?? box.left + box.width / 2
    const y = anchor?.y ?? box.top + box.height / 2
    scale = Math.min(5, Math.max(1, next))
    svg.style.width = fitWidth * scale + 'px'
    const after = svg.getBoundingClientRect()
    viewport.scrollLeft +=
      after.left + ((x - before.left) * after.width) / before.width - (destination?.x ?? x)
    viewport.scrollTop +=
      after.top + ((y - before.top) * after.height) / before.height - (destination?.y ?? y)
    viewport.toggleAttribute('data-zoomed', scale > 1)
    smaller.disabled = scale === 1
    larger.disabled = scale === 5
  }

  function fit() {
    pointers.clear()
    tap = lastTap = null
    if (!viewer.open) return
    const { width, height } = current.svg.viewBox.baseVal
    fitWidth = Math.min(viewport.clientWidth, (viewport.clientHeight * width) / height)
    zoom(1)
  }

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
  viewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointers.size >= 2) return
    viewport.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, event)
    tap = pointers.size === 1 ? event : null
    if (!tap) lastTap = null
  })
  viewport.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    if (tap && distance(tap, event) > 8) tap = lastTap = null
    pointers.set(event.pointerId, event)
    if (pointers.size === 1) {
      viewport.scrollBy(previous.x - event.x, previous.y - event.y)
    } else {
      const other = Array.from(pointers.values()).find((p) => p !== event)
      const ratio = distance(event, other) / Math.max(1, distance(previous, other))
      zoom(scale * ratio, middle(previous, other), middle(event, other))
    }
  })
  viewport.addEventListener('pointerup', (event) => {
    if (!pointers.delete(event.pointerId) || !tap) return
    const short = event.timeStamp - tap.timeStamp < 300
    tap = null
    if (short && lastTap && event.timeStamp - lastTap.timeStamp < 350 && distance(event, lastTap) < 32) {
      zoom(scale > 1 ? 1 : 2, event)
      lastTap = null
    } else lastTap = short ? event : null
  })
  viewport.addEventListener('lostpointercapture', (event) => {
    if (pointers.delete(event.pointerId)) tap = lastTap = null
  })
  const observer = new ResizeObserver(fit)

  function open(svg, trigger, name) {
    // Reuse the live SVG, including its animation and IDs. Reserve its space in the page.
    const holder = trigger.parentElement
    current = { svg, trigger, holder, originalWidth: svg.style.width }
    holder.style.height = holder.offsetHeight + 'px'
    title.textContent = name
    viewport.classList.toggle('soc-detail', Boolean(svg.closest('.soc-detail')))
    viewport.append(svg)
    viewer.showModal()
    fit()
    observer.observe(viewport)
  }

  smaller.onclick = () => zoom(scale / 1.3)
  larger.onclick = () => zoom(scale * 1.3)
  viewer.querySelector('[data-close]').onclick = () => viewer.close()
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close()
  })
  viewer.addEventListener('close', () => {
    observer.disconnect()
    pointers.clear()
    const { svg, trigger, holder, originalWidth } = current
    svg.style.width = originalWidth
    holder.prepend(svg)
    holder.style.height = ''
    current = null
    trigger.focus({ preventScroll: true })
  })
  mobile.addEventListener('change', () => {
    if (viewer.open && !mobile.matches) viewer.close()
  })

  for (const svg of document.querySelectorAll('.soc-detail figure > svg, .vdb-flow')) {
    const name = svg.dataset.diagram || svg.querySelector('title').textContent
    const holder = document.createElement('div')
    holder.className = 'diagram-holder'
    const trigger = document.createElement('button')
    trigger.type = 'button'
    trigger.className = 'diagram-open'
    trigger.textContent = 'Enlarge'
    trigger.setAttribute('aria-label', 'Enlarge ' + name)
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.onclick = () => open(svg, trigger, name)
    svg.before(holder)
    holder.append(svg, trigger)
  }
})()
