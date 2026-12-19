import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import App from './App.jsx'
import './styles.css'
import './sections/fx.css'
import './sections/top.css'
import './sections/app.css'
import './sections/goods.css'
import './sections/close.css'

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>
)
