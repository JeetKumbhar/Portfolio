import { useRef } from 'react'
import { profile } from '@/data/profile'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { PortraitVisual } from './PortraitVisual'

const clamp = (min, max, val) => Math.min(max, Math.max(min, val))
const lerp = (a, b, t) => a + (b - a) * t
const smoothstep = (edge0, edge1, x) => {
  const t = clamp(0, 1, (x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Single continuous desktop portrait element (1024px+ with motion allowed).
 * Measures the Hero and About portrait slots and glides one cached `<img>`
 * smoothly between them using GSAP's ticker for silky wheel-scroll damping,
 * matching the Hero 3D scene's scrubbed inertia while remaining 100% scroll-driven.
 */
export function ContinuousPortrait() {
  const enabled = useMediaQuery('(min-width: 64rem) and (prefers-reduced-motion: no-preference)')
  const moverRef = useRef(null)
  const entranceRef = useRef(null)
  const stageRef = useRef(null)
  const portrait = profile.portrait

  useGSAP(
    () => {
      if (!enabled || !portrait) return

      const mover = moverRef.current
      const entrance = entranceRef.current
      const stage = stageRef.current
      if (!mover || !entrance || !stage) return

      mover.style.visibility = 'hidden'

      let metrics = null
      let rafRetry = 0
      let entrancePlayed = false
      let smoothP = 0
      let smoothTravelP = 0
      let tickerActive = false

      const measure = () => {
        const heroSection = document.getElementById('top')
        const aboutSection = document.getElementById('about')
        const heroStage = document.querySelector('[data-hero-stage]')
        const heroSlot = document.querySelector('[data-hero-portrait-slot]')
        const aboutSlot = document.querySelector('[data-about-portrait-slot]')
        if (!heroSection || !aboutSection || !heroStage || !heroSlot || !aboutSlot) return false

        const hsRect = heroStage.getBoundingClientRect()
        const hSlotRect = heroSlot.getBoundingClientRect()
        const aSlotRect = aboutSlot.getBoundingClientRect()
        const aboutRect = aboutSection.getBoundingClientRect()

        const heroLeft = hSlotRect.left - hsRect.left
        const heroTop = hSlotRect.top - hsRect.top
        const heroWidth = hSlotRect.width

        const aboutLeft = aSlotRect.left
        const aboutTopDoc = aSlotRect.top + window.scrollY
        const aboutWidth = aSlotRect.width
        const aboutHeight = aSlotRect.height

        if (aboutWidth <= 0 || aboutHeight <= 0 || heroWidth <= 0) return false

        const headerHeight = parseFloat(getComputedStyle(document.documentElement).fontSize) * 5 || 80
        const heroStickyEnd = Math.max(0, heroSection.offsetHeight - window.innerHeight)
        const aboutTopDocument = aboutRect.top + window.scrollY
        const transitionEnd = Math.max(1, aboutTopDocument - headerHeight)
        const aboutSettledTop = aboutTopDoc - transitionEnd

        mover.style.width = `${aboutWidth}px`
        mover.style.height = `${aboutHeight}px`

        metrics = {
          heroLeft,
          heroTop,
          heroScale: heroWidth / aboutWidth,
          aboutLeft,
          aboutTopDoc,
          aboutSettledTop,
          aboutHeight,
          heroStickyEnd,
          transitionEnd,
        }
        return true
      }

      const getTargets = (scrollY) => {
        const { heroStickyEnd, transitionEnd } = metrics
        const p = clamp(0, 1, scrollY / transitionEnd)
        const travelP =
          transitionEnd > heroStickyEnd
            ? clamp(0, 1, (scrollY - heroStickyEnd) / (transitionEnd - heroStickyEnd))
            : p
        return { p, travelP }
      }

      const render = (p, travelP, scrollY) => {
        if (!metrics) return
        const {
          heroLeft,
          heroTop,
          heroScale,
          aboutLeft,
          aboutTopDoc,
          aboutSettledTop,
          aboutHeight,
          transitionEnd,
        } = metrics

        const curAboutTop = aboutTopDoc - scrollY
        const offScreen = curAboutTop + aboutHeight < -80

        if (offScreen && p >= 0.995) {
          mover.style.visibility = 'hidden'
          return
        }

        const ease = easeInOut(travelP)
        // Smooth monotonic glide from Hero coordinates straight to About's settled slot,
        // then 1:1 scroll-out once past transitionEnd (zero dip, zero discontinuity).
        const curX = lerp(heroLeft, aboutLeft, ease)
        const transitionY = lerp(heroTop - p * 14, aboutSettledTop, ease)
        const curY = scrollY >= transitionEnd ? Math.min(transitionY, curAboutTop) : transitionY
        const curScale = lerp(heroScale, 1, ease)

        mover.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) scale(${curScale.toFixed(4)})`
        mover.style.visibility = 'visible'

        const golden = smoothstep(0.05, 0.95, p)
        const sweepX = lerp(-45, 28, golden)

        stage.style.setProperty('--golden', golden.toFixed(3))
        stage.style.setProperty('--sweep-x', `${sweepX.toFixed(2)}%`)
      }

      const tick = (_time, deltaTime) => {
        if (!metrics) return
        const scrollY = window.scrollY
        const { p: targetP, travelP: targetTravelP } = getTargets(scrollY)
        const dt = Math.min(0.05, deltaTime / 1000)
        // Smooth ~0.12s exponential damping matches Hero's scrubbed planet/text feel.
        const alpha = 1 - Math.exp(-14 * dt)

        smoothP += (targetP - smoothP) * alpha
        smoothTravelP += (targetTravelP - smoothTravelP) * alpha

        const settled =
          Math.abs(targetP - smoothP) < 0.0005 && Math.abs(targetTravelP - smoothTravelP) < 0.0005

        if (settled) {
          smoothP = targetP
          smoothTravelP = targetTravelP
          tickerActive = false
          gsap.ticker.remove(tick)
        }

        render(smoothP, smoothTravelP, scrollY)
      }

      const startTick = () => {
        if (!metrics) return
        if (!tickerActive) {
          tickerActive = true
          gsap.ticker.add(tick)
        }
      }

      const snapToCurrent = () => {
        if (!metrics) return
        const scrollY = window.scrollY
        const { p, travelP } = getTargets(scrollY)
        smoothP = p
        smoothTravelP = travelP
        render(smoothP, smoothTravelP, scrollY)
      }

      const playEntranceOnce = () => {
        if (entrancePlayed || window.scrollY >= 40) return
        entrancePlayed = true
        gsap.fromTo(
          entrance,
          { opacity: 0, y: 20, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            delay: 0.18,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          },
        )
      }

      const initWhenReady = (attempt = 0) => {
        if (measure()) {
          snapToCurrent()
          playEntranceOnce()
          ScrollTrigger.refresh()
        } else if (attempt < 45) {
          rafRetry = requestAnimationFrame(() => initWhenReady(attempt + 1))
        }
      }

      initWhenReady()

      const heroSection = document.getElementById('top')
      const aboutSection = document.getElementById('about')
      const heroStage = document.querySelector('[data-hero-stage]')
      const aboutSlot = document.querySelector('[data-about-portrait-slot]')

      const onRefreshInit = () => measure()
      const onRefresh = () => snapToCurrent()
      const onLoad = () => {
        measure()
        snapToCurrent()
        ScrollTrigger.refresh()
      }
      const onScroll = () => {
        // Keep Y locked tightly if already past About, while smoothly damping transition progress.
        if (metrics && window.scrollY >= metrics.transitionEnd && Math.abs(1 - smoothP) < 0.002) {
          snapToCurrent()
        } else {
          startTick()
        }
      }

      ScrollTrigger.addEventListener('refreshInit', onRefreshInit)
      ScrollTrigger.addEventListener('refresh', onRefresh)
      window.addEventListener('load', onLoad)
      window.addEventListener('scroll', onScroll, { passive: true })

      let trigger = null
      if (heroSection && aboutSection) {
        trigger = ScrollTrigger.create({
          trigger: heroSection,
          start: 'top top',
          endTrigger: aboutSection,
          end: 'bottom top',
          invalidateOnRefresh: true,
          onUpdate: onScroll,
        })
      }

      let lastBodyHeight = document.body.scrollHeight
      const ro = new ResizeObserver(() => {
        const nextHeight = document.body.scrollHeight
        if (Math.abs(nextHeight - lastBodyHeight) > 2) {
          lastBodyHeight = nextHeight
          ScrollTrigger.refresh()
        } else if (measure()) {
          snapToCurrent()
        }
      })
      if (heroStage) ro.observe(heroStage)
      if (aboutSlot) ro.observe(aboutSlot)

      document.fonts?.ready.then(() => {
        measure()
        snapToCurrent()
        ScrollTrigger.refresh()
      })

      return () => {
        cancelAnimationFrame(rafRetry)
        if (tickerActive) gsap.ticker.remove(tick)
        trigger?.kill()
        ro.disconnect()
        window.removeEventListener('load', onLoad)
        window.removeEventListener('scroll', onScroll)
        ScrollTrigger.removeEventListener('refreshInit', onRefreshInit)
        ScrollTrigger.removeEventListener('refresh', onRefresh)
      }
    },
    { dependencies: [enabled, portrait], revertOnUpdate: true },
  )

  if (!enabled || !portrait) return null

  return (
    <div
      ref={moverRef}
      style={{ visibility: 'hidden' }}
      className="pointer-events-none fixed left-0 top-0 z-20 origin-top-left will-change-transform"
    >
      <div ref={entranceRef} className="size-full">
        <PortraitVisual
          portrait={portrait}
          stageRef={stageRef}
          eager
          onImageLoad={() => ScrollTrigger.refresh()}
        />
      </div>
    </div>
  )
}
