import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { initSmoothScroll } from './lib/smoothScroll'
// Self-hosted variable fonts (bundled with the site; only the needed character sets download)
import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/jetbrains-mono'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

initSmoothScroll()
