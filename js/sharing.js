/* One button that hands a finished picture to the phone: the share sheet, a saved file, or the host's own save. */
(function (root) {
  const { ui } = root.Coco
  const { $ } = ui
  const SAVE = '사진 저장'
  const LONG_PRESS = '사진을 길게 누르면 사진첩에 저장할 수 있어요.'
  const HINTS = {
    share: '공유 창에서 "이미지 저장"을 누르면 사진첩에 저장되고, 채팅방에 바로 보낼 수도 있어요.',
    save: LONG_PRESS,
    hosted: '휴대폰의 Claude 앱에서 열면 공유 창이 떠요. 사진을 길게 눌러 저장할 수도 있어요.',
  }

  // Where the test copy is hosted, sharing is blocked and saving goes through the host.
  let hostSave = null
  if (root.claude && root.claude.use) {
    root.claude.use('downloads').then((it) => { hostSave = it }).catch((error) => console.error('저장 기능을 준비하지 못했습니다:', error))
  }

  const isHosted = () => document.documentElement.dataset.mode === 'test'
  const canShareFile = (file) => Boolean(!isHosted() && navigator.canShare && navigator.canShare({ files: [file] }))
  /* The person closed the share sheet or declined the save. */
  const isCancelled = (error) => error.name === 'AbortError' || error.code === 'declined'
  /* iPhone and iPad: their share sheet can save to Files, and an app on the home screen cannot download. */
  const isApple = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)

  /* The caller cannot see whether the file arrived: some browsers inside other apps drop it silently. */
  function download(file) {
    if (isApple() && navigator.standalone) return 'unavailable'
    const url = URL.createObjectURL(file)
    ui.el('a', { href: url, download: file.name }).click()
    setTimeout(() => URL.revokeObjectURL(url), 60000) // the browser may still be reading it
    return 'saved'
  }

  /* Hands a file over. Resolves to 'shared', 'saved' (a download was started), 'hosted' (the host says so itself) or 'unavailable'. */
  async function deliver(file, share) {
    if (isHosted()) {
      if (!hostSave) return 'unavailable'
      await hostSave.save({ filename: file.name, data: file })
      return 'hosted'
    }
    if (!share || !canShareFile(file)) return download(file)
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (error) {
      if (isCancelled(error)) throw error
      console.warn('공유 창을 열지 못해 저장합니다:', error)
      return download(file)
    }
  }

  /* failed: what to tell when saving is not possible. The default suits pages that show the picture itself. */
  function create(buttonId, { label, hintId, failed = LONG_PRESS }) {
    let item = null // { blob, url, name }
    let busy = false

    const fileOf = () => new File([item.blob], item.name, { type: 'image/jpeg' })

    /* Shows the picture and returns its address. */
    function set(blob, name) {
      if (item) URL.revokeObjectURL(item.url)
      item = { blob, url: URL.createObjectURL(blob), name }
      const way = canShareFile(fileOf()) ? 'share' : 'save'
      $(buttonId).textContent = way === 'share' ? label : SAVE
      $(buttonId).disabled = false
      if (hintId) $(hintId).textContent = HINTS[isHosted() ? 'hosted' : way]
      return item.url
    }

    function wait() { $(buttonId).disabled = true }

    async function send() {
      if (!item || busy) return
      busy = true
      try {
        const way = await deliver(fileOf(), true)
        if (way === 'saved') ui.toast('사진을 저장했어요.')
        if (way === 'unavailable') ui.toast(failed)
      } catch (error) {
        if (isCancelled(error)) return
        console.error('공유 실패:', error)
        ui.toast(failed)
      } finally {
        busy = false
      }
    }

    $(buttonId).addEventListener('click', send)
    return { set, wait }
  }

  root.Coco = { ...root.Coco, sharing: { create, deliver, isApple, isCancelled } }
})(window)
