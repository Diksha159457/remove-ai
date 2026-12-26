import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// The challenge link retains the phone layout at every viewport width.
document.documentElement.classList.toggle(
  'submission-mobile',
  new URLSearchParams(window.location.search).get('view') === 'mobile',
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
