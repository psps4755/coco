/* The file a person sends to the one who gathers everybody's records: name, days and tickets, never a photo. */
(function (root, factory) {
  const node = typeof module !== 'undefined' && module.exports
  const api = factory(node ? require('./store.js') : root.Coco.store)
  if (node) module.exports = api
  else root.Coco = { ...root.Coco, records: api }
})(typeof window !== 'undefined' ? window : globalThis, function (store) {
  const KIND = 'coco-10core-records' // not the backup's, so that neither is taken for the other
  const VERSION = 1

  /* test: made in test mode, so it should not be counted. */
  const pack = (state, { exported, test }) => JSON.stringify({
    app: KIND, version: VERSION, exported, test, name: state.name || '', start: state.start,
    days: Object.keys(state.days).sort().map((date) => ({ date, checks: [...state.days[date].checks], score: store.score(state.days[date]) })),
    tickets: { ...state.tickets },
  }, null, 1)

  const fileName = (name, date) => {
    const plain = String(name || '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '')
    return `10core-${plain || '이름없음'}-${date}.txt`
  }

  return { pack, fileName }
})
