/* Draws Coco for a given pose. All motion lives in the pose; this file is pure drawing. */
(function (root) {
  const { draw, random, lerp, clamp, smooth, mix, rgb, TAU } = root.Coco.fur

  const RAISED = 29
  const ARM_SIZE = 1.1
  const LOWERED = 154
  const UPPER_PIVOT = -270
  const EYES = [
    { side: -1, x: -127, y: -480, rx: 76, ry: 62, tilt: -0.1, pupilX: -99, pupilY: -478 },
    { side: 1, x: 124, y: -480, rx: 74, ry: 62, tilt: 0.1, pupilX: 103, pupilY: -477 },
  ]

  const lidHairs = (() => {
    const rand = random(97)
    return Array.from({ length: 150 }, () => ({
      t: rand(), angle: (rand() - 0.5) * 1.5, len: 4 + rand() * 9, light: 0.9 + rand() * 0.25,
    }))
  })()

  function drawArm(ctx, sprites, side, raise, tilt, hold) {
    // An arm on the side Coco leans towards opens wider, so it never hides behind him.
    const angle = lerp(LOWERED, RAISED - side * tilt * 0.35, raise)
    ctx.save()
    ctx.scale(side, 1)
    ctx.translate(lerp(222, 246, clamp(raise)), lerp(-392, -318, clamp(raise)))
    ctx.rotate((angle * Math.PI) / 180)
    ctx.scale(ARM_SIZE, ARM_SIZE)
    draw(ctx, sprites.arm)
    ctx.globalAlpha = smooth(0.35, 0.75, raise)
    if (ctx.globalAlpha > 0) {
      draw(ctx, sprites.pads)
      ctx.translate(0, -168)
      ctx.rotate((-angle * Math.PI) / 180) // whatever the paw holds stays upright
      if (hold) hold(ctx)
    }
    ctx.restore()
  }

  const LEAF_COUNT = 10
  const FILL_ORDER = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9] // leaves open from the middle outwards
  const CROWN_Y = -688

  function drawLeaf(ctx, sprite, angle, size) {
    if (size < 0.02) return
    ctx.save()
    ctx.translate(0, CROWN_Y)
    ctx.rotate((angle * Math.PI) / 180)
    ctx.scale(size, size)
    draw(ctx, sprite)
    ctx.restore()
  }

  /* Two sprout leaves in the morning; one more leaf for every finished item. */
  function drawCrown(ctx, sprites, pose) {
    pose.leaves.forEach((grow, i) => {
      const slot = FILL_ORDER[i]
      drawLeaf(ctx, slot % 2 ? sprites.leaf : sprites.leafLit, -98 + (196 * slot) / (LEAF_COUNT - 1), grow * 0.92)
    })
    const sprout = 1 - clamp(pose.bloom)
    drawLeaf(ctx, sprites.leaf, -48, sprout * 0.78)
    drawLeaf(ctx, sprites.leafLit, 36, sprout * 0.95)
  }

  function drawFlower(ctx, sprites, bloom) {
    if (bloom < 0.02) return
    ctx.save()
    ctx.translate(0, CROWN_Y - 22)
    ctx.rotate((1 - bloom) * -1.2)
    ctx.scale(bloom * 0.8, bloom * 0.8)
    for (let i = 0; i < 7; i += 1) {
      ctx.rotate(TAU / 7)
      draw(ctx, sprites.petal)
    }
    draw(ctx, sprites.heart)
    ctx.restore()
  }

  const crownFor = (count) => ({
    leaves: Array.from({ length: LEAF_COUNT }, (_, i) => (i < count ? 1 : 0)), bloom: count >= LEAF_COUNT ? 1 : 0,
  })

  const mirrored = (ctx, side, fn) => {
    ctx.save()
    ctx.scale(-side, 1)
    fn()
    ctx.restore()
  }

  /* Fur closing over the eye from below (smiling cheeks) or above (blink). */
  function drawLid(ctx, sprites, eye, outer, inner, { fromTop = false, hairy = false } = {}) {
    const reach = 92
    const at = (t) => {
      const x = eye.x + lerp(-reach, reach, t)
      const inwards = eye.side < 0 ? t : 1 - t
      return [x, eye.y + lerp(outer, inner, inwards) - Math.sin(t * Math.PI) * 6]
    }
    const [x0, y0] = at(0)
    const [x1, y1] = at(1)
    const far = fromTop ? -110 : 110
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    for (let i = 1; i <= 10; i += 1) ctx.lineTo(...at(i / 10))
    ctx.lineTo(x1, eye.y + far)
    ctx.lineTo(x0, eye.y + far)
    ctx.closePath()
    ctx.clip()
    draw(ctx, sprites.body)
    if (sprites.overLid) sprites.overLid(ctx, sprites)
    ctx.restore()
    if (!hairy) return
    ctx.lineWidth = 1.4
    ctx.lineCap = 'round'
    lidHairs.forEach((hair) => {
      const [x, y] = at(hair.t)
      const dx = (x - eye.x) / (eye.rx + 6)
      if (Math.abs(dx) > 1) return
      const edge = Math.sqrt(1 - dx * dx) * eye.ry
      if (Math.abs(y - eye.y) > edge) return
      const a = (fromTop ? Math.PI / 2 : -Math.PI / 2) + hair.angle
      ctx.strokeStyle = rgb(sprites.shade(x, y).map((v) => v * hair.light))
      ctx.beginPath()
      ctx.moveTo(x - Math.cos(a) * 5, y - Math.sin(a) * 5)
      ctx.lineTo(x + Math.cos(a) * hair.len * 0.7, y + Math.sin(a) * hair.len * 0.7)
      ctx.stroke()
    })
  }

  /* A soft downward curve while the eye is fully shut. */
  function drawClosedLine(ctx, sprites, eye, white, alpha) {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.save()
    ctx.clip(white)
    draw(ctx, sprites.body)
    if (sprites.overLid) sprites.overLid(ctx, sprites)
    ctx.restore()
    ctx.strokeStyle = '#4a1d0b'
    ctx.lineWidth = 9
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(eye.x - 50, eye.y + 4)
    ctx.quadraticCurveTo(eye.x, eye.y + 34, eye.x + 50, eye.y + 4)
    ctx.stroke()
    ctx.restore()
  }

  function drawEye(ctx, sprites, eye, pose) {
    const white = new Path2D()
    white.ellipse(eye.x, eye.y, eye.rx, eye.ry, eye.tilt, 0, TAU)
    ctx.save()
    ctx.shadowColor = 'rgba(120,54,16,.45)'
    ctx.shadowBlur = 5
    const fill = ctx.createRadialGradient(eye.x, eye.y - 18, 14, eye.x, eye.y, 80)
    fill.addColorStop(0, '#ffffff')
    fill.addColorStop(0.72, '#f8f7f5')
    fill.addColorStop(1, '#d9dbe2')
    ctx.fillStyle = fill
    ctx.fill(white)
    ctx.restore()

    ctx.save()
    ctx.clip(white)
    const px = eye.pupilX + pose.gazeX * 16
    const py = eye.pupilY + pose.gazeY * 12
    ctx.fillStyle = '#050507'
    ctx.beginPath()
    ctx.arc(px, py, 39.5, 0, TAU)
    ctx.fill()
    ctx.fillStyle = 'rgba(214,218,228,.92)'
    ctx.beginPath()
    ctx.ellipse(px + 18, py - 18, 6.2, 5.4, 0.5, 0, TAU)
    ctx.fill()
    ctx.restore()

    if (pose.smile > 0.02) {
      const lift = 1 - clamp(pose.smile)
      drawLid(ctx, sprites, eye, 46 + lift * 60, 12 + lift * 74, { hairy: true })
    }
    if (pose.blink > 0.02) {
      const close = clamp(pose.blink)
      drawLid(ctx, sprites, eye, lerp(-70, 22, close), lerp(-70, 18, close), { fromTop: true })
      if (close > 0.75) drawClosedLine(ctx, sprites, eye, white, smooth(0.75, 1, close))
    }
  }

  function drawMouth(ctx, pose, drop) {
    const open = pose.smile
    const w = lerp(55, 83, open)
    const h = lerp(56, 92, open) * (1 + pose.talk * 0.12)
    const top = lerp(-432, -436, open) + drop
    const mouth = new Path2D()
    mouth.moveTo(-w + 8, top - 3)
    mouth.bezierCurveTo(-w * 0.5, top + 8, w * 0.5, top + 8, w - 8, top - 3)
    mouth.bezierCurveTo(w + 1, top - 5, w + 2, top + 4, w, top + 13)
    mouth.bezierCurveTo(w * 0.86, top + h * 0.82, w * 0.42, top + h, 0, top + h)
    mouth.bezierCurveTo(-w * 0.42, top + h, -w * 0.86, top + h * 0.82, -w, top + 13)
    mouth.bezierCurveTo(-w - 2, top + 4, -w - 1, top - 5, -w + 8, top - 3)
    ctx.save()
    ctx.shadowColor = 'rgba(110,46,14,.5)'
    ctx.shadowBlur = 5
    ctx.fillStyle = '#060609'
    ctx.fill(mouth)
    ctx.restore()
    ctx.save()
    ctx.clip(mouth)
    const ty = top + h * 0.86
    const tongue = ctx.createLinearGradient(0, ty - 24, 0, ty + 20)
    tongue.addColorStop(0, '#e27680')
    tongue.addColorStop(1, '#bd4a58')
    ctx.fillStyle = tongue
    ctx.beginPath()
    ctx.ellipse(-w * 0.2, ty + 4, w * 0.46, h * 0.29, 0.12, 0, TAU)
    ctx.ellipse(w * 0.24, ty + 4, w * 0.44, h * 0.29, -0.12, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  function drawFace(ctx, sprites, pose, mouthDrop) {
    EYES.forEach((eye) => drawEye(ctx, sprites, eye, pose))
    const lift = pose.smile * 7 + pose.browLift * 9
    ;[[-1, -110, -603, -0.2], [1, 107, -599, 0.3]].forEach(([side, x, y, turn]) => {
      ctx.save()
      ctx.translate(x, y - lift)
      ctx.rotate(turn)
      ctx.scale(-side, 1)
      draw(ctx, sprites.brow)
      ctx.restore()
    })
    drawMouth(ctx, pose, mouthDrop)
  }

  /* look: { sprites, shade(x, y), costume }. A costume may paint in layers, each called as (ctx, sprites, time):
     backdrop (even the arms are in front of it), behind (the leaves), onBody, onFace and inFront, plus inHand for the right paw; faceDrop and mouthDrop make room for hats and masks.
     onLid repeats whatever a closing eye would cover with fur, such as a beard.
     pose: x, y, scale, squash, tilt(deg), armL, armR (0 down..1 up), smile, blink, gazeX, gazeY, talk, browLift */
  function drawCoco(ctx, { sprites: parts, shade, costume }, pose, pixelScale, time = 0) {
    const size = pose.scale * pixelScale > 1.05 ? 'full' : 'half'
    const sprites = { ...Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, v[size]])), shade, overLid: costume.onLid }
    const wear = (layer) => { if (costume[layer]) costume[layer](ctx, sprites, time) }
    ctx.save()
    ctx.imageSmoothingQuality = 'high'
    ctx.translate(pose.x, pose.y)
    ctx.scale(pose.scale * (1 - pose.squash * 0.5), pose.scale * (1 + pose.squash))
    const upper = (fn, amount = 1) => {
      ctx.save()
      ctx.translate(0, UPPER_PIVOT)
      ctx.rotate((pose.tilt * amount * Math.PI) / 180)
      ctx.translate(0, -UPPER_PIVOT)
      fn()
      ctx.restore()
    }
    upper(() => {
      wear('backdrop')
      drawArm(ctx, sprites, -1, pose.armL, pose.tilt)
      drawArm(ctx, sprites, 1, pose.armR, pose.tilt, () => wear('inHand'))
    }, 0.4)
    mirrored(ctx, -1, () => draw(ctx, sprites.foot))
    mirrored(ctx, 1, () => draw(ctx, sprites.foot))
    upper(() => {
      wear('behind')
      drawCrown(ctx, sprites, pose)
      draw(ctx, sprites.body)
      wear('onBody')
      drawFlower(ctx, sprites, pose.bloom)
      ctx.translate(pose.tilt * -0.6, costume.faceDrop || 0)
      drawFace(ctx, sprites, pose, costume.mouthDrop || 0)
      wear('onFace')
    })
    wear('inFront')
    ctx.restore()
  }

  root.Coco = { ...root.Coco, coco: { drawCoco, crownFor, LEAF_COUNT } }
})(window)
