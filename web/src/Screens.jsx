import { useContext, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LangCtx } from './i18n.js'

const ease = [0.23, 1, 0.32, 1]
export const DW = 300, DH = 640

/* ---------- small iOS-style pieces ---------- */
const StatusBar = () => (
  <div className="status">
    <span>9:41</span>
    <span className="sicons" aria-hidden="true">
      <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
      <svg width="15" height="11" viewBox="0 0 15 11"><path d="M7.5 2.2c2.1 0 4 .8 5.4 2.1l1.1-1.1A9.3 9.3 0 0 0 7.5.6 9.3 9.3 0 0 0 1 3.2l1.1 1.1a7.7 7.7 0 0 1 5.4-2.1zm0 3.2c1.2 0 2.3.5 3.2 1.2l1.1-1.1a6.2 6.2 0 0 0-8.6 0l1.1 1.1c.9-.7 2-1.2 3.2-1.2zm0 3.2c.4 0 .8.2 1.1.4L7.5 10.1 6.4 9c.3-.2.7-.4 1.1-.4z" /></svg>
      <svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="17" height="8" rx="2" /><rect x="22.5" y="4" width="1.6" height="4" rx=".8" opacity=".5" /></svg>
    </span>
  </div>
)

const TAB_ICONS = [
  <path key="0" d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" />,
  <path key="1" d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8" />,
  <path key="2" d="M5 5h14v15H5zM5 9h14M9 3v4M15 3v4" />,
  <path key="3" d="M4 18l5-6 4 3 7-9M15 6h5v5" />,
]
const TabBar = ({ active }) => (
  <div className="tabbar" aria-hidden="true">
    {TAB_ICONS.map((p, k) => (
      <span key={k} className={k === active ? 'on' : ''}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{p}</svg>
      </span>
    ))}
  </div>
)

const Chev = () => <svg width="8" height="13" viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5 6.5 6.5l-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const Title = ({ t, sub }) => <div className="ttl"><small>{sub}</small><b>{t}</b></div>

/* ---------- real app screens (captures of the SmartAgri app, per language) ---------- */
export const SHOTS = ['home', 'task', 'weather', 'calendar', 'money']
export const shotSrc = (lang, k) => `./screens/${lang}/${k}.webp`
/* A real screen as an image. k: home|task|weather|calendar|plan|plots|money|expense|home-long|money-long */
export function Shot({ k, className = '', eager = false }) {
  const lang = useContext(LangCtx)
  return <img className={`shot ${className}`} src={shotSrc(lang, k)} alt="" width="720" height="1560" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false" />
}
export const SCREENS = SHOTS

/* ---------- Device: fixed pixel design, scaled as one piece so it never reflows ---------- */
export function Device({ index, tilt, callouts }) {
  const slot = useRef(null)
  const [s, setS] = useState(1)
  useLayoutEffect(() => {
    const el = slot.current
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      setS(Math.max(0.4, Math.min(width / DW, height / DH, 1.25)))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
    return (
    <div className="slot" ref={slot}>
      <div className="scaler" style={{ transform: `scale(${s})` }}>
        <motion.div className="device" style={tilt}>
          <i className="btn-side a" /><i className="btn-side b" /><i className="btn-side c" /><i className="btn-side d" />
          <div className="screen">
            <div className="isl" />
            <StatusBar />
            <AnimatePresence initial={false}>
              <motion.div key={index} className="sc sc-shot"
                initial={{ opacity: 0, filter: 'blur(6px)', scale: 0.985 }}
                animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                exit={{ opacity: 0, filter: 'blur(6px)', scale: 1.015 }}
                transition={{ duration: 0.45, ease }}>
                <Shot k={SHOTS[index]} eager />
              </motion.div>
            </AnimatePresence>
            <div className="homebar" />
            <div className="sheen" />
          </div>
        </motion.div>
        {callouts}
      </div>
    </div>
  )
}
