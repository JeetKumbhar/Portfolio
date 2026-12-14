import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { PortraitVisual } from './PortraitVisual'

/**
 * Static / mobile-tablet / reduced-motion Portrait component.
 * - `variant="about"` renders the 4:5 editorial frame in About (scrubbing golden lighting on mobile/tablet).
 * - `variant="hero"` renders the frameless Hero portrait on mobile/tablet and reduced motion.
 */
export function Portrait({ portrait, variant = 'about', className = '' }) {
  const stageRef = useRef(null)

  useGSAP(
    () => {
      if (!portrait || !stageRef.current) return
      const mm = gsap.matchMedia()

      // Mobile (< 48rem) with motion allowed: portrait lives only in Hero and warms 0 -> 1 on scroll.
      mm.add('(max-width: 47.99rem) and (prefers-reduced-motion: no-preference)', () => {
        const el = stageRef.current
        if (!el || variant !== 'hero') return

        gsap.fromTo(
          el,
          { '--golden': 0, '--sweep-x': '-26%' },
          {
            '--golden': 1,
            '--sweep-x': '18%',
            ease: 'none',
            scrollTrigger: {
              trigger: '#top',
              start: 'top top',
              end: 'bottom 35%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        )
      })

      // Tablet (48rem..63.99rem) with motion allowed: scrub golden lighting across Hero and About.
      mm.add('(min-width: 48rem) and (max-width: 63.99rem) and (prefers-reduced-motion: no-preference)', () => {
        const el = stageRef.current
        if (!el) return

        if (variant === 'hero') {
          gsap.fromTo(
            el,
            { '--golden': 0, '--sweep-x': '-22%' },
            {
              '--golden': 0.55,
              '--sweep-x': '4%',
              ease: 'none',
              scrollTrigger: {
                trigger: '#top',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
        } else {
          gsap.fromTo(
            el,
            { '--golden': 0.35, '--sweep-x': '-6%' },
            {
              '--golden': 1,
              '--sweep-x': '14%',
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                end: 'center 52%',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
        }
      })

      return () => mm.revert()
    },
    { scope: stageRef, dependencies: [portrait, variant], revertOnUpdate: true },
  )

  if (!portrait) {
    return (
      <figure className={`m-0 ${className}`}>
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-white/12 bg-[radial-gradient(120%_70%_at_30%_0%,rgb(124_92_255/0.28),transparent_60%),linear-gradient(to_bottom,var(--color-surface),var(--color-bg))] shadow-[0_30px_80px_-40px_rgb(124_92_255/0.5)]">
          <div className="flex size-full items-end justify-center">
            <svg
              viewBox="0 0 200 250"
              role="img"
              aria-label="Portrait placeholder silhouette"
              className="h-[85%] w-auto text-white/[0.07]"
            >
              <circle cx="100" cy="92" r="42" fill="currentColor" />
              <path d="M20 250c0-56 36-92 80-92s80 36 80 92z" fill="currentColor" />
            </svg>
          </div>
        </div>
        <figcaption className="mt-3 text-sm text-ink-muted">Portrait placeholder.</figcaption>
      </figure>
    )
  }

  if (variant === 'hero') {
    return (
      <div className={`aspect-[4/5] ${className}`}>
        <PortraitVisual
          portrait={portrait}
          stageRef={stageRef}
          eager
          className="portrait-stage--hero"
          style={{ '--golden': 0, '--sweep-x': '-22%' }}
        />
      </div>
    )
  }

  return (
    <figure className={`m-0 ${className}`}>
      <div className="relative aspect-[4/5] w-full">
        <PortraitVisual
          portrait={portrait}
          stageRef={stageRef}
          className="portrait-stage--about"
          style={{ '--golden': 1, '--sweep-x': '14%' }}
        />
      </div>
    </figure>
  )
}
