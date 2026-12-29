/* The moment a ticket is won: its shadow turns to colour and the postmark lands. Also the picture of the ticket to share. */
(function (root) {
  const { pass, paint, sharing, ui } = root.Coco
  const { $, el } = ui
  const PIXELS = 3
  const PATIENCE = 1000 // how long the ticket waits for its pictures
  const PICTURE = { height: 372, top: 120, papers: { korea: '#d8eefe', japan: '#fde4e4', asia: '#dcfae7', far: '#eae1fe', hidden: '#fff0cc' } }

  /* Returns a Promise<Blob>: the pass with one line about when it was won. */
  async function picture(info, look) {
    const { ticket, number } = info
    const { canvas, ctx } = paint.sheet(PICTURE.papers[ticket.region], PICTURE.height)
    const own = document.createElement('canvas')
    try {
      paint.text(ctx, `${ticket.name} 도착!`, 18, 66, 44, 700)
      paint.text(ctx, `${number}일차에 ${ticket.coco}를 만났어요`, 20, 95, 16, 500)
      Object.assign(own, pass.size(paint.SCALE))
      pass.paint(own, info, { pixels: paint.SCALE, drawCoco: pass.live(look, paint.SCALE) })
      ctx.drawImage(own, 18 - pass.MARGIN, PICTURE.top - pass.MARGIN, pass.W + pass.MARGIN * 2, pass.H + pass.MARGIN * 2)
      return await paint.toJpeg(canvas)
    } finally {
      paint.release([own, canvas])
    }
  }

  /* deps: getState, look(id) */
  function create({ getState, look }) {
    const share = sharing.create('ticket-share', { label: '티켓 공유하기', failed: '사진을 저장하지 못했어요. 화면을 캡처해 주세요.' })
    let latest = 0

    async function prepare(info, request) {
      try {
        const blob = await picture(info, await look(info.ticket.id))
        if (request === latest) share.set(blob, `coco-ticket-${info.ticket.id}.jpg`)
      } catch (error) {
        console.error('티켓 사진 만들기 실패:', error) // the button stays off; the ticket itself is not affected
        if (request === latest) ui.toast('티켓 사진을 만들지 못했어요. 티켓은 티켓북에 있어요.')
      }
    }

    /* The animation starts when the layers are on the page, so they go there painted. */
    async function reveal(layers, request) {
      await Promise.race([Promise.all(layers.map((l) => l.painted)), new Promise((resolve) => setTimeout(resolve, PATIENCE))])
      const canvases = layers.map((l) => l.canvas)
      if (request !== latest) { paint.release(canvases); return }
      $('pass').replaceChildren(el('div', { class: 'shaken' }, canvases))
    }

    function show(ticket) {
      latest += 1
      share.wait()
      const info = pass.describe(getState(), ticket)
      const waiting = pass.element({ ...info, met: false, ready: true, secret: ticket.hidden }, { pixels: PIXELS })
      const won = pass.element(info, { pixels: PIXELS, stamped: false })
      const mark = { canvas: pass.mark(ticket.city, PIXELS) }
      ;[[waiting, 'waiting'], [won, 'won'], [mark, 'mark']].forEach(([layer, name]) => layer.canvas.classList.add(name))
      $('board').textContent = `${ticket.coco} 만나러 가기`
      $('pass').setAttribute('aria-label', `${ticket.name} 티켓, ${info.number}일차에 달성`)
      paint.release($('pass').querySelectorAll('canvas'))
      $('pass').replaceChildren()
      reveal([waiting, won, mark], latest)
      prepare(info, latest)
    }

    return { show }
  }

  root.Coco = { ...root.Coco, ticketScene: { create } }
})(window)
