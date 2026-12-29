/* The animated layer behind the UI: owns both canvases, Coco's springs and the sea level. */
(function (root) {
  const { spring, parts, coco, water, director, fur, wardrobe } = root.Coco
  const BASE = 402
  const HOME_SCALE = 0.42
  const WELCOME_SCALE = 0.86
  const MAX_PIXEL_SCALE = 3
  const NIGHT_HEIGHT = 470
  const DIVE_SECONDS = 0.6
  const OUT_OF_SIGHT = 390 // Coco's height with every leaf open
  const GOAL = coco.LEAF_COUNT
  const LEAF_KEYS = Array.from({ length: GOAL }, (_, i) => `leaf${i}`)

  const firstSprings = () => ({
    x: spring.create(BASE / 2, 90, 15), y: spring.create(1500, 85, 13.5),
    scale: spring.create(WELCOME_SCALE, 85, 15), tilt: spring.create(-4, 60, 9),
    armL: spring.create(0, 95, 12), armR: spring.create(0, 95, 12),
    smile: spring.create(1, 130, 20), squash: spring.create(0, 260, 13),
    gazeX: spring.create(0, 60, 12), gazeY: spring.create(0, 60, 12), browLift: spring.create(0, 120, 12),
    night: spring.create(1, 420, 41), level: spring.create(1500, 46, 9.5), slosh: spring.create(0, 9, 5.2),
    bloom: spring.create(0, 120, 11), ...Object.fromEntries(LEAF_KEYS.map((k) => [k, spring.create(0, 170, 13)])),
  })

  function create(cocoCanvas, waterElement) {
    const ctx = cocoCanvas.getContext('2d')
    const { canvas: waterCanvas, paint: paintWater } = water.create(waterElement, cocoCanvas)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let view = { width: BASE, height: 874, px: 2 }
    const closet = wardrobe.create({ inUse: () => [worn, wanted] })
    let worn = wardrobe.PLAIN
    let wanted = wardrobe.PLAIN
    let dive = 0
    let night = null
    let scene = 'welcome'
    let count = 0
    let since = 0
    let clock = 0
    let sloshFrom = BASE / 2
    let hop = 0
    let nightTop = 0
    let resting = false
    let springs = firstSprings()

    function place() {
      const { width, height } = view
      const away = height + 60
      const home = { x: width / 2 + 8, y: height - 294, scale: HOME_SCALE, night: 0, level: away }
      const spots = {
        welcome: { x: width / 2 + 14, y: height * 0.9 + 1, scale: WELCOME_SCALE * Math.max(1, width / BASE), night: 1, level: away },
        home,
        sea: { ...home, x: width / 2, y: height - 213 - 5 * count, level: height - 184 - 22 * count },
        ticket: { ...home, x: width / 2, y: height - 322 + Math.max(0, 830 - height) * 0.7 },
        arrive: { ...home, x: width / 2, y: height - 236, level: height - 372 },
      }
      const crown = coco.crownFor(count)
      const leaves = Object.fromEntries(LEAF_KEYS.map((k, i) => [k, crown.leaves[i]]))
      const under = dive > 0 ? { y: height + OUT_OF_SIGHT + 140 } : {}
      springs = spring.aim(springs, { ...spots[scene], ...under, ...leaves, bloom: crown.bloom })
    }

    function resize(next) {
      view = { ...next, px: Math.min(MAX_PIXEL_SCALE, next.px) }
      ;[cocoCanvas, waterCanvas].forEach((c) => {
        c.width = Math.round(view.width * view.px)
        c.height = Math.round(view.height * view.px)
      })
      if (night && Math.abs(night.width - view.width) > 1) night = makeNight()
      place()
    }

    const makeNight = () => ({ width: view.width, sprite: parts.bakeNight(view.width + 8, NIGHT_HEIGHT) })

    async function load() {
      await closet.load()
      night = makeNight()
      warmUp()
      await new Promise((resolve) => setTimeout(resolve, 0))
    }

    /* Push every sprite and the shader to the GPU before the first visible frame. */
    function warmUp() {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      Object.values(closet.get(worn).sprites).forEach(({ full, half }) => {
        ctx.drawImage(full.canvas, 0, 0)
        ctx.drawImage(half.canvas, 0, 0)
      })
      ctx.drawImage(night.sprite.canvas, 0, 0)
      ctx.getImageData(0, 0, 1, 1)
      ;[0, view.height + 60].forEach((level) => paintWater({ ...view, time: 0, level, slosh: 0, from: 0 }))
      ctx.clearRect(0, 0, cocoCanvas.width, cocoCanvas.height)
    }

    /* Coco dives, changes out of sight and pops up again. An outfit that is not ready yet is put on as soon as it is. */
    function changeClothes(dt) {
      if (worn === wanted || !closet.has(wanted)) {
        if (dive > 0) { dive = 0; place() }
        return
      }
      if (calm) { worn = wanted; return }
      if (dive === 0) { dive = DIVE_SECONDS; place(); return }
      dive -= dt
      if (dive > 0 || springs.y.value < view.height + OUT_OF_SIGHT) { dive = Math.max(dive, 0.001); return }
      dive = 0
      worn = wanted
      since = 0
      place()
      springs = { ...springs, y: { ...springs.y, value: view.height + OUT_OF_SIGHT, velocity: -900 }, slosh: { ...springs.slosh, value: 9, velocity: 6 } }
    }

    function update(dt) {
      since += dt
      clock += dt
      hop = Math.max(0, hop - dt)
      changeClothes(dt)
      const target = director.pose(scene, since, count, GOAL)
      springs = spring.stepAll(spring.aim(springs, { ...target, smile: hop > 0 ? 1 : target.smile, slosh: 0 }), dt)
    }

    function paint() {
      const v = spring.values(springs)
      const move = calm ? { armL: 0, armR: 0, bob: 0, drift: 0 } : director.wobble(scene, since)
      ctx.setTransform(view.px, 0, 0, view.px, 0, 0)
      ctx.clearRect(0, 0, view.width, view.height)
      coco.drawCoco(ctx, closet.get(worn), {
        ...v, y: v.y + move.drift, squash: v.squash + move.bob,
        armL: v.armL + move.armL * v.armL, armR: v.armR + move.armR * v.armR,
        leaves: LEAF_KEYS.map((k) => Math.max(0, v[k])), bloom: Math.max(0, v.bloom),
        blink: v.smile > 0.4 ? 0 : director.blinkAt(clock), talk: Math.sin(clock * 5) * 0.4,
      }, view.px, calm ? 0 : clock)
      if (v.night > 0.01) {
        ctx.globalAlpha = fur.clamp(v.night)
        // The deep fur rises with Coco, then stays put while it fades out.
        if (scene === 'welcome') nightTop = v.y - 336
        ctx.drawImage(night.sprite.canvas, -30, nightTop, night.sprite.w, night.sprite.h)
        ctx.globalAlpha = 1
      }
      paintWater({ ...view, time: clock, level: v.level, slosh: v.slosh, from: sloshFrom })
    }

    let last = 0
    function frame(now) {
      requestAnimationFrame(frame)
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
      last = now
      if (resting) return
      update(dt)
      paint()
    }

    function setScene(name, outfit = wardrobe.PLAIN) {
      wanted = outfit
      closet.whenReady(outfit)
      since = scene === 'welcome' && name === 'home' ? 1.6 : 0
      scene = name
      const stiff = name === 'sea' || name === 'arrive' ? { stiffness: 46, damping: 9.5 } : { stiffness: 70, damping: 17 }
      springs = { ...springs, level: { ...springs.level, ...stiff } }
      place()
    }

    function setCount(next, { fromX, instant = false } = {}) {
      const changed = next !== count
      count = next
      place()
      if (instant) springs = Object.fromEntries(Object.entries(springs).map(([k, s]) => [k, LEAF_KEYS.includes(k) || k === 'bloom' ? { ...s, value: s.target, velocity: 0 } : s]))
      if (!changed || instant || fromX === undefined) return
      since = 0
      sloshFrom = fromX
      springs = { ...springs, slosh: { ...springs.slosh, value: 9, velocity: 6 }, squash: { ...springs.squash, velocity: 1.1 } }
    }

    function cheer() {
      hop = 0.9
      springs = {
        ...springs,
        squash: { ...springs.squash, velocity: -2.6 },
        y: { ...springs.y, velocity: springs.y.velocity - 260 },
      }
    }

    function start(firstScene) {
      setScene(firstScene)
      springs = { ...springs, night: { ...springs.night, value: springs.night.target }, y: { ...springs.y, value: view.height + 760 * WELCOME_SCALE, velocity: 0 } }
      since = 0
      requestAnimationFrame(frame)
    }

    /* While a page covers the stage there is nothing to draw. */
    const rest = (on) => { resting = on }

    return { load, resize, start, setScene, setCount, cheer, rest, look: closet.whenReady }
  }

  root.Coco = { ...root.Coco, stage: { create, BASE } }
})(window)
