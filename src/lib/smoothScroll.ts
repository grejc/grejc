import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'

let activeLenis: Lenis | null = null

export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') {
    return () => {}
  }

  const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.85,
    smoothWheel: true,
    syncTouch: false,
  })

  activeLenis = lenis

  const onLenisScroll = () => {
    ScrollTrigger.update()
  }
  lenis.on('scroll', onLenisScroll)

  const tick = (time: number) => {
    lenis.raf(time * 1000)
  }

  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis.off('scroll', onLenisScroll)
    lenis.destroy()
    if (activeLenis === lenis) {
      activeLenis = null
    }
  }
}

export function refreshSmoothScroll(): void {
  activeLenis?.resize()
  ScrollTrigger.refresh()
}

export function smoothScrollTo(
  target: number | HTMLElement,
  options?: { offset?: number; immediate?: boolean },
): void {
  const offset = options?.offset ?? 0
  const immediate = options?.immediate ?? false

  if (activeLenis) {
    activeLenis.scrollTo(target, {
      offset,
      immediate,
      duration: immediate ? 0 : 1.05,
    })
    return
  }

  const top =
    typeof target === 'number'
      ? Math.max(0, target + offset)
      : Math.max(0, target.getBoundingClientRect().top + window.scrollY + offset)

  window.scrollTo({
    top,
    behavior: immediate ? 'auto' : 'smooth',
  })
}
