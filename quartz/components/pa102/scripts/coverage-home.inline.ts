// Landing interactivity: the 3D classroom, the finals countdown, showcase
// tabs, the stills gallery, and scroll reveals. Everything degrades: no
// WebGL/JS still leaves working coverage links, both tab panels, the first
// still, and all content visible.
import * as THREE from "three"
// NOTE: the "three/addons/…" specifier needs moduleResolution bundler/nodenext,
// but this repo pins "node" (Quartz itself relies on it), so the equivalent
// examples/jsm file is imported instead. Revisit if three drops that path.
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"

document.addEventListener("nav", () => {
  const root = document.querySelector<HTMLElement>(".coverage-home")
  if (!root) return
  const cleanups: (() => void)[] = []
  const later = (fn: () => void) => {
    cleanups.push(fn)
    window.addCleanup(fn)
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  // ---- countdown (live thing): days until the Dec 12 finals ----------------
  for (const el of root.querySelectorAll<HTMLElement>("[data-countdown]")) {
    const target = new Date(2026, 11, 12)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const days = Math.round((target.getTime() - today.getTime()) / 86400000)
    const fig = el.querySelector("[data-countdown-days]")
    if (fig) fig.textContent = days >= 0 ? String(days) : "0"
    const label = el.querySelector("[data-countdown-label]")
    if (label) {
      label.textContent =
        days > 1
          ? `days until finals · December 12, 2026`
          : days === 1
            ? `one day until finals · December 12, 2026`
            : days === 0
              ? `finals day · good luck`
              : `finals exam week`
    }
  }

  // ---- showcase tabs (progressive enhancement over anchor links) -----------
  // Without JS the anchors jump to their panels; with JS they become real
  // tabs (buttons choose panels by index, so no hash ever enters the URL).
  const tabs = root.querySelector("[data-tabs]")
  if (tabs) {
    const links = [...tabs.querySelectorAll<HTMLAnchorElement>("[data-tab]")]
    const panels = links
      .map((b) => root.querySelector<HTMLElement>(b.getAttribute("href") ?? ""))
      .filter((p): p is HTMLElement => p !== null)
    if (links.length > 0 && panels.length === links.length) {
      tabs.setAttribute("role", "tablist")
      const buttons = links.map((link) => {
        const button = document.createElement("button")
        button.type = "button"
        button.textContent = link.textContent
        button.setAttribute("role", "tab")
        link.replaceWith(button)
        return button
      })
      const show = (active: HTMLButtonElement) => {
        buttons.forEach((b, i) => {
          const selected = b === active
          b.setAttribute("aria-selected", String(selected))
          b.tabIndex = selected ? 0 : -1
          panels[i].setAttribute("role", "tabpanel")
          panels[i].hidden = !selected
        })
      }
      show(buttons[0])
      buttons.forEach((b) => {
        const onClick = () => show(b)
        b.addEventListener("click", onClick)
        later(() => b.removeEventListener("click", onClick))
      })
    }
  }

  // ---- stills gallery: tap pins the next still (retiming a running CSS
  // crossfade is unreliable, so the first tap hands control to the visitor:
  // animations stop and explicit opacities take over).
  const gallery = root.querySelector<HTMLElement>("[data-gallery]")
  if (gallery) {
    const frames = [...gallery.querySelectorAll<HTMLElement>("[data-frame]")]
    const captions = [...gallery.querySelectorAll<HTMLElement>("[data-caption]")]
    const current = () => {
      let best = 0
      let bestOp = -1
      frames.forEach((frame, i) => {
        const op = Number.parseFloat(getComputedStyle(frame).opacity || "0")
        if (op > bestOp) {
          bestOp = op
          best = i
        }
      })
      return best
    }
    const advance = () => {
      const next = (current() + 1) % frames.length
      gallery.classList.add("is-manual")
      frames.forEach((frame, i) => {
        frame.style.opacity = i === next ? "1" : "0"
      })
      captions.forEach((caption, i) => {
        caption.style.opacity = i === next ? "1" : "0"
      })
    }
    gallery.addEventListener("click", advance)
    later(() => gallery.removeEventListener("click", advance))
  }

  // ---- scroll reveals (content stays visible without motion) ---------------
  const revealable = [...root.querySelectorAll("[data-reveal]")]
  if (!reducedMotion && revealable.length > 0 && "IntersectionObserver" in window) {
    root.classList.add("reveal-ready")
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in")
            seen.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.15 },
    )
    for (const el of revealable) seen.observe(el)
    later(() => seen.disconnect())
  }

  // ---- 3D classroom ---------------------------------------------------------
  const stage = root.querySelector<HTMLElement>("[data-classroom]")
  if (!stage) return
  const midtermUrl = stage.dataset.midtermUrl ?? "./Midterm"
  const finalsUrl = stage.dataset.finalsUrl ?? "./Finals"

  try {
    initClassroom(stage, { midtermUrl, finalsUrl, reducedMotion, later })
    stage.classList.add("is-live")
  } catch {
    stage.classList.add("is-fallback")
  }
})

type ClassroomLinks = {
  midtermUrl: string
  finalsUrl: string
  reducedMotion: boolean
  later: (fn: () => void) => void
}

function canvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("no 2d context")
  draw(ctx)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function initClassroom(stage: HTMLElement, links: ClassroomLinks) {
  const { midtermUrl, finalsUrl, reducedMotion, later } = links
  const canvas = stage.querySelector<HTMLCanvasElement>("canvas")
  const tooltip = stage.querySelector<HTMLElement>("[data-hotspot-tip]")
  if (!canvas) throw new Error("no canvas")

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x10151a)

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 60)
  camera.position.set(2.6, 2.15, 3.4)

  // Room shell: 7.2 wide, 10 deep, 2.7 high. Front (boards) at z = -5.
  const W = 7.2,
    D = 10,
    H = 2.7
  const mat = {
    front: new THREE.MeshStandardMaterial({ color: 0xedf0ec, roughness: 0.9 }),
    rear: new THREE.MeshStandardMaterial({ color: 0xe8eae6, roughness: 0.9 }),
    side: new THREE.MeshStandardMaterial({ roughness: 0.85 }),
    floor: new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.08 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xf2f3f1, roughness: 0.95 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x9a6b3c, roughness: 0.6 }),
    woodDark: new THREE.MeshStandardMaterial({ color: 0x5d4126, roughness: 0.65 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf4f5f4, roughness: 0.5 }),
    black: new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.6 }),
    chairGray: new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.55 }),
    glassBoard: new THREE.MeshStandardMaterial({
      color: 0xcfdcd4,
      roughness: 0.18,
      metalness: 0.12,
    }),
    screen: new THREE.MeshBasicMaterial({ toneMapped: false }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xf6fbff, toneMapped: false }),
    sky: new THREE.MeshBasicMaterial({ color: 0xbdd3e2, toneMapped: false }),
  }

  // Procedural surfaces: beige panel seams, floor tiles, ceiling grid.
  const sideTex = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#c9b896"
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = "#b3a180"
    for (const x of [0, 64, 128, 192]) ctx.fillRect(x, 0, 3, 256)
  })
  sideTex.wrapS = sideTex.wrapT = THREE.RepeatWrapping
  sideTex.repeat.set(3, 1)
  mat.side.map = sideTex

  const floorTex = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#d7d9d6"
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = "#b9bcb7"
    ctx.fillRect(0, 0, 256, 3)
    ctx.fillRect(0, 0, 3, 256)
  })
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping
  floorTex.repeat.set(6, 8)
  mat.floor.map = floorTex

  const box = (
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    ry = 0,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
    mesh.position.set(x, y, z)
    mesh.rotation.y = ry
    scene.add(mesh)
    return mesh
  }

  // Floor, ceiling, walls (planes face inward).
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat.floor)
  floor.rotation.x = -Math.PI / 2
  scene.add(floor)
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat.ceiling)
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.y = H
  scene.add(ceiling)
  const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat.front)
  front.position.set(0, H / 2, -D / 2)
  scene.add(front)
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat.rear)
  rear.position.set(0, H / 2, D / 2)
  rear.rotation.y = Math.PI
  scene.add(rear)
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), mat.side)
    wall.position.set((side * W) / 2, H / 2, 0)
    wall.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2
    scene.add(wall)
  }

  // Ceiling lights: emissive panels + speaker discs.
  for (const [x, z] of [
    [-1.6, -2.2],
    [1.6, -2.2],
    [-1.6, 2.2],
    [1.6, 2.2],
  ] as const) {
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), mat.lamp)
    lamp.rotation.x = Math.PI / 2
    lamp.position.set(x, H - 0.01, z)
    scene.add(lamp)
  }

  // Glass whiteboards on the front wall; the right one carries the room's
  // actual Jones Law chart (photographed, faceless crop).
  const boardTex = new THREE.TextureLoader().load(
    "assets/still-whiteboard.jpg",
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      renderOnce()
    },
    undefined,
    () => {},
  )
  const chartMat = new THREE.MeshStandardMaterial({
    color: 0xdfe6e0,
    roughness: 0.25,
    map: boardTex,
  })
  box(2.2, 1.2, 0.04, mat.glassBoard, -0.9, 1.62, -D / 2 + 0.05)
  const finalsBoard = box(2.2, 1.2, 0.04, chartMat, 1.5, 1.62, -D / 2 + 0.05)
  finalsBoard.userData = { url: finalsUrl, label: "Finals Coverage — open the finals reviewer" }
  // Taped schedule sheet observed on the right board.
  box(0.22, 0.3, 0.01, mat.white, 2.25, 1.62, -D / 2 + 0.08)

  // Door with slit window at the front-right.
  box(0.95, 2.1, 0.08, mat.woodDark, 3.0, 1.05, -D / 2 + 0.04)
  const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.1), mat.sky)
  slit.position.set(3.0, 1.35, -D / 2 + 0.09)
  scene.add(slit)
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), mat.chairGray)
  knob.position.set(2.68, 1.0, -D / 2 + 0.1)
  scene.add(knob)

  // Smartboard on its easel stand, front-left, angled toward the room.
  const smart = new THREE.Group()
  smart.position.set(-2.5, 0, -4.1)
  smart.rotation.y = 0.18
  scene.add(smart)
  const shell = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 0.07), mat.white)
  shell.position.y = 1.5
  smart.add(shell)
  const screenTex = canvasTexture(1024, 600, (ctx) => {
    ctx.fillStyle = "#0d1319"
    ctx.fillRect(0, 0, 1024, 600)
    ctx.fillStyle = "#00c030"
    ctx.fillRect(64, 64, 18, 18)
    ctx.fillStyle = "#8fa3b0"
    ctx.font = "600 30px system-ui, sans-serif"
    ctx.fillText("PA 102 · PHILIPPINE ADMINISTRATION", 100, 92)
    ctx.fillStyle = "#f2f5f7"
    ctx.font = "800 118px system-ui, sans-serif"
    ctx.fillText("Midterm", 60, 250)
    ctx.fillStyle = "#00c030"
    ctx.font = "700 40px system-ui, sans-serif"
    ctx.fillText("NOW SHOWING · 17 TOPICS", 64, 330)
    ctx.fillStyle = "#33414d"
    ctx.fillRect(64, 380, 896, 3)
    ctx.fillStyle = "#f2f5f7"
    ctx.font = "800 84px system-ui, sans-serif"
    ctx.fillText("Finals", 60, 490)
    ctx.fillStyle = "#e8a33d"
    ctx.font = "700 40px system-ui, sans-serif"
    ctx.fillText("COMING DEC 12", 64, 552)
  })
  mat.screen.map = screenTex
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.9), mat.screen)
  screen.position.set(0, 1.5, 0.037)
  screen.userData = { url: midtermUrl, label: "Midterm Coverage — open the midterm reviewer" }
  smart.add(screen)
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.65, 0.07), mat.white)
    leg.position.set(side * 0.62, 0.8, -0.12)
    leg.rotation.x = -0.22
    leg.rotation.z = side * -0.12
    smart.add(leg)
  }
  const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16), mat.black)
  puck.position.set(0, 2.03, 0)
  smart.add(puck)

  // Teacher desk + laptop + papers, front-center.
  box(1.6, 0.06, 0.7, mat.wood, 0.2, 0.74, -3.4)
  box(0.06, 0.72, 0.66, mat.woodDark, -0.55, 0.37, -3.4)
  box(0.06, 0.72, 0.66, mat.woodDark, 0.95, 0.37, -3.4)
  box(0.34, 0.02, 0.24, mat.black, 0.0, 0.78, -3.35, 0.15)
  const laptopGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.2), mat.sky)
  laptopGlow.position.set(-0.03, 0.88, -3.44)
  laptopGlow.rotation.x = -0.25
  laptopGlow.rotation.y = 0.15
  scene.add(laptopGlow)
  box(0.24, 0.005, 0.32, mat.white, 0.55, 0.775, -3.45, -0.2)

  // Credenza under the right board: router, remote, eraser, cables.
  box(1.4, 0.45, 0.5, mat.woodDark, 1.5, 0.225, -4.55)
  box(0.24, 0.04, 0.16, mat.black, 1.3, 0.47, -4.55)
  for (const dx of [-0.08, 0.08]) {
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), mat.black)
    antenna.position.set(1.3 + dx, 0.56, -4.6)
    scene.add(antenna)
  }
  box(0.05, 0.015, 0.14, mat.white, 1.62, 0.46, -4.5)
  box(
    0.12,
    0.035,
    0.05,
    new THREE.MeshStandardMaterial({ color: 0xd8b62a, roughness: 0.6 }),
    1.82,
    0.47,
    -4.55,
  )

  // Student tablet-arm chairs, instanced: 4 columns x 4 rows facing front.
  const chairPositions: [number, number][] = []
  for (const z of [-0.8, 0.9, 2.6, 4.0])
    for (const x of [-2.4, -0.8, 0.8, 2.4]) chairPositions.push([x, z])
  const dummy = new THREE.Object3D()
  const seat = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.46, 0.05, 0.44),
    mat.chairGray,
    chairPositions.length,
  )
  const back = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.44, 0.5, 0.05),
    mat.chairGray,
    chairPositions.length,
  )
  const tablet = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.3, 0.03, 0.4),
    mat.chairGray,
    chairPositions.length,
  )
  const legGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8)
  const legs = new THREE.InstancedMesh(legGeo, mat.black, chairPositions.length * 4)
  chairPositions.forEach(([x, z], i) => {
    dummy.rotation.set(0, 0, 0)
    dummy.position.set(x, 0.45, z)
    dummy.updateMatrix()
    seat.setMatrixAt(i, dummy.matrix)
    dummy.position.set(x, 0.72, z + 0.22)
    dummy.updateMatrix()
    back.setMatrixAt(i, dummy.matrix)
    dummy.position.set(x + 0.3, 0.62, z + 0.05)
    dummy.updateMatrix()
    tablet.setMatrixAt(i, dummy.matrix)
    ;[
      [-0.19, -0.18],
      [0.19, -0.18],
      [-0.19, 0.18],
      [0.19, 0.18],
    ].forEach(([dx, dz], k) => {
      dummy.position.set(x + dx, 0.225, z + dz)
      dummy.updateMatrix()
      legs.setMatrixAt(i * 4 + k, dummy.matrix)
    })
  })
  scene.add(seat, back, tablet, legs)

  // Projector on a short pole + faint beam toward the front.
  box(0.36, 0.12, 0.28, mat.white, 0.3, 2.52, 1.5)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 10), mat.white)
  pole.position.set(0.3, 2.63, 1.5)
  scene.add(pole)
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(0.9, 4.2, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xd8e8f5,
      transparent: true,
      opacity: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  )
  beam.position.set(0.3, 2.1, -0.7)
  beam.rotation.x = Math.PI / 2 - 0.18
  scene.add(beam)

  // Rear window bank + blinds + aircon units.
  box(5.6, 0.9, 0.06, mat.black, 0, 1.9, D / 2 - 0.03)
  const daylight = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.78), mat.sky)
  daylight.position.set(0, 1.9, D / 2 - 0.065)
  daylight.rotation.y = Math.PI
  scene.add(daylight)
  const slatGeo = new THREE.BoxGeometry(5.4, 0.02, 0.02)
  const slats = new THREE.InstancedMesh(slatGeo, mat.white, 9)
  for (let i = 0; i < 9; i++) {
    dummy.rotation.set(0, 0, 0)
    dummy.position.set(0, 1.56 + i * 0.085, D / 2 - 0.1)
    dummy.updateMatrix()
    slats.setMatrixAt(i, dummy.matrix)
  }
  scene.add(slats)
  box(1.0, 0.3, 0.24, mat.white, -2.0, 2.42, D / 2 - 0.14)
  box(1.0, 0.3, 0.24, mat.white, 2.0, 2.42, D / 2 - 0.14)

  // Soft grounding blobs under the desk and smartboard (baked gradients).
  const blobTex = canvasTexture(128, 128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 8, 64, 64, 62)
    gradient.addColorStop(0, "rgba(10,14,18,0.42)")
    gradient.addColorStop(1, "rgba(10,14,18,0)")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  })
  for (const [w, d, x, z] of [
    [2.0, 1.4, 0.2, -3.4],
    [2.0, 1.0, -2.5, -4.1],
  ] as const) {
    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }),
    )
    blob.rotation.x = -Math.PI / 2
    blob.position.set(x, 0.005, z)
    scene.add(blob)
  }

  scene.add(new THREE.HemisphereLight(0xdfe8f0, 0x8a7f6a, 1.1))
  scene.add(new THREE.AmbientLight(0xfff4e6, 0.3))
  const sun = new THREE.DirectionalLight(0xfff1de, 1.5)
  sun.position.set(3, 5, 4)
  scene.add(sun)

  const controls = new OrbitControls(camera, canvas)
  controls.target.set(-0.7, 1.0, -3.0)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.enablePan = false
  controls.rotateSpeed = 0.55
  controls.minDistance = 3
  controls.maxDistance = 8
  controls.minPolarAngle = 0.7
  controls.maxPolarAngle = 1.52
  controls.minAzimuthAngle = -0.3
  controls.maxAzimuthAngle = 1.1
  controls.autoRotate = !reducedMotion
  controls.autoRotateSpeed = -0.35
  const stopDrift = () => {
    controls.autoRotate = false
  }
  controls.addEventListener("start", stopDrift)
  later(() => controls.removeEventListener("start", stopDrift))

  // Hotspots: the smartboard opens Midterm, the chart board opens Finals.
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const hotspots = [screen, finalsBoard]
  const pick = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    )
    raycaster.setFromCamera(pointer, camera)
    const [hit] = raycaster.intersectObjects(hotspots, false)
    return hit?.object ?? null
  }
  const onMove = (event: PointerEvent) => {
    if (!tooltip || event.pointerType === "touch") return
    const hit = pick(event)
    const data = hit?.userData as { label?: string } | undefined
    if (data?.label) {
      tooltip.textContent = data.label
      tooltip.hidden = false
      const rect = stage.getBoundingClientRect()
      tooltip.style.left = `${event.clientX - rect.left + 14}px`
      tooltip.style.top = `${event.clientY - rect.top + 12}px`
      canvas.style.cursor = "pointer"
    } else {
      tooltip.hidden = true
      canvas.style.cursor = ""
    }
  }
  let downAt = 0
  const onDown = () => {
    downAt = performance.now()
  }
  const onUp = (event: PointerEvent) => {
    // A drag orbits; only a quick tap follows the hotspot.
    if (performance.now() - downAt > 350) return
    const hit = pick(event)
    const url = (hit?.userData as { url?: string } | undefined)?.url
    if (url) window.location.assign(url)
  }
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerdown", onDown)
  canvas.addEventListener("pointerup", onUp)
  later(() => {
    canvas.removeEventListener("pointermove", onMove)
    canvas.removeEventListener("pointerdown", onDown)
    canvas.removeEventListener("pointerup", onUp)
  })

  // Sizing + render loop (paused offscreen and on hidden tabs).
  const resize = () => {
    const rect = stage.getBoundingClientRect()
    const w = Math.max(1, Math.floor(rect.width))
    const h = Math.max(1, Math.floor(rect.height))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderOnce()
  }
  const renderOnce = () => renderer.render(scene, camera)
  resize()
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(resize)
    ro.observe(stage)
    later(() => ro.disconnect())
  }

  let running = true
  let raf = 0
  const loop = () => {
    if (!running) return
    controls.update()
    renderer.render(scene, camera)
    raf = requestAnimationFrame(loop)
  }
  if (reducedMotion) {
    const onChange = () => renderer.render(scene, camera)
    controls.addEventListener("change", onChange)
    later(() => controls.removeEventListener("change", onChange))
    renderOnce()
  } else {
    loop()
  }
  if ("IntersectionObserver" in window) {
    const vis = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true
        if (visible && !running && !reducedMotion) {
          running = true
          loop()
        } else if (!visible) {
          running = false
          cancelAnimationFrame(raf)
        }
      },
      { threshold: 0.02 },
    )
    vis.observe(stage)
    later(() => vis.disconnect())
  }
  const onVisibility = () => {
    if (document.hidden) {
      running = false
      cancelAnimationFrame(raf)
    } else if (!reducedMotion && running === false) {
      running = true
      loop()
    }
  }
  document.addEventListener("visibilitychange", onVisibility)
  later(() => document.removeEventListener("visibilitychange", onVisibility))

  later(() => {
    running = false
    cancelAnimationFrame(raf)
    controls.dispose()
    renderer.dispose()
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.geometry) mesh.geometry.dispose()
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const m of materials) {
        const withMap = m as THREE.MeshStandardMaterial
        withMap.map?.dispose()
        m?.dispose()
      }
    })
  })

  // First frame proves the scene works; reveal the stage.
  renderOnce()
}
