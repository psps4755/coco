/* The daily card: keeps the picture up to date, takes a photo, shares the result. */
(function (root) {
  const { store, ui, postcard, sharing } = root.Coco
  const { $ } = ui

  /* deps: getState, getDate, getCity, photoFor(date), keepPhoto(date, data), look(id) */
  function create(deps) {
    const share = sharing.create('share', { label: '팀방에 공유' })
    let latest = 0

    function note(day) {
      if (store.isPerfect(day)) return day.photo ? `사진 보너스 ${store.PHOTO_BONUS}점을 받았어요.` : `사진을 올리면 보너스 ${store.PHOTO_BONUS}점을 받아요.`
      return day.photo ? '10개를 모두 채우면 사진 보너스도 받아요.' : '사진 없이도 카드를 공유할 수 있어요.'
    }

    /* Only the newest request may replace the card on screen. */
    async function refresh() {
      latest += 1
      const request = latest
      const state = deps.getState()
      const date = deps.getDate()
      const day = store.dayOf(state, date)
      const number = store.dayNumber(state, date)
      share.wait()
      $('card-note').textContent = note(day)
      $('photo-label').textContent = day.photo ? '사진 바꾸기' : '사진 고르기'
      try {
        const blob = await postcard.render(state, date, deps.photoFor(date), { lookOf: deps.look, city: deps.getCity() })
        if (request !== latest) return
        $('postcard').src = share.set(blob, `coco-day${number}.jpg`)
        $('postcard').alt = `${number}일차 카드, ${day.checks.length}개 완료, ${store.score(day)}점`
      } catch (error) {
        if (request !== latest) return
        console.error('카드 만들기 실패:', error)
        ui.toast('카드를 만들지 못했어요. 다른 사진으로 다시 해 주세요.')
      }
    }

    async function pick(event) {
      const [file] = event.target.files
      const date = deps.getDate() // the day may change while the photo loads
      event.target.value = ''
      if (!file) return
      try {
        await deps.keepPhoto(date, await postcard.readPhoto(file))
      } catch (error) {
        console.error('사진 읽기 실패:', error)
        ui.toast('이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.')
      }
    }

    $('photo').addEventListener('change', pick)
    return { refresh }
  }

  root.Coco = { ...root.Coco, card: { create } }
})(window)
