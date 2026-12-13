import { MotionConfig } from 'motion/react'
import { createRoot } from 'react-dom/client'
import 'lenis/dist/lenis.css'
import App from './App.tsx'
import './styles/tokens.css'
import './styles/global.css'
import './styles/sections.css'
import './styles/pages.css'

try {
  const spaRedirect = window.sessionStorage.getItem('spa_redirect')
  if (spaRedirect && spaRedirect.startsWith('/') && !spaRedirect.startsWith('//')) {
    window.sessionStorage.removeItem('spa_redirect')
    window.history.replaceState(null, '', spaRedirect)
  }
} catch {
  // Ignore storage access errors in restricted environments.
}

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
