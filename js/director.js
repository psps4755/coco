/* Decides what Coco should be doing: maps scene + time to pose targets. */
(function (root) {
  const HOME_BEATS = [
    { until: 2.6, armL: 0, armR: 1, tilt: -7, wave: 'R' },
    { until: 5.4, armL: 1, armR: 0, tilt: 5, wave: 'L' },
    { until: 8.2, armL: 1, armR: 1, tilt: 1, wave: 'LR' },
  ]
  const WELCOME_BEATS = [
    { until: 1.9, smile: 1, tilt: -4 }, { until: 2.4, smile: 0, tilt: -3 }, { until: 5.4, smile: 0, tilt: -9 },
    { until: 8.4, smile: 0, tilt: 5 }, { until: 10.6, smile: 1, tilt: -4 },
  ]
  // One reaction per finished item, so every tap looks a little different.
  const SEA_POSES = [
    { armL: 1, armR: 1, tilt: 2 }, { armL: 0.1, armR: 1, tilt: -6 }, { armL: 1, armR: 0.1, tilt: 6 },
    { armL: 1, armR: 1, tilt: -3, browLift: 0.8 }, { armL: 0.5, armR: 1, tilt: -8 }, { armL: 1, armR: 0.5, tilt: 8 },
  ]
  const base = { armL: 0, armR: 0, tilt: 0, smile: 0, gazeX: 0, gazeY: 0, browLift: 0 }
  const last = (beats) => beats[beats.length - 1].until
  const beatAt = (beats, t) => beats.find((b) => t % last(beats) < b.until)

  function pose(scene, t, count, goal) {
    if (scene === 'welcome') {
      const { smile, tilt } = beatAt(WELCOME_BEATS, t)
      return { ...base, smile, tilt }
    }
    if (scene === 'home') {
      const { armL, armR, tilt } = beatAt(HOME_BEATS, t)
      return { ...base, armL, armR, tilt }
    }
    const joyful = scene !== 'sea' || count >= goal
    if (joyful) return { ...base, armL: 1, armR: 1, smile: 1, tilt: Math.sin(t * 0.9) * 5, browLift: 1 }
    return { ...base, ...SEA_POSES[count % SEA_POSES.length] }
  }

  /* Wave wobble added on top of the springs, only for raised arms. */
  function wobble(scene, t) {
    const wave = scene === 'home' ? beatAt(HOME_BEATS, t).wave : 'LR'
    const swing = (phase) => Math.sin(t * (scene === 'home' ? 8.5 : 5) + phase) * 0.075
    const afloat = scene === 'sea' || scene === 'arrive'
    return {
      armL: wave.includes('L') ? swing(0) : 0,
      armR: wave.includes('R') ? swing(1.8) : 0,
      bob: Math.sin(t * 4.2) * (scene === 'welcome' ? 0.006 : 0.013),
      drift: afloat ? Math.sin(t * 1.7) * 4 : 0,
    }
  }

  const blinkAt = (t) => {
    const phase = t % 3.7
    return phase > 3.5 ? Math.sin(((phase - 3.5) / 0.2) * Math.PI) : 0
  }

  root.Coco = { ...root.Coco, director: { pose, wobble, blinkAt } }
})(window)
