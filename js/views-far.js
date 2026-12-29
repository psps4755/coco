/* City views far away: New York and the trip around the world. Drawn in ticket units, like views-near.js. */
(function (root) {
  const { ink } = root.Coco

  function newyork(ctx) {
    const p = ink.pen(ctx, 41)
    const block = (x, top, w, tone) => {
      p.box(x, top, w, 226 - top, `rgba(${tone},.96)`, 0.7)
      p.windows(x + 1, top + 3, w - 2, 218 - top, Math.max(3, Math.round(w / 4)), Math.round((218 - top) / 6), { size: [1.5, 2.7], alpha: 0.42 })
    }
    ;[[222, 100, 17, '206,216,220'], [256, 112, 24, '222,212,200'], [140, 146, 14, '214,220,226']].forEach((b) => block(...b))
    p.shape([[238, 98], [254, 98], [254, 226], [238, 226]], 'rgba(194,206,204,.97)', 0.8)
    ;[0, 1, 2, 3].forEach((i) => p.curve(`M${239.5 + i * 1.6},${98 - i * 5} Q246,${84 - i * 5} ${252.5 - i * 1.6},${98 - i * 5} Z`, 'rgba(224,230,230,.98)', 0.7))
    p.line(246, 80, 246, 66, 0.9, 1)
    ;[[30, 168], [23, 132], [15, 82]].forEach(([half, top], i) => {
      p.box(182 - half, top, half * 2, 226 - top, ['rgba(212,202,186,.98)', 'rgba(224,214,198,.98)', 'rgba(234,226,212,.98)'][i], 0.9)
      for (let x = 182 - half + 3.5; x < 182 + half - 1; x += 4.6) p.line(x, top + 3, x, 226, 0.7, 0.42)
    })
    ;[[10, 72], [7, 62], [4, 52]].forEach(([half, top], i) => p.box(182 - half, top, half * 2, 11, `rgba(${226 - i * 10},${220 - i * 8},208,.98)`, 0.8))
    p.line(182, 52, 182, 26, 1.7, 1)
    p.line(182, 40, 182, 26, 0.8, 1)
    ;[[124, 178, 15, '226,216,204'], [138, 190, 14, '200,212,220'], [262, 172, 18, '206,216,222']].forEach((b) => block(...b))
  }

  const LAND = [
    'M160,96 C170,86 188,82 196,88 C200,96 190,100 192,108 C186,116 176,112 172,122 C164,120 158,108 160,96 Z',
    'M176,128 C186,126 194,134 192,144 C190,156 184,164 180,172 C174,162 170,140 176,128 Z',
    'M214,84 C228,84 240,92 248,104 C250,114 244,120 236,118 C230,126 222,122 216,114 C208,112 206,96 214,84 Z',
    'M218,126 C230,124 238,132 234,146 C230,158 222,162 218,152 C214,144 210,132 218,126 Z',
  ]

  /* The globe, the route around it and a balloon above. */
  function world(ctx) {
    const p = ink.pen(ctx, 43)
    const [x, y, r] = [203, 132, 56]
    p.dot(x, y, r, ink.gradient(ctx, x - r, y - r, x + r, y + r, [[0, 'rgba(186,226,240,.98)'], [1, 'rgba(92,158,196,.98)']]), 1.1)
    ctx.save()
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.clip()
    LAND.forEach((d) => p.curve(d, 'rgba(232,196,104,.98)', 0.8))
    ;[0.35, 0.72].forEach((k) => { ctx.strokeStyle = ink.ink(0.35); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(x, y, r * k, r, 0, 0, Math.PI * 2); ctx.stroke() })
    ;[-0.5, 0, 0.5].forEach((k) => p.curve(`M${x - r},${y + k * r} Q${x},${y + k * r + 7} ${x + r},${y + k * r}`, null, 0.6, 0.35))
    ctx.restore()
    ctx.save()
    ctx.setLineDash([4, 3.4])
    ctx.strokeStyle = '#b5443c'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(x, y - 4, r + 17, 21, -0.42, Math.PI * 0.96, Math.PI * 2.02)
    ctx.stroke()
    ctx.restore()
    p.curve('M166,48 C166,36 174,29 183,29 C192,29 200,36 200,48 C200,57 192,63 187,69 H179 C174,63 166,57 166,48 Z', '#f0b93e', 0.9)
    p.curve('M175,31 C170,42 173,58 180,69 H186 C193,58 196,42 191,31 C186,28 180,28 175,31 Z', '#d9584c', 0.7)
    p.curve('M180,30 C178,42 179,58 181,69 H185 C187,58 188,42 186,30 Z', '#f6dc9a', 0.6)
    p.line(179, 69, 180, 75, 0.6, 1)
    p.line(187, 69, 186, 75, 0.6, 1)
    p.box(179, 75, 8, 6, '#a8743c', 0.8)
  }

  root.Coco = { ...root.Coco, views: { ...root.Coco.views, newyork, world } }
})(window)
