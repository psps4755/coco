/* The weekly and monthly pictures to share. */
(function (root) {
  const { store, period, paint, wardrobe } = root.Coco
  const { W, INK, MUTED, text } = paint
  const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일']
  const LEVELS = { perfect: INK, pass: '#8fdcfb', some: '#dcf3ff', none: '#eef2f7' }
  const levelOf = (d) => (d.perfect ? 'perfect' : d.pass ? 'pass' : d.count ? 'some' : 'none')
  const CARD_X = 18
  const CARD_W = W - CARD_X * 2
  const INNER = CARD_X + 20

  const LAYOUT = {
    week: { paper: '#cfeafe', size: 54, base: 98, card: { x: CARD_X, y: 262, w: CARD_W, h: 256 }, coco: { x: 278, y: 344, scale: 0.295 } },
    month: { paper: '#e4d9fe', size: 47, base: 92, card: { x: CARD_X, y: 178, w: CARD_W, h: 340 }, coco: { x: 304, y: 237, scale: 0.225 } },
  }

  /* Photos open one at a time: thirty at once would be too much for a phone. */
  async function eachPhoto(p, photoFor, draw) {
    for (const [i, day] of p.days.entries()) {
      const source = day.status === 'played' && day.photo ? photoFor(day.key) : null
      if (!source) continue
      try {
        draw(await paint.loadImage(source), day, i)
      } catch (error) {
        console.error(`${day.key} 사진을 넣지 못했습니다:`, error)
      }
    }
  }

  function stats(ctx, p, y) {
    const facts = [[`${p.points.toLocaleString('ko-KR')}점`, '모은 점수'], [`${p.perfects}일`, '10개 모두 한 날'], [`${p.bestRun}일`, '최고 연속 달성']]
    facts.forEach(([value, name], i) => {
      const x = INNER + [0, 124, 238][i]
      text(ctx, value, x, y, 22, 600)
      text(ctx, name, x, y + 18, 12, 500, MUTED)
    })
  }

  async function drawWeek(ctx, p, photoFor) {
    const { card } = LAYOUT.week
    const [w, h] = [40, 108]
    const step = (card.w - 40 - w) / 6
    const slot = (i) => ({ x: INNER + step * i, y: card.y + 20, w, h })
    p.days.forEach((d, i) => {
      const area = slot(i)
      paint.box(ctx, area, 15, d.status === 'played' ? LEVELS.none : '#f7f9fb')
      if (d.count) {
        const fill = Math.max(30, h * d.count / store.ITEMS.length)
        paint.box(ctx, { ...area, y: area.y + h - fill, h: fill }, 15, LEVELS[levelOf(d)])
        text(ctx, String(d.count), area.x + w / 2, area.y + h - 11, 15, 600, d.perfect ? '#fff' : INK, 'center')
      }
      text(ctx, WEEKDAYS[i], area.x + w / 2, area.y + h + 19, 13, 600, d.status === 'played' ? INK : '#a9b0bd', 'center')
    })
    await eachPhoto(p, photoFor, (image, d, i) => {
      const area = slot(i)
      paint.picture(ctx, image, area, 15)
      paint.box(ctx, { x: area.x + 7, y: area.y + h - 26, w: 26, h: 20 }, 10, d.perfect ? INK : '#fff')
      text(ctx, String(d.count), area.x + w / 2, area.y + h - 11.5, 13, 600, d.perfect ? '#fff' : INK, 'center')
    })
    stats(ctx, p, card.y + 182)
    const top = p.items.filter((i) => i.count).slice(0, 3)
    if (top.length) text(ctx, `많이 한 코어  ${top.map((i) => `${i.name} ${i.count}회`).join(', ')}`, INNER, card.y + 233, 12.5, 500)
  }

  function legend(ctx, y) {
    [['perfect', '10개 모두'], ['pass', `${store.PASS_COUNT}개 이상`], ['some', '1개 이상']].forEach(([level, name], i) => {
      const x = INNER + [0, 92, 184][i]
      paint.box(ctx, { x, y: y - 10, w: 12, h: 12 }, 6, LEVELS[level])
      text(ctx, name, x + 18, y, 12, 500, MUTED)
    })
  }

  async function drawMonth(ctx, p, photoFor) {
    const { card } = LAYOUT.month
    const step = (card.w - 40) / 7
    const rows = Math.ceil((p.lead + p.days.length) / 7)
    const rowH = Math.min(44, 214 / rows)
    const size = Math.min(38, rowH - 4)
    const slot = (i) => {
      const n = p.lead + i
      return { x: INNER + step * (n % 7) + (step - size) / 2, y: card.y + 34 + rowH * Math.floor(n / 7) + (rowH - size) / 2, w: size, h: size }
    }
    const label = (area, d, color) => text(ctx, String(d.date), area.x + size / 2, area.y + size / 2 + 4.6, 13, 600, color, 'center')
    WEEKDAYS.forEach((name, i) => text(ctx, name, INNER + step * (i + 0.5), card.y + 27, 12, 500, MUTED, 'center'))
    p.days.forEach((d, i) => {
      const area = slot(i)
      if (d.status === 'played') paint.box(ctx, area, size / 2, LEVELS[levelOf(d)])
      label(area, d, d.status !== 'played' ? '#b4bac6' : d.perfect ? '#fff' : INK)
    })
    await eachPhoto(p, photoFor, (image, d, i) => {
      const area = slot(i)
      paint.box(ctx, area, size / 2, LEVELS[levelOf(d)])
      paint.picture(ctx, image, { x: area.x + 2.5, y: area.y + 2.5, w: size - 5, h: size - 5 }, (size - 5) / 2)
    })
    stats(ctx, p, card.y + 280)
    legend(ctx, card.y + 324)
  }

  /* Returns a Promise<Blob> of the finished picture. */
  async function render(state, p, { lookOf, photoFor }) {
    const { paper, size, base, card, coco } = LAYOUT[p.kind]
    const look = await lookOf(period.cityOf(state, p) || wardrobe.PLAIN)
    const { canvas, ctx } = paint.sheet(paper)
    text(ctx, p.title, 20, 42, 16, 600)
    text(ctx, period.headline(p), 18, base, size, 700)
    text(ctx, period.praise(p), 20, base + 29, 15.5, 500)
    paint.character(ctx, look, {
      ...coco, tilt: 4, count: p.played ? Math.round(p.checks / p.played) : 0, joyful: p.passes > 0 && p.passes * 2 >= p.played, hideBelow: card.y + 20,
    })
    paint.whiteCard(ctx, card)
    await (p.kind === 'month' ? drawMonth : drawWeek)(ctx, p, photoFor)
    return paint.toJpeg(canvas).finally(() => paint.release([canvas]))
  }

  root.Coco = { ...root.Coco, recap: { render, levelOf, WEEKDAYS } }
})(window)
