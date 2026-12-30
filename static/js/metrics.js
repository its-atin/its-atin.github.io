function setupMetricTips() {
  // Without JavaScript the column headings remain text with native descriptions.
  const buttons = Array.from(document.querySelectorAll('.benchmarks [data-metric]'), (label) => {
    const button = document.createElement('button')
    const tip = document.createElement('span')
    button.type = 'button'
    button.textContent = label.textContent
    tip.id = label.dataset.metric
    tip.setAttribute('role', 'tooltip')
    tip.hidden = true
    tip.textContent = label.title
    button.setAttribute('aria-describedby', tip.id)
    label.replaceWith(button, tip)
    return button
  })
  function showTip(active) {
    for (const button of buttons) button.nextElementSibling.hidden = button !== active
  }
  for (const button of buttons) {
    button.onfocus = button.onclick = () => showTip(button)
    button.onblur = () => showTip(null)
    button.parentElement.onmouseenter = () => showTip(button)
    button.parentElement.onmouseleave = () => showTip(document.activeElement)
  }
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape')
    document.querySelectorAll('.benchmarks [role=tooltip]').forEach((tip) => (tip.hidden = true))
})
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.benchmarks th'))
    document.querySelectorAll('.benchmarks [role=tooltip]').forEach((tip) => (tip.hidden = true))
})
setupMetricTips()
