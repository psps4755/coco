/* Test mode: a sheet on the home screen that moves the trip to any day. */
(function (root) {
  const { store, ui, pages } = root.Coco
  const { $, el } = ui

  /* deps: getState, change(state) */
  function create({ getState, change }) {
    const goTo = (number) => change(store.goToDay(getState(), number, $('test-fill').checked))
    /* Straight to a ticket. Photos cannot be ticked off, so a ticket that needs them gets them all, on the days before. */
    const needsPhotos = (ticket) => ticket.needs.some((n) => n.type === 'photos')
    function jump(ticket, day) {
      const photos = needsPhotos(ticket)
      const there = store.goToDay(getState(), day, photos || $('test-fill').checked)
      change(photos ? store.fillPhotos(there) : there)
    }
    const step = (by) => goTo(store.dayNumber(getState()) + by)

    function open(on) {
      $('tester').classList.toggle('on', on)
      ui.setInert('tester', !on)
      $('open-tester').setAttribute('aria-expanded', String(on))
    }

    /* Day numbers come from the rules, so the buttons follow when a condition changes. */
    function buildJumps() {
      const fresh = store.create(store.toKey(new Date()))
      const hidden = store.TICKETS.filter((t) => t.hidden)
      $('test-jumps').replaceChildren(...store.TICKETS.map((ticket) => {
        const day = store.expectedDay(fresh, ticket.id) + (needsPhotos(ticket) ? 1 : 0)
        const name = ticket.hidden ? `히든 ${hidden.indexOf(ticket) + 1}` : ticket.name // hidden cities stay a surprise here too
        return el('button', { type: 'button', onclick: () => jump(ticket, day), 'aria-label': `${name} ${day}일차` }, [ticket.hidden ? name : ticket.short, el('small', {}, `${day}일차`)])
      }))
    }

    function render() {
      const state = getState()
      const day = store.dayNumber(state)
      $('test-day').textContent = `${day}일차`
      $('test-date').textContent = pages.shortDate(state.date)
      $('test-range').value = String(day)
      $('test-range').setAttribute('aria-valuetext', `${day}일차`)
      $('test-back').disabled = day <= 1
      $('test-next').disabled = day >= store.LAST_DAY
    }

    function bind() {
      buildJumps()
      $('test-range').max = String(store.LAST_DAY)
      $('test-range').addEventListener('input', () => { $('test-day').textContent = `${$('test-range').value}일차` })
      $('test-range').addEventListener('change', () => goTo(Number($('test-range').value)))
      $('test-back').addEventListener('click', () => step(-1))
      $('test-next').addEventListener('click', () => step(1))
      $('test-all').addEventListener('click', () => { change(store.fillToday(getState())); open(false); $('card-open').focus({ preventScroll: true }) })
      $('open-tester').addEventListener('click', () => { open(true); $('test-close').focus({ preventScroll: true }) })
      $('test-close').addEventListener('click', () => { open(false); $('open-tester').focus({ preventScroll: true }) })
    }

    return { bind, render, close: () => open(false), isOpen: () => $('tester').classList.contains('on') }
  }

  root.Coco = { ...root.Coco, tester: { create } }
})(window)
