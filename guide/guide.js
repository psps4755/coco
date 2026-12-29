/* The guide people get in a chat: each card moves while it is on screen, and the button leads to the app. */
(function (root, factory) {
  const api = factory()
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return }
  api.playInView([...document.querySelectorAll('video')])
  api.leadOut(document.getElementById('start'))
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const PATIENCE = 1500 // ms before the app opens here after all

  /* KakaoTalk's own browser keeps records apart from Safari and Chrome, but can hand an address over to them. */
  const outside = (agent, address) => (/KAKAOTALK/i.test(agent) ? `kakaotalk://web/openExternal?url=${encodeURIComponent(address)}` : null)

  function playInView(videos) {
    // Without automatic play (battery saver, less motion) each card gets a play button.
    const byHand = (video) => { video.controls = true }
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { videos.forEach(byHand); return }
    const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) { target.pause(); return }
      // Scrolling past a card before it starts is not a refusal.
      target.play().catch((error) => { if (error.name === 'NotAllowedError') byHand(target) })
    }), { threshold: 0.4 })
    videos.forEach((video) => watcher.observe(video))
  }

  function leadOut(link) {
    const handover = outside(navigator.userAgent, link.href)
    if (!handover) return
    link.addEventListener('click', (event) => {
      event.preventDefault()
      const stay = setTimeout(() => { location.href = link.href }, PATIENCE)
      document.addEventListener('visibilitychange', () => clearTimeout(stay), { once: true })
      location.href = handover
    })
  }

  return { outside, playInView, leadOut }
})
