import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform,
} from 'motion/react'
import { useT } from '../i18n.js'
import { useEarly } from './shared.jsx'
import { EASE, SPRING } from './fx.jsx'

/* ---------- Opening-sequence sync ----------
   The intro is CSS keyframes (named t-i-*), so the prerendered HTML is already in its start state at first paint
   and still finishes in the final hero if JS never runs. main.jsx uses createRoot, which throws away the server
   DOM and mounts fresh elements; fresh elements would restart their CSS animations (a visible jump back to the
   tile). So: before React renders, note when the server copy's intro started, and in a layout effect (before the
   new DOM is painted) start the new elements' intro animations at that same moment. The new DOM continues exactly
   where the old one was, or is already finished. Without server HTML (dev) there is nothing to sync and it plays. */
const INTRO = /^t-i-/
let introStart = null
if (typeof document !== 'undefined') {
  try {
    const a = document.querySelector('#root .t-clip')?.getAnimations?.().find(x => INTRO.test(x.animationName || ''))
    if (a && a.startTime != null) introStart = a.startTime
  } catch { /* Web Animations API unavailable: the intro simply plays */ }
}
function syncIntro(el) {
  if (introStart == null || !el?.getAnimations) return
  try {
    for (const a of el.getAnimations({ subtree: true })) if (INTRO.test(a.animationName || '')) a.startTime = introStart
  } catch { /* ignore */ }
}

/* ---------- Language switch: segmented control with sliding pill ---------- */
export function LangSwitch({ lang, setLang }) {
  return (
    <div className="lang" role="group" aria-label="Language">
      {[['mr', 'मराठी'], ['en', 'EN']].map(([k, l]) => (
        <button key={k} aria-pressed={lang === k} className={lang === k ? 'on' : ''} onClick={() => setLang(k)} lang={k}>
          {lang === k && <motion.i layoutId="lpill" className="lpill" transition={{ type: 'spring', duration: 0.35, bounce: 0 }} />}
          <span>{l}</span>
        </button>
      ))}
    </div>
  )
}

/* ---------- Nav: floating pills that step aside while you read, return when you scroll back ---------- */
const IDS = ['app', 'export', 'products', 'book', 'pricing', 'buyers', 'contact']
const MENU = { mr: 'मेनू', en: 'Menu' }
const SHEET_ID = 't-sheet'

export function Nav({ lang, setLang }) {
  const t = useT().nav
  const early = useEarly()
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const [active, setActive] = useState('')
  const [hidden, setHidden] = useState(false)
  /* the logo sits bare on the page: white over the hero painting, full colour over paper */
  const [onArt, setOnArt] = useState(true)
  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setOnArt(e.isIntersecting), { rootMargin: '-56px 0px -90% 0px' })
    io.observe(hero)
    return () => io.disconnect()
  }, [])
  const [open, setOpen] = useState(false)
  const btnRef = useRef(null)
  const sheetRef = useRef(null)
  const wrapRef = useRef(null)
  useLayoutEffect(() => syncIntro(wrapRef.current), [])
  const track = useRef({ last: 0, down: 0, up: 0, openAt: 0 })
  const openRef = useRef(false)
  openRef.current = open

  /* Direction with a little hysteresis: hide after ~28px of downward travel, show after ~12px back up.
     State only flips when the direction changes; React bails out on equal values. */
  useMotionValueEvent(scrollY, 'change', v => {
    const s = track.current
    const d = v - s.last
    s.last = v
    if (openRef.current) {
      if (Math.abs(v - s.openAt) > 90) setOpen(false)
      return
    }
    if (v < 96 || reduce) { s.down = s.up = 0; setHidden(false); return }
    if (d > 0) { s.down += d; s.up = 0; if (s.down > 28) setHidden(true) }
    else if (d < 0) { s.up -= d; s.down = 0; if (s.up > 12) setHidden(false) }
  })

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    for (const id of ['top', ...IDS]) { const el = document.getElementById(id); if (el) io.observe(el) }
    return () => io.disconnect()
  }, [])

  /* Menu: Escape closes and hands focus back to the button; first link gets focus on open;
     widening past the breakpoint closes it. */
  useEffect(() => {
    if (!open) return
    track.current.openAt = window.scrollY
    const onKey = e => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus() } }
    const mq = window.matchMedia('(min-width: 1180px)')
    const onMq = () => mq.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    const id = requestAnimationFrame(() => sheetRef.current?.querySelector('a')?.focus({ preventScroll: true }))
    return () => { document.removeEventListener('keydown', onKey); mq.removeEventListener('change', onMq); cancelAnimationFrame(id) }
  }, [open])

  const close = () => setOpen(false)
  const onBlur = e => {
    if (!open) return
    const to = e.relatedTarget
    if (to && !e.currentTarget.contains(to)) setOpen(false)
  }

  return (
    <motion.nav className={'nav t-nav' + (onArt && !open ? ' on-art' : '')}
      initial={false} animate={{ y: hidden && !open ? '-115%' : '0%' }} transition={{ duration: 0.25, ease: EASE }}
      onFocusCapture={() => setHidden(false)} onBlur={onBlur}>
      <AnimatePresence>
        {open && (
          <motion.div key="scrim" className="t-scrim" aria-hidden="true" onClick={close}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }} />
        )}
      </AnimatePresence>
      <div className="wrap" ref={wrapRef}>
        <a className="logo" href="#top" aria-label="SmartAgri"><img src="./logo.png" alt="SmartAgri" width="68" height="36" /></a>
        <div className="links">
          {IDS.map(id => (
            <a key={id} href={'#' + id} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined}>
              {active === id && <motion.span layoutId="pill" className="pill" transition={{ type: 'spring', duration: 0.4, bounce: 0 }} />}
              <span className="t-lt">{t[id]}</span>
            </a>
          ))}
        </div>
        <LangSwitch lang={lang} setLang={setLang} />
        <button ref={btnRef} type="button" className="t-menu" aria-expanded={open} aria-controls={SHEET_ID} onClick={() => setOpen(o => !o)}>
          <span className="t-burger" aria-hidden="true"><i /><i /></span>
          <span>{MENU[lang] || MENU.en}</span>
        </button>
        <a className="btn cta" href={early}>{t.cta}</a>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div key="sheet" id={SHEET_ID} ref={sheetRef} className="t-sheet"
            initial={{ opacity: 0, y: -10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.18, ease: EASE } }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0 }}>
            <ul>
              {IDS.map((id, k) => (
                <motion.li key={id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ ...SPRING, duration: 0.5, delay: 0.04 + k * 0.035 }}>
                  <a href={'#' + id} onClick={close} className={active === id ? 't-on' : ''} aria-current={active === id ? 'true' : undefined}>
                    <span>{t[id]}</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.a className="btn t-sheet-cta" href={early} onClick={close}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING, duration: 0.5, delay: 0.04 + IDS.length * 0.035 }}>
              {t.cta}
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

/* ---------- Hero: the opening scene. Painting settles, headline rises out of masks, then lede, then the pill.
   On scroll-out the frame lags and shrinks, the painting drifts slower, the copy lifts away faster. ---------- */
export function Hero() {
  const T = useT(), t = T.hero
  const early = useEarly()
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const still = (a, b) => (reduce ? [a, a] : [a, b])
  const frameY = useTransform(p, [0, 1], still('0%', '16%'))
  const frameS = useTransform(p, [0, 1], still(1, 0.92))
  const artY = useTransform(p, [0, 1], still('0%', '22%'))
  const artS = useTransform(p, [0, 1], still(1, 1.12))
  const copyY = useTransform(p, [0, 0.7], still(0, -200))
  const copyO = useTransform(p, [0, 0.55], still(1, 0))
  const pillO = useTransform(p, [0.05, 0.5], still(1, 0))
  const cueO = useTransform(p, [0, 0.05], [1, 0])
  const [done, setDone] = useState(false)
  useLayoutEffect(() => syncIntro(ref.current), [])
  useEffect(() => { const id = setTimeout(() => setDone(true), 2200); return () => clearTimeout(id) }, [])

  const hi = Math.min(Math.max(t.hi ?? t.words.length, 1), t.words.length)
  const lines = [t.words.slice(0, hi), t.words.slice(hi)].filter(l => l.length)

  let i = 0
  return (
    <motion.header className={'hero pframe t-hero' + (done ? ' t-done' : '')} id="top" ref={ref} style={{ y: frameY, scale: frameS }}>
      <span className="t-rings" aria-hidden="true"><i /><i /><i /><i /></span>
      {/* the frame itself: clipped from a centred tile to full size by CSS; scroll parallax lives on .t-art inside */}
      <span className="t-clip" aria-hidden="true">
        <motion.span className="t-art" style={{ y: artY, scale: artS }}>
          <img src="./art/hills.webp" alt="" fetchPriority="high" />
        </motion.span>
        <i className="shade" />
      </span>
      {/* Opacity is applied per block, never on the wrapper: an ancestor below opacity 1 becomes a backdrop root
          and would switch off the pill's glass blur for the whole scroll-out. */}
      <motion.div className="hcopy t-copy" style={{ y: copyY }}>
        <motion.h1 key={t.words[0]} className="t-h1" style={{ opacity: copyO }}>
          {lines.map((line, li) => (
            <span key={li} className={'t-line t-l' + (li + 1)}>
              {line.map((w, k) => {
                const idx = i++
                return (
                  <Fragment key={k}>
                    <span className="t-w">
                      <span style={{ '--i': idx }}>{w}</span>
                    </span>
                    {k < line.length - 1 ? ' ' : ''}
                  </Fragment>
                )
              })}
            </span>
          ))}
        </motion.h1>
        <motion.div style={{ opacity: copyO }}>
          <p className="hlede t-lede">{t.lede}</p>
        </motion.div>
        <motion.div className="pillbar t-pillbar" style={{ opacity: pillO }}>
          <span>{T.pill}</span><a className="btn" href={early}>{t.b1}</a>
        </motion.div>
      </motion.div>
      <motion.span className="t-cue" aria-hidden="true" style={{ opacity: cueO }}><span><i /></span></motion.span>
    </motion.header>
  )
}

/* ---------- Statement: words ink in with scroll and settle upward ---------- */
export function Word({ w, range, p, still }) {
  const o = useTransform(p, range, still ? [1, 1] : [0.14, 1])
  const y = useTransform(p, range, still ? [0, 0] : [12, 0])
  return <motion.span className="t-sw" style={{ opacity: o, y }}>{w}</motion.span>
}
export function Statement() {
  const say = useT().say
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 82%', 'end 55%'] })
  const words = say.split(' ')
  const n = words.length
  /* each word ramps over a window a few words wide, so several are mid-fade at once: reads as a soft wave */
  const win = Math.min(0.3, 4 / n)
  return (
    <section className="wrap t-say-sec">
      <p className="say t-say" ref={ref}>
        {words.map((w, k) => {
          const s = n > 1 ? (k / (n - 1)) * (1 - win) : 0
          return (
            <Fragment key={say.length + '-' + k}>
              <Word w={w} p={scrollYProgress} range={[s, s + win]} still={reduce} />
              {k < n - 1 ? ' ' : ''}
            </Fragment>
          )
        })}
      </p>
    </section>
  )
}
