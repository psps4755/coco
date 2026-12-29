/* The guide people get in a chat: cards to swipe, each moving while it is on screen, and a button that leads to the app. */
(function (root, factory) {
  const api = factory()
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return }
  api.playInView([...document.querySelectorAll('video')], document.getElementById('cards'))
  api.turnPages(document.getElementById('cards'))
  api.shareLink(document.getElementById('share'))
  api.leadOut(document.getElementById('start'))
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const COUNT_STAYS = 2500
  const TOAST_STAYS = 2200
  const PATIENCE = 2500 // ms before the app opens here after all

  /* KakaoTalk's own browser keeps records apart from Safari and Chrome, but can hand an address over to them. */
  const outside = (agent, address) => (/KAKAOTALK/i.test(agent) ? `kakaotalk://web/openExternal?url=${encodeURIComponent(address)}` : null)

  /* Which card fills most of the row. */
  const cardAt = (scrolled, width, total) => (width > 0 ? Math.min(total - 1, Math.max(0, Math.round(scrolled / width))) : 0)

  function turnPages(row) {
    const [count, back, next] = ['count', 'back', 'next'].map((id) => document.getElementById(id))
    const dots = [...document.querySelectorAll('#dots li')]
    const videos = [...row.children].map((card) => card.querySelector('video'))
    let quiet = 0
    let shown = -1

    function show() {
      const now = cardAt(row.scrollLeft, row.clientWidth, dots.length)
      if (now === shown) return
      shown = now
      dots.forEach((dot, i) => dot.classList.toggle('on', i === now))
      count.textContent = `${now + 1}/${dots.length}`
      const last = dots.length - 1
      if ((now === 0 && document.activeElement === back) || (now === last && document.activeElement === next)) row.focus({ preventScroll: true })
      back.hidden = now === 0
      next.hidden = now === last
      count.classList.remove('quiet')
      clearTimeout(quiet)
      quiet = setTimeout(() => count.classList.add('quiet'), COUNT_STAYS)
      if (videos[now + 1]) videos[now + 1].preload = 'auto' // ready before the finger gets there
    }
    const turn = (step) => row.scrollTo({ left: (shown + step) * row.clientWidth, behavior: 'smooth' })

    row.addEventListener('scroll', show, { passive: true })
    back.addEventListener('click', () => turn(-1))
    next.addEventListener('click', () => turn(1))
    row.addEventListener('keydown', (event) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
      const pressed = event.key === ' ' && event.target === row
      if (!step && !pressed) return
      event.preventDefault()
      if (step) turn(step)
      else videos[shown]?.click()
    })
    show()
  }

  function shareLink(button) {
    const toast = document.getElementById('toast')
    let hide = 0
    const say = (words) => {
      toast.textContent = words
      toast.classList.add('on')
      clearTimeout(hide)
      hide = setTimeout(() => toast.classList.remove('on'), TOAST_STAYS)
    }
    button.addEventListener('click', async () => {
      const url = location.href.split(/[?#]/)[0]
      const sent = navigator.share && await navigator.share({ title: document.title, url }).then(() => true, (error) => error.name === 'AbortError')
      if (sent) return
      try {
        await navigator.clipboard.writeText(url)
        say('링크를 복사했어요')
      } catch {
        say('주소창의 링크를 복사해 주세요')
      }
    })
  }

  function playInView(videos, row) {
    // Without automatic play (battery saver, less motion) each card gets a play button.
    const byHand = (video) => { video.controls = true }
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { videos.forEach(byHand); return }
    const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) { target.pause(); return }
      target.currentTime = 0 // every card tells its story from the start
      // Scrolling past a card before it starts is not a refusal.
      target.play().catch((error) => { if (error.name === 'NotAllowedError') byHand(target) })
    }), { root: row, threshold: 0.6 })
    // Observing anew reports every card again: after coming back, the one on screen would otherwise stand still.
    const watch = () => videos.forEach((video) => { watcher.unobserve(video); watcher.observe(video) })
    watch()
    window.addEventListener('pageshow', (event) => { if (event.persisted) watch() })
    document.addEventListener('visibilitychange', () => { if (!document.hidden) watch() })
    document.addEventListener('resume', watch)
    videos.forEach((video) => video.addEventListener('click', () => {
      if (video.controls) return
      if (video.paused) video.play().catch(() => byHand(video))
      else video.pause()
    }))
  }

  function leadOut(link) {
    const handover = outside(navigator.userAgent, link.href)
    if (!handover) return
    let stay = 0
    document.addEventListener('visibilitychange', () => clearTimeout(stay))
    link.addEventListener('click', (event) => {
      event.preventDefault()
      clearTimeout(stay)
      stay = setTimeout(() => { location.href = link.href }, PATIENCE)
      location.href = handover
    })
  }

  return { outside, cardAt, turnPages, shareLink, playInView, leadOut }
})
