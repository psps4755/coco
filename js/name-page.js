/* Asks for the name once: it is the passenger on every ticket, and Coco calls it out at home. */
(function (root) {
  const { store, ui } = root.Coco
  const { $ } = ui
  const NOTE = '여행 티켓에 탑승객 이름으로 들어가요.'

  /* deps: getName, hasTrip, behind() -> id of the screen or page underneath */
  function create({ getName, hasTrip, behind }) {
    let covered = null
    let opener = null // gets the focus back
    let done = null // what to do with the name

    const mayLeave = () => !hasTrip() || Boolean(getName()) // a trip that has begun needs a name first
    const isOpen = () => $('name-sheet').classList.contains('on')

    function toggle(on) {
      ;['name-sheet', 'name-veil'].forEach((id) => $(id).classList.toggle('on', on))
      ui.setInert('name-sheet', !on)
      if (on) covered = behind()
      ui.setInert(covered, on)
      if (on) return
      $('name').blur() // puts the keyboard away
      opener?.focus({ preventScroll: true })
    }

    /* then(name) runs once a name is given. */
    function ask(then) {
      if (isOpen()) return
      ui.hideToast()
      done = then
      opener = document.activeElement
      $('name-note').textContent = NOTE
      $('name').value = getName() || ''
      $('name-close').hidden = !mayLeave()
      toggle(true)
      $('name').focus({ preventScroll: true })
    }

    function close() {
      if (!isOpen() || !mayLeave()) return
      toggle(false)
    }

    function submit(event) {
      event.preventDefault()
      const name = store.typedName($('name').value)
      if (!name) { $('name-note').textContent = '이름을 적어 주세요.'; $('name').focus(); return }
      toggle(false)
      done(name)
    }

    function bind() {
      $('name').maxLength = store.NAME_MAX
      $('name-form').addEventListener('submit', submit)
      ;['name-close', 'name-veil'].forEach((id) => $(id).addEventListener('click', close))
    }

    return { bind, ask, close, isOpen }
  }

  root.Coco = { ...root.Coco, namePage: { create } }
})(window)
