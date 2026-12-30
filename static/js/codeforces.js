;(() => {
  const handle = document.currentScript.dataset.handle
  const key = 'codeforces:peak:' + handle
  const sixHours = 6 * 60 * 60 * 1000
  const retryDelay = 5 * 60 * 1000
  let peak,
    timer,
    loading = false,
    retryAt = 0

  function valid(user) {
    return (
      user?.handle === handle &&
      Number.isInteger(user.maxRating) &&
      user.maxRating > 0 &&
      typeof user.maxRank === 'string' &&
      user.maxRank.trim() !== ''
    )
  }

  function display() {
    if (!peak) return
    const rank = peak.maxRank.replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
    document.querySelectorAll('[data-cf-rating]').forEach((el) => (el.textContent = peak.maxRating))
    document.querySelectorAll('[data-cf-rank]').forEach((el) => (el.textContent = rank))
  }

  async function refresh() {
    clearTimeout(timer)
    if (document.hidden || !document.querySelector('[data-cf-rating]')) return
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (
        valid(saved) &&
        Number.isFinite(saved.updated) &&
        saved.updated <= Date.now() &&
        saved.updated > (peak?.updated || 0)
      )
        peak = saved
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
    display()
    if (loading) return
    const due = Math.max(retryAt, peak ? peak.updated + sixHours : 0)
    if (due > Date.now()) {
      timer = setTimeout(refresh, due - Date.now())
      return
    }

    loading = true
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)
    try {
      const response = await fetch('https://codeforces.com/api/user.info?handles=' + handle, {
        signal: controller.signal,
        referrerPolicy: 'no-referrer',
      })
      if (!response.ok) throw new Error('Codeforces unavailable')
      const data = await response.json()
      const user = data.result?.[0]
      if (data.status !== 'OK' || !valid(user)) throw new Error('Invalid Codeforces response')
      peak = { handle, maxRating: user.maxRating, maxRank: user.maxRank.trim(), updated: Date.now() }
      try {
        localStorage.setItem(key, JSON.stringify(peak))
      } catch {
        /* Keep the in-memory copy. */
      }
      display()
      timer = setTimeout(refresh, sixHours)
    } catch {
      // Keep the last successful result, or the values already in the HTML.
      retryAt = Date.now() + retryDelay
      timer = setTimeout(refresh, retryDelay)
    } finally {
      clearTimeout(timeout)
      loading = false
    }
  }

  document.addEventListener('visibilitychange', refresh)
  refresh()
})()
