/* Takoyaki Coco: toasted fur, sauce, mayonnaise and dancing bonito flakes, served in a wooden boat. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, random, TAU } = root.Coco.fur

  const TOASTED = {
    sky: [246, 208, 140], face: [230, 178, 102], chin: [214, 154, 80], belly: [150, 86, 38], edge: [180, 112, 54],
    limb: [208, 148, 78], limbDark: [140, 78, 34], brow: [[92, 42, 16], [58, 24, 8]], pad: [190, 124, 66],
  }

  const SAUCE = 'M0,-712 C26,-710 44,-688 92,-676 C180,-652 238,-598 257,-506 C266,-464 268,-416 252,-396 C234,-378 218,-398 218,-436 C218,-490 216,-540 194,-558 C176,-572 160,-586 134,-594 C108,-602 78,-602 56,-598 C38,-594 34,-576 30,-552 C25,-522 -10,-520 -15,-550 C-19,-582 -32,-598 -58,-600 C-90,-604 -118,-602 -142,-592 C-168,-580 -190,-564 -200,-530 C-208,-494 -206,-436 -210,-384 C-212,-350 -222,-330 -238,-334 C-258,-340 -268,-400 -260,-494 C-242,-596 -180,-652 -92,-676 C-44,-688 -26,-710 0,-712 Z'

  /* A soft highlight from stacked strokes, because Safari has no canvas blur. */
  const glow = (ctx, d, color, strength) =>
    [24, 19, 14, 9, 5].forEach((width) => stroke(ctx, d, `rgba(${color},${strength / 4})`, width))

  function drawSauce(ctx) {
    const sauce = new Path2D(SAUCE)
    const glaze = ctx.createLinearGradient(0, -700, 0, -400)
    glaze.addColorStop(0, '#7a2f12')
    glaze.addColorStop(0.5, '#4a1808')
    glaze.addColorStop(1, '#3a1206')
    ctx.save()
    ctx.shadowColor = 'rgba(60,24,6,.55)'
    ctx.shadowBlur = 16
    ctx.shadowOffsetY = 8
    ctx.fillStyle = glaze
    ctx.fill(sauce)
    ctx.restore()
    ctx.save()
    ctx.clip(sauce)
    glow(ctx, 'M-222,-556 C-196,-618 -140,-650 -84,-664', '255,196,150', 0.62)
    glow(ctx, 'M150,-640 C196,-616 224,-576 236,-530', '255,190,140', 0.34)
    stroke(ctx, 'M-236,-470 Q-240,-430 -234,-412', 'rgba(255,220,190,.7)', 7)
    stroke(ctx, 'M238,-486 Q242,-466 240,-452', 'rgba(255,220,190,.6)', 6)
    ctx.restore()
  }

  function drawMayo(ctx) {
    const line = 'M-232,-522 C-226,-576 -210,-606 -192,-590 C-178,-576 -176,-600 -164,-632 C-150,-660 -132,-652 -126,-624 C-118,-602 -102,-622 -92,-652 C-80,-684 -60,-676 -56,-644 C-50,-618 -34,-634 -26,-664 C-14,-692 8,-686 12,-656 C18,-630 34,-642 44,-664 C58,-686 76,-672 80,-642 C86,-614 104,-626 114,-642 C130,-660 146,-646 150,-618 C156,-596 172,-606 184,-602 C204,-594 212,-570 234,-516'
    ctx.save()
    ctx.shadowColor = 'rgba(40,12,2,.6)'
    ctx.shadowBlur = 7
    ctx.shadowOffsetY = 5
    stroke(ctx, line, '#f0dba2', 18)
    ctx.restore()
    stroke(ctx, line, '#fff6d8', 12)
    ctx.save()
    ctx.translate(-2, -3)
    stroke(ctx, line, 'rgba(255,255,255,.75)', 3.5)
    ctx.restore()
  }

  function drawSeaweed(ctx) {
    const next = random(37)
    for (let i = 0; i < 80; i += 1) {
      const x = (next() - 0.5) * 420
      const y = -614 + x * x * 0.0016 - next() * 60
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(next() * TAU)
      ctx.fillStyle = next() > 0.5 ? '#4f9a3c' : '#2f7a34'
      ctx.beginPath()
      ctx.ellipse(0, 0, 3 + next() * 5, 1.8 + next() * 1.8, 0, 0, TAU)
      ctx.fill()
      ctx.restore()
    }
  }

  /* One paper-thin bonito shaving; it curls and sways in the steam. */
  function drawFlake(ctx, { x, y, angle, size, phase }, time) {
    const sway = Math.sin(time * 2.6 + phase)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(((angle + sway * 7) * Math.PI) / 180)
    ctx.scale(size, size)
    const curl = 24 + sway * 12
    const flake = new Path2D(`M-14,0 C${-46 - curl * 0.4},-44 ${-34 + curl},-92 ${-50 + curl * 0.5},-150 C-30,${-176 - sway * 6} 18,-172 ${34 + curl * 0.3},-150 C${48 + curl},-96 ${16 + curl},-48 16,0 Z`)
    const thin = ctx.createLinearGradient(-50, 0, 60, -40)
    thin.addColorStop(0, 'rgba(214,142,112,.95)')
    thin.addColorStop(0.45, 'rgba(250,214,188,.9)')
    thin.addColorStop(1, 'rgba(206,126,98,.95)')
    ctx.shadowColor = 'rgba(90,36,12,.3)'
    ctx.shadowBlur = 7
    ctx.fillStyle = thin
    ctx.fill(flake)
    ctx.shadowColor = 'transparent'
    ctx.clip(flake)
    ;[-26, -8, 10, 28].forEach((k) => stroke(ctx, `M${k * 0.4},0 C${k - curl * 0.3},-46 ${k + curl},-92 ${k + curl * 0.4},-172`, 'rgba(170,86,62,.4)', 2.6))
    ctx.restore()
  }

  const FLAKES_BACK = [[-92, -652, -58, 0.86], [-44, -676, -30, 1], [50, -676, 28, 0.98], [96, -650, 56, 0.86]]
  const FLAKES_FRONT = [[-66, -656, -74, 0.56], [-18, -676, -14, 0.62], [32, -668, 40, 0.58], [72, -652, 80, 0.54]]
  const flakes = (list, seed) => (ctx, _sprites, time) => list.forEach(([x, y, angle, size], i) =>
    drawFlake(ctx, { x, y, angle, size, phase: seed + i * 1.7 }, time))
  const backFlakes = flakes(FLAKES_BACK, 0)
  const frontFlakes = flakes(FLAKES_FRONT, 0.9)

  /* The wooden boat takoyaki is served in. */
  function drawBoat(ctx) {
    const hull = new Path2D('M-372,-138 C-300,-112 -180,-98 0,-98 C180,-98 300,-112 372,-138 C356,-60 318,4 262,20 C180,32 -180,32 -262,20 C-318,4 -356,-60 -372,-138 Z')
    const wood = ctx.createLinearGradient(0, -138, 0, 30)
    wood.addColorStop(0, '#f6dcae')
    wood.addColorStop(1, '#dcb070')
    ctx.save()
    ctx.shadowColor = 'rgba(90,50,14,.4)'
    ctx.shadowBlur = 22
    ctx.fillStyle = wood
    ctx.fill(hull)
    ctx.restore()
    ctx.save()
    ctx.clip(hull)
    ;[-76, -52, -30, -6, 14].forEach((y, i) => stroke(ctx, `M-380,${y - 34} C-200,${y + 10 + i * 2} 140,${y - 8 - i} 380,${y - 30}`, 'rgba(178,120,58,.34)', i % 2 ? 3 : 5))
    stroke(ctx, 'M-372,-134 C-300,-108 -180,-94 0,-94 C180,-94 300,-108 372,-134', 'rgba(255,246,220,.9)', 7)
    ctx.restore()
  }

  const costume = {
    faceDrop: 34,
    behind: backFlakes,
    onBody(ctx, sprites, time) {
      draw(ctx, sprites.topping)
      frontFlakes(ctx, sprites, time)
    },
    inFront: (ctx, sprites) => draw(ctx, sprites.boat),
  }

  const { recipes, bodyShade } = parts.create({ colors: TOASTED })
  const osaka = {
    shade: bodyShade,
    costume,
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      topping: () => still({ x: -280, y: -722, w: 560, h: 402 }, (ctx) => { drawSauce(ctx); drawMayo(ctx); drawSeaweed(ctx) }),
      boat: () => still({ x: -380, y: -146, w: 760, h: 184 }, drawBoat),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, osaka } }
})(window)
