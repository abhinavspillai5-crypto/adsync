import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/app.css'
import './styles/liquid.css'
import './styles/motion.css'
import './styles/icons.css'
import './styles/auth.css'
import './styles/stepper.css'
import './styles/dashboard.css'
import './styles/demo.css'
import './styles/calendar.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
