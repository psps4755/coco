/* Turns a day's photo and score into a shareable postcard, plus the photo loading it needs. */
(function (root) {
  const { store, pages, wardrobe, paint } = root.Coco
  const { INK, MUTED, text } = paint
  const MAX_PHOTO = 1200
  const SMALL_PHOTO = 320 // what an old photo becomes when the device runs out of room
  const PICTURE = { x: 18, y: 100, w: 366, h: 268 }
  const CARD = { x: 18, y: 380, w: 366, h: 138 }

  /* Shrinks a picked file to a JPEG data URL small enough to keep on the device. */
  async function readPhoto(file) {
    if (file.type && !file.type.startsWith('image/')) throw new Error('이미지 파일이 아닙니다')
    const url = URL.createObjectURL(file)
    try {
      return paint.resized(await paint.loadImage(url), MAX_PHOTO, 0.8)
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  async function shrinkPhoto(data) {
    const small = paint.resized(await paint.loadImage(data), SMALL_PHOTO, 0.75)
    await paint.loadImage(small) // proves the copy can be opened before it replaces anything
    return small
  }

  function drawItems(ctx, day) {
    const names = store.ITEMS.filter((i) => day.checks.includes(i.id)).map((i) => i.name)
    const half = names.length > 5 ? Math.ceil(names.length / 2) : names.length
    ;[names.slice(0, half), names.slice(half)].forEach((row, i) => text(ctx, row.join('  '), CARD.x + 20, CARD.y + 102 + i * 18, 11.5, 500, MUTED))
  }

  function drawCard(ctx, day) {
    paint.whiteCard(ctx, CARD)
    text(ctx, '오늘의 10코어', CARD.x + 20, CARD.y + 31, 15, 500, MUTED)
    const width = text(ctx, String(day.checks.length), CARD.x + 19, CARD.y + 78, 47, 600)
    text(ctx, '/ 10 완료', CARD.x + 26 + width, CARD.y + 76, 15, 500, MUTED)
    text(ctx, `${store.score(day)}점`, CARD.x + CARD.w - 20, CARD.y + 77, 30, 600, INK, 'right')
    drawItems(ctx, day)
  }

  /* Returns a Promise<Blob> of the finished card for one day. */
  async function render(state, date, photo, { lookOf, city }) {
    const image = photo ? await paint.loadImage(photo) : null
    const trips = store.TICKETS.filter((t) => state.tickets[t.id] === date)
    const trip = city ? store.ticketById(city) : trips[trips.length - 1]
    const look = await lookOf(trip ? trip.id : wardrobe.PLAIN)
    const day = store.dayOf(state, date)
    const count = day.checks.length
    const { canvas, ctx } = paint.sheet('#fafafa')
    text(ctx, `${store.dayNumber(state, date)}일차`, 19, 58, 41, 700)
    text(ctx, `${pages.shortDate(date)}${trip ? `, ${trip.name} First Ticket 획득` : ''}`, 20, 84, 15, 500, MUTED)
    if (image) paint.picture(ctx, image, PICTURE, 35)
    else paint.box(ctx, PICTURE, 35, '#d8eefe')
    paint.character(ctx, look, {
      ...(image ? { x: 290, y: 446, scale: 0.25, tilt: 4 } : { x: 201, y: 520, scale: 0.4, tilt: -4 }),
      count, joyful: count >= store.PASS_COUNT, hideBelow: CARD.y + 50, // the rest stays hidden behind the card
    })
    drawCard(ctx, day)
    return paint.toJpeg(canvas).finally(() => paint.release([canvas]))
  }

  root.Coco = { ...root.Coco, postcard: { readPhoto, shrinkPhoto, render } }
})(window)
