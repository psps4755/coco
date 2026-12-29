/* The log: one week or one month at a time, and the picture made from it. */
(function (root) {
  const { store, period, recap, sharing, pages, ui } = root.Coco
  const { $, el } = ui
  const KINDS = { week: '주간', month: '월간' }

  /* deps: getState, photoFor(date), look(id) */
  function create(deps) {
    const share = sharing.create('recap-share', { label: '인증샷 공유하기', hintId: 'recap-hint' })
    let kind = 'week'
    let anchor = null
    let latest = 0

    const current = () => {
      const state = deps.getState()
      return period.build(state, kind, anchor || state.date)
    }
    const spoken = (d) => `${pages.shortDate(d.key)}, ${d.status === 'played' ? `${d.count}개 완료` : d.status === 'future' ? '아직 오지 않은 날' : '시작 전'}`

    function weekBars(p) {
      return el('ol', { class: 'week log-week' }, p.days.map((d, i) => {
        const fill = el('div', { class: `fill ${recap.levelOf(d)}${d.count ? '' : ' empty'}${d.count > 0 && d.count < 3 ? ' low' : ''}`, style: `--n:${d.count}` }, el('b', {}, String(d.count)))
        return el('li', { class: d.status, 'aria-label': spoken(d) }, [el('div', { class: 'bar' }, fill), el('span', { 'aria-hidden': 'true' }, recap.WEEKDAYS[i])])
      }))
    }

    function monthGrid(p) {
      const names = recap.WEEKDAYS.map((name) => el('span', { class: 'weekday', 'aria-hidden': 'true' }, name))
      const gaps = Array.from({ length: p.lead }, () => el('i'))
      const days = p.days.map((d) => (d.status === 'played'
        ? el('button', { type: 'button', class: recap.levelOf(d), 'aria-label': `${spoken(d)}, 이 주 보기`, onclick: () => { go('week', d.key); focus('log-week') } }, String(d.date))
        : el('span', { role: 'img', 'aria-label': spoken(d) }, String(d.date))))
      const key = [['perfect', '10개 모두'], ['pass', `${store.PASS_COUNT}개 이상`], ['some', '1개 이상']]
      return el('div', {}, [
        el('div', { class: 'month' }, [...names, ...gaps, ...days]),
        el('p', { class: 'levels' }, key.map(([level, name]) => el('span', {}, [el('i', { class: level }), name]))),
      ])
    }

    function facts(p) {
      const rows = [[`${p.points.toLocaleString('ko-KR')}점`, '모은 점수'], [`${p.perfects}일`, '10개 모두 한 날'], [`${p.bestRun}일`, '최고 연속 달성']]
      return el('dl', { class: 'log-facts' }, rows.map(([value, name]) => el('div', {}, [el('dt', {}, name), el('dd', {}, value)])))
    }

    const itemRow = (p) => (item) => el('li', {}, [
      el('span', {}, item.name),
      el('i', { style: `--p:${p.played ? item.count / p.played : 0}` }),
      el('b', {}, `${item.count}회`),
    ])

    function dayRow(d) {
      const photo = deps.photoFor(d.key)
      const badge = d.perfect ? ', 퍼펙트 데이' : d.pass ? ', 달성' : ''
      return el('li', {}, [
        el('div', {}, [
          el('time', { datetime: d.key }, `${d.number}일차, ${pages.shortDate(d.key)}`),
          el('strong', {}, [String(d.count), el('small', {}, '/ 10')]),
          el('span', { class: 'got' }, `${d.score}점${badge}`),
        ]),
        ...(photo ? [el('img', { src: photo, alt: `${d.number}일차 사진` })] : []),
      ])
    }

    function render() {
      const p = current()
      Object.keys(KINDS).forEach((k) => $(`log-${k}`).setAttribute('aria-pressed', String(k === kind)))
      $('log-title').textContent = p.title
      $('log-back').disabled = !p.canBack
      $('log-next').disabled = !p.canNext
      $('log-count').replaceChildren(period.headline(p), el('small', {}, p.passes ? `/ ${p.played}일` : ''))
      $('log-praise').textContent = period.praise(p)
      $('log-days').replaceChildren(p.kind === 'month' ? monthGrid(p) : weekBars(p), facts(p))
      $('log-items').replaceChildren(...p.items.map(itemRow(p)))
      $('log').replaceChildren(...(p.kind === 'week' ? p.days.filter((d) => d.status === 'played').map(dayRow) : []))
    }

    function go(nextKind, nextAnchor) {
      kind = nextKind
      anchor = nextAnchor
      render()
      ui.announce(`${KINDS[kind]} 기록, ${current().title}`)
    }

    const focus = (id) => $(id).focus({ preventScroll: true })

    function step(by) {
      go(kind, period.move(deps.getState(), kind, anchor || deps.getState().date, by))
      const [used, other] = by < 0 ? ['log-back', 'log-next'] : ['log-next', 'log-back']
      if ($(used).disabled) focus(other) // a disabled button would drop the focus
    }

    /* Makes the picture; only the newest request may show its result. */
    async function renderPicture() {
      latest += 1
      const request = latest
      const p = current()
      share.wait()
      $('recap-title').textContent = `${KINDS[kind]} 인증샷`
      $('recap').classList.toggle('making', true)
      try {
        const blob = await recap.render(deps.getState(), p, { lookOf: deps.look, photoFor: deps.photoFor })
        if (request !== latest) return
        $('recap').src = share.set(blob, `coco-${kind}-${p.from}.jpg`)
        $('recap').alt = `${p.title} 인증샷, ${period.headline(p)}, ${p.points}점`
        $('recap').classList.toggle('making', false)
      } catch (error) {
        if (request !== latest) return
        console.error('인증샷 만들기 실패:', error)
        ui.toast('인증샷을 만들지 못했어요. 뒤로 갔다가 다시 해 주세요.')
      }
    }

    /* The log always opens on today, and stays on that period if midnight passes while it is open. */
    const toToday = () => { anchor = deps.getState().date }

    Object.keys(KINDS).forEach((k) => $(`log-${k}`).addEventListener('click', () => go(k, anchor)))
    $('log-back').addEventListener('click', () => step(-1))
    $('log-next').addEventListener('click', () => step(1))
    return { render, renderPicture, toToday }
  }

  root.Coco = { ...root.Coco, log: { create } }
})(window)
