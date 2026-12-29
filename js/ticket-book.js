/* The ticket book: every boarding pass, filtered and sorted the way the traveller likes. */
(function (root) {
  const { store, book, pass, paint, ui } = root.Coco
  const { $, el } = ui
  const EVERYTHING = { status: 'all', region: 'all' }
  const pixels = () => Math.min(3, Math.max(2, window.devicePixelRatio || 1))

  /* deps: getState, onReplay(ticket) */
  function create({ getState, onReplay }) {
    let choice = { ...EVERYTHING, sort: 'trip' }
    let drawn = new Map() // ticket id -> { key, node }, so filtering does not paint the same pass again

    function spoken({ ticket, met, ready, secret, needs, number }) {
      if (met) return `${ticket.name} 티켓, ${ticket.coco}, ${number}일차에 달성. 여행 다시 보기`
      const name = secret ? '히든 티켓' : ticket.name
      const rest = secret ? `힌트: ${ticket.hint.join(' ')}` : needs.map((n) => `${n.name} ${n.now} / ${n.goal}`).join(', ')
      return `${name}, 아직 못 딴 티켓. ${ready ? '조건을 모두 채웠어요. 홈에서 받을 수 있어요' : rest}`
    }

    function make(info) {
      const { canvas: picture } = pass.element(info, { pixels: pixels() })
      return info.met
        ? el('button', { class: 'pass-card', type: 'button', 'aria-label': spoken(info), onclick: () => onReplay(info.ticket) }, picture)
        : el('div', { class: 'pass-card', role: 'img', 'aria-label': spoken(info) }, picture)
    }

    const letGo = (nodes) => nodes.forEach((node) => paint.release(node.querySelectorAll('canvas')))

    function entry(ticket) {
      const info = pass.describe(getState(), ticket)
      const key = JSON.stringify([info.passenger, info.met, info.ready, info.met && info.date, info.number, info.needs])
      const known = drawn.get(ticket.id)
      if (known && known.key === key) return known.node
      if (known) letGo([known.node])
      const node = make(info)
      drawn = new Map([...drawn, [ticket.id, { key, node }]])
      return node
    }

    function empty() {
      const words = choice.status === 'won' ? '아직 여기서 모은 티켓이 없어요' : '여기 티켓은 모두 모았어요'
      return el('div', { class: 'book-empty' }, [
        el('p', {}, words),
        el('button', { class: 'pill dark', type: 'button', onclick: () => { change(EVERYTHING); $('book-status').firstChild.focus({ preventScroll: true }) } }, '전체 보기'),
      ])
    }

    function render() {
      const state = getState()
      const found = book.list(state, choice)
      const counts = book.counts(state, choice.region)
      $('book-count').replaceChildren(el('b', {}, String(Object.keys(state.tickets).length)), `/ ${store.TICKETS.length}장`)
      book.STATUSES.forEach(({ id }, i) => {
        const button = $('book-status').children[i]
        button.setAttribute('aria-pressed', String(id === choice.status))
        button.querySelector('small').textContent = counts[id]
      })
      $('book-region').value = choice.region
      $('book-sort').value = choice.sort
      const next = found.length ? found.map(entry) : [empty()]
      const shown = [...$('tickets').children]
      if (next.length !== shown.length || next.some((node, i) => node !== shown[i])) {
        const focused = document.activeElement
        $('tickets').replaceChildren(...next)
        if (next.includes(focused)) focused.focus({ preventScroll: true }) // moving a card takes its focus away
      }
      return found.length
    }

    function change(part) {
      choice = { ...choice, ...part }
      ui.announce(`티켓 ${render()}장`)
    }

    function clear() {
      letGo([...drawn.values()].map((d) => d.node))
      drawn = new Map()
      $('tickets').replaceChildren()
    }

    const options = (list) => list.map(({ id, name }) => el('option', { value: id }, name))
    $('book-status').replaceChildren(...book.STATUSES.map(({ id, name }) =>
      el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => change({ status: id }) }, [name, el('small')])))
    $('book-region').replaceChildren(...options(book.REGIONS))
    $('book-sort').replaceChildren(...options(book.SORTS))
    $('book-region').addEventListener('change', (event) => change({ region: event.target.value }))
    $('book-sort').addEventListener('change', (event) => change({ sort: event.target.value }))
    return { render, clear }
  }

  root.Coco = { ...root.Coco, ticketBook: { create } }
})(window)
