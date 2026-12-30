;(() => {
  const figure = document.querySelector('#insertion-flow')
  const replay = document.querySelector('.flow-replay')
  if (!figure || !replay) return

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const seenKey = 'atin-vector-flow-seen'
  const find = (name) => figure.querySelector('.' + name)
  const insert = find('insert')
  const split = find('split')
  const repaired = find('repaired')
  const route = find('repair-route')
  const tip = find('repair-tip')
  const reference = find('reference')
  const splitArrow = find('split-arrow')
  const repairArrow = find('repair-arrow')
  let observer, frame, moving

  function reset() {
    observer?.disconnect()
    cancelAnimationFrame(frame)
    moving?.remove()
    for (const node of [insert, split, repaired, route, tip, reference, splitArrow, repairArrow]) {
      node.removeAttribute('opacity')
    }
    route.removeAttribute('stroke-dasharray')
  }

  function progress(time, start, duration) {
    const t = Math.max(0, Math.min(1, (time - start) / duration))
    return t * t * (3 - 2 * t)
  }

  function place(dot, x, y) {
    dot.setAttribute('cx', x)
    dot.setAttribute('cy', y)
  }

  function play() {
    reset()
    // Count an actual start, including an early Replay, not just a page visit.
    try {
      sessionStorage.setItem(seenKey, '1')
    } catch {}
    // Only the travelling copy changes shape. Leave the three snapshots intact.
    moving = insert.cloneNode(true)
    moving.removeAttribute('class')
    moving.setAttribute('aria-hidden', 'true')
    insert.parentNode.append(moving)
    const box = moving.querySelector('rect')
    const lower = box.cloneNode()
    box.after(lower)
    const dots = moving.querySelectorAll('.original circle')
    const gold = moving.querySelector('.incoming')
    const arrow = moving.querySelector('.entry-arrow')
    const start = performance.now()

    function draw(now) {
      const time = now - start
      if (time >= 4900) return reset()
      const step = (at, duration) => progress(time, at, duration)

      // Insert. Open a channel on the right and settle into the bottom row.
      const room = step(360, 360)
      const drop = step(410, 740)
      const across = step(410, 440)
      const settle = step(890, 260)
      arrow.setAttribute('opacity', 1 - step(330, 160))
      gold.setAttribute('r', 7 - drop)

      // Carry all seven vectors together, pausing in the centre before splitting.
      const first = step(1330, 680)
      const expand = step(2200, 340)
      const divide = step(2540, 470)
      const second = step(3260, 690)
      moving.setAttribute('transform', 'translate(' + (150 * first + 140 * second) + ' 0)')
      insert.setAttribute('opacity', step(1700, 260))
      splitArrow.setAttribute('opacity', step(1790, 220))
      split.setAttribute('opacity', step(3640, 280))
      repairArrow.setAttribute('opacity', step(3730, 220))

      // The single box grows to fit two rows of height 42 before the seam opens.
      const top = 43 - 20 * expand - 14 * divide
      const width = 82 + 14 * second
      box.setAttribute('y', top)
      box.setAttribute('width', width)
      box.setAttribute('height', divide > 0 ? 42 : 107 - top)
      box.setAttribute('rx', 15 - 2 * expand)
      lower.setAttribute('opacity', divide > 0 ? 1 : 0)
      lower.setAttribute('y', 65)
      lower.setAttribute('width', width)
      lower.setAttribute('height', 42)
      lower.setAttribute('rx', 13)

      dots.forEach((dot, i) => {
        const col = i % 3
        const x = 24 + 22 * col
        if (i < 3) {
          const shift = (6 + col) * (room - expand)
          place(dot, x - shift - (2 + 2 * col) * second, top + 21)
        } else {
          place(dot, x - (2 + 6 * col) * room + 4 * col * second, 86)
        }
      })
      place(gold, 46 + 30 * across - 6 * settle + 13 * second, 10 + 76 * drop)

      // At arrival both drawings coincide. Keep the lower vector while adding its reference.
      moving.setAttribute('opacity', time < 3950 ? 1 : 0)
      repaired.setAttribute('opacity', time < 3950 ? 0 : 1)
      const trace = step(4030, 530)
      route.setAttribute('opacity', trace > 0 ? 1 : 0)
      route.setAttribute('stroke-dasharray', trace + ' 2')
      tip.setAttribute('opacity', step(4460, 130))
      reference.setAttribute('opacity', step(4560, 240))
      frame = requestAnimationFrame(draw)
    }
    draw(start)
  }

  replay.hidden = false
  replay.addEventListener('click', play)
  const toolbar = document.querySelector('.diagram-viewer .diagram-tools')
  if (toolbar) {
    const viewerReplay = replay.cloneNode(true)
    viewerReplay.addEventListener('click', play)
    toolbar.after(viewerReplay)
  }
  reduced.addEventListener('change', reset)
  window.addEventListener('pagehide', reset)
  if (reduced.matches || !window.IntersectionObserver) return
  try {
    if (sessionStorage.getItem(seenKey)) return
  } catch {
    return
  } // Replay still works without tab storage.

  function startWhenReady() {
    const logo = document.querySelector('#brand svg')
    if (logo && getComputedStyle(logo).visibility === 'hidden') {
      frame = requestAnimationFrame(startWhenReady)
    } else {
      play()
    }
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.intersectionRatio >= 0.75) startWhenReady()
    },
    { threshold: 0.75 }
  )
  observer.observe(figure)
})()
