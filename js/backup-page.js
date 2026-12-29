/* Saving the records as a file, and taking them over from one after showing what would be replaced. */
(function (root) {
  const { store, ui, backup, sharing, pages } = root.Coco
  const { $ } = ui
  const LAST_KEY = 'coco-10core-backup' // the day of the last backup
  const DATE = /^\d{4}-\d{2}-\d{2}$/
  const MAX_BYTES = 100e6 // far more than a phone can keep
  const REFUSED = {
    damaged: '코코 백업 파일이 아니거나 파일이 손상됐어요. 지금 기록은 그대로예요.',
    newer: '더 새로운 버전에서 만든 백업이에요. 앱을 새로고침한 뒤 다시 해 주세요.',
    test: '테스트 모드에서 만든 백업은 진짜 기록으로 불러올 수 없어요.',
  }
  const DONE = { shared: '백업 파일을 내보냈어요.', saved: '백업 파일을 내려받았어요. 다운로드 폴더에 있는지 확인해 주세요.' }

  /* deps: getState (null before the trip starts), album, storage (null in test mode), isTest, open, apply({ state, photos }) */
  function create({ getState, album, storage, isTest, open, apply }) {
    let found = null
    let last = null // for when it cannot be stored

    function lastBackup() {
      try {
        const stored = storage()?.getItem(LAST_KEY)
        return stored && DATE.test(stored) ? stored : last
      } catch { return last }
    }

    function remember(date) {
      last = date
      try { storage()?.setItem(LAST_KEY, date) } catch (error) { console.warn('백업 날짜를 저장하지 못했습니다:', error) }
    }

    function forget() {
      last = null
      storage()?.removeItem(LAST_KEY)
    }

    const isOpen = () => $('backup-sheet').classList.contains('on')

    /* The sheet lies over the log, which is out of reach meanwhile. */
    function toggle(on) {
      if (on === isOpen()) return
      ui.hideToast() // it would cover the buttons
      const date = lastBackup()
      if (on) $('backup-last').textContent = date ? `마지막으로 백업을 만든 날 ${pages.shortDate(date)}` : '아직 백업하지 않았어요'
      ;['backup-sheet', 'backup-veil'].forEach((id) => $(id).classList.toggle('on', on))
      ui.setInert('backup-sheet', !on)
      ui.setInert('log-page', on)
      $(on ? 'backup' : 'open-backup').focus({ preventScroll: true })
    }
    const close = () => toggle(false)

    /* One at a time, and a failure is always told. */
    function oneAtATime(failed) {
      let busy = false
      return async (work) => {
        if (busy) return
        busy = true
        try {
          await work()
        } catch (error) {
          if (sharing.isCancelled(error)) return
          console.error('백업 실패:', error)
          ui.toast(failed)
        } finally {
          busy = false
        }
      }
    }
    const saving = oneAtATime('백업 파일을 만들지 못했어요. 다시 해 주세요.') // apart: a share sheet that never answers must not block restoring
    const restoring = oneAtATime('기록을 불러오지 못했어요. 파일을 다시 골라 주세요.')

    async function save() {
      const saved = store.toKey(new Date())
      const text = backup.pack(getState(), album.all(), { saved, test: isTest() })
      const way = await sharing.deliver(new File([text], `coco-backup-${saved}.txt`, { type: 'text/plain' }), sharing.isApple())
      close()
      if (way === 'unavailable') { ui.toast('파일을 내보내지 못했어요. 다시 해 주세요.'); return }
      remember(saved)
      if (DONE[way]) ui.toast(DONE[way])
    }

    function describe(id, { day, recorded, tickets, photos }) {
      $(`${id}-day`).textContent = `${day}일차`
      $(`${id}-rest`).textContent = `기록 ${recorded}일, 티켓 ${tickets}장, 사진 ${photos}장`
    }

    function compare(state) {
      describe('now', backup.summary(state, album.all()))
      describe('then', backup.summary(found.state, found.photos))
      $('then-title').textContent = found.saved ? `백업 파일, ${pages.shortDate(found.saved)} 저장` : '백업 파일'
      const onlyHere = backup.daysOnlyIn(state, found.state)
      $('restore-note').textContent = `${onlyHere ? `지금 폰에만 있는 기록이 ${onlyHere}일치 있어요. ` : ''}바꾸면 지금 기록과 사진은 지워지고 되돌릴 수 없어요.`
    }

    async function take() {
      if (!await apply(found)) return // it can be tried again
      if (found.saved) remember(found.saved) // that file holds these records
      found = null
    }

    async function read(file) {
      const result = file.size > MAX_BYTES ? { ok: false, reason: 'damaged' } : backup.read(await file.text(), { today: store.toKey(new Date()), test: isTest() })
      if (!result.ok) { ui.toast(REFUSED[result.reason]); return }
      found = result
      const state = getState()
      if (!state) { await take(); return } // nothing here yet that could be lost
      compare(state)
      open()
    }

    async function replace() {
      if (!found) return
      $('restore-go').disabled = true
      try {
        await take()
      } finally {
        $('restore-go').disabled = false
      }
    }

    function pick(event) {
      const [file] = event.target.files
      event.target.value = ''
      if (!file) return
      close()
      restoring(() => read(file))
    }

    const choose = () => $('restore-file').click()

    function bind() {
      $('open-backup').addEventListener('click', () => toggle(true))
      ;['backup-close', 'backup-veil'].forEach((id) => $(id).addEventListener('click', close))
      $('backup').addEventListener('click', () => saving(save))
      ;['restore', 'welcome-restore'].forEach((id) => $(id).addEventListener('click', choose))
      $('restore-file').addEventListener('change', pick)
      $('restore-go').addEventListener('click', () => restoring(replace))
    }

    return { bind, isOpen, close, forget }
  }

  root.Coco = { ...root.Coco, backupPage: { create } }
})(window)
