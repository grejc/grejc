import { useCallback, useEffect, useRef, useState } from 'react'
import { refreshSmoothScroll, smoothScrollTo } from '../lib/smoothScroll'
import type { DetailRoute } from '../types/portfolio'

export type AppRoute = 'home' | DetailRoute

export const ROUTE_PATHS: Record<AppRoute, string> = {
  home: '/',
  'alf-moe': '/research/alf-moe',
  mst: '/hpc/mst',
  distorrent: '/systems/distorrent',
  compiladores: '/compilers/lr1-vs-ll1',
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  home: 'José Gregório — Universo do Conhecimento',
  'alf-moe': 'ALF-MoE · Pesquisa TCC — José Gregório',
  mst: 'Árvore Geradora Mínima · HPC MPI — José Gregório',
  distorrent: 'DisTorrent · Sistemas Distribuídos — José Gregório',
  compiladores: 'Compiladores LR(1) vs. LL(1) — José Gregório',
}

const BASE_PREFIX = import.meta.env.BASE_URL.replace(/\/+$/, '')

export function getRoutePath(route: AppRoute): string {
  const path = ROUTE_PATHS[route]
  if (!BASE_PREFIX) return path
  return path === '/' ? `${BASE_PREFIX}/` : `${BASE_PREFIX}${path}`
}

function stripBasePrefix(pathname: string): string {
  let clean = pathname
  if (BASE_PREFIX && clean.startsWith(BASE_PREFIX)) {
    clean = clean.slice(BASE_PREFIX.length) || '/'
  }
  clean = clean.replace(/\/+$/, '') || '/'
  return clean
}

function parseRouteFromHash(hash: string): DetailRoute | null {
  if (hash === '#/alf-moe' || hash.startsWith('#/alf-moe?')) return 'alf-moe'
  if (hash === '#/mst' || hash.startsWith('#/mst?')) return 'mst'
  if (hash === '#/distorrent' || hash.startsWith('#/distorrent?')) return 'distorrent'
  if (hash === '#/compiladores' || hash.startsWith('#/compiladores?')) return 'compiladores'
  return null
}

function parseRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return 'home'

  const hashRoute = parseRouteFromHash(window.location.hash)
  if (hashRoute) return hashRoute

  const cleanPath = stripBasePrefix(window.location.pathname)
  if (cleanPath === ROUTE_PATHS['alf-moe']) return 'alf-moe'
  if (cleanPath === ROUTE_PATHS.mst) return 'mst'
  if (cleanPath === ROUTE_PATHS.distorrent) return 'distorrent'
  if (cleanPath === ROUTE_PATHS.compiladores) return 'compiladores'
  return 'home'
}

export function useRoute() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation())
  const pendingScrollTimerRef = useRef<number | null>(null)

  const clearPendingScroll = useCallback(() => {
    if (pendingScrollTimerRef.current !== null) {
      window.clearTimeout(pendingScrollTimerRef.current)
      pendingScrollTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    document.title = ROUTE_TITLES[route]
  }, [route])

  useEffect(() => {
    const initialHash = window.location.hash
    const initialRoute = parseRouteFromLocation()
    const canonicalPath = getRoutePath(initialRoute)

    if (initialHash) {
      const legacyRoute = parseRouteFromHash(initialHash)
      window.history.replaceState({ route: initialRoute }, '', canonicalPath)

      if (!legacyRoute && initialRoute === 'home') {
        const targetId = initialHash.slice(1)
        if (targetId && targetId !== 'home' && targetId !== 'topo') {
          pendingScrollTimerRef.current = window.setTimeout(() => {
            refreshSmoothScroll()
            const el = document.getElementById(targetId)
            if (el) {
              smoothScrollTo(el, { offset: -74 })
            }
            pendingScrollTimerRef.current = null
          }, 120)
        }
      }
    } else if (window.location.pathname !== canonicalPath) {
      window.history.replaceState({ route: initialRoute }, '', canonicalPath)
    }

    const onPopState = () => {
      clearPendingScroll()
      setRoute(parseRouteFromLocation())
      smoothScrollTo(0, { immediate: true })
    }

    window.addEventListener('popstate', onPopState)
    return () => {
      clearPendingScroll()
      window.removeEventListener('popstate', onPopState)
    }
  }, [clearPendingScroll])

  const navigateTo = useCallback(
    (target: AppRoute, sectionId?: string) => {
      clearPendingScroll()
      const nextPath = getRoutePath(target)

      if (target !== 'home') {
        if (window.location.pathname !== nextPath || window.location.hash !== '') {
          window.history.pushState({ route: target }, '', nextPath)
        }
        setRoute(target)
        smoothScrollTo(0, { immediate: true })
        return
      }

      const current = parseRouteFromLocation()
      if (current === 'home') {
        if (window.location.pathname !== nextPath || window.location.hash !== '') {
          window.history.replaceState({ route: 'home' }, '', nextPath)
        }
        if (sectionId && sectionId !== 'home') {
          const el = document.getElementById(sectionId)
          if (el) {
            smoothScrollTo(el, { offset: -74 })
            return
          }
        }
        smoothScrollTo(0)
        return
      }

      smoothScrollTo(0, { immediate: true })
      window.history.pushState({ route: 'home' }, '', nextPath)
      setRoute('home')

      if (sectionId && sectionId !== 'home') {
        window.requestAnimationFrame(() => {
          pendingScrollTimerRef.current = window.setTimeout(() => {
            refreshSmoothScroll()
            const el = document.getElementById(sectionId)
            if (el) {
              smoothScrollTo(el, { offset: -74 })
            }
            pendingScrollTimerRef.current = null
          }, 120)
        })
      }
    },
    [clearPendingScroll],
  )

  return { route, navigateTo }
}
