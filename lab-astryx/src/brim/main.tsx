import '../analytics'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import './BrimPage.css'
import BrimPage from './BrimPage.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrimPage />
  </StrictMode>,
)
