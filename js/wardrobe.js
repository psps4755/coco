/* Coco's looks: the everyday one is baked at start-up, a city outfit quietly when it is asked for. */
(function (root) {
  const { parts, outfits, fur } = root.Coco
  const PLAIN = 'plain'
  const EVERYDAY = { ...parts.create({ colors: parts.ORANGE }), costume: {} }

  const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 0))

  /* keep: how many outfits stay in memory (phones have little of it). inUse(): outfits that must not be dropped. */
  function create({ keep = 2, inUse = () => [] } = {}) {
    let looks = {}
    let asked = {} // promises of a look, by city
    let queue = Promise.resolve()

    async function load() {
      const baked = []
      for (const [name, recipe] of Object.entries(EVERYDAY.recipes)) {
        baked.push([name, recipe()])
        await nextFrame()
      }
      looks = { [PLAIN]: { sprites: Object.fromEntries(baked), shade: EVERYDAY.bodyShade, costume: EVERYDAY.costume } }
    }

    async function sew(id) {
      const { recipes, shade, costume } = outfits[id]
      const baked = []
      for (const [name, recipe] of Object.entries(recipes)) {
        const made = recipe(fur.bakeSteps)
        baked.push([name, made.next ? await fur.finish(made) : made])
        await nextFrame()
      }
      // Leaves, flower and anything else an outfit leaves alone come from the everyday look.
      looks = { ...looks, [id]: { sprites: { ...looks[PLAIN].sprites, ...Object.fromEntries(baked) }, shade, costume } }
      tidy(id)
      return looks[id]
    }

    /* Phones free canvas memory late, so a dropped outfit is emptied by hand, except what it shares with the everyday look. */
    function empty(look) {
      const shared = Object.values(looks[PLAIN].sprites)
      Object.values(look.sprites).filter((sprite) => !shared.includes(sprite))
        .flatMap((sprite) => [sprite.full, sprite.half]).filter(Boolean)
        .forEach(({ canvas }) => { canvas.width = 0; canvas.height = 0 })
    }

    const without = (map, id) => Object.fromEntries(Object.entries(map).filter(([key]) => key !== id))

    function tidy(latest) {
      const cities = Object.keys(looks).filter((id) => id !== PLAIN)
      const spare = cities.filter((id) => id !== latest && !inUse().includes(id))
      spare.slice(0, Math.max(0, cities.length - keep)).forEach((id) => {
        empty(looks[id])
        looks = without(looks, id)
        asked = without(asked, id)
      })
    }

    /* Resolves to the look. Outfits bake one after the other, so they never compete for the same frame. */
    function whenReady(id) {
      if (!outfits[id]) return Promise.resolve(looks[PLAIN])
      if (looks[id]) looks = { ...without(looks, id), [id]: looks[id] } // asked for again: now the newest, so the last to go
      if (!asked[id]) {
        const look = queue.then(() => sew(id)).catch((error) => {
          console.error(`${id} 코코를 준비하지 못했습니다:`, error)
          asked = without(asked, id) // try again next time
          return looks[PLAIN]
        })
        queue = look
        asked = { ...asked, [id]: look }
      }
      return asked[id]
    }

    const has = (id) => Boolean(looks[id])
    const get = (id) => looks[id] || looks[PLAIN]

    return { load, has, get, whenReady }
  }

  root.Coco = { ...root.Coco, wardrobe: { create, PLAIN } }
})(window)
