import { useContext, useEffect, useRef, useState } from 'react'
import {
  AnimatePresence, cubicBezier, motion, useMotionTemplate, useMotionValue, useMotionValueEvent,
  useReducedMotion, useScroll, useSpring, useTransform, useInView, useAnimationFrame,
} from 'motion/react'
import { useT, LangCtx } from '../i18n.js'
import { Rise, EASE } from './fx.jsx'
import { Device, Shot, SHOTS, shotSrc } from '../Screens.jsx'

/* Scroll-linked ranges read better with a soft ease-out than linear; never ease-in. */
const outCubic = cubicBezier(0.33, 1, 0.68, 1)
const STEPS = 5
const ART = './art/branch.webp'

/* ---------- Notification pills that float on the painting ---------- */
const PILL_BG = ['#e99a12', '#1b7f3b', '#8f1230']
const PILL_ICON = [
  /* sun: every morning */
  <g key="a" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></g>,
  /* droplet: right dose */
  <path key="b" d="M12 3.2c-3.3 4.1-5.6 7.3-5.6 10.1a5.6 5.6 0 0 0 11.2 0c0-2.8-2.3-6-5.6-10.1z" fill="#fff" />,
  /* phone with a crossed signal: works offline */
  <g key="c" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6.5" y="3" width="11" height="18" rx="2.5" /><path d="M10.5 17.5h3" /><path d="M3.5 3.5l17 17" /></g>,
]
const pillV = {
  off: { opacity: 0, y: 26, scale: 0.92 },
  on: n => ({ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', duration: 0.75, bounce: 0, delay: 0.05 + n * 0.16 } }),
}
const DEPTH = [{ drift: 14, bob: 5, rate: 1.1, phase: 0 }, { drift: 34, bob: 4, rate: 0.85, phase: 2.1 }, { drift: 22, bob: 6, rate: 0.95, phase: 4.2 }]

function Chip({ k, n, text, show, drift, clock, frost, reduce }) {
  const d = DEPTH[k]
  /* depth: after the frame opens, each pill keeps rising at its own rate above the slower painting */
  const y = useTransform(drift, [0.45, 1], reduce ? [0, 0] : [0, -d.drift])
  /* idle bob: a plain sine on a shared clock that only ticks while the frame is on screen */
  const bob = useTransform(clock, t => (reduce ? 0 : Math.sin(t * d.rate + d.phase) * d.bob))
  const white = useTransform(frost, v => 1 - v)
  return (
    <motion.div className={'a-chipwrap a-c' + (k + 1)} style={{ y }}>
      <motion.div className="a-bob" style={{ y: bob }}>
        <motion.div className="a-chip" custom={n} variants={pillV} initial={false} animate={show ? 'on' : 'off'}>
          <motion.i className="a-pillwhite" aria-hidden="true" style={{ opacity: white }} />
          <span className="a-ic" style={{ background: PILL_BG[k] }}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">{PILL_ICON[k]}</svg>
          </span>
          <span className="a-pilltext"><b>{text[0]}</b><small>{text[1]}</small></span>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

/* show: latch that floats the pills in; drift: 0..1 crossing progress; clock: seconds (idle bob); frost: 0 white .. 1 frosted glass */
export function Chips({ only, show = true, drift, clock, frost }) {
  const c = useT().callouts
  const reduce = useReducedMotion()
  const zero = useMotionValue(0)
  const ks = [0, 1, 2].filter(k => !only || only.includes(k))
  return ks.map((k, n) => (
    <Chip key={k} k={k} n={n} text={c[k]} show={show} drift={drift || zero} clock={clock || zero} frost={frost || zero} reduce={reduce} />
  ))
}

/* ---------- App intro: masked heading, then a painting that opens from an inset card to the edges ---------- */
export function Intro() {
  const T = useT(), f = T.story.feats[0]
  const lines = (f[0].match(/[^.!?।]+[.!?।]?/g) || [f[0]]).map(s => s.trim()).filter(Boolean)
  const frame = useRef(null)
  const reduce = useReducedMotion()
  /* open: 0 when the frame's top enters, 1 when its centre reaches the middle of the viewport */
  const { scrollYProgress: open } = useScroll({ target: frame, offset: ['start end', 'center center'] })
  /* pass: the whole crossing, for parallax */
  const { scrollYProgress: pass } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const ix = useTransform(open, [0, 1], reduce ? [0, 0] : [7, 0], { ease: outCubic })
  const iy = useTransform(open, [0, 1], reduce ? [0, 0] : [4, 0], { ease: outCubic })
  const ir = useTransform(open, [0, 1], reduce ? [0, 0] : [18, 0], { ease: outCubic })
  const clip = useMotionTemplate`inset(${iy}% ${ix}% round calc(var(--a-r) + ${ir}px))`
  const artY = useTransform(pass, [0, 1], reduce ? ['0%', '0%'] : ['-9%', '9%'])
  const artS = useTransform(open, [0, 1], reduce ? [1.04, 1.04] : [1.16, 1.04])

  /* the scene darkens a little as it passes; the pills turn from white to frosted glass with it */
  const dusk = useTransform(pass, [0.55, 0.9], [0, 1])
  const frost = useTransform(pass, [0.6, 0.85], [0, 1])
  const clock = useMotionValue(0)
  const onScreen = useInView(frame, { margin: '10% 0px' })
  useAnimationFrame(t => { if (onScreen && !reduce) clock.set(t / 1000) })

  const [show, setShow] = useState(false)
  useMotionValueEvent(open, 'change', v => { if (v > 0.72) setShow(true) })
  useEffect(() => { if (reduce || open.get() > 0.72) setShow(true) }, [reduce, open])

  return (
    <section className="intro a-intro" id="app">
      <div className="wrap">
        <Rise className="eye a-eye">{T.story.eye}</Rise>
        <h2 className="big a-h">
          {lines.map((l, k) => <Rise key={l} as="span" delay={0.06 + k * 0.08}>{l}</Rise>)}
        </h2>
        <Rise className="a-lede" delay={0.06 + lines.length * 0.08}><p className="lede">{f[1]}</p></Rise>
      </div>
      <motion.div className="a-frame" ref={frame} style={{ clipPath: clip }}>
        <motion.img className="a-art" src={ART} alt="" loading="lazy" style={{ y: artY, scale: artS }} />
        <i className="a-shade" aria-hidden="true" />
        <motion.i className="a-dusk" aria-hidden="true" style={{ opacity: dusk }} />
        <div className="a-chips"><Chips show={show} drift={pass} clock={clock} frost={frost} /></div>
      </motion.div>
    </section>
  )
}

/* ---------- App story: pinned scene; scroll picks the step ---------- */
/* Tints sit behind a green and cream app: morning cream-amber, leaf green, sky, sage, warm harvest gold. */
const TINTS = ['rgba(246,196,120,.34)', 'rgba(120,178,96,.30)', 'rgba(126,182,226,.34)', 'rgba(170,196,140,.32)', 'rgba(236,170,70,.30)']

/* Text cross-transition. d = +1 scrolling down (old leaves up, new comes from below), -1 reversed. */
const textV = {
  enter: d => ({ opacity: 0, y: d * 26, filter: 'blur(6px)' }),
  center: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE, delay: 0.05 } },
  exit: d => ({ opacity: 0, y: d * -20, filter: 'blur(6px)', transition: { duration: 0.2, ease: EASE } }),
}
const capV = {
  enter: d => ({ opacity: 0, y: d * 10 }),
  center: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE, delay: 0.05 } },
  exit: d => ({ opacity: 0, y: d * -8, transition: { duration: 0.18, ease: EASE } }),
}
/* Screen change reads like the app navigating: the old screen moves on in the scroll direction, the new one arrives behind it. */
const screenV = {
  enter: d => ({ opacity: 0, y: d > 0 ? '9%' : '-9%' }),
  center: { opacity: 1, y: '0%', transition: { duration: 0.5, ease: EASE } },
  exit: d => ({ opacity: 0, y: d > 0 ? '-5%' : '5%', transition: { duration: 0.3, ease: EASE } }),
}
const rollV = {
  enter: d => ({ y: d > 0 ? '100%' : '-100%' }),
  center: { y: '0%', transition: { duration: 0.55, ease: EASE } },
  exit: d => ({ y: d > 0 ? '-100%' : '100%', transition: { duration: 0.45, ease: EASE } }),
}

function Tint({ k, p, color }) {
  const c = (k + 0.5) / STEPS, w = 1 / STEPS
  const input = k === 0 ? [0, c, c + w] : k === STEPS - 1 ? [c - w, c, 1] : [c - w, c, c + w]
  const out = k === 0 ? [1, 1, 0] : k === STEPS - 1 ? [0, 1, 1] : [0, 1, 0]
  const opacity = useTransform(p, input, out)
  return <motion.i className="a-tint" style={{ opacity, background: `radial-gradient(70% 75% at var(--a-tx) var(--a-ty), ${color}, transparent 72%)` }} />
}

function Tab({ k, p, on, label, onClick }) {
  const scaleX = useTransform(p, [k / STEPS, (k + 1) / STEPS], [0, 1])
  return (
    <button type="button" role="tab" aria-selected={on} className={'a-tab' + (on ? ' on' : '')} onClick={onClick}>
      <span className="a-tablabel">{label}</span>
      <i className="a-bar" aria-hidden="true"><motion.b style={{ scaleX }} /></i>
    </button>
  )
}

export function Story() {
  const t = useT().story
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const { scrollYProgress: inP } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const { scrollYProgress: outP } = useScroll({ target: ref, offset: ['end end', 'end start'] })

  /* Active step: React state changes only when the index changes, never per frame. */
  const [{ i, d }, setStep] = useState({ i: 0, d: 1 })
  const pick = v => {
    const n = Math.min(STEPS - 1, Math.max(0, Math.floor(v * STEPS)))
    setStep(s => (s.i === n ? s : { i: n, d: n > s.i ? 1 : -1 }))
  }
  useMotionValueEvent(p, 'change', pick)
  useEffect(() => { pick(p.get()) }, [p])

  /* Preload the five real screens for this language once the scene is within about a viewport. */
  const lang = useContext(LangCtx)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const keep = []
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return
      for (const k of SHOTS) { const im = new Image(); im.decoding = 'async'; im.src = shotSrc(lang, k); keep.push(im) }
      io.disconnect()
    }, { rootMargin: '100% 0px 100% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [lang])

  /* Scene frame: grows from an inset card to full while the section arrives, gives a little back as it leaves. */
  const sx = useTransform([inP, outP], ([a, b]) => (reduce ? 0 : Math.max((1 - outCubic(Math.min(1, a / 0.9))) * 5, b * 3)))
  const sy = useTransform([inP, outP], ([a, b]) => (reduce ? 0 : Math.max((1 - outCubic(Math.min(1, a / 0.9))) * 4, b * 2.4)))
  const sr = useTransform([inP, outP], ([a, b]) => (reduce ? 0 : Math.max((1 - outCubic(Math.min(1, a / 0.9))) * 20, b * 12)))
  const clip = useMotionTemplate`inset(${sy}% ${sx}% round calc(var(--a-r) + ${sr}px))`

  /* Blurred painting drifts slowly across the whole pinned run. */
  const bgX = useTransform(p, [0, 1], reduce ? ['0%', '0%'] : ['-3%', '3%'])
  const bgY = useTransform(p, [0, 1], reduce ? ['0%', '0%'] : ['2%', '-2%'])

  /* Entry settle: a no-bounce (overdamped) spring on the arrival progress. */
  const inS = useSpring(inP, { stiffness: 170, damping: 32, restDelta: 0.0005 })
  const devY = useTransform(inS, [0.3, 1], reduce ? [0, 0] : [140, 0])
  const devR = useTransform(inS, [0.3, 1], reduce ? [0, 0] : [5, 0])
  const devS = useTransform(inS, [0.3, 1], reduce ? [1, 1] : [0.9, 1])
  const cardY = useTransform(inS, [0.3, 1], reduce ? [0, 0] : [56, 0])

  /* Within-step drift: zero at every step boundary (where the screen swaps), peaks mid-step, alternates side. */
  const wave = useTransform(p, v => Math.sin(v * STEPS * Math.PI))
  const driftY = useTransform(wave, w => (reduce ? 0 : -Math.abs(w) * 8))
  const driftR = useTransform(wave, w => (reduce ? 0 : w * 0.8))
  const tiltY = useTransform(wave, w => (reduce ? 0 : w * -5))

  const jump = k => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * ((k + 0.5) / STEPS), behavior: reduce ? 'auto' : 'smooth' })
  }
  const f = t.feats[i]

  return (
    <section className="story a-story" ref={ref} aria-label={t.eye}>
      <div className="a-pin">
        <motion.div className="a-scene" style={{ clipPath: clip }}>
          <div className="a-bg" aria-hidden="true">
            <motion.img className="a-bgimg" src={ART} alt="" loading="lazy" style={{ x: bgX, y: bgY, scale: 1.06 }} />
            {TINTS.map((c, k) => <Tint key={k} k={k} p={p} color={c} />)}
            <i className="a-wash" />
          </div>

          <div className="a-grid">
            <motion.div className="a-cardwrap" style={{ y: cardY }}>
              <div className="a-card">
                <div className="a-num">
                  <span className="a-digits">
                    <span className="a-dghost" aria-hidden="true">00</span>
                    <AnimatePresence initial={false} custom={d}>
                      <motion.span key={i} className="a-digit" custom={d} variants={rollV} initial="enter" animate="center" exit="exit">
                        {'0' + (i + 1)}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span className="a-of">/ 0{STEPS}</span>
                </div>
                <div className="a-feats">
                  {/* Invisible copies of all five steps size the box to the tallest one, so it never jumps. */}
                  {t.feats.map((g, k) => (
                    <div key={'g' + k} className="a-feat a-ghost" aria-hidden="true">
                      <div className="a-fh">{g[0]}</div><p className="a-fp">{g[1]}</p>
                    </div>
                  ))}
                  <AnimatePresence initial={false} custom={d}>
                    <motion.div key={i} className="a-feat" custom={d} variants={textV} initial="enter" animate="center" exit="exit">
                      <h2 className="a-fh">{f[0]}</h2>
                      <p className="a-fp">{f[1]}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            <motion.div className="a-dev" style={{ y: devY, rotate: devR, scale: devS }}>
              <motion.div className="a-drift" style={{ y: driftY, rotate: driftR, rotateY: tiltY, transformPerspective: 1400 }}>
                {/* Our own screen layer sits exactly over Device's screen (in its 300x640 space, so it scales with it)
                    and does the directional navigation; Device's status bar and island stay visible above the image area. */}
                <Device index={i} callouts={
                  <div className="a-screen" aria-hidden="true">
                    <div className="a-view">
                      <AnimatePresence initial={false} custom={d}>
                        <motion.div key={lang + i} className="a-pane" custom={d} variants={screenV} initial="enter" animate="center" exit="exit">
                          <Shot k={SHOTS[i]} eager />
                        </motion.div>
                      </AnimatePresence>
                      <i className="a-sheen" />
                    </div>
                    <i className="homebar" />
                  </div>
                } />
              </motion.div>
            </motion.div>
          </div>

          <div className="a-tabs">
            <div className="a-tabcap" aria-hidden="true">
              <AnimatePresence initial={false} custom={d}>
                <motion.span key={i} custom={d} variants={capV} initial="enter" animate="center" exit="exit">{f[2]}</motion.span>
              </AnimatePresence>
            </div>
            <div className="a-tablist" role="tablist" aria-label={t.eye}>
              {t.feats.map((g, k) => <Tab key={k} k={k} p={p} on={i === k} label={g[2]} onClick={() => jump(k)} />)}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
