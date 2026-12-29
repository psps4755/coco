/* Wires data, screens and stage together. */
(function (root) {
  const { store, ui, layout, ticketBook, ticketScene, pass: passApi, tester: testerApi, card: cardApi, log: logApi, album: albumApi, backupPage, exportPage, namePage, postcard, stage: stageApi } = root.Coco
  const { $ } = ui
  const CONFIRM_MS = 4000
  const REFRESH_MS = 30000
  const PAGE_MS = 600 // how long a page takes to slide in or out
  const SCREENS = ['welcome', 'home', 'sea', 'ticket', 'arrive']
  const PAGES = { photo: 'photo-page', tickets: 'tickets-page', log: 'log-page', recap: 'recap-page', restore: 'restore-page' }
  const OVER_LOG = { recap: '#to-recap', restore: '#open-backup' } // pages that open on top of the log, and the button that opens them
  const FOCUS = { home: 'card-open', ticket: 'board', arrive: 'to-card' }

  const stageEl = $('stage')
  const stage = stageApi.create($('coco'), $('water'))
  let state = null
  let isPreview = false
  let unsaved = false
  let view = { scale: 1 }
  let page = null
  let cardDate = null
  let cardCity = null // set when a card is made from a journey
  let expected = null // the ticket whose pictures were asked for last
  let trip = null // the ticket whose journey is on screen

  const realToday = () => store.toKey(new Date())
  const storage = () => { try { return window.localStorage } catch { return null } } // blocked by the browser
  const scene = () => stageEl.dataset.scene
  const count = () => store.today(state).checks.length

  const album = albumApi.create({ storage, memoryOnly: () => isPreview, shrink: postcard.shrinkPhoto })
  const card = cardApi.create({
    getState: () => state, getDate: () => cardDate, getCity: () => cardCity, photoFor: album.get, keepPhoto, look: stage.look,
  })
  const log = logApi.create({ getState: () => state, photoFor: album.get, look: stage.look })

  const book = ticketBook.create({ getState: () => state, onReplay: replay })
  const pass = ticketScene.create({ getState: () => state, look: stage.look })
  const tester = testerApi.create({ getState: () => state, change: moveTo })

  const keeper = backupPage.create({ getState: current, album, storage: () => (isPreview ? null : storage()), isTest: () => isPreview, open: () => openPage('restore'), apply: takeOver })

  const sender = exportPage.create({ getState: () => state, isTest: () => isPreview })

  const person = namePage.create({ getName: () => state?.name, hasTrip: () => Boolean(state), behind: () => (page ? PAGES[page] : scene()) })

  function fit() {
    view = layout.fit($('device'), stageEl, stageApi.BASE)
    stage.resize(view)
  }

  function tap(event, light = false) {
    const point = layout.pointOf(event, stageEl, view.scale)
    ui.ripple(point.x, point.y, light)
    return point
  }

  function renderPage() {
    if (page === 'photo') card.refresh()
    if (page === 'tickets') book.render()
    if (page === 'log') log.render()
    if (page === 'recap') log.renderPicture()
  }

  function render(options) {
    ui.render(state)
    if (isPreview) tester.render()
    stage.setCount(count(), options)
    const goal = store.claimable(state) || store.goalTicket(state)
    if (goal && goal.id !== expected) { // have the next outfit and its pictures ready in time
      expected = goal.id
      passApi.preload(goal.id)
    }
    if (goal) stage.look(goal.id)
    renderPage()
  }

  function commit(next, options) {
    state = next
    if (!isPreview) {
      const target = storage()
      unsaved = !target || !store.save(target, state)
    }
    render(options)
    if (unsaved) saveInTheEnd()
  }

  /* The device is full: older photos get smaller to make room for the records. */
  async function saveInTheEnd() {
    if (await album.squeeze(() => store.save(storage(), state))) unsaved = false
    else ui.toast('기록을 저장하지 못했어요. 이 창을 닫으면 사라져요.')
  }

  /* Pick up a new day and anything another tab saved. Returns true if the day changed. */
  function sync() {
    if (!state || isPreview) return false
    const target = storage()
    if (target && !unsaved && !target.getItem(store.STORAGE_KEY)) { location.reload(); return true } // reset in another tab
    const saved = !unsaved && target ? store.load(target, realToday()) : null
    const next = saved || store.rollover(state, realToday())
    if (JSON.stringify(next) === JSON.stringify(state)) return false
    const newDay = next.date !== state.date
    const named = !state.name && next.name
    state = next
    render()
    if (named) person.close() // answered in another tab
    return newDay
  }

  function show(name) {
    stageEl.dataset.scene = name
    ui.hideToast()
    tester.close()
    SCREENS.forEach((id) => ui.setInert(id, id !== name || page !== null))
    if (!page && FOCUS[name]) $(FOCUS[name]).focus({ preventScroll: true })
    stage.setScene(name, name === 'arrive' ? trip.id : undefined)
  }

  function openPage(name, date = state.date, city = null) {
    sync()
    const back = name === 'log' && OVER_LOG[page] // the log is still open underneath
    if (name === 'log' && !back) log.toToday()
    sender.close()
    page = name
    cardDate = date
    cardCity = city
    Object.entries(PAGES).forEach(([key, id]) => {
      $(id).classList.toggle('on', key === name || (key === 'log' && Boolean(OVER_LOG[name])))
      ui.setInert(id, key !== name)
    })
    SCREENS.forEach((id) => ui.setInert(id, true))
    if (!back) $(PAGES[name]).scrollTop = 0
    $(PAGES[name]).querySelector(back || '.back').focus({ preventScroll: true })
    renderPage()
    setTimeout(() => stage.rest(page !== null), PAGE_MS) // once the page covers the stage
  }

  function goHome() {
    page = null
    stage.rest(false)
    setTimeout(() => { if (page !== 'tickets') book.clear() }, PAGE_MS) // its pictures take a lot of memory
    Object.values(PAGES).forEach((id) => { $(id).classList.remove('on'); ui.setInert(id, true) })
    sync()
    show('home')
  }

  function toggle(id, event) {
    const { x } = tap(event, true)
    if (sync()) { ui.toast('새로운 하루가 시작됐어요'); return } // that tap was meant for yesterday
    const before = count()
    commit(store.toggle(state, id), { fromX: x })
    ui.announce(`10개 중 ${count()}개 완료`)
    if (count() > before && [store.PASS_COUNT, store.ITEMS.length].includes(count())) stage.cheer()
  }

  function claim(event) {
    tap(event)
    sync()
    const ticket = store.claimable(state)
    if (!ticket) return
    commit(store.claim(state, ticket.id))
    travel(ticket)
  }

  function travel(ticket) {
    trip = ticket
    stage.look(ticket.id)
    pass.show(ticket)
    $('arrive-city').textContent = ticket.name
    $('arrive-note').textContent = `${ticket.coco}를 만났어요`
    show('ticket')
  }

  function replay(ticket) {
    goHome()
    travel(ticket)
  }

  const seaNext = (event) => {
    if (store.claimable(state)) claim(event)
    else openPage('photo')
  }

  async function keepPhoto(date, data) {
    const saving = album.keep(date, data)
    commit(store.setPhoto(state, true, date))
    if (!await saving) ui.toast('사진을 저장할 공간이 없어요. 카드는 지금 공유해 주세요.')
  }

  /* A trip another tab may have started already. */
  function started() {
    const target = isPreview ? null : storage()
    return target ? store.load(target, realToday()) : null
  }

  function go(first) {
    state = first
    setTimeout(() => { show('home'); commit(state) }, 130)
  }

  function begin(event, preview) {
    if (scene() !== 'welcome' || state) return
    tap(event)
    if (preview) usePreview()
    if (preview || started()) go(started() || store.create(realToday()))
    else person.ask((name) => go(started() || store.create(realToday(), name)))
  }

  /* Trips from before names existed are asked once. */
  function askName(news = '') {
    if (!state || state.name || isPreview) { if (news) ui.toast(news); return }
    person.ask((name) => { rename(name); if (news) ui.toast(news) })
  }

  function rename(name) {
    commit(store.setName(state, name))
    ui.toast(`${state.name}님, 반가워요!`)
  }

  /* The trip as it is now; before the start, one that another tab may have begun. */
  function current() {
    const target = storage()
    if (state || isPreview || !target) return state
    state = store.load(target, realToday())
    if (state) { show('home'); render() }
    return state
  }

  /* Continue with the records of a backup. They are stored first, so if that fails nothing has changed. Resolves to true if it worked. */
  async function takeOver({ state: restored, photos }) {
    const target = storage()
    const next = restored.name ? restored : store.setName(restored, state?.name) // made before names existed
    const save = () => Boolean(target) && store.save(target, next)
    if (!isPreview && !save() && !album.giveWay(save)) { ui.toast('이 폰에 저장하지 못해서 기록을 바꾸지 않았어요.'); return false }
    state = next
    unsaved = false
    const missing = await album.restore(photos)
    goHome()
    render()
    askName(missing ? `기록을 불러왔어요. 사진 ${missing}장은 저장할 공간이 없었어요.` : `${store.dayNumber(state)}일차부터 이어서 해요`)
    return true
  }

  /* Test mode: the trip jumped to another day. */
  function moveTo(next) {
    const moved = next.date !== state.date
    album.forgetAfter(next.date)
    commit(next)
    if (moved || store.isPerfect(store.today(state))) stage.cheer()
  }

  // A copy hosted only for testing says so in its <html data-mode="test">; it has no address options and cannot reload itself.
  const testOnly = document.documentElement.dataset.mode === 'test'
  const plainAddress = () => location.href.split(/[?#]/)[0]

  function leaveTest() {
    if (!testOnly) { location.replace(plainAddress()); return }
    album.clear()
    commit(store.create(realToday(), state.name))
    goHome()
  }

  function usePreview() {
    isPreview = true
    $('open-tester').hidden = false
    $('try-test').hidden = true
    $('reset').textContent = testOnly ? '처음부터 다시 하기' : '테스트 모드 끝내기'
  }

  /* The first tap only warns; true means the second tap came in time. */
  function confirmed(button, warning) {
    if (button.dataset.sure) return true
    const label = button.textContent
    button.dataset.sure = '1'
    button.textContent = warning
    setTimeout(() => { delete button.dataset.sure; button.textContent = label }, CONFIRM_MS)
    return false
  }

  function openTest() {
    const losing = unsaved || album.unsaved()
    if (losing && !confirmed($('try-test'), '저장하지 못한 기록이 사라져요. 열려면 한 번 더 누르세요')) return
    location.assign(`${plainAddress()}?test`)
  }

  function reset() {
    if (isPreview) { leaveTest(); return }
    if (!confirmed($('reset'), '한 번 더 누르면 기록과 사진이 모두 지워져요')) return
    album.clear()
    keeper.forget()
    storage()?.removeItem(store.STORAGE_KEY)
    location.reload()
  }

  function onStorage(event) {
    if (isPreview) return
    const changed = album.dateOf(event.key)
    if (changed) {
      album.forget(changed)
      renderPage()
    }
    if (!document.hidden) sync()
  }

  function bind() {
    const on = (id, fn) => $(id).addEventListener('click', fn)
    ui.buildTiles((name) => openPage(name))
    ui.buildChips(toggle)
    on('begin', (event) => begin(event, false))
    on('preview', (event) => begin(event, true))
    ;['card-open', 'plus'].forEach((id) => on(id, (event) => { tap(event); sync(); show('sea') }))
    on('coco-touch', () => stage.cheer())
    on('try-test', openTest)
    tester.bind()
    on('sea-next', seaNext)
    on('board', () => { show('arrive'); ui.announce(`${trip.name}에 도착했어요. ${trip.coco}를 만났어요`) })
    on('to-card', () => openPage('photo', state.tickets[trip.id], trip.id))
    on('to-recap', () => openPage('recap'))
    ;['recap-back', 'restore-back', 'restore-stop'].forEach((id) => on(id, () => openPage('log')))
    keeper.bind()
    sender.bind()
    person.bind()
    on('rename', () => person.ask(rename))
    on('reset', reset)
    document.querySelectorAll('[data-home]').forEach((b) => b.addEventListener('click', goHome))
    document.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', claim))
    window.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return
      if (person.isOpen()) { person.close(); return }
      if (!state || scene() === 'welcome') return
      if (sender.isOpen()) { sender.close(); return }
      if (keeper.isOpen()) { keeper.close(); return }
      if (tester.isOpen()) { $('test-close').click(); return }
      if (OVER_LOG[page]) openPage('log')
      else goHome()
    })
    window.addEventListener('resize', fit)
    window.addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sync() })
    setInterval(sync, REFRESH_MS)
  }

  async function start() {
    const target = storage()
    if (testOnly || new URLSearchParams(location.search).has('test')) usePreview()
    state = isPreview ? store.create(realToday()) : target ? store.load(target, realToday()) : null
    $('clock').textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ .*/, '')
    fit()
    bind()
    await stage.load()
    if (state) render({ instant: true })
    const first = state ? 'home' : 'welcome'
    show(first)
    stage.start(first)
    askName()
  }

  start().catch((error) => {
    console.error('코코를 시작하지 못했습니다:', error)
    ui.toast('앱을 시작하지 못했어요. 새로고침해 주세요.')
  })
})(window)
