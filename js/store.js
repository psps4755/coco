/* 10-core rules: pure state functions plus validated localStorage access. */
(function (root, factory) {
  const node = typeof module !== 'undefined' && module.exports
  const api = factory(node ? require('./tickets.js') : root.Coco.tickets)
  if (node) module.exports = api
  else root.Coco = { ...(root.Coco || {}), store: api }
})(typeof window !== 'undefined' ? window : globalThis, function (TICKETS) {
  const STORAGE_KEY = 'coco-10core-v1'
  const VERSION = 1
  const PASS_COUNT = 7
  const PHOTO_BONUS = 20
  const WEEK = 7
  const NAME_MAX = 10
  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
  const EMPTY_DAY = Object.freeze({ checks: [], photo: false })

  const ITEMS = [
    { id: 'exercise', name: '운동하기', points: 10 },
    { id: 'read', name: '책읽기', points: 10 },
    { id: 'audio', name: '음원 듣기', points: 5 },
    { id: 'meeting', name: '미팅 참석', points: 10 },
    { id: 'product', name: '제품 애용', points: 5 },
    { id: 'customer', name: '소비자 관리', points: 10 },
    { id: 'stp', name: 'STP', points: 20 },
    { id: 'counsel', name: '상담하기', points: 10 },
    { id: 'trust', name: '신뢰쌓기', points: 10 },
    { id: 'ecom', name: 'E-com', points: 10 },
  ]

  const itemById = (id) => ITEMS.find((i) => i.id === id)
  const ticketById = (id) => TICKETS.find((t) => t.id === id)

  const pad = (n) => String(n).padStart(2, '0')
  const parts = (key) => key.split('-').map(Number)
  const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const shiftDate = (key, days) => {
    const [y, m, d] = parts(key)
    return toKey(new Date(y, m - 1, d + days, 12))
  }
  const dayDiff = (from, to) => {
    const [a, b] = [from, to].map((k) => { const [y, m, d] = parts(k); return Date.UTC(y, m - 1, d) })
    return Math.round((b - a) / 86400000)
  }

  /* One short line without control characters. */
  const cleanName = (raw) => (typeof raw === 'string'
    ? [...raw.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, NAME_MAX).join('').trim() : '')
  /* As typed by a person: "하늘님" means 하늘, because the app adds the 님 itself. 해님 stays 해님. */
  const typedName = (raw) => cleanName(cleanName(raw).replace(/(..)\s*님$/u, '$1'))
  const named = (raw) => (cleanName(raw) ? { name: cleanName(raw) } : {})
  const create = (date, name) => ({ version: VERSION, start: date, date, days: {}, tickets: {}, ...named(name) })
  const setName = (state, name) => (cleanName(name) ? { ...state, ...named(name) } : state)
  const rollover = (state, date) => (state.date === date ? state : { ...state, date })
  const dayOf = (state, key) => state.days[key] || EMPTY_DAY
  const today = (state) => dayOf(state, state.date)
  const dayNumber = (state, date = state.date) => Math.max(1, dayDiff(state.start, date) + 1)
  const withToday = (state, day) => ({ ...state, days: { ...state.days, [state.date]: day } })

  function toggle(state, id) {
    if (!itemById(id)) return state
    const day = today(state)
    const checks = day.checks.includes(id) ? day.checks.filter((c) => c !== id) : [...day.checks, id]
    return withToday(state, { ...day, checks })
  }

  const setPhoto = (state, photo, date = state.date) =>
    ({ ...state, days: { ...state.days, [date]: { ...dayOf(state, date), photo: Boolean(photo) } } })

  const isPass = (day) => day.checks.length >= PASS_COUNT
  const isPerfect = (day) => day.checks.length === ITEMS.length
  const score = (day) =>
    day.checks.reduce((sum, id) => sum + itemById(id).points, 0) + (isPerfect(day) && day.photo ? PHOTO_BONUS : 0)

  /* Good days in a row ending on `key`. */
  function runEnding(state, key, good) {
    let length = 0
    while (good(dayOf(state, shiftDate(key, -length)))) length += 1
    return length
  }

  const streak = (state, good = isPass) =>
    runEnding(state, good(today(state)) ? state.date : shiftDate(state.date, -1), good)
  /* The lengths of all runs. Counted from the last day of each, so a long run is walked only once. */
  const runs = (state, good) => Object.keys(state.days)
    .filter((key) => !good(dayOf(state, shiftDate(key, 1))))
    .map((key) => runEnding(state, key, good))
  const bestStreak = (state, good = isPass) => runs(state, good).reduce((best, length) => Math.max(best, length), 0)
  /* Full weeks in a row, from every run together. */
  const weeksInRow = (state) => runs(state, isPass).reduce((sum, length) => sum + Math.floor(length / WEEK), 0)
  /* A run that was once long enough stays done. */
  const run = (good) => (state, need) => (bestStreak(state, good) >= need.goal ? need.goal : streak(state, good))
  const countDays = (state, fn) => Object.values(state.days).filter(fn).length

  const MEASURES = {
    streak: run(isPass),
    perfectRun: run(isPerfect),
    weeks: weeksInRow,
    photos: (state) => countDays(state, (d) => d.photo),
    total: (state, need) => countDays(state, (d) => d.checks.includes(need.item)),
    passes: (state) => countDays(state, isPass),
    perfects: (state) => countDays(state, isPerfect),
  }
  const LABELS = {
    streak: (n) => `${n.goal}일 연속 달성`,
    perfectRun: (n) => `${n.goal}일 연속 퍼펙트`,
    weeks: (n) => `7일 연속 ${n.goal}번`,
    photos: (n) => `사진 올린 날 ${n.goal}일`,
    total: (n) => `${itemById(n.item).name} ${n.goal}회`,
    passes: (n) => `${n.goal}일 달성`,
    perfects: (n) => `퍼펙트 데이 ${n.goal}회`,
  }

  const NAMES = { streak: '연속 달성', perfectRun: '연속 퍼펙트', weeks: '7일 연속', photos: '사진 올린 날', passes: '달성한 날', perfects: '퍼펙트 데이' }
  const UNITS = { weeks: '번', total: '회', perfects: '회' } // days for the rest

  const progress = (state, ticketId) =>
    ticketById(ticketId).needs.map((need) => ({
      type: need.type,
      item: need.item,
      name: need.item ? itemById(need.item).name : NAMES[need.type],
      label: LABELS[need.type](need),
      unit: UNITS[need.type] || '일',
      goal: need.goal,
      now: Math.min(need.goal, MEASURES[need.type](state, need)),
    }))

  const canClaim = (state, ticketId) =>
    !state.tickets[ticketId] &&
    progress(state, ticketId).every((p) => p.now >= p.goal)

  const claim = (state, ticketId) =>
    canClaim(state, ticketId) ? { ...state, tickets: { ...state.tickets, [ticketId]: state.date } } : state

  /* A hidden ticket keeps its city to itself until it is won. */
  const isSecret = (state, ticket) => Boolean(ticket.hidden) && !state.tickets[ticket.id]

  /* The ticket that can be picked up now. */
  const claimable = (state) => TICKETS.find((t) => canClaim(state, t.id)) || null

  /* Whether today already counts towards a need. */
  const COUNTED = {
    streak: isPass, passes: isPass, perfectRun: isPerfect, perfects: isPerfect,
    photos: (day) => day.photo, total: (day, need) => day.checks.includes(need.item),
  }

  /* The days from now until a need can be met, today included if it still can count. */
  function daysLeft(state, need) {
    const day = today(state)
    const missing = need.goal - need.now
    if (need.type === 'weeks') return missing ? missing * WEEK - (streak(state) % WEEK) - (isPass(day) ? 0 : 1) : 0
    return Math.max(0, missing - (COUNTED[need.type](day, need) ? 0 : 1))
  }

  /* The earliest day number on which every need of a ticket can be met. */
  function expectedDay(state, ticketId) {
    const waits = progress(state, ticketId).map((need) => daysLeft(state, need))
    return dayNumber(state) + Math.max(...waits)
  }

  /* The ticket the home card works towards: the one that can be won first, in the order of the trip if several can. */
  const goalTicket = (state) => TICKETS.filter((t) => !t.hidden && !state.tickets[t.id])
    .map((ticket) => ({ ticket, day: expectedDay(state, ticket.id) }))
    .reduce((best, next) => (!best || next.day < best.day ? next : best), null)?.ticket || null

  /* ---- Test mode only ---- */
  const LAST_DAY = 100
  const fillToday = (state) => withToday(state, { ...today(state), checks: ITEMS.map((i) => i.id) })
  /* Every recorded day gets its photo, without a picture behind it. */
  const fillPhotos = (state) => ({ ...state, days: Object.fromEntries(Object.entries(state.days).map(([key, day]) => [key, { ...day, photo: true }])) })
  const until = (map, date, dateOf) => Object.fromEntries(Object.entries(map).filter((entry) => dateOf(entry) <= date))

  /* Moves to a day of the trip. Forward: the days passed are completed (fill) or left as they are.
     Back: whatever happened after that day is undone. */
  function goToDay(state, number, fill) {
    if (!Number.isFinite(number)) return state
    const date = shiftDate(state.start, Math.min(LAST_DAY, Math.max(1, Math.round(number))) - 1)
    if (date <= state.date) {
      return { ...state, date, days: until(state.days, date, ([key]) => key), tickets: until(state.tickets, date, ([, won]) => won) }
    }
    const passed = fill ? dayDiff(state.date, date) : 0
    const filled = Array.from({ length: passed }).reduce((s) => rollover(fillToday(s), shiftDate(s.date, 1)), state)
    return rollover(filled, date)
  }

  const isDate = (v) => typeof v === 'string' && DATE_PATTERN.test(v)
  const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

  function cleanDay(raw) {
    const list = isObject(raw) && Array.isArray(raw.checks) ? raw.checks : []
    return { checks: [...new Set(list)].filter(itemById), photo: isObject(raw) && raw.photo === true }
  }

  function validate(raw) {
    if (!isObject(raw) || raw.version !== VERSION || !isDate(raw.start) || !isDate(raw.date) || !isObject(raw.days)) return null
    const days = Object.entries(raw.days).filter(([k]) => isDate(k)).map(([k, d]) => [k, cleanDay(d)])
    const tickets = Object.entries(isObject(raw.tickets) ? raw.tickets : {}).filter(([id, d]) => ticketById(id) && isDate(d))
    return { version: VERSION, start: raw.start, date: raw.date, days: Object.fromEntries(days), tickets: Object.fromEntries(tickets), ...named(raw.name) }
  }

  function load(storage, date) {
    try {
      const text = storage.getItem(STORAGE_KEY)
      const state = text ? validate(JSON.parse(text)) : null
      return state ? rollover(state, date) : null
    } catch {
      return null // unreadable data is treated as "not started"
    }
  }

  function save(storage, state) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state))
      return true
    } catch {
      return false // private mode or quota: the caller tells the user
    }
  }

  return {
    STORAGE_KEY, PASS_COUNT, PHOTO_BONUS, ITEMS, TICKETS, NAME_MAX, toKey, shiftDate, create, cleanName, typedName, setName, rollover, dayOf, today,
    dayNumber, toggle, setPhoto, isPass, isPerfect, score, streak, bestStreak, progress, canClaim, claim,
    ticketById, goalTicket, claimable, isSecret, fillPhotos, expectedDay, LAST_DAY, fillToday, goToDay, validate, load, save,
  }
})
