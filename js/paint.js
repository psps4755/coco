/* Drawing helpers shared by the daily card and the weekly and monthly pictures. */
(function (root) {
  const { fur, coco } = root.Coco
  const W = 402
  const H = 536
  const SCALE = 1080 / W
  const FONT = '"Avenir Next", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'
  const INK = '#0b1734'
  const MUTED = '#6c7282'

  const loadImage = (src) => new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('이미지를 열 수 없습니다'))
    image.src = src
  })

  /* Phones have little memory for canvases and free it late, so finished ones are emptied by hand. */
  const release = (canvases) => [...canvases].forEach((canvas) => { canvas.width = 0; canvas.height = 0 })

  // arcTo instead of roundRect, which older iPhones do not have.
  function rounded(ctx, { x, y, w, h }, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  function box(ctx, area, r, color) {
    ctx.fillStyle = color
    rounded(ctx, area, r)
    ctx.fill()
  }

  function text(ctx, value, x, y, size, weight, color = INK, align = 'left') {
    ctx.font = `${weight} ${size}px ${FONT}`
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(value, x, y)
    return ctx.measureText(value).width
  }

  /* Fills a rounded area with a picture, cropped to fit. */
  function picture(ctx, image, area, r) {
    const { x, y, w, h } = area
    const s = Math.max(w / image.naturalWidth, h / image.naturalHeight)
    const [iw, ih] = [image.naturalWidth * s, image.naturalHeight * s]
    ctx.save()
    rounded(ctx, area, r)
    ctx.clip()
    ctx.drawImage(image, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih)
    ctx.restore()
  }

  function whiteCard(ctx, area, r = 35) {
    ctx.save()
    ctx.shadowColor = 'rgba(20,40,90,.1)'
    ctx.shadowBlur = 22 * SCALE
    box(ctx, area, r, '#fff')
    ctx.restore()
  }

  /* Coco standing behind something: everything below `hideBelow` is cut off. */
  function character(ctx, look, { x, y, scale, tilt, count, joyful, hideBelow }) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, W, hideBelow)
    ctx.clip()
    ctx.translate(x, y)
    coco.drawCoco(ctx, look, {
      x: 0, y: 0, scale, squash: 0, tilt, armL: joyful ? 1 : 0, armR: 1, smile: joyful ? 1 : 0,
      blink: 0, gazeX: 0, gazeY: 0, talk: 0, browLift: 0, ...coco.crownFor(count),
    }, SCALE)
    ctx.restore()
  }

  function sheet(color, height = H) {
    const canvas = fur.makeCanvas(W * SCALE, height * SCALE)
    const ctx = canvas.getContext('2d')
    ctx.scale(SCALE, SCALE)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, W, height)
    return { canvas, ctx }
  }

  const toJpeg = (canvas) => new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('카드를 만들지 못했습니다'))), 'image/jpeg', 0.93)
  })

  /* A picture no longer than `max` on its longest side, as a JPEG data URL. */
  function resized(image, max, quality) {
    const ratio = Math.min(1, max / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = fur.makeCanvas(Math.max(1, image.naturalWidth * ratio), Math.max(1, image.naturalHeight * ratio))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', quality)
  }

  root.Coco = { ...root.Coco, paint: { W, H, SCALE, INK, MUTED, loadImage, release, box, text, picture, whiteCard, character, sheet, toJpeg, resized } }
})(window)
