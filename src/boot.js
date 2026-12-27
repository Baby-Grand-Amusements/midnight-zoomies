const track = id('track')
function steer(e) {
  const r = track.getBoundingClientRect()
  pointer = {
    x: clamp(((e.clientX - r.left) / r.width) * W, 66, W - 66),
    y: clamp(((e.clientY - r.top) / r.height) * H, 181, 734),
  }
}
track.addEventListener('pointerdown', (e) => {
  if (!['ready', 'run'].includes(mode) || hold !== null) return
  e.preventDefault()
  unlock()
  start()
  track.setPointerCapture(e.pointerId)
  hold = e.pointerId
  steer(e)
  const now = performance.now()
  if (e.button === 2 || now - lastTap < 275) dash()
  lastTap = now
})
track.addEventListener('pointermove', (e) => {
  if (hold === e.pointerId) steer(e)
})
track.addEventListener('lostpointercapture', (e) => {
  if (hold === e.pointerId) hold = null
})
track.addEventListener('pointercancel', (e) => {
  if (hold === e.pointerId) resetInput()
})
track.oncontextmenu = (e) => e.preventDefault()
id('dash').onpointerdown = (e) => {
  e.preventDefault()
  dash()
}
id('dash').onclick = (e) => {
  if (!e.detail) dash()
}
for (const [name, action] of Object.entries({
  start: floors,
  classic: () => pick(0),
  help: learn,
  riders: chooseRider,
  settings: options,
  pause: options,
})) {
  id(name).onclick = () => {
    if (!chair) return
    unlock()
    snd()
    action()
  }
}
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const k = e.key.toLowerCase()
  if (k === 'escape' || k === 'p') {
    if (e.repeat) return
    if (mode === 'run' || mode === 'ready') options()
    else if (mode === 'menu' || mode === 'pause') id('actions').firstChild.click()
    else if (mode === 'help' || mode === 'floors' || mode === 'riders') home()
    else if (mode === 'scores') floors()
    return
  }
  if (
    ['end', 'title'].includes(mode) &&
    ['enter', ' '].includes(k) &&
    !e.repeat &&
    e.target.tagName !== 'BUTTON'
  ) {
    e.preventDefault()
    if (chair && !id('screen').classList.contains('later')) {
      unlock()
      if (mode === 'title') floors()
      else id('actions').firstChild.click()
    }
    return
  }
  if (!['run', 'ready'].includes(mode)) return
  if (dirKeys.includes(k)) {
    e.preventDefault()
    keys.add(k)
    pointer = null
    start()
  } else if (k === ' ' || k === 'shift') {
    e.preventDefault()
    if (!e.repeat) dash()
  }
})
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
function pauseOnLeave() {
  if (mode === 'run') options()
  keys.clear()
}
window.addEventListener('blur', pauseOnLeave)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseOnLeave()
    tune.pause()
  } else if (ctx) unlock()
})
id('title').style.backgroundImage = 'url(' + art.splash + ')'
home()
async function launch() {
  await Promise.all(
    Object.keys(art).map(async (k) => {
      const image = new Image()
      image.src = art[k]
      await image.decode()
      pics[k] = image
    })
  )
  await document.fonts.ready
  new Phaser.Game({
    type: Phaser.CANVAS,
    width: W,
    height: H,
    parent: 'track',
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scene: {
      create() {
        const tex = this.textures.createCanvas('rink', W, H)
        this.add.image(0, 0, 'rink').setOrigin(0, 0)
        c = tex.getContext()
        c.imageSmoothingQuality = 'high'
        cachedArt()
        cacheRiders()
        makeProps()
        id('start').textContent = 'MALL RUN'
        id('start').disabled = false
      },
      update(t, ms) {
        if (mode !== 'run' && mode !== 'ready') return
        const elapsed = Math.min(0.08, ms / 1000)
        age += elapsed
        if (mode === 'run') {
          const n = Math.ceil(elapsed * 100)
          for (let j = 0; j < n && mode === 'run'; j++) step(elapsed / n)
          hud()
        }
        draw()
      },
    },
  })
}
launch().catch((e) => {
  console.error(e)
  id('start').textContent = 'RELOAD TO RETRY'
})
