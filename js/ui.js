/* DOM rendering for the home card, tiles, sea chips and counters. No app state lives here. */
(function (root) {
  const { store } = root.Coco
  const $ = (id) => document.getElementById(id)
  const WEEK = 7
  const MORE = ['한', '두', '세', '네', '다섯', '여섯'] // items still missing for a good day
  const SQUIGGLES = {
    photo: 'M3 23C6 14 10 5 14 5c6 0 3 17 9 17S29 5 34 5s3 17 9 17S49 5 54 5s3 17 9 17S68 5 73 5c4 0 2 14 5 14S81 8 84 4',
    tickets: 'M3 10c1-6 4-6 9-6 8 0 7 3 8 9 1 7 3 7 9 7 7 0 7-3 8-9 1-7 3-7 9-7s7 3 8 9 3 7 9 7 7-3 8-8c1-6 4-6 8-6s5 2 5 6',
    log: 'M3 15c3-5 5-7 6-5 3 3 1 13 4 13 4 0 3-19 7-19 3 0 2 16 5 16s2-13 5-13 2 14 5 14 2-11 5-11 3 8 5 8 2-10 5-10 2 14 5 14 2-20 5-20 3 19 6 19 2-13 5-13 2 9 5 9 2-9 4-9 2 5 4 5',
  }

  const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag)
    Object.entries(attrs).forEach(([k, v]) => (k === 'onclick' ? node.addEventListener('click', v) : node.setAttribute(k, v)))
    node.append(...[].concat(children))
    return node
  }

  /* The last seven days of the trip, starting at day one. */
  const weekKeys = (state) => {
    const first = Math.max(0, store.dayNumber(state) - WEEK)
    return Array.from({ length: WEEK }, (_, i) => store.shiftDate(state.start, first + i))
  }

  /* Which bar carries which city: the day it was won, or the day it can be won.
     When two fall on one day, the earlier goal wins. */
  const cityDays = (state) => Object.fromEntries(store.TICKETS.filter((t) => !store.isSecret(state, t)).reverse().map((t) => {
    const won = state.tickets[t.id]
    return [won ? store.dayNumber(state, won) : store.expectedDay(state, t.id), { name: t.short, won: Boolean(won) }]
  }))

  function renderWeek(state) {
    const cities = cityDays(state)
    if (!$('week').children.length) {
      $('week').replaceChildren(...Array.from({ length: WEEK }, () => el('li', {}, [
        el('div', { class: 'bar' }, el('div', { class: 'fill' }, el('b'))), el('span', { 'aria-hidden': 'true' }),
      ])))
    }
    weekKeys(state).forEach((key, i) => {
      const item = $('week').children[i]
      const count = store.dayOf(state, key).checks.length
      const fill = item.querySelector('.fill')
      const number = store.dayNumber(state, key)
      item.className = key === state.date ? 'today' : cities[number] && !cities[number].won ? 'goal' : ''
      item.setAttribute('aria-label', `${number}일차${cities[number] ? `, ${cities[number].name} 티켓` : ''}: ${count}개 완료`)
      item.lastChild.textContent = cities[number] ? cities[number].name : `${number}일`
      fill.style.setProperty('--n', count)
      fill.classList.toggle('empty', count === 0)
      fill.classList.toggle('low', count > 0 && count < 3)
      fill.firstChild.textContent = count
    })
  }

  function buildTiles(onOpen) {
    $('tiles').replaceChildren(...['photo', 'tickets', 'log'].map((id) => {
      const tile = el('button', { type: 'button', class: `tile ${id === 'photo' ? 'photo' : `${id}-tile`}`, onclick: () => onOpen(id) })
      // Static markup from constants above; no user input reaches this string.
      tile.innerHTML = `<strong></strong><small></small><svg viewBox="0 0 87 28" aria-hidden="true"><path class="track" d="${SQUIGGLES[id]}"/><path class="line" pathLength="1" d="${SQUIGGLES[id]}"/></svg>`
      return tile
    }))
  }

  function renderTiles(state) {
    const day = store.today(state)
    const goal = store.goalTicket(state)
    const needs = goal ? store.progress(state, goal.id) : []
    const ratio = goal ? needs.reduce((sum, n) => sum + n.now / n.goal, 0) / needs.length : 1
    const won = Object.keys(state.tickets).length
    const rows = [
      ['사진', day.photo ? '올렸어요' : `보너스 ${store.PHOTO_BONUS}점`, day.photo ? 1 : 0],
      ['티켓북', won ? `코코 ${won}명` : `${goal.name} 준비 중`, ratio],
      ['기록', `${store.dayNumber(state)}일째`, Math.min(1, store.dayNumber(state) / WEEK)],
    ]
    rows.forEach(([name, detail, p], i) => {
      const tile = $('tiles').children[i]
      const line = tile.querySelector('.line')
      tile.querySelector('strong').textContent = name
      tile.querySelector('small').textContent = detail
      line.style.setProperty('--p', p)
      line.style.opacity = p > 0 ? 1 : 0
    })
  }

  const buildChips = (onTap) => $('chips').replaceChildren(...store.ITEMS.map((item) =>
    el('button', { type: 'button', class: 'chip', 'data-id': item.id, 'aria-pressed': 'false', onclick: (event) => onTap(item.id, event) }, item.name)))

  /* Old digit floats up and fades while the new one rises from below. */
  function roll(node, value) {
    const current = node.querySelector('span:not(.out)')
    if (current && current.textContent === String(value)) return
    const next = el('span', current ? { class: 'from-below' } : {}, String(value))
    node.append(next)
    if (!current) return
    current.classList.add('out')
    next.getBoundingClientRect() // commit the start position before animating
    current.classList.add('to-above')
    next.classList.remove('from-below')
    setTimeout(() => current.remove(), 380)
  }

  let bubbleTimer = 0
  function setMood(text, name) {
    clearTimeout(bubbleTimer)
    $('mood-name').textContent = name ? `${name}님~` : ''
    $('bubble').classList.remove('swap')
    if ($('mood').textContent === text) return
    if (!$('mood').textContent) { $('mood').textContent = text; return }
    $('bubble').classList.add('swap')
    bubbleTimer = setTimeout(() => {
      $('mood').textContent = text
      $('bubble').classList.remove('swap')
    }, 140)
  }

  function moodLine(state) {
    const day = store.today(state)
    const count = day.checks.length
    if (store.claimable(state)) return '티켓 나왔다!'
    if (!count) return '같이 채우자!'
    if (count < store.PASS_COUNT) return `${MORE[store.PASS_COUNT - count - 1]} 개만 더!`
    if (count < store.ITEMS.length) return '오늘 달성!'
    return day.photo ? '완벽한 하루!' : '사진 찍자!'
  }

  function renderSea(state) {
    const day = store.today(state)
    const count = day.checks.length
    roll($('sea-count'), count)
    $('sea-unit').textContent = `10개 중 완료, ${store.score(day)}점`
    document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(day.checks.includes(c.dataset.id))))
    const claim = store.claimable(state)
    const photo = store.isPerfect(day) && !day.photo
    $('sea-next').hidden = !claim && !photo
    $('sea-next').textContent = claim ? '티켓 받기' : `사진 올리고 +${store.PHOTO_BONUS}점`
  }

  /* Every city on the way has been won; only hidden tickets can be left. */
  function renderDone(state) {
    const hidden = store.TICKETS.filter((t) => store.isSecret(state, t)).length
    roll($('card-count'), store.streak(state))
    $('card-label').textContent = hidden ? `히든 티켓 ${hidden}장이 남았어요` : '코코를 모두 만났어요'
    $('card-unit').textContent = '일 연속 달성'
    $('week-label').textContent = hidden ? '티켓북에 힌트가 있어요' : '티켓북에서 다시 만날 수 있어요'
  }

  function renderCard(state) {
    const ready = store.claimable(state)
    const goal = ready || store.goalTicket(state)
    if (goal) {
      const [first, second] = store.progress(state, goal.id)
      roll($('card-count'), first.now)
      $('card-label').textContent = goal.hidden ? '히든 티켓을 찾았어요!' : `${goal.name} First Ticket`
      $('card-unit').textContent = `/ ${first.label}`
      $('week-label').textContent = second ? `${second.name} ${second.now} / ${second.goal}${second.unit}` : '어떤 코코가 기다릴까요?'
    } else {
      renderDone(state)
    }
    $('card').querySelector('.claim').hidden = !ready
    $('plus').hidden = ready
  }

  function render(state) {
    const day = store.today(state)
    $('day').textContent = `${store.dayNumber(state)}일차`
    $('score').textContent = `${day.checks.length}/${store.ITEMS.length}`
    const streak = store.streak(state)
    $('points').textContent = `오늘 ${store.score(day)}점${streak > 1 ? `, ${streak}일 연속 달성 중` : ''}`
    renderCard(state)
    renderWeek(state)
    renderTiles(state)
    renderSea(state)
    setMood(moodLine(state), state.name)
  }

  function ripple(x, y, light) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const dot = el('i', { class: `ripple${light ? ' light' : ''}` })
    Object.assign(dot.style, { left: `${x}px`, top: `${y}px` })
    dot.addEventListener('animationend', () => dot.remove())
    $('ripples').append(dot)
  }

  let toastTimer = 0
  function toast(text) {
    clearTimeout(toastTimer)
    $('toast').textContent = text
    $('toast').classList.add('show')
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2800)
  }
  const hideToast = () => { clearTimeout(toastTimer); $('toast').classList.remove('show') }
  // The attribute, not the property: iOS before 15.5 has no `inert`, but the CSS still reads the attribute.
  const setInert = (id, on) => $(id).toggleAttribute('inert', on)
  const announce = (text) => { $('announce').textContent = text }

  root.Coco = { ...root.Coco, ui: { $, el, buildTiles, buildChips, render, ripple, toast, hideToast, announce, setInert } }
})(window)
