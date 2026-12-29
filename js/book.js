/* Which tickets the ticket book shows, and in what order. Pure functions. */
(function (root, factory) {
  const node = typeof module !== 'undefined' && module.exports
  const api = factory(node ? require('./store.js') : root.Coco.store)
  if (node) module.exports = api
  else root.Coco = { ...root.Coco, book: api }
})(typeof window !== 'undefined' ? window : globalThis, function (store) {
  const REGIONS = [
    { id: 'all', name: '모든 지역' }, { id: 'korea', name: '국내' }, { id: 'japan', name: '일본' },
    { id: 'asia', name: '아시아' }, { id: 'far', name: '장거리' }, { id: 'hidden', name: '히든' },
  ]
  const SORTS = [
    { id: 'trip', name: '여행 순서' }, { id: 'soon', name: '곧 딸 순서' }, { id: 'recent', name: '최근에 딴 순서' }, { id: 'name', name: '이름순' },
  ]
  const STATUSES = [{ id: 'all', name: '전체' }, { id: 'won', name: '모은 티켓' }, { id: 'left', name: '남은 티켓' }]

  const known = (choices, id) => (choices.some((c) => c.id === id) ? id : choices[0].id)
  const inRegion = (region) => store.TICKETS.filter((t) => region === 'all' || t.region === region)
  const isWon = (state, ticket) => Boolean(state.tickets[ticket.id])

  /* Hidden tickets go last, so their place in the list gives nothing away. */
  const secretsLast = (state, list, sorted) => [...sorted.filter((t) => !store.isSecret(state, t)), ...list.filter((t) => store.isSecret(state, t))]

  /* Array sort keeps equal tickets in the order of the trip. */
  const order = {
    trip: (_state, list) => list,
    name: (state, list) => secretsLast(state, list, [...list].sort((a, b) => a.name.localeCompare(b.name, 'ko'))),
    soon(state, list) {
      const unknown = (t) => store.isSecret(state, t) && !store.canClaim(state, t.id)
      const wait = (t) => (isWon(state, t) ? Infinity : unknown(t) ? Number.MAX_SAFE_INTEGER : store.expectedDay(state, t.id))
      const waits = new Map(list.map((t) => [t.id, wait(t)]))
      return [...list].sort((a, b) => (waits.get(a.id) === waits.get(b.id) ? 0 : waits.get(a.id) - waits.get(b.id)))
    },
    recent(state, list) {
      const won = list.filter((t) => isWon(state, t)).reverse().sort((a, b) => state.tickets[b.id].localeCompare(state.tickets[a.id]))
      return [...won, ...list.filter((t) => !isWon(state, t))]
    },
  }

  function list(state, choice) {
    const status = known(STATUSES, choice.status)
    const found = inRegion(known(REGIONS, choice.region)).filter((t) => status === 'all' || isWon(state, t) === (status === 'won'))
    return order[known(SORTS, choice.sort)](state, found)
  }

  function counts(state, region) {
    const all = inRegion(known(REGIONS, region))
    const won = all.filter((t) => isWon(state, t)).length
    return { all: all.length, won, left: all.length - won }
  }

  return { REGIONS, SORTS, STATUSES, list, counts }
})
