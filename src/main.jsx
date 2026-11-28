import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import './Homecss.css'

import App from './App.jsx'
import AppProviders from './context/AppProviders.jsx'

// Vite entrega "/" en desarrollo y "/Vet-San-Marcos-React/" en el build.
const basePublica = import.meta.env.BASE_URL || '/'
const basename = basePublica === '/' ? undefined : basePublica.replace(/\/$/, '')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <AppProviders>
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
)
