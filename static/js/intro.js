;(() => {
  if (
    !document.documentElement.classList.contains('intro-pending') ||
    document.body.hasAttribute('data-landing')
  )
    return
  const speed = 0.7
  const crossword = document.querySelector('.hero .cross')
  const letters = []
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (reduced.matches || !Element.prototype.animate) return
  const target = document.querySelector('#brand svg')
  const box = target.getBoundingClientRect()
  const drawing = target.cloneNode(true)
  const veil = document.createElement('div')
  const stage = document.createElement('div')
  const controller = new AbortController()
  const signal = controller.signal
  const original = target.style.visibility
  function land() {
    if (!stage.isConnected) return
    target.style.visibility = original
    stage.remove()
    veil.remove()
  }
  function finish() {
    controller.abort()
    land()
    letters.forEach((animation) => animation.cancel())
  }
  try {
    const scale = 108 / box.width
    const x = innerWidth / 2 - box.left - box.width / 2
    const y = innerHeight / 2 - box.top - box.height / 2
    const center = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'
    const fixed = 'position:fixed;z-index:99999;pointer-events:auto;'
    veil.style.cssText = fixed + 'inset:0;background:var(--frame)'
    stage.style.cssText =
      fixed +
      'pointer-events:none;left:' +
      box.left +
      'px;top:' +
      box.top +
      'px;width:' +
      box.width +
      'px;height:' +
      box.height +
      'px;transform:' +
      center
    drawing.style.cssText = 'position:static;width:100%;height:100%;display:block;max-width:none;'
    stage.setAttribute('aria-hidden', 'true')
    stage.append(drawing)
    document.body.append(veil, stage)
    target.style.visibility = 'hidden'
    const animate = (el, frames, delay, duration, easing = 'cubic-bezier(.22,.75,.26,1)') =>
      el.animate(frames, { delay: delay / speed, duration: duration / speed, easing, fill: 'both' })
    const fade = (el, delay, duration) => animate(el, [{ opacity: 0 }, { opacity: 1 }], delay, duration)
    const glide = 'cubic-bezier(.65,0,.22,1)'
    function solve(grid, offset) {
      const order = new Map()
      const word = (x, y, n, down, start) => {
        for (let i = 0; i < n; i++) {
          const key = (x + (down ? 0 : i)) * 40 + ' ' + (y + (down ? i : 0)) * 40
          if (!order.has(key)) order.set(key, start + i * 31)
        }
      }
      word(0, 0, 4, false, 230)
      word(3, 0, 6, true, 350)
      word(2, 2, 7, false, 490)
      word(0, 4, 10, false, 665)
      word(0, 3, 4, true, 770)
      word(8, 4, 4, true, 925)
      word(5, 6, 5, false, 1080)
      for (const cell of grid.querySelectorAll('g[transform]')) {
        const key = cell.getAttribute('transform').slice(10, -1)
        letters.push(fade(cell.lastElementChild, offset + (order.get(key) ?? 900), 135))
      }
    }
    const [base, row, column] = drawing.children
    base.style.transformOrigin = 'center'
    animate(
      base,
      [
        { transform: 'scale(.18)', opacity: 0 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      0,
      475,
      glide
    )
    Array.from(row.children).forEach((tile, i) => fade(tile, 400 + i * 88, 165))
    Array.from(column.children).forEach((tile, i) =>
      animate(
        tile,
        [
          { opacity: 0, transform: 'translateY(' + (i ? -7 : 7) + 'px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        685,
        290
      )
    )
    const start = 1190
    const duration = 550
    const last = 'translate(0,0) scale(1)'
    const flight = animate(
      stage,
      [
        { transform: center, opacity: 1 },
        { transform: last, opacity: 1 },
      ],
      start,
      duration,
      glide
    )
    const reveal = animate(
      veil,
      [{ opacity: 1 }, { opacity: 0 }],
      start + 120,
      duration - 120,
      'ease-in-out'
    )
    if (crossword) {
      // Reveal an empty grid with the page. The first letter starts at touchdown.
      solve(crossword, start + duration - 230)
      reveal.onfinish = land
      Promise.all(letters.map((animation) => animation.finished)).then(finish, finish)
    } else {
      reveal.onfinish = finish
    }
    // Keep the same animation clock while the header moves with the page.
    function retarget() {
      if (!stage.isConnected) return
      const current = target.getBoundingClientRect()
      const dx = innerWidth / 2 - box.left - box.width / 2
      const dy = innerHeight / 2 - box.top - box.height / 2
      flight.effect.setKeyframes([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')' },
        {
          transform:
            'translate(' +
            (current.left - box.left) +
            'px,' +
            (current.top - box.top) +
            'px) scale(' +
            current.width / box.width +
            ')',
        },
      ])
    }
    window.addEventListener('scroll', retarget, { passive: true, signal })
    window.addEventListener('resize', retarget, { signal })
    window.addEventListener('pagehide', finish, { once: true, signal })
    reduced.addEventListener('change', finish, { signal })
    const timer = setTimeout(finish, (crossword ? 3500 : 2450) / speed)
    signal.addEventListener('abort', () => clearTimeout(timer))
  } catch (error) {
    finish()
    console.error(error)
  }
})()
