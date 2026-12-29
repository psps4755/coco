/* Daily photos: kept on the device, or only in memory in test mode. */
(function (root, factory) {
  const api = factory()
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.Coco = { ...root.Coco, album: api }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const KEY = 'coco-10core-photo-'
  const JPEG = 'data:image/jpeg;base64,'
  const SMALL = 40000 // characters; anything below has been made small already
  const TOO_SMALL = 1000 // no real picture is this short

  /* storage(): localStorage or null. memoryOnly(): test mode. shrink(data): Promise of a smaller picture. */
  function create({ storage, memoryOnly, shrink }) {
    let photos = {} // this visit's photos, by date
    let failed = false
    let queue = Promise.resolve()

    const storedDates = (box) => Array.from({ length: box.length }, (_, i) => box.key(i))
      .filter((key) => key && key.startsWith(KEY)).map((key) => key.slice(KEY.length)).sort()

    function get(date) {
      if (photos[date]) return photos[date]
      if (memoryOnly()) return null
      try { return storage()?.getItem(KEY + date) || null } catch { return null }
    }

    function write(box, date, data) {
      try { box.setItem(KEY + date, data); return true } catch { return false }
    }

    /* A smaller copy, or null if the browser could not make a proper one (it may answer "data:," when short of memory). */
    async function smaller(picture, date) {
      try {
        const small = await shrink(picture)
        return typeof small === 'string' && small.startsWith(JPEG) && small.length > TOO_SMALL && small.length < picture.length ? small : null
      } catch (error) {
        console.warn(`${date} 사진을 줄이지 못해 그대로 둡니다:`, error)
        return null
      }
    }

    const replaced = (date, data) => photos[date] !== data // a newer photo was picked, or everything was cleared

    /* The device keeps about 5 MB per site, so older photos give way, smaller but still there, until attempt() works. */
    async function makeRoom(box, date, attempt, isStale) {
      for (const old of storedDates(box).filter((d) => d !== date)) {
        const picture = box.getItem(KEY + old)
        if (!picture || picture.length <= SMALL) continue
        const small = await smaller(picture, old)
        if (isStale()) return true
        if (!small || box.getItem(KEY + old) !== picture) continue
        write(box, old, small)
        if (attempt()) return true
      }
      return false
    }

    async function store(date, data) {
      if (replaced(date, data)) return true
      const box = storage()
      const attempt = () => write(box, date, data)
      const saved = Boolean(box) && (attempt() || await makeRoom(box, date, attempt, () => replaced(date, data)))
      failed = failed || !saved
      return saved
    }

    /* Resolves to false if the photo could not be stored and only lives until the page closes. One save at a time. */
    function keep(date, data) {
      photos = { ...photos, [date]: data }
      if (memoryOnly()) return Promise.resolve(true)
      const saving = queue.then(() => store(date, data)).catch((error) => {
        console.error('사진 저장 실패:', error)
        failed = true
        return false
      })
      queue = saving
      return saving
    }

    /* Makes room for something else: attempt() is repeated until it works. Resolves to whether it did. */
    function squeeze(attempt) {
      const trying = queue.then(() => {
        const box = memoryOnly() ? null : storage()
        return Boolean(box) && makeRoom(box, null, attempt, () => false)
      }).catch((error) => {
        console.error('저장 공간을 만들지 못했습니다:', error)
        return false
      })
      queue = trying
      return trying
    }

    /* Empties the stored photos for something that replaces them, and puts them back if attempt() still fails.
       They are overwritten, not removed: a device that refuses every write then keeps them. */
    function giveWay(attempt) {
      const box = memoryOnly() ? null : storage()
      if (!box) return false
      const before = storedDates(box).map((date) => [date, box.getItem(KEY + date)])
      before.forEach(([date]) => write(box, date, ''))
      if (attempt()) return true
      before.forEach(([date, data]) => write(box, date, data))
      return false
    }

    const only = (test) => { photos = Object.fromEntries(Object.entries(photos).filter(([date]) => test(date))) }
    const dateOf = (key) => (key && key.startsWith(KEY) ? key.slice(KEY.length) : null)

    /* Every photo on this device, by date. */
    function all() {
      const box = memoryOnly() ? null : storage()
      const stored = box ? storedDates(box).map((date) => [date, box.getItem(KEY + date)]) : []
      return { ...Object.fromEntries(stored.filter(([, data]) => data)), ...photos }
    }

    /* Replaces every photo. Resolves to the number that found no room. */
    async function restore(next) {
      clear()
      let missing = 0
      for (const date of Object.keys(next).sort()) if (!await keep(date, next[date])) missing += 1
      return missing
    }

    function clear() {
      photos = {}
      failed = false
      const box = memoryOnly() ? null : storage()
      if (box) storedDates(box).forEach((date) => box.removeItem(KEY + date))
    }

    return {
      get, keep, all, restore, clear, squeeze, giveWay, dateOf, unsaved: () => failed,
      forget: (date) => only((d) => d !== date), forgetAfter: (date) => only((d) => d <= date),
    }
  }

  return { create }
})
