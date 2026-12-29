/* The sheet that hands the records to the person who gathers them. */
(function (root) {
  const { store, ui, records, sharing } = root.Coco
  const { $ } = ui
  const DONE = { shared: '기록 파일을 내보냈어요.', saved: '다운로드 폴더에 저장했어요. 파일이 없으면 Chrome이나 Safari에서 열어 주세요.', unavailable: '파일을 내보내지 못했어요. 다시 해 주세요.' }

  /* deps: getState, isTest */
  function create({ getState, isTest }) {
    let busy = false
    let visit = 0 // a share sheet may answer late or never; then it must not touch a sheet opened since
    const isOpen = () => $('export-sheet').classList.contains('on')

    function toggle(on) {
      if (on === isOpen()) return
      ui.hideToast() // it would cover the button
      visit += 1
      busy = false
      ;['export-sheet', 'export-veil'].forEach((id) => $(id).classList.toggle('on', on))
      ui.setInert('export-sheet', !on)
      ui.setInert('log-page', on)
      $(on ? 'export' : 'open-export').focus({ preventScroll: true })
    }
    const close = () => toggle(false)

    async function send() {
      if (busy) return
      busy = true
      const mine = visit
      try {
        const state = getState()
        const exported = store.toKey(new Date())
        const file = new File([records.pack(state, { exported, test: isTest() })], records.fileName(state.name, exported), { type: 'text/plain' })
        const way = await sharing.deliver(file, true)
        if (mine !== visit) return
        close()
        if (DONE[way]) ui.toast(DONE[way])
      } catch (error) {
        if (sharing.isCancelled(error) || mine !== visit) return
        console.error('기록 내보내기 실패:', error)
        ui.toast(DONE.unavailable)
      } finally {
        if (mine === visit) busy = false
      }
    }

    function bind() {
      $('open-export').addEventListener('click', () => toggle(true))
      ;['export-close', 'export-veil'].forEach((id) => $(id).addEventListener('click', close))
      $('export').addEventListener('click', send)
    }

    return { bind, isOpen, close }
  }

  root.Coco = { ...root.Coco, exportPage: { create } }
})(window)
