/* Phones fill the screen; wider windows show the 402 x 874 design inside a phone frame. */
(function (root) {
  const PHONE_MAX_WIDTH = 600
  const MIN_HEIGHT = 740
  const HEIGHT = 874
  const FRAME = 9

  function safeTop() {
    const probe = document.createElement('div')
    probe.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'
    document.body.append(probe)
    const { height } = probe.getBoundingClientRect()
    probe.remove()
    return height
  }

  function fit(device, stageEl, base) {
    const { clientWidth: w, clientHeight: h } = document.documentElement // innerWidth can include overflow on phones
    const framed = w > PHONE_MAX_WIDTH
    const outer = { w: base + FRAME * 2, h: HEIGHT + FRAME * 2 }
    const scale = framed ? Math.min(1.15, (h - 32) / outer.h) : Math.min(w / base, h / MIN_HEIGHT)
    const width = framed ? base : w / scale
    const height = framed ? HEIGHT : h / scale
    document.documentElement.classList.toggle('framed', framed)
    const shift = framed ? 0 : Math.min(0, -44 + safeTop() / scale - Math.max(0, 830 - height) * 0.12)
    const drop = framed ? 0 : Math.max(0, 830 - height) * 0.64 // keeps the bubble off the score on short screens
    stageEl.style.cssText = `--w:${width}px;--h:${height}px;--shift:${shift}px;--drop:${drop}px`
    const left = framed ? (w - outer.w * scale) / 2 : 0
    const top = framed ? (h - outer.h * scale) / 2 : 0
    device.style.transform = `translate(${left}px,${top}px) scale(${scale})`
    return { width, height, scale, px: scale * (window.devicePixelRatio || 1) }
  }

  /* Pointer (or keyboard focus) position in design coordinates. */
  function pointOf(event, stageEl, scale) {
    const box = stageEl.getBoundingClientRect()
    const keyboard = event.detail === 0 && !event.clientX
    const at = event.currentTarget.getBoundingClientRect()
    const x = keyboard ? at.left + at.width / 2 : event.clientX
    const y = keyboard ? at.top + at.height / 2 : event.clientY
    return { x: (x - box.left) / scale, y: (y - box.top) / scale }
  }

  root.Coco = { ...root.Coco, layout: { fit, pointOf } }
})(window)
