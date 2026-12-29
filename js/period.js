/* A week (Monday to Sunday) or a calendar month of the trip, added up. Pure functions. */
(function (root, factory) {
  const node = typeof module !== 'undefined' && module.exports
  const api = factory(node ? require('./store.js') : root.Coco.store)
  if (node) module.exports = api
  else root.Coco = { ...root.Coco, period: api }
})(typeof window !== 'undefined' ? window : globalThis, function (store) {
  const WEEK = 7
  const MONTH = 'month'
  const pad = (n) => String(n).padStart(2, '0')
  const parts = (key) => key.split('-').map(Number)
  const clamp = (state, key) => (key < state.start ? state.start : key > state.date ? state.date : key)

  /* 0 for Monday to 6 for Sunday. */
  const weekday = (key) => { const [y, m, d] = parts(key); return (new Date(y, m - 1, d, 12).getDay() + 6) % 7 }

  function range(kind, key) {
    if (kind !== MONTH) {
      const from = store.shiftDate(key, -weekday(key))
      return { from, length: WEEK }
    }
    const [y, m] = parts(key)
    return { from: `${y}-${pad(m)}-01`, length: new Date(y, m, 0, 12).getDate() }
  }

  function titleOf(kind, from, to) {
    const [y, m, d] = parts(from)
    const [, toMonth, toDay] = parts(to)
    if (kind === MONTH) return `${y}년 ${m}월`
    return `${m}월 ${d}일 ~ ${toMonth === m ? '' : `${toMonth}월 `}${toDay}일`
  }

  function dayEntry(state, key) {
    const day = store.dayOf(state, key)
    const status = key < state.start ? 'before' : key > state.date ? 'future' : 'played'
    return {
      key, status, date: parts(key)[2], number: status === 'before' ? null : store.dayNumber(state, key), checks: day.checks,
      count: day.checks.length, score: store.score(day), photo: day.photo, pass: store.isPass(day), perfect: store.isPerfect(day),
    }
  }

  const longestRun = (days) => days.reduce(({ best, run }, d) => {
    const next = d.pass ? run + 1 : 0
    return { best: Math.max(best, next), run: next }
  }, { best: 0, run: 0 }).best

  /* kind: 'week' or 'month'; anchor: any day inside it. */
  function build(state, kind, anchor) {
    const { from, length } = range(kind, clamp(state, anchor))
    const days = Array.from({ length }, (_, i) => dayEntry(state, store.shiftDate(from, i)))
    const to = days[length - 1].key
    const played = days.filter((d) => d.status === 'played')
    const sum = (fn) => played.reduce((total, d) => total + Number(fn(d)), 0)
    const items = store.ITEMS.map((item) => ({ ...item, count: sum((d) => d.checks.includes(item.id)) }))
    return {
      kind, from, to, days, lead: weekday(from), title: titleOf(kind, from, to), played: played.length, today: state.date,
      passes: sum((d) => d.pass), perfects: sum((d) => d.perfect), joined: sum((d) => d.count > 0), checks: sum((d) => d.count),
      points: sum((d) => d.score), photos: sum((d) => d.photo), bestRun: longestRun(played),
      items: [...items].sort((a, b) => b.count - a.count),
      canBack: from > state.start, canNext: to < state.date,
    }
  }

  /* A day inside the period before (-1) or after (1), kept within the trip. */
  function move(state, kind, anchor, by) {
    const { from, length } = range(kind, clamp(state, anchor))
    const target = by > 0 ? store.shiftDate(from, length) : range(kind, store.shiftDate(from, -1)).from
    return clamp(state, target)
  }

  const headline = (p) => (p.passes ? `${p.passes}일 달성` : `${p.checks}개 완료`)

  /* Today is only judged once it is passed. */
  function praise(p) {
    const now = p.days.find((d) => d.key === p.today)
    const judged = p.played - (now && !now.pass ? 1 : 0)
    const ratio = judged ? p.passes / judged : 0
    if (ratio === 1) return '하루도 빠짐없이 채웠어요'
    if (ratio >= 0.7) return '거의 매일 채웠어요'
    if (ratio >= 0.4) return '꾸준히 채우고 있어요'
    return p.checks ? '조금씩 채우고 있어요' : '이제 시작이에요'
  }

  /* The last city whose Coco was met by the end of the period. */
  function cityOf(state, p) {
    const met = store.TICKETS.filter((t) => state.tickets[t.id] && state.tickets[t.id] <= p.to)
    return met.length ? met.reduce((a, b) => (state.tickets[b.id] >= state.tickets[a.id] ? b : a)).id : null
  }

  return { build, move, headline, praise, cityOf }
})
