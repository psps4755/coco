/* Small spring helpers. Springs are plain values; step() returns a new one. */
(function (root) {
  const MAX_STEP = 1 / 120

  const create = (value, stiffness = 120, damping = 14) => ({
    value, target: value, velocity: 0, stiffness, damping,
  })

  function step(spring, dt) {
    const count = Math.max(1, Math.ceil(dt / MAX_STEP))
    const h = dt / count
    let { value, velocity } = spring
    for (let i = 0; i < count; i += 1) {
      velocity += (spring.stiffness * (spring.target - value) - spring.damping * velocity) * h
      value += velocity * h
    }
    return { ...spring, value, velocity }
  }

  const to = (spring, target, options = {}) => ({ ...spring, ...options, target })

  const mapSprings = (springs, fn) =>
    Object.fromEntries(Object.entries(springs).map(([k, s]) => [k, fn(s, k)]))

  const stepAll = (springs, dt) => mapSprings(springs, (s) => step(s, dt))
  const aim = (springs, targets) =>
    mapSprings(springs, (s, k) => (k in targets ? to(s, targets[k]) : s))
  const values = (springs) => mapSprings(springs, (s) => s.value)

  root.Coco = { ...(root.Coco || {}), spring: { create, step, to, stepAll, aim, values } }
})(window)
