import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { GoPage } from './GoPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoPage />
  </StrictMode>
)
