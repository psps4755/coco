/* A boarding pass with its Coco on board: won (in colour, stamped) or still waiting (a shadow with eyes). */
(function (root) {
  const { store, fur, coco, paint: helpers, ink, views } = root.Coco
  const W = 366
  const H = 226
  const TEAR = 276
  const MARGIN = 24 // room for the shadow around the paper
  const SPOT = { x: 211, y: H + 6, scale: 0.183 } // where Coco stands
  const PORTRAIT = 200 // side of the pictures in img/, made with coco-concept/cities/portraits.html at the same scale
  const SANS = '"Avenir Next", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'
  const SERIF = 'Didot, "Bodoni 72", "Playfair Display", Georgia, serif'
  const RED = '#b5443c'
  const PAPER = { won: '#fdfbf6', left: '#f1f4f8' }

  /* space is drawn letter by letter: older Safari has no letterSpacing. fit: the widest the text may be. */
  function text(ctx, value, x, y, { size = 12, weight = 600, color = '#0b1734', font = SANS, align = 'left', space = 0, fit = 0 } = {}) {
    const set = (px) => { ctx.font = `${weight} ${px}px ${font}` }
    const widthNow = () => ctx.measureText(value).width + space * Math.max(0, value.length - 1)
    set(size)
    if (fit && widthNow() > fit) set(size * fit / widthNow())
    ctx.fillStyle = color
    if (!space) { ctx.textAlign = align; ctx.fillText(value, x, y); return }
    ctx.textAlign = 'left'
    const start = align === 'center' ? x - widthNow() / 2 : x
    ;[...value].reduce((at, letter) => { ctx.fillText(letter, at, y); return at + ctx.measureText(letter).width + space }, start)
  }

  /* Rounded paper with a bite above and below the tear line. */
  function outline() {
    const [r, bite] = [22, 8]
    const p = new Path2D()
    p.moveTo(r, 0)
    p.lineTo(TEAR - bite, 0); p.arc(TEAR, 0, bite, Math.PI, 0, true); p.lineTo(W - r, 0)
    p.arcTo(W, 0, W, r, r); p.lineTo(W, H - r); p.arcTo(W, H, W - r, H, r)
    p.lineTo(TEAR + bite, H); p.arc(TEAR, H, bite, 0, Math.PI, true); p.lineTo(r, H)
    p.arcTo(0, H, 0, H - r, r); p.lineTo(0, r); p.arcTo(0, 0, r, 0, r)
    p.closePath()
    return p
  }

  function plane(ctx, x, y, size, angle, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(size / 24, size / 24)
    ctx.fillStyle = color
    ctx.fill(new Path2D('M12,0 C12,-1.4 9,-1.7 6,-1.7 L1.5,-1.7 L-4,-10 L-6.6,-10 L-3.4,-1.7 L-8,-1.5 L-10,-4.4 L-12,-4.4 L-10.8,0 L-12,4.4 L-10,4.4 L-8,1.5 L-3.4,1.7 L-6.6,10 L-4,10 L1.5,1.7 L6,1.7 C9,1.7 12,1.4 12,0 Z'))
    ctx.restore()
  }

  function tearLine(ctx, color) {
    ctx.save()
    ctx.setLineDash([3.5, 4])
    ctx.strokeStyle = color
    ctx.lineWidth = 1.1
    ctx.beginPath()
    ctx.moveTo(TEAR, 13)
    ctx.lineTo(TEAR, H - 13)
    ctx.stroke()
    ctx.restore()
  }

  function barcode(ctx, x, y, w, h, color) {
    ctx.fillStyle = color
    for (let i = 0, at = x; at < x + w - 1; i += 1) {
      const bar = [1.1, 2.3, 1.1, 3.1, 1.6][(i * 7 + (i % 3)) % 5]
      ctx.fillRect(at, y, Math.min(bar, x + w - at), h)
      at += bar + [1.2, 1.9, 1.1][(i * 5) % 3]
    }
  }

  /* The postmark, centred on (x, y). */
  function stamp(ctx, city, x, y) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.24)
    ctx.globalAlpha = 0.86
    ctx.strokeStyle = RED
    ;[[27, 1.5], [18.5, 0.8]].forEach(([r, w]) => { ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, fur.TAU); ctx.stroke() })
    ctx.lineWidth = 1.1
    ;[-10, -3.5, 3, 9.5].forEach((dy) => {
      ctx.beginPath()
      ctx.moveTo(29, dy)
      ctx.bezierCurveTo(36, dy - 4, 41, dy + 4, 48, dy)
      ctx.stroke()
    })
    const around = (word, step) => [...word].forEach((letter, i) => {
      ctx.save()
      ctx.rotate(step * (i - (word.length - 1) / 2))
      text(ctx, letter, 0, step > 0 ? -20.2 : 25.6, { size: 7.2, weight: 700, color: RED, align: 'center' })
      ctx.restore()
    })
    around(city, Math.min(0.32, 2.5 / city.length))
    around('ARRIVED', -0.27)
    plane(ctx, 0, 0, 21, -Math.PI / 4, RED)
    ctx.restore()
  }
  const STAMP = { x: 236, y: 43 }

  function paper(ctx, shape, color) {
    ctx.save()
    ctx.shadowColor = 'rgba(20,40,90,.13)'
    ctx.shadowBlur = 40
    ctx.shadowOffsetY = 16
    ctx.fillStyle = color
    ctx.fill(shape)
    ctx.restore()
  }

  function band(ctx, color) {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 27, H)
    ctx.fillRect(TEAR, 0, W - TEAR, 31)
    ctx.save()
    ctx.translate(17.5, H / 2 + 6)
    ctx.rotate(-Math.PI / 2)
    text(ctx, 'BOARDING PASS', 0, 0, { size: 10.5, weight: 500, color: '#fff', align: 'center', space: 2.2 })
    ctx.restore()
    plane(ctx, 13.5, H - 22, 15, -Math.PI / 2, '#fff')
  }

  const SECRET = '???'

  function stub(ctx, { ticket, met, ready, secret, number }, colors) {
    const x = TEAR + 21
    const fit = W - x - 14
    text(ctx, secret ? '히든' : ticket.name, TEAR + 15, 20.5, { size: 12.5, color: '#fff', fit: 45 })
    plane(ctx, W - 19, 16, 14, 0, '#fff')
    text(ctx, secret ? SECRET : ticket.code, x - 1, 63, { size: 27, weight: 700, color: colors.ink, fit })
    text(ctx, met ? ticket.coco : '누굴까요?', x, 81, { size: 12, color: met ? RED : colors.muted, fit })
    text(ctx, met ? '달성' : ready ? '조건 달성' : secret ? '도착지' : '예상', x, 146, { size: 10.5, weight: 500, color: colors.muted })
    text(ctx, ready ? '받을 차례' : secret ? '비밀' : `${number}일차`, x, 163, { size: 16, weight: 700, color: ready ? '#0b1734' : colors.ink, fit })
    barcode(ctx, x, 175, W - x - 17, 31, met ? colors.ink : '#c9d0dc')
  }

  function headline(ctx, { ticket, met, secret }, colors) {
    const code = secret ? SECRET : ticket.code
    text(ctx, secret ? SECRET : ticket.city, 40, 50, { size: 37, weight: 400, font: SERIF, color: colors.ink, space: 0.5, fit: 118 })
    text(ctx, secret ? 'HIDDEN' : ticket.country, 42, 67, { size: 10.5, color: met ? RED : colors.muted, space: 2.4 })
    text(ctx, ticket.from, 41, 101, { size: 18.5, weight: 700, color: colors.ink })
    const next = 41 + ctx.measureText(ticket.from).width
    plane(ctx, next + 12, 94.5, 14, 0, met ? RED : colors.muted)
    text(ctx, code, next + 24, 101, { size: 18.5, weight: 700, color: colors.ink })
  }

  function facts(ctx, info, colors) {
    ;[['탑승객', info.passenger], ['좌석', '10A'], ['날짜', info.date], ['게이트', '10']].forEach(([name, value], i) => {
      const [x, y] = [[42, 145], [100, 145], [42, 184], [100, 184]][i]
      text(ctx, name, x, y, { size: 10.5, weight: 500, color: colors.muted })
      text(ctx, value, x, y + 15.5, { size: 13.5, color: colors.ink, fit: 53 })
    })
  }

  const BAR = 92
  function progress(ctx, needs) {
    needs.forEach(({ name, now, goal }, i) => {
      const y = 148 + i * 34
      text(ctx, `${now} / ${goal}`, 42 + BAR, y, { size: 11.5, align: 'right' })
      const taken = ctx.measureText(`${now} / ${goal}`).width
      text(ctx, name, 42, y, { size: 11.5, weight: 500, color: '#5d6679', fit: BAR - taken - 5 })
      helpers.box(ctx, { x: 42, y: y + 7, w: BAR, h: 7 }, 3.5, '#dde4ed')
      if (now) helpers.box(ctx, { x: 42, y: y + 7, w: Math.max(7, (BAR * now) / goal), h: 7 }, 3.5, '#0b1734')
    })
  }

  /* What a hidden ticket says instead of its conditions. */
  function hint(ctx, lines) {
    text(ctx, '힌트', 42, 145, { size: 10.5, weight: 500, color: '#6c7689' })
    lines.forEach((line, i) => text(ctx, line, 42, 163 + i * 17, { size: 13, color: '#0b1734', fit: 100 }))
  }

  function scenery(ctx, id) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(27, 0, TEAR - 27, H)
    ctx.clip()
    const sky = ctx.createRadialGradient(188, 150, 10, 188, 150, 108)
    sky.addColorStop(0, 'rgba(150,178,214,.42)')
    sky.addColorStop(1, 'rgba(150,178,214,0)')
    ctx.fillStyle = sky
    ctx.fillRect(27, 0, TEAR - 27, H)
    views[id](ctx)
    // Keeps the words on the left readable where the view runs underneath them.
    const fade = PAPER.won.replace('#', '').match(/../g).map((c) => parseInt(c, 16)).join(',')
    ctx.fillStyle = ink.gradient(ctx, 112, 0, 150, 0, [[0, `rgba(${fade},1)`], [1, `rgba(${fade},0)`]])
    ctx.fillRect(27, 0, 123, H)
    ctx.restore()
  }

  /* What a pass says about one ticket right now. */
  function describe(state, ticket) {
    const won = state.tickets[ticket.id]
    const [, month, day] = (won || state.date).split('-').map(Number)
    return {
      ticket, passenger: state.name || '나와 코코', met: Boolean(won), ready: store.canClaim(state, ticket.id), secret: store.isSecret(state, ticket), date: `${month}월 ${day}일`,
      number: won ? store.dayNumber(state, won) : store.expectedDay(state, ticket.id), needs: store.progress(state, ticket.id),
    }
  }

  const size = (pixels, margin = MARGIN) => ({ width: Math.ceil((W + margin * 2) * pixels), height: Math.ceil((H + margin * 2) * pixels) })

  /* drawCoco(ctx) puts Coco on the pass. The canvas must have the size from size(). */
  function paint(canvas, info, { pixels, drawCoco, stamped = true, margin = MARGIN }) {
    const ctx = canvas.getContext('2d')
    const shape = outline()
    const colors = info.met ? { ink: '#22355a', muted: '#6c7282' } : { ink: '#6f7a8d', muted: '#6c7689' }
    const color = info.met ? PAPER.won : PAPER.left
    ctx.setTransform(pixels, 0, 0, pixels, 0, 0)
    ctx.translate(margin, margin)
    paper(ctx, shape, color)
    ctx.save()
    ctx.clip(shape)
    if (info.met) scenery(ctx, info.ticket.id)
    if (drawCoco) drawCoco(ctx)
    band(ctx, info.met ? info.ticket.color : info.secret ? '#676d92' : '#8d99ac')
    ctx.restore()
    stub(ctx, info, colors)
    headline(ctx, info, colors)
    if (info.met) facts(ctx, info, colors)
    else if (info.secret) hint(ctx, info.ticket.hint)
    else progress(ctx, info.needs)
    tearLine(ctx, info.met ? '#aab2c0' : '#c3cddb')
    if (info.met && stamped) stamp(ctx, info.ticket.city, STAMP.x, STAMP.y)
    return canvas
  }

  const drawPicture = (image) => (ctx) => ctx.drawImage(image, SPOT.x - PORTRAIT / 2, SPOT.y - PORTRAIT + 4, PORTRAIT, PORTRAIT)

  const pictureOf = (id, met) => `img/${met ? 'coco' : 'shadow'}-${id}.webp`

  /* Has both pictures of a ticket in the browser's cache before the moment it is won. */
  const preload = (id) => [true, false].forEach((met) => helpers.loadImage(pictureOf(id, met))
    .catch((error) => console.warn(`${id} 그림을 미리 받지 못했습니다:`, error)))

  /* A pass for the page: { canvas, painted }. It is painted as soon as its picture of Coco has loaded; painted resolves then. */
  function element(info, { pixels, stamped }) {
    const canvas = Object.assign(document.createElement('canvas'), size(pixels))
    const painted = helpers.loadImage(pictureOf(info.ticket.id, info.met))
      .then(drawPicture, (error) => { console.error(`${info.ticket.id} 코코 그림을 열지 못했습니다:`, error) })
      .then((drawCoco) => paint(canvas, info, { pixels, drawCoco, stamped }))
      .catch((error) => console.error(`${info.ticket.id} 티켓을 그리지 못했습니다:`, error))
    return { canvas, painted }
  }

  /* Coco in person instead of a picture, for the ticket to share. */
  const live = (look, pixels) => (ctx) => coco.drawCoco(ctx, look, {
    ...SPOT, squash: 0, tilt: 0, armL: 1, armR: 1, smile: 0, blink: 0, gazeX: 0, gazeY: 0, talk: 0, browLift: 1, ...coco.crownFor(0),
  }, pixels)

  /* Only the postmark, on a small canvas of 100 x 80 with the stamp's middle at (40, 40). */
  function mark(city, pixels) {
    const canvas = fur.makeCanvas(100 * pixels, 80 * pixels)
    const ctx = canvas.getContext('2d')
    ctx.scale(pixels, pixels)
    stamp(ctx, city, 40, 40)
    return canvas
  }

  root.Coco = { ...root.Coco, pass: { W, H, MARGIN, size, describe, paint, element, preload, live, mark } }
})(window)
