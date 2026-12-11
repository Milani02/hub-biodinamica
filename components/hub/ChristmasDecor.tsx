'use client'

import { useEffect, useRef } from 'react'

// paleta natalina derivada da marca (verde esmeralda do fundo do robô)
const PALETTE = {
  emerald: ['#34d399', '#047857', '#022c22'],
  crimson: ['#f87171', '#b91c1c', '#450a0a'],
  gold: ['#fde68a', '#c99a2e', '#4a3410'],
  frost: ['#ffffff', '#a7c4c9', '#1e3a3f'],
} as const

type Tone = keyof typeof PALETTE

// cores das faíscas dos fogos, por tom
const SPARK: Record<Tone, string[]> = {
  emerald: ['#34d399', '#a7f3d0', '#f5d78a'],
  crimson: ['#ff5a5a', '#ffb4a8', '#f5d78a'],
  gold: ['#ffd36b', '#fff1c4', '#f5b13d'],
  frost: ['#ffffff', '#cdeaf0', '#f5d78a'],
}
const TONES = Object.keys(SPARK) as Tone[]

type Ornament = {
  x: string
  len: number
  size: number
  tone: Tone
  phase: number
  star?: boolean
  mobile?: boolean
}

const ORNAMENTS: Ornament[] = [
  { x: '2%',    len: 70,  size: 34, tone: 'crimson', phase: 0,   mobile: true },
  { x: '6%',    len: 130, size: 46, tone: 'emerald', phase: 0.8, mobile: true },
  { x: '10.5%', len: 40,  size: 22, tone: 'gold',    phase: 1.6, star: true },
  { x: '14%',   len: 95,  size: 30, tone: 'frost',   phase: 0.4 },
  { x: '18%',   len: 55,  size: 24, tone: 'crimson', phase: 1.2 },

  { x: '82%',   len: 60,  size: 26, tone: 'gold',    phase: 1.0 },
  { x: '86%',   len: 105, size: 32, tone: 'crimson', phase: 0.2 },
  { x: '89.5%', len: 45,  size: 22, tone: 'gold',    phase: 1.8, star: true },
  { x: '93%',   len: 140, size: 46, tone: 'emerald', phase: 0.6, mobile: true },
  { x: '97%',   len: 75,  size: 34, tone: 'frost',   phase: 1.4, mobile: true },
]

// festão de luzinhas: 4 "barrigas" penduradas no topo
const SWAGS = 4
const BULBS_PER_SWAG = 9
const SAG = 26
const BULB_COLORS = ['#ffd36b', '#ff5a5a', '#34d399', '#e6f6ff']
const BULBS = Array.from({ length: SWAGS * BULBS_PER_SWAG }, (_, i) => {
  const seg = Math.floor(i / BULBS_PER_SWAG)
  const t = ((i % BULBS_PER_SWAG) + 0.5) / BULBS_PER_SWAG
  return {
    left: ((seg + t) / SWAGS) * 100,
    top: 4 + 4 * t * (1 - t) * SAG,
    color: BULB_COLORS[i % BULB_COLORS.length],
    tilt: (t - 0.5) * 50,
  }
})
const WIRE = Array.from({ length: SWAGS }, (_, s) => {
  const x0 = (s / SWAGS) * 100
  const x1 = ((s + 1) / SWAGS) * 100
  return `M${x0} 4 Q${(x0 + x1) / 2} ${4 + 2 * SAG} ${x1} 4`
}).join(' ')

function Bauble({ size, tone, id }: { size: number; tone: Tone; id: string }) {
  const [light, mid, dark] = PALETTE[tone]
  return (
    <svg width={size} height={size + 8} viewBox="0 0 40 48" aria-hidden>
      <defs>
        <radialGradient id={`b-${id}`} cx="35%" cy="58%" r="70%">
          <stop offset="0%" stopColor={light} />
          <stop offset="45%" stopColor={mid} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`c-${id}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#7a5a1c" />
          <stop offset="50%" stopColor="#f5d78a" />
          <stop offset="100%" stopColor="#7a5a1c" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="2.5" r="2" fill="none" stroke="#c99a2e" strokeWidth="1" />
      <rect x="15" y="4" width="10" height="5" rx="1" fill={`url(#c-${id})`} />
      <circle cx="20" cy="28" r="19" fill={`url(#b-${id})`} />
      <path d="M2.5 30 Q20 36 37.5 30" fill="none" stroke="#f5d78a" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M3.5 24 Q20 30 36.5 24" fill="none" stroke="#f5d78a" strokeOpacity="0.3" strokeWidth="0.6" strokeDasharray="1 2" />
      <ellipse cx="13" cy="19" rx="4.5" ry="7" fill="#fff" opacity="0.35" transform="rotate(30 13 19)" />
      <circle cx="11" cy="15" r="1.4" fill="#fff" opacity="0.8" />
    </svg>
  )
}

function Star({ size, id }: { size: number; id: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="xmas-twinkle">
      <defs>
        <linearGradient id={`s-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff4c2" />
          <stop offset="55%" stopColor="#e0b24a" />
          <stop offset="100%" stopColor="#8a6418" />
        </linearGradient>
      </defs>
      <path
        d="M20 1 L24.7 14.6 L39 15 L27.6 23.6 L31.8 37.5 L20 29.2 L8.2 37.5 L12.4 23.6 L1 15 L15.3 14.6 Z"
        fill={`url(#s-${id})`}
      />
    </svg>
  )
}

// ── motor de partículas ─────────────────────────────────────────────────────

type Particle = {
  x: number; y: number; vx: number; vy: number
  age: number; life: number
  color: string; size: number
  gravity: number; drag: number
  glitter?: boolean
  sparkle?: boolean   // desenhada como estrelinha de 4 pontas
  flash?: boolean     // clarão redondo no ponto da explosão
}

type Rocket = { x: number; y: number; vx: number; vy: number; ty: number; tone: Tone; kind: Burst }
type Burst = 'peony' | 'ring' | 'willow' | 'star'
const BURSTS: Burst[] = ['peony', 'ring', 'willow', 'star', 'peony', 'star']

type Flake = { x: number; y: number; r: number; vy: number; drift: number; a: number }

const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)]
const rand = (a: number, b: number) => a + Math.random() * (b - a)

// contorno de uma estrela de 5 pontas, amostrado em n pontos (raio normalizado)
function starOutline(n: number) {
  const verts: [number, number][] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 1 : 0.42
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    verts.push([Math.cos(a) * r, Math.sin(a) * r])
  }
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const f = (i / n) * 10
    const k = Math.floor(f)
    const t = f - k
    const [ax, ay] = verts[k]
    const [bx, by] = verts[(k + 1) % 10]
    pts.push([ax + (bx - ax) * t, ay + (by - ay) * t])
  }
  return pts
}
const STAR_PTS = starOutline(110)

export function ChristmasDecor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const swingRefs = useRef<(HTMLDivElement | null)[]>([])
  const ballRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    function resize() {
      w = window.innerWidth
      h = window.innerHeight
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const particles: Particle[] = []
    const rockets: Rocket[] = []
    const MAX = 2200
    const add = (p: Particle) => { if (particles.length < MAX) particles.push(p) }

    const flakes: Flake[] = Array.from({ length: w < 640 ? 40 : 90 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: rand(0.4, 2.2), vy: rand(0.2, 0.65), drift: Math.random() * 7, a: rand(0.25, 0.75),
    }))

    // ── explosões ──
    function explode(x: number, y: number, kind: Burst, tone: Tone, scale = 1) {
      const cols = SPARK[tone]
      add({ x, y, vx: 0, vy: 0, age: 0, life: 14, color: cols[1], size: 70 * scale, gravity: 0, drag: 1, flash: true })

      if (kind === 'peony') {
        const n = 110
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2
          const s = rand(2.6, 5.2) * scale
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, age: 0, life: rand(55, 85),
            color: i % 3 === 0 ? cols[1] : cols[0], size: rand(1.2, 2.4), gravity: 0.045, drag: 0.965, glitter: i % 4 === 0 })
        }
      } else if (kind === 'ring') {
        const n = 72
        const tilt = rand(0.45, 1)
        const rot = Math.random() * Math.PI
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2
          const s = 4.4 * scale
          const ex = Math.cos(a) * s
          const ey = Math.sin(a) * s * tilt
          add({ x, y, vx: ex * Math.cos(rot) - ey * Math.sin(rot), vy: ex * Math.sin(rot) + ey * Math.cos(rot),
            age: 0, life: 70, color: cols[0], size: 2, gravity: 0.035, drag: 0.968 })
        }
        for (let i = 0; i < 30; i++) {
          const a = Math.random() * Math.PI * 2
          const s = rand(0.5, 1.6) * scale
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, age: 0, life: 60, color: cols[2], size: 1.6, gravity: 0.03, drag: 0.97, glitter: true })
        }
      } else if (kind === 'willow') {
        const n = 120
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2
          const s = Math.sqrt(Math.random()) * 4.2 * scale
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.6, age: 0, life: rand(110, 160),
            color: pick(['#ffd36b', '#f5b13d', '#fff1c4']), size: rand(1, 2), gravity: 0.055, drag: 0.955, glitter: true })
        }
      } else {
        const rot = rand(-0.25, 0.25)
        for (const [px, py] of STAR_PTS) {
          const s = 5.4 * scale
          const vx = (px * Math.cos(rot) - py * Math.sin(rot)) * s
          const vy = (px * Math.sin(rot) + py * Math.cos(rot)) * s
          add({ x, y, vx, vy, age: 0, life: 78, color: cols[0], size: 2, gravity: 0.02, drag: 0.962 })
        }
        for (let i = 0; i < 24; i++) {
          const a = Math.random() * Math.PI * 2
          add({ x, y, vx: Math.cos(a) * rand(0.3, 1.2), vy: Math.sin(a) * rand(0.3, 1.2), age: 0, life: 70,
            color: '#fff6e0', size: 1.4, gravity: 0.02, drag: 0.97, glitter: true })
        }
      }
    }

    function launch(tx: number, ty: number, kind: Burst = pick(BURSTS), tone: Tone = pick(TONES)) {
      const x = tx + rand(-60, 60)
      const y = h + 10
      const frames = rand(45, 60)
      rockets.push({ x, y, vx: (tx - x) / frames, vy: (ty - y) / frames * 1.25, ty, tone, kind })
    }

    // ── poeira estelar (cursor e caneta do título) ──
    function dust(x: number, y: number, n: number, spread = 1) {
      for (let i = 0; i < n; i++) {
        const sparkle = Math.random() < 0.18
        add({ x: x + rand(-3, 3), y: y + rand(-3, 3), vx: rand(-0.6, 0.6) * spread, vy: rand(-0.7, 0.4) * spread,
          age: 0, life: rand(35, 70), color: pick(['#ffd36b', '#fff1c4', '#f5b13d', '#ffffff']),
          size: sparkle ? rand(3, 5) : rand(0.6, 1.8), gravity: 0.025, drag: 0.97, glitter: !sparkle, sparkle })
      }
    }

    // ── enfeites com física de pêndulo ──
    const swing = ORNAMENTS.map(() => ({ angle: 0, vel: 0, popped: false }))
    let lastMx = -1
    let lastMy = -1

    function ornamentCenter(i: number) {
      const el = ballRefs.current[i]
      if (!el || el.offsetParent === null) return null
      const r = el.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }
    }

    function onMove(e: PointerEvent) {
      const x = e.clientX
      const y = e.clientY
      if (lastMx >= 0) {
        const dx = x - lastMx
        const speed = Math.hypot(dx, y - lastMy)
        if (finePointer && speed > 2) dust(x, y, Math.min(4, 1 + Math.floor(speed / 12)))
        // empurra os enfeites que o cursor atravessa
        for (let i = 0; i < ORNAMENTS.length; i++) {
          const c = ornamentCenter(i)
          if (!c) continue
          if (Math.hypot(x - c.x, y - c.y) < c.r + 18) {
            swing[i].vel += Math.max(-0.05, Math.min(0.05, dx * -0.0022))
          }
        }
      }
      lastMx = x
      lastMy = y
    }

    function onClick(e: MouseEvent) {
      const target = e.target as Element | null
      if (target?.closest('a, button, input, textarea, select, [role="button"], canvas')) return
      // clique num enfeite: ele estoura em fogos e renasce depois
      for (let i = 0; i < ORNAMENTS.length; i++) {
        const c = ornamentCenter(i)
        if (!c || swing[i].popped) continue
        if (Math.hypot(e.clientX - c.x, e.clientY - c.y) < c.r + 8) {
          const o = ORNAMENTS[i]
          swing[i].popped = true
          explode(c.x, c.y, o.star ? 'star' : 'peony', o.tone, 0.7)
          const ball = ballRefs.current[i]
          if (ball) { ball.style.opacity = '0'; ball.style.transform = 'scale(0.6)' }
          setTimeout(() => {
            swing[i].popped = false
            if (ball) { ball.style.opacity = '1'; ball.style.transform = 'scale(1)' }
          }, 4000)
          return
        }
      }
      launch(e.clientX, e.clientY)
    }

    // saudação terminou de ser escrita → salva de fogos ao redor do título
    function onSalvo(e: Event) {
      const { x, y, width } = (e as CustomEvent<{ x: number; y: number; width: number }>).detail
      const shots: [number, number, Burst, Tone, number][] = [
        [x - width * 0.55, y - 10, 'peony', 'emerald', 0],
        [x + width * 0.55, y - 10, 'peony', 'crimson', 180],
        [x, y - 40, 'star', 'gold', 420],
        [x - width * 0.85, y + 70, 'ring', 'frost', 700],
        [x + width * 0.85, y + 70, 'willow', 'gold', 900],
      ]
      for (const [sx, sy, kind, tone, delay] of shots) {
        setTimeout(() => explode(sx, sy, kind, tone, 0.85), delay)
      }
    }
    function onPen(e: Event) {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail
      dust(x, y, 5, 1.6)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('click', onClick)
    window.addEventListener('xmas:salvo', onSalvo)
    window.addEventListener('xmas:pen', onPen)

    // fogos automáticos de tempos em tempos
    let autoTimer: ReturnType<typeof setTimeout>
    function scheduleAuto() {
      autoTimer = setTimeout(() => {
        if (!document.hidden) {
          launch(rand(w * 0.08, w * 0.92), rand(h * 0.12, h * 0.42))
          if (Math.random() < 0.3) setTimeout(() => launch(rand(w * 0.08, w * 0.92), rand(h * 0.12, h * 0.42)), 350)
        }
        scheduleAuto()
      }, rand(2600, 5200))
    }
    const firstAuto = setTimeout(scheduleAuto, 4000)

    // ── loop ──
    let raf = 0
    let last = performance.now()
    let t = 0
    function frame(now: number) {
      const k = Math.min((now - last) / 16.67, 3)
      last = now
      t += k / 60

      // rastro: apaga parcialmente o quadro anterior
      ctx!.globalCompositeOperation = 'destination-out'
      ctx!.fillStyle = `rgba(0,0,0,${Math.min(1, 0.28 * k)})`
      ctx!.fillRect(0, 0, w, h)
      ctx!.globalCompositeOperation = 'lighter'

      // neve
      for (const f of flakes) {
        f.y += f.vy * k
        f.drift += 0.01 * k
        f.x += Math.sin(f.drift) * 0.3 * k
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w }
        ctx!.globalAlpha = f.a
        ctx!.fillStyle = '#ffffff'
        ctx!.beginPath()
        ctx!.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx!.fill()
      }

      // foguetes subindo
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.x += r.vx * k
        r.y += r.vy * k
        r.vy *= Math.pow(0.985, k)
        add({ x: r.x, y: r.y, vx: rand(-0.3, 0.3), vy: rand(0.5, 1.2), age: 0, life: rand(18, 30),
          color: '#ffcf7a', size: rand(0.8, 1.6), gravity: 0.02, drag: 0.95, glitter: true })
        if (r.y <= r.ty || r.vy > -0.8) {
          explode(r.x, r.y, r.kind, r.tone)
          rockets.splice(i, 1)
        }
      }

      // partículas
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.age += k
        if (p.age >= p.life) { particles.splice(i, 1); continue }
        const drag = Math.pow(p.drag, k)
        p.vx *= drag
        p.vy = p.vy * drag + p.gravity * k
        p.x += p.vx * k
        p.y += p.vy * k
        const life = 1 - p.age / p.life

        if (p.flash) {
          const g = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
          g.addColorStop(0, p.color)
          g.addColorStop(1, 'transparent')
          ctx!.globalAlpha = life * 0.55
          ctx!.fillStyle = g
          ctx!.fillRect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2)
          continue
        }

        let alpha = Math.min(1, life * 1.4)
        if (p.glitter) alpha *= Math.random() < 0.35 ? 0.2 : 1
        ctx!.globalAlpha = alpha
        ctx!.fillStyle = p.color
        if (p.sparkle) {
          const s = p.size * life
          ctx!.beginPath()
          ctx!.moveTo(p.x, p.y - s)
          ctx!.quadraticCurveTo(p.x, p.y, p.x + s, p.y)
          ctx!.quadraticCurveTo(p.x, p.y, p.x, p.y + s)
          ctx!.quadraticCurveTo(p.x, p.y, p.x - s, p.y)
          ctx!.quadraticCurveTo(p.x, p.y, p.x, p.y - s)
          ctx!.fill()
        } else {
          ctx!.beginPath()
          ctx!.arc(p.x, p.y, p.size * (0.4 + 0.6 * life), 0, Math.PI * 2)
          ctx!.fill()
        }
      }
      ctx!.globalAlpha = 1

      // pêndulos: mola + amortecimento + uma brisa suave
      for (let i = 0; i < ORNAMENTS.length; i++) {
        const o = ORNAMENTS[i]
        const s = swing[i]
        const stiffness = 0.0016 * (120 / (o.len + o.size))
        const breeze = Math.sin(t * 1.1 + o.phase * 2) * 0.00012
        s.vel += (-s.angle * stiffness + breeze) * k
        s.vel *= Math.pow(0.992, k)
        s.angle += s.vel * k
        const el = swingRefs.current[i]
        if (el) el.style.transform = `rotate(${s.angle}rad)`
      }

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(firstAuto)
      clearTimeout(autoTimer)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('click', onClick)
      window.removeEventListener('xmas:salvo', onSalvo)
      window.removeEventListener('xmas:pen', onPen)
    }
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
        style={{ zIndex: 15 }}
        aria-hidden
      />

      <div className="pointer-events-none fixed inset-x-0 top-0 h-0" style={{ zIndex: 20 }} aria-hidden>
        {/* festão de luzinhas com onda de luz correndo */}
        <svg className="absolute left-0 top-0 w-full" height={4 + SAG + 8} viewBox={`0 0 100 ${4 + SAG + 8}`} preserveAspectRatio="none">
          <path d={WIRE} fill="none" stroke="#3b3b2a" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
        {BULBS.map((b, i) => (
          <span
            key={i}
            className={`absolute ${i % 2 ? 'hidden sm:block' : ''}`}
            style={{ left: `${b.left}%`, top: b.top, transform: `translateX(-50%) rotate(${b.tilt}deg)`, transformOrigin: 'top center' }}
          >
            <span className="block mx-auto h-[3px] w-[4px] rounded-[1px]" style={{ background: '#4a4a36' }} />
            <span
              className="xmas-bulb block h-[9px] w-[6px] rounded-full"
              style={{
                background: b.color,
                boxShadow: `0 0 6px 2px ${b.color}, 0 0 16px 4px ${b.color}66`,
                animationDelay: `${(i / BULBS.length) * 2.4}s`,
              }}
            />
          </span>
        ))}

        {ORNAMENTS.map((o, i) => (
          <div
            key={i}
            ref={(el) => { swingRefs.current[i] = el }}
            className={`absolute top-0 ${o.mobile ? '' : 'hidden md:block'}`}
            style={{ left: o.x, transformOrigin: 'top center' }}
          >
            <div className="mx-auto w-px" style={{ height: o.len, background: 'linear-gradient(#c99a2e00, #c99a2e99)' }} />
            <div className="-mt-px flex justify-center" style={{ width: 1 }}>
              <div
                ref={(el) => { ballRefs.current[i] = el }}
                className="xmas-ball"
                style={{ filter: `drop-shadow(0 6px 14px ${PALETTE[o.tone][1]}55)` }}
              >
                {o.star ? <Star size={o.size} id={String(i)} /> : <Bauble size={o.size} tone={o.tone} id={String(i)} />}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
