// Codeforces user.rating, in contest order. Keep a local history for offline visits.
// Each row contains contest ID, name, rating update time (Unix seconds), and rating.
;(() => {
  const handle = document.currentScript.dataset.handle
  const key = 'codeforces:history:' + handle
  const ttl = 6 * 60 * 60 * 1000
  let history = [
    [2156, 'Codeforces Round 1061 (Div. 2)', 1761323700, 396],
    [2167, 'Codeforces Round 1062 (Div. 4)', 1761670200, 691],
    [2164, 'Codeforces Global Round 30 (Div. 1 + Div. 2)', 1762450500, 855],
    [2171, 'Codeforces Round 1065 (Div. 3)', 1763658300, 1069],
    [2176, 'Codeforces Round 1070 (Div. 2)', 1765470900, 1178],
    [2183, 'Hello 2026', 1767807300, 1302],
    [2191, 'Codeforces Round 1073 (Div. 2)', 1768671300, 1337],
    [2194, 'Codeforces Round 1078 (Div. 2)', 1770548700, 1318],
    [2197, 'Codeforces Round 1079 (Div. 2)', 1770831300, 1325],
    [2195, 'Codeforces Round 1080 (Div. 3)', 1771175700, 1330],
    [2208, 'Codeforces Round 1086 (Div. 2)', 1773506100, 1254],
    [2204, 'Educational Codeforces Round 188 (Rated for Div. 2)', 1773679800, 1313],
    [2211, 'Nebius Round 2 (Codeforces Round 1088, Div. 1 + Div. 2)', 1774718100, 1356],
    [2210, 'Codeforces Round 1089 (Div. 2)', 1774803000, 1378],
    [2225, 'Educational Codeforces Round 189 (Rated for Div. 2)', 1776789300, 1425],
    [2231, 'Codeforces Round 1099 (Div. 2)', 1779381300, 1362],
    [2229, 'Spectral::Cup 2026 Round 2 (Codeforces Round 1100, Div. 1 + Div. 2)', 1779557700, 1408],
    [2233, 'Educational Codeforces Round 191 (Rated for Div. 2)', 1781022900, 1385],
    [2236, 'Codeforces Round 1103 (Div. 3)', 1781283900, 1474],
    [2246, 'Codeforces Round 1108 (Div. 2)', 1783875000, 1482],
    [2244, 'Codeforces Round 1109 (Div. 3)', 1784047800, 1562],
    [2254, 'Codeforces Round 1114 (Div. 3)', 1785862200, 1562],
    [2295, 'Codeforces Round 1140 (Div. 3)', 1797008400, 1594],
    [2305, 'Codeforces Round 1143 (Div. 3)', 1798132500, 1630],
  ]
  let updated = 0,
    retryAt = 0,
    loading = false,
    timer,
    observer,
    mount

  function valid(rows) {
    return (
      Array.isArray(rows) &&
      rows.length >= history.length &&
      rows.every(
        (row, i) =>
          Array.isArray(row) &&
          Number.isInteger(row[0]) &&
          typeof row[1] === 'string' &&
          Number.isInteger(row[2]) &&
          row[2] > 0 &&
          row[2] < 1e11 &&
          (!i || row[2] >= rows[i - 1][2]) &&
          Number.isInteger(row[3])
      )
    )
  }

  function draw(plot) {
    const detail = plot.nextElementSibling
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('role', 'slider')
    svg.setAttribute('aria-label', 'Codeforces rating over time. Use arrow keys to explore contests.')
    svg.setAttribute('aria-describedby', 'rating-summary')
    svg.setAttribute('aria-valuemin', 1)
    svg.setAttribute('tabindex', 0)
    plot.replaceChildren(svg)
    const date = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    })
    let index = history.length - 1
    let x, y, marker, guide

    function select(i) {
      index = Math.max(0, Math.min(history.length - 1, i))
      const [id, name, time, rating] = history[index]
      const label = date.format(time * 1000) + ' · ' + name + ' · ' + rating
      detail.href = 'https://codeforces.com/contest/' + id
      detail.textContent = label
      svg.setAttribute('aria-valuenow', index + 1)
      svg.setAttribute('aria-valuetext', label)
      marker.setAttribute('cx', x(index))
      marker.setAttribute('cy', y(rating))
      guide.setAttribute('x1', x(index))
      guide.setAttribute('x2', x(index))
      guide.setAttribute('y1', y(rating))
    }

    function paint() {
      const width = svg.clientWidth
      if (width < 64) return
      const last = history.length - 1
      const values = history.map((row) => row[3])
      const summary = document.getElementById('rating-summary')
      const peak = values.indexOf(Math.max(...values))
      const when = (i) => date.format(history[i][2] * 1000)
      summary.textContent =
        history.length +
        ' rated contests. First rating ' +
        values[0] +
        ' on ' +
        when(0) +
        '. Peak ' +
        values[peak] +
        ' on ' +
        when(peak) +
        '. Latest ' +
        values[last] +
        ' on ' +
        when(last) +
        '.'
      const top = Math.ceil((Math.max(...values) + 30) / 200) * 200
      const interval = Math.ceil((top - Math.min(...values)) / 400) * 100
      const bottom = top - interval * 4
      const compact = width < 380
      const left = 40,
        right = width - (compact ? 15 : 24)
      // Align quarter boundaries with the India time used in the contest details.
      const offset = 330 * 60
      const first = new Date((history[0][2] + offset) * 1000)
      const quarter = Math.floor(first.getUTCMonth() / 3)
      const boundary = (n) => Date.UTC(first.getUTCFullYear(), (quarter + n) * 3, 1) / 1000 - offset
      const start = boundary(0),
        end = history[last][2]
      const position = (time) => left + ((time - start) / (end - start)) * (right - left)
      x = (i) => position(history[i][2])
      y = (value) => 166 - ((value - bottom) / interval) * 37
      svg.setAttribute('aria-valuemax', history.length)
      svg.replaceChildren()
      function add(tag, attributes, text) {
        const el = document.createElementNS(svg.namespaceURI, tag)
        for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value)
        if (text !== undefined) el.textContent = text
        svg.append(el)
        return el
      }
      const ink = 'var(--soft,#43577c)',
        line = 'var(--mid,#486cd6)'
      for (let n = 0; n <= 4; n++) {
        const value = bottom + n * interval
        add('line', { x1: left, x2: right, y1: y(value), y2: y(value), stroke: 'var(--line,#cbd8f3)' })
        add('text', { x: left - 8, y: y(value) + 4, fill: ink, 'text-anchor': 'end' }, value)
      }
      const months = ['Jan', 'Apr', 'Jul', 'Oct']
      const stride = Math.ceil((compact ? 32 : 56) / (position(boundary(1)) - left))
      for (let n = 0; boundary(n) <= end; n += stride) {
        const tick = position(boundary(n))
        const year = String(first.getUTCFullYear() + Math.floor((quarter + n) / 4)).slice(-2)
        const month = months[(quarter + n) % 4]
        add('line', { x1: tick, x2: tick, y1: 166, y2: 171, stroke: ink })
        add(
          'text',
          { x: tick, y: 186, fill: ink, 'text-anchor': 'middle' },
          compact ? month : month + ' ’' + year
        )
        if (compact) add('text', { x: tick, y: 200, fill: ink, 'text-anchor': 'middle' }, '’' + year)
      }
      const points = values.map((v, i) => x(i) + ',' + y(v)).join(' ')
      add('polygon', {
        points: x(0) + ',166 ' + points + ' ' + right + ',166',
        fill: line,
        opacity: 0.09,
      })
      add('polyline', {
        points,
        fill: 'none',
        stroke: line,
        'stroke-width': 2.5,
        'stroke-linejoin': 'round',
      })
      values.forEach((v, i) => add('circle', { cx: x(i), cy: y(v), r: compact ? 2 : 3, fill: line }))
      guide = add('line', { y2: 166, stroke: ink, 'stroke-dasharray': '3 4' })
      marker = add('circle', {
        r: 5,
        fill: 'var(--accent,#ffd065)',
        stroke: 'var(--solid,#142654)',
        'stroke-width': 2,
      })
      select(index)
    }

    function point(event) {
      if (!x) return
      const cursor = event.clientX - svg.getBoundingClientRect().left
      let i = 0
      while (i < history.length - 1 && cursor > (x(i) + x(i + 1)) / 2) i++
      select(i)
    }
    svg.onpointerdown = point
    svg.onpointermove = point
    svg.onkeydown = (event) => {
      const targets = {
        ArrowLeft: index - 1,
        ArrowDown: index - 1,
        ArrowRight: index + 1,
        ArrowUp: index + 1,
        Home: 0,
        End: history.length - 1,
      }
      if (!Object.hasOwn(targets, event.key)) return
      event.preventDefault()
      select(targets[event.key])
    }
    if (window.ResizeObserver) {
      observer = new ResizeObserver(paint)
      observer.observe(plot)
    }
    paint()
    return () => {
      if (index === Number(svg.getAttribute('aria-valuemax')) - 1) index = history.length - 1
      paint()
    }
  }

  let repaint
  function activate() {
    clearTimeout(timer)
    const plot = document.querySelector('[data-rating-plot]')
    if (mount !== plot) {
      observer?.disconnect()
      mount = plot
      repaint = null
    }
    if (!plot || document.hidden) return
    try {
      const cache = JSON.parse(localStorage.getItem(key))
      if (cache?.updated > updated && cache.updated <= Date.now() && valid(cache.rows)) {
        updated = cache.updated
        history = cache.rows
        repaint?.()
      }
    } catch {
      /* Use the bundled results when storage is unavailable. */
    }
    if (!repaint) repaint = draw(plot)
    // Space the history request apart from user.info on the same page.
    if (!loading)
      timer = setTimeout(refresh, Math.max(2200, Math.max(updated + ttl, retryAt) - Date.now()))
  }

  async function refresh() {
    loading = true
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      const response = await fetch('https://codeforces.com/api/user.rating?handle=' + handle, {
        signal: controller.signal,
        referrerPolicy: 'no-referrer',
      })
      if (!response.ok) throw new Error('History unavailable')
      const data = await response.json()
      if (data.status !== 'OK' || !data.result.every((c) => c.handle === handle))
        throw new Error('Unexpected history')
      const rows = data.result.map((c) => [
        c.contestId,
        c.contestName,
        c.ratingUpdateTimeSeconds,
        c.newRating,
      ])
      if (!valid(rows)) throw new Error('Incomplete history')
      history = rows
      updated = Date.now()
      repaint?.()
      try {
        localStorage.setItem(key, JSON.stringify({ updated, rows }))
      } catch {
        /* Memory only. */
      }
    } catch {
      retryAt = Date.now() + 5 * 60 * 1000
    } finally {
      clearTimeout(timeout)
      loading = false
      activate()
    }
  }

  document.addEventListener('visibilitychange', activate)
  activate()
})()
