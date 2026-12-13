import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

export function useInViewOnce<T extends Element>(
  ref: RefObject<T | null>,
  rootMargin = '220px 0px',
): boolean {
  const [hasEntered, setHasEntered] = useState(() => {
    if (typeof window === 'undefined') return false
    return !('IntersectionObserver' in window)
  })

  useEffect(() => {
    if (hasEntered) return
    const element = ref.current
    if (!element) return

    if (!('IntersectionObserver' in window)) {
      setHasEntered(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [hasEntered, ref, rootMargin])

  return hasEntered
}
