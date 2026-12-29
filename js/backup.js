/* The backup file: every record, ticket and photo in one piece of text, and the checks before one is trusted. */
(function (root, factory) {
  const node = typeof module !== 'undefined' && module.exports
  const api = factory(node ? require('./store.js') : root.Coco.store)
  if (node) module.exports = api
  else root.Coco = { ...root.Coco, backup: api }
})(typeof window !== 'undefined' ? window : globalThis, function (store) {
  const APP = 'coco-10core'
  const VERSION = 1
  const DATE = /^\d{4}-\d{2}-\d{2}$/
  const MAX_PHOTO = 2e6 // characters; the app's own are far smaller, and a phone could not keep more
  const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/

  const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)
  const refused = (reason) => ({ ok: false, reason })

  /* photos: { date: picture }. test: made in test mode, where days can be skipped. */
  const pack = (state, photos, { saved, test }) => JSON.stringify({ app: APP, version: VERSION, saved, test, state, photos })

  function parse(text) {
    try { return JSON.parse(text) } catch { return null }
  }

  /* Only pictures, and only for days that say they have one. */
  const cleanPhotos = (raw, days) => Object.fromEntries(Object.entries(isObject(raw) ? raw : {})
    .filter(([date, data]) => days[date]?.photo && typeof data === 'string' && data.length <= MAX_PHOTO && PHOTO.test(data)))

  /* Returns { ok, state, photos, saved }, or { ok: false, reason: 'damaged' | 'newer' | 'test' }. */
  function read(text, { today, test }) {
    const raw = parse(text)
    if (!isObject(raw) || raw.app !== APP) return refused('damaged')
    if (Number(raw.version) > VERSION) return refused('newer')
    if (raw.version !== VERSION) return refused('damaged')
    const state = store.validate(raw.state)
    if (!state) return refused('damaged')
    if (raw.test === true && !test) return refused('test')
    return {
      ok: true,
      state: test ? state : store.rollover(state, today), // test mode has its own calendar
      photos: cleanPhotos(raw.photos, state.days),
      saved: typeof raw.saved === 'string' && DATE.test(raw.saved) ? raw.saved : null,
    }
  }

  /* day counts from the start of the trip, also when nothing was recorded; recorded counts what is really there. */
  const summary = (state, photos) => ({
    day: store.dayNumber(state),
    recorded: Object.values(state.days).filter((day) => day.checks.length || day.photo).length,
    tickets: Object.keys(state.tickets).length,
    photos: Object.keys(photos).length,
  })

  /* The number of days on which `mine` has something that `other` lacks. */
  const daysOnlyIn = (mine, other) => Object.entries(mine.days).filter(([date, day]) => {
    const there = other.days[date] || { checks: [], photo: false }
    return (day.photo && !there.photo) || day.checks.some((id) => !there.checks.includes(id))
  }).length

  return { pack, read, summary, daysOnlyIn }
})
