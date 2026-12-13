import { getRoutePath } from '../hooks/useRoute'
import type { AppRoute } from '../hooks/useRoute'
import { smoothScrollTo } from '../lib/smoothScroll'

type FooterProps = {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="site-footer section-wrap">
      <a
        className="wordmark"
        href={getRoutePath('home')}
        aria-label="José Gregório, voltar ao topo"
        onClick={(e) => {
          e.preventDefault()
          onNavigate('home', 'home')
        }}
      >
        JG<span>.</span>
      </a>
      <span>Feito com curiosidade e código.</span>
      <button
        type="button"
        className="footer-top-btn"
        onClick={() => smoothScrollTo(0)}
      >
        Voltar ao início ↑
      </button>
    </footer>
  )
}
