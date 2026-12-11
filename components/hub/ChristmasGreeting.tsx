'use client'

import { useEffect, useRef } from 'react'
import { Great_Vibes, Cormorant_Garamond } from 'next/font/google'

const script = Great_Vibes({ weight: '400', subsets: ['latin'] })
const serif = Cormorant_Garamond({ weight: ['500'], style: ['italic'], subsets: ['latin'] })

// tem que bater com a duração de .xmas-write / .xmas-pen no globals.css
const WRITE_DELAY = 400
const WRITE_MS = 2400

export function ChristmasGreeting() {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const tipRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    const start = performance.now() + WRITE_DELAY
    // enquanto a "caneta" percorre o título, solta poeira estelar
    function tick(now: number) {
      if (now >= start && tipRef.current) {
        const r = tipRef.current.getBoundingClientRect()
        window.dispatchEvent(new CustomEvent('xmas:pen', { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }))
      }
      if (now < start + WRITE_MS) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const salvo = setTimeout(() => {
      const el = titleRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      window.dispatchEvent(new CustomEvent('xmas:salvo', {
        detail: { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width },
      }))
    }, WRITE_DELAY + WRITE_MS - 150)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(salvo)
    }
  }, [])

  return (
    <div className="relative flex flex-col items-center text-center select-none">
      {/* halo quente atrás do texto */}
      <div
        className="xmas-halo pointer-events-none absolute left-1/2 top-1/2 h-24 w-[min(520px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(ellipse, rgba(201,154,46,0.22), transparent 70%)' }}
        aria-hidden
      />

      <div className="relative px-4">
        <h1
          ref={titleRef}
          className={`${script.className} xmas-gold xmas-write relative text-5xl sm:text-6xl lg:text-7xl leading-[1.15] px-2`}
        >
          Feliz Natal
        </h1>
        {/* ponta luminosa da caneta, corre junto com a revelação */}
        <span className="xmas-pen pointer-events-none absolute inset-y-0 left-4 right-4" aria-hidden>
          <span
            ref={tipRef}
            className="absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 translate-x-1/2 rounded-full"
            style={{ background: '#fff6d6', boxShadow: '0 0 10px 4px #ffd36b, 0 0 28px 10px #c99a2e88' }}
          />
        </span>
      </div>

      <div className="xmas-sub relative mt-1 flex items-center gap-3">
        <span className="h-px w-8 sm:w-14" style={{ background: 'linear-gradient(90deg, transparent, #c99a2e)' }} aria-hidden />
        <p
          className={`${serif.className} text-base sm:text-lg lg:text-xl tracking-[0.04em]`}
          style={{ color: '#e9dcb8' }}
        >
          e um próspero Ano Novo
        </p>
        <span className="h-px w-8 sm:w-14" style={{ background: 'linear-gradient(90deg, #c99a2e, transparent)' }} aria-hidden />
      </div>
    </div>
  )
}
