/* Where the hidden tickets go: Hawaii, Santa's village and the moon. Drawn in ticket units, like views-near.js. */
(function (root) {
  const { ink } = root.Coco

  function palmLeaf(p, x, y, dx, dy, tone) {
    const [ex, ey] = [x + dx, y + dy]
    const [mx, my] = [x + dx * 0.5, y + dy * 0.35 - 9]
    p.curve(`M${x},${y} Q${mx},${my - 4} ${ex},${ey} Q${mx},${my + 6} ${x},${y} Z`, tone, 0.8)
    p.line(x, y, (mx + ex) / 2, (my + ey) / 2 + 1, 0.4, 0.6)
  }

  /* Diamond Head, a rainbow and a wave that is about to break. */
  function hawaii(ctx) {
    const p = ink.pen(ctx, 67)
    ;['#ee7a72', '#f6b25e', '#f7dd7c', '#8fcf9c', '#84b8e6', '#b59ae0'].forEach((color, i) => {
      ctx.strokeStyle = color
      ctx.globalAlpha = 0.72
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(206, 160, 106 - i * 4, Math.PI * 1.02, Math.PI * 1.98)
      ctx.stroke()
    })
    ctx.globalAlpha = 1
    p.curve('M112,176 C126,160 140,150 156,140 C166,128 176,122 188,120 C200,122 206,130 220,126 C236,118 246,112 258,116 C268,126 274,146 284,156 V180 H112 Z',
      ink.gradient(ctx, 0, 112, 0, 180, [[0, 'rgba(150,140,96,.98)'], [1, 'rgba(106,158,104,.98)']]), 1)
    ;['M188,121 C186,136 178,152 170,174', 'M206,130 C206,146 198,160 194,176', 'M224,126 C226,142 220,160 222,176', 'M244,115 C246,134 242,156 248,176', 'M258,116 C262,136 262,156 270,176'].forEach((d) => p.curve(d, null, 0.6, 0.5))
    ctx.fillStyle = ink.gradient(ctx, 0, 174, 0, 228, [[0, 'rgba(86,196,206,.95)'], [1, 'rgba(24,116,166,.95)']])
    ctx.fillRect(27, 174, 253, 54)
    p.waves(170, 276, 180, 200)
    p.shape([[133, 208], [139, 208], [146, 150], [151, 104], [147, 104], [140, 150]], 'rgba(176,130,86,.99)', 0.9)
    for (let y = 112; y < 206; y += 7) { const x = 149 - ((y - 104) / 104) ** 1.1 * 13; p.line(x - 3, y, x + 3, y - 1, 0.5, 0.7) }
    ;[[-32, 10, 0], [-26, 26, 1], [-22, -14, 1], [8, -28, 0], [30, -10, 1], [32, 12, 0], [20, 28, 1]].forEach(([dx, dy, i]) => palmLeaf(p, 149, 102, dx, dy, ['rgba(72,150,104,.99)', 'rgba(108,182,112,.99)'][i]))
    ;[[145, 106], [153, 107], [149, 110]].forEach(([x, y]) => p.dot(x, y, 3, '#a8743c', 0.7))
    p.curve('M27,228 C70,216 104,214 118,206 C114,190 126,178 146,180 C164,182 172,196 166,206 C160,200 152,198 148,204 C150,216 190,216 280,212 V228 Z', 'rgba(48,150,190,.98)', 1)
    p.curve('M118,206 C114,190 126,178 146,180 C164,182 172,196 166,206 C164,196 154,188 142,189 C130,190 122,196 118,206 Z', 'rgba(255,255,255,.98)', 0.8)
    ;[[168, 204, 3.4], [172, 197, 2.2], [163, 210, 2.6], [176, 206, 1.8]].forEach(([x, y, r]) => p.dot(x, y, r, 'rgba(255,255,255,.98)', 0.5))
  }

  function pine(p, x, ground, h) {
    p.box(x - 2, ground - 8, 4, 8, 'rgba(132,92,62,.99)', 0.7)
    ;[0, 1, 2].forEach((i) => {
      const [half, top, foot] = [h * (0.3 - i * 0.075), ground - h * (0.52 + i * 0.22), ground - 6 - h * i * 0.23]
      p.shape([[x - half, foot], [x, top], [x + half, foot]], 'rgba(74,132,104,.99)', 0.8)
      p.curve(`M${x - half * 0.55},${(top + foot) / 2 + 1} L${x},${top} L${x + half * 0.55},${(top + foot) / 2 + 1} Q${x + half * 0.2},${(top + foot) / 2 - 2} ${x},${(top + foot) / 2 + 2} Q${x - half * 0.3},${(top + foot) / 2 - 2} ${x - half * 0.55},${(top + foot) / 2 + 1} Z`, 'rgba(255,255,255,.98)', 0.5, 0.6)
    })
  }

  function reindeer(p, x, y) {
    const coat = '#8a5a3a'
    p.curve(`M${x},${y} q7,-4 14,0 l5,-7 q4,-2 6,1 l-3,3 q-2,6 -6,9 q-9,3 -15,0 Z`, coat, 0.6)
    p.curve(`M${x + 2},${y + 5} l-5,6 M${x + 5},${y + 6} l-2,7 M${x + 13},${y + 5} l6,5 M${x + 11},${y + 6} l3,7`, null, 1)
    p.curve(`M${x + 20},${y - 7} q-3,-4 -1,-8 M${x + 21},${y - 7} q1,-5 5,-7 M${x + 19.4},${y - 11} l-3,-2`, null, 0.8)
    p.dot(x + 26, y - 5, 1.3, '#e0483e')
  }

  /* Log cabins in the snow, and a sleigh crossing the moon. */
  function santa(ctx) {
    const p = ink.pen(ctx, 71)
    ctx.save()
    ctx.translate(195, 24)
    ctx.scale(0.58, 0.58)
    ctx.translate(-182, -62)
    p.dot(178, 62, 33, 'rgba(255,240,190,.98)', 0.7)
    ;[[166, 52, 5], [190, 72, 7], [186, 46, 3]].forEach(([x, y, r]) => p.dot(x, y, r, 'rgba(238,214,150,.6)'))
    reindeer(p, 188, 58)
    p.curve('M188,58 C182,60 176,62 170,64', null, 0.8)
    p.curve('M144,58 q-3,12 6,13 H166 q7,-2 5,-9 q-5,3 -10,0 q-4,-7 -9,-3 Z', '#d6433e', 0.9)
    p.curve('M142,76 H168 q6,-1 6,-5 M149,71 V76 M163,71 V76', null, 1)
    p.curve('M145,58 q2,-10 9,-9 q7,2 6,11 Z', '#a8743c', 0.7)
    ctx.restore()
    p.curve('M27,206 C80,190 130,184 180,190 C226,194 256,186 282,182 V228 H27 Z', 'rgba(240,246,252,.99)', 0.8, 0.6)
    pine(p, 122, 198, 62)
    pine(p, 268, 196, 74)
    pine(p, 246, 194, 50)
    const log = 'rgba(196,142,94,.99)'
    p.box(134, 166, 56, 42, log, 1)
    for (let y = 172; y < 208; y += 6) p.line(134, y, 190, y, 0.6, 0.6)
    p.shape([[126, 168], [162, 130], [198, 168]], 'rgba(170,112,72,.99)', 0.9)
    p.curve('M121,171 L160,127 Q162,124 164,127 L203,171 Q198,177 193,171 L162,138 L131,171 Q126,177 121,171 Z', 'rgba(255,255,255,.99)', 1)
    p.box(177, 126, 10, 20, 'rgba(178,92,74,.99)', 0.8)
    p.curve('M175,127 q7,-6 14,0 v3 h-14 Z', 'rgba(255,255,255,.99)', 0.7)
    p.curve('M182,120 q-5,-6 1,-11 q5,-5 0,-10', null, 0.8, 0.5)
    ;[[139, 178], [174, 178]].forEach(([x, y]) => { p.box(x, y, 12, 12, '#ffd772', 0.9); p.line(x + 6, y, x + 6, y + 12, 0.7, 0.9); p.line(x, y + 6, x + 12, y + 6, 0.7, 0.9) })
    p.curve('M156,208 V188 q6,-8 12,0 V208 Z', '#b83a38', 0.9)
    p.dot(162, 191, 3.4, 'rgba(74,132,104,.99)', 0.6)
    p.curve('M27,216 C100,204 160,206 214,210 C246,212 266,206 282,206 V228 H27 Z', 'rgba(250,252,255,.99)', 0.7, 0.5)
    for (let i = 0; i < 46; i += 1) p.dot(116 + p.roll() * 160, 30 + p.roll() * 160, 0.9 + p.roll() * 0.9, 'rgba(132,164,206,.75)')
  }

  /* The earth over the craters, and the rocket that brought Coco. */
  function moon(ctx) {
    const p = ink.pen(ctx, 73)
    ctx.fillStyle = ink.gradient(ctx, 112, 0, 280, 0, [[0, 'rgba(60,70,128,0)'], [0.4, 'rgba(84,98,164,.34)'], [1, 'rgba(70,82,150,.4)']])
    ctx.fillRect(112, 0, 168, 228)
    for (let i = 0; i < 44; i += 1) p.dot(128 + p.roll() * 150, 8 + p.roll() * 150, 0.5 + p.roll() * 0.9, 'rgba(255,250,224,.95)')
    ctx.save()
    p.dot(214, 92, 25, ink.gradient(ctx, 190, 68, 238, 116, [[0, 'rgba(150,212,244,1)'], [1, 'rgba(52,110,186,1)']]), 1)
    ctx.beginPath()
    ctx.arc(214, 92, 24.6, 0, Math.PI * 2)
    ctx.clip()
    ;['M198,72 C208,66 218,70 220,78 C216,86 208,84 206,92 C200,92 194,82 198,72 Z', 'M220,92 C230,88 238,96 236,106 C230,116 222,112 220,104 Z', 'M202,102 C208,100 212,106 210,114 C204,116 200,110 202,102 Z'].forEach((d) => p.curve(d, 'rgba(126,190,120,.99)', 0.6))
    ;['M190,88 q12,-5 24,0', 'M212,84 q12,-4 26,2', 'M204,112 q10,-4 22,1'].forEach((d) => { ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.4; ctx.stroke(new Path2D(d)) })
    ctx.restore()
    p.curve('M27,214 C90,192 150,186 204,190 C240,192 262,186 282,180 V228 H27 Z', 'rgba(214,218,230,.99)', 0.9)
    ;[[126, 212, 15, 4], [196, 198, 11, 3], [250, 200, 16, 4.4], [170, 220, 18, 4], [228, 218, 9, 2.4]].forEach(([x, y, rx, ry]) => {
      ctx.fillStyle = 'rgba(166,174,198,.95)'
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = ink.ink(0.7); ctx.lineWidth = 0.7; ctx.stroke()
      p.curve(`M${x - rx * 0.8},${y + ry * 0.4} Q${x},${y - ry * 0.7} ${x + rx * 0.8},${y + ry * 0.4}`, null, 0.4, 0.45)
    })
    ctx.save()
    ctx.translate(4, 14)
    const x = 151
    ;[-1, 1].forEach((side) => {
      p.curve(`M${x + side * 12},150 C${x + side * 26},160 ${x + side * 28},180 ${x + side * 25},202 L${x + side * 13},186 Z`, '#e2574c', 1)
    })
    p.curve(`M${x},50 C${x + 19},72 ${x + 22},126 ${x + 13},188 H${x - 13} C${x - 22},126 ${x - 19},72 ${x},50 Z`, 'rgba(250,251,253,.99)', 1.1)
    p.curve(`M${x},50 C${x + 9},60 ${x + 14},74 ${x + 16.6},88 H${x - 16.6} C${x - 14},74 ${x - 9},60 ${x},50 Z`, '#e2574c', 1)
    p.dot(x, 110, 9, '#8fcdf0', 1.4)
    p.dot(x, 110, 6.4, 'rgba(206,238,252,.95)', 0.6)
    p.dot(x, 138, 5, '#8fcdf0', 1.1)
    p.line(x - 17, 158, x + 17, 158, 0.8, 0.9)
    p.box(x - 9, 188, 18, 7, 'rgba(120,130,158,.99)', 0.9)
    p.line(x, 50, x, 38, 1.1, 1)
    ctx.restore()
  }

  root.Coco = { ...root.Coco, views: { ...root.Coco.views, hawaii, santa, moon } }
})(window)
