import { renderToString } from 'react-dom/server'
import { MotionConfig } from 'motion/react'
import App from './App.jsx'

/* Build-time render so crawlers get the full English page as HTML */
export const render = () => renderToString(<MotionConfig reducedMotion="user"><App /></MotionConfig>)
