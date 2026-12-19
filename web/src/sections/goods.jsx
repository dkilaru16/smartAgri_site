import { useEffect, useRef, useState } from 'react'
import {
  animate, motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion,
  useScroll, useSpring, useTransform,
} from 'motion/react'
import { useT } from '../i18n.js'
import { Shot } from '../Screens.jsx'
import { WA } from './shared.jsx'
import { Rise, Stagger, Item, EASE, SPRING } from './fx.jsx'

/* matchMedia as state: false on the server and first paint, then the real value. Changes only when the query flips. */
function useMedia(query) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const sync = () => setOn(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [query])
  return on
}

/* critically damped: settles without overshoot (bounce 0) */
const CALM = { stiffness: 170, damping: 26 }
/* must match the pinned-export media query in goods.css */
const PIN_Q = '(min-width:1024px) and (min-height:720px)'

/* ---------- Glance: three painted cards, each with a live window onto a real app screen ---------- */
const smooth = x => x * x * (3 - 2 * x)
/* one loop of a browse: rest at the top, glide down, rest, glide back up */
const browse = u => (u < 0.06 ? 0 : u < 0.46 ? smooth((u - 0.06) / 0.4) : u < 0.54 ? 1 : u < 0.94 ? 1 - smooth((u - 0.54) / 0.4) : 0)
/* second screen: fades in for the back half of the loop */
const swap = u => (u < 0.4 ? 0 : u < 0.5 ? smooth((u - 0.4) / 0.1) : u < 0.9 ? 1 : 1 - smooth((u - 0.9) / 0.1))

const GL = [
  { art: 'hills', shots: ['home-long'], period: 14, pan: 1, delay: 0.08 },
  { art: 'branch', shots: ['money-long'], period: 16, pan: 1, delay: 0 },
  { art: 'sky', shots: ['weather', 'calendar'], period: 12, pan: 0.4, delay: 0.16 },
]

function GlCard({ k, title, desc, prog }) {
  const { art, shots, period, pan, delay } = GL[k]
  const reduce = useReducedMotion()
  const card = useRef(null), win = useRef(null)
  const seen = useInView(card, { amount: 0.35 })
  const [hover, setHover] = useState(false)
  const run = seen && !hover && !reduce

  /* how far the screen can travel inside its window; measured, not per frame */
  const trav = useMotionValue(0), ph = useMotionValue(0)
  useEffect(() => {
    const w = win.current, img = w && w.querySelector('img')
    if (!img) return
    const measure = () => trav.set(Math.max(0, img.offsetHeight - w.clientHeight))
    const ro = new ResizeObserver(measure)
    ro.observe(w); ro.observe(img); measure()
    return () => ro.disconnect()
  }, [trav])
  /* the loop: a phase that only advances while visible and not hovered */
  useEffect(() => {
    if (!run) return
    const p0 = ph.get()
    const c = animate(ph, [p0, p0 + 1], { duration: period, ease: 'linear', repeat: Infinity })
    return () => c.stop()
  }, [run, ph, period])
  useEffect(() => { if (reduce) ph.set(0) }, [reduce, ph])
  const sy = useTransform(() => -trav.get() * pan * browse(ph.get() % 1))
  const alt = useTransform(() => swap(ph.get() % 1))

  /* parallax: painting drifts slower than the window; side cards lag the middle one */
  const cardY = useTransform(prog, [0, 1], reduce || k === 1 ? [0, 0] : [18, -18])
  const artY = useTransform(prog, [0, 1], reduce ? [0, 0] : [-26, 26])
  const winY = useTransform(prog, [0, 1], reduce ? [0, 0] : [22, -22])
  const lift = useSpring(0, CALM)
  const layerY = useTransform(() => cardY.get() + lift.get())

  const enter = e => { if (e.pointerType !== 'mouse' || reduce) return; setHover(true); lift.set(-10) }
  const leave = () => { setHover(false); lift.set(0) }

  return (
    <motion.article ref={card} className={`g-gl-card g-gl-c${k}`} onPointerEnter={enter} onPointerLeave={leave}
      variants={{ off: { opacity: 0, y: 56 }, on: { opacity: 1, y: 0, transition: { ...SPRING, delay } } }}>
      <motion.div className="g-gl-in" style={{ y: layerY }}>
        <span className="g-gl-art" aria-hidden="true"><motion.img src={`./art/${art}.webp`} alt="" loading="lazy" style={{ y: artY }} /></span>
        <i className="g-gl-shade" aria-hidden="true" />
        <motion.div className="g-gl-win" ref={win} style={{ y: winY }} aria-hidden="true">
          <motion.div className="g-gl-scr" style={{ y: sy }}>
            <Shot k={shots[0]} />
            {shots[1] && <motion.div className="g-gl-alt" style={{ opacity: alt }}><Shot k={shots[1]} /></motion.div>}
          </motion.div>
        </motion.div>
        <div className="g-gl-cap"><h3>{title}</h3><p>{desc}</p></div>
      </motion.div>
    </motion.article>
  )
}

export function Glance() {
  const t = useT().glance
  const sec = useRef(null), rail = useRef(null)
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start end', 'end start'] })
  const { scrollXProgress } = useScroll({ container: rail })
  const bar = useTransform(scrollXProgress, [0, 1], [1 / 3, 1])
  return (
    <section className="g-gl" id="glance" ref={sec}><div className="wrap">
      <div className="c">
        <Rise className="g-rise"><div className="eye">{t.eye}</div></Rise>
        <Rise className="g-rise" delay={0.06}><h2 className="g-gl-h">{t.h}</h2></Rise>
      </div>
      <motion.div className="g-gl-row" ref={rail} initial="off" whileInView="on" viewport={{ once: true, amount: 0.2 }}>
        {t.cards.map(([title, desc], k) => <GlCard key={k} k={k} title={title} desc={desc} prog={scrollYProgress} />)}
      </motion.div>
      <div className="g-pbar g-gl-bar" aria-hidden="true"><motion.i style={{ scaleX: bar }} /></div>
    </div></section>
  )
}

/* ---------- Export: a port painting; the card's six steps light up as you scroll ---------- */
function XStep({ p, k, n, h, d }) {
  const s = k / n, w = 1 / n
  const on = useTransform(p, [s, s + w * 0.6], [0, 1])
  const ink = useTransform(on, [0, 1], [0.28, 1])
  const lift = useTransform(on, [0, 1], [6, 0])
  const pop = useTransform(on, [0, 1], [0.4, 1])
  const seg = useTransform(p, [s + w * 0.45, s + w], [0, 1])
  return (
    <li>
      <div className="g-xn" aria-hidden="true">
        <em>{k + 1}</em>
        <motion.div className="g-xfill" style={{ opacity: on, scale: pop }}><em>{k + 1}</em></motion.div>
      </div>
      {k < n - 1 && <div className="g-xseg" aria-hidden="true"><motion.i style={{ scaleY: seg }} /></div>}
      <motion.div className="g-xt" style={{ opacity: ink, y: lift }}><b>{h}</b><span>{d}</span></motion.div>
    </li>
  )
}

export function Export() {
  const t = useT().exp
  const reduce = useReducedMotion()
  const pin = useMedia(PIN_Q)
  const track = useRef(null), list = useRef(null)

  /* painting drift over the whole pass */
  const { scrollYProgress: pass } = useScroll({ target: track, offset: ['start end', 'end start'] })
  const artY = useTransform(pass, [0, 1], reduce ? [0, 0] : [-56, 56])
  const artS = useTransform(pass, [0, 1], reduce ? [1, 1] : [1.08, 1])

  /* frame arrives inset and opens to its edges */
  const { scrollYProgress: arrive } = useScroll({ target: track, offset: ['start end', 'start 0.12'] })
  const ix = useTransform(arrive, [0, 1], reduce ? [0, 0] : [7, 0])
  const iy = useTransform(ix, v => v * 0.5)
  const clip = useMotionTemplate`inset(${iy}% ${ix}% round 22px)`

  /* step progress: pinned desktop reads the track, everything else reads the list crossing the viewport */
  const { scrollYProgress: hold } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const pinP = useTransform(hold, [0.04, 0.78], [0, 1])
  const { scrollYProgress: listP } = useScroll({ target: list, offset: ['start 0.8', 'end 0.55'] })
  /* function form: re-reads the right source each frame and never binds to a native scroll timeline */
  const p = useTransform(() => (reduce ? 1 : pin ? pinP.get() : listP.get()))

  return (
    <section className="exp" id="export">
      <div className="g-xtrack" ref={track}>
        <motion.div className="pframe tall g-xframe" style={{ clipPath: clip }}>
          <span className="g-xart" aria-hidden="true">
            <motion.img src="./art/port.webp" alt="" loading="lazy" style={{ y: artY, scale: artS }} />
          </span>
          <motion.div className="wcard g-xcard" initial={{ opacity: 0, y: 70 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }} transition={SPRING}>
            <div className="g-xhead">
              <div className="eye">{t.eye}</div>
              <Rise className="g-rise"><h2>{t.h}</h2></Rise>
            </div>
            <ol className="xsteps g-xsteps" ref={list}>
              {t.steps.map(([h, d], k) => <XStep key={k} p={p} k={k} n={t.steps.length} h={h} d={d} />)}
            </ol>
            <div className="g-xfoot">
              <p className="xend"><b>{t.endH}</b> {t.endP}</p>
              <div className="btns"><a className="btn" href="#contact">{t.endB}</a></div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------- Products: three painted cards that feel like objects ---------- */
const ENTER = [
  { x: -12, y: 44, rotate: -1.6 },
  { x: 0, y: 58, rotate: 1.1 },
  { x: 12, y: 46, rotate: 2 },
]

function PCard({ k, img, eye, h, p, list, bl, href }) {
  const reduce = useReducedMotion()
  const fig = useRef(null)
  const { scrollYProgress } = useScroll({ target: fig, offset: ['start end', 'end start'] })
  const py = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-22, 22])

  const tx = useMotionValue(0), ty = useMotionValue(0), hov = useMotionValue(0)
  const rY = useSpring(useTransform(tx, [-1, 1], [-4, 4]), CALM)
  const rX = useSpring(useTransform(ty, [-1, 1], [4, -4]), CALM)
  const up = useSpring(hov, CALM)
  const tagY = useTransform(up, [0, 1], [0, -5])
  const tagS = useTransform(up, [0, 1], [1, 1.05])

  const move = e => {
    if (e.pointerType !== 'mouse' || reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    tx.set(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)))
    ty.set(Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)))
    hov.set(1)
  }
  const leave = () => { tx.set(0); ty.set(0); hov.set(0) }

  return (
    <motion.article className="pcard g-pcard"
      variants={{ off: { opacity: 0, ...ENTER[k] }, on: { opacity: 1, x: 0, y: 0, rotate: 0, transition: SPRING } }}
      style={{ rotateX: rX, rotateY: rY, transformPerspective: 1000 }}
      onPointerMove={move} onPointerLeave={leave}>
      <div className="pimg" ref={fig}>
        <motion.div className="g-ppar" style={{ y: py }}><img src={`./art/${img}.webp`} alt="" loading="lazy" /></motion.div>
        <motion.span className="ptag" style={{ y: tagY, scale: tagS }}>{eye}</motion.span>
      </div>
      <div className="pbody">
        <h3>{h}</h3><p>{p}</p>
        {list && (
          <motion.ul className="chk g-chk" inherit={false} initial="off" whileInView="on" viewport={{ once: true, amount: 0.6 }}
            variants={{ on: { transition: { delayChildren: 0.25, staggerChildren: 0.14 } } }}>
            {list.map(l => (
              <motion.li key={l} variants={{ off: { opacity: 0, x: -8 }, on: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } } }}>
                <motion.i className="g-tick" aria-hidden="true"
                  variants={{ off: { opacity: 0, scale: 0.3 }, on: { opacity: 1, scale: 1, transition: { type: 'spring', duration: 0.5, bounce: 0 } } }} />
                <span>{l}</span>
              </motion.li>
            ))}
          </motion.ul>
        )}
        <a className="btn small" href={href}>{bl}</a>
      </div>
    </motion.article>
  )
}

export function Products() {
  const T = useT(), t = T.prod
  const rail = useRef(null)
  const { scrollXProgress } = useScroll({ container: rail })
  const bar = useTransform(scrollXProgress, [0, 1], [1 / 3, 1])
  const cards = [
    ['soil', t.sc.eye, t.sc.h, t.sc.p, t.sc.list, [t.sc.b1, WA]],
    ['drip', t.ph.eye, t.ph.h, t.ph.p, t.ph.list, [t.ph.b1, '#contact']],
    ['notes', T.book.eye, T.book.h, T.book.lede, T.book.toc.slice(0, 3), [T.book.b, '#book']],
  ]
  return (
    <section className="sec" id="products"><div className="wrap">
      <div className="c">
        <Rise className="g-rise"><div className="eye">{t.eye}</div></Rise>
        <Rise className="g-rise" delay={0.06}><h2 className="big">{t.h}</h2></Rise>
      </div>
      <motion.div className="pcards g-pcards" ref={rail} initial="off" whileInView="on" viewport={{ once: true, amount: 0.2 }}
        variants={{ on: { transition: { staggerChildren: 0.1 } } }}>
        {cards.map(([img, eye, h, p, list, [bl, href]], k) => (
          <PCard key={img} k={k} img={img} eye={eye} h={h} p={p} list={list} bl={bl} href={href} />
        ))}
      </motion.div>
      <div className="g-pbar" aria-hidden="true"><motion.i style={{ scaleX: bar }} /></div>
    </div></section>
  )
}

/* ---------- Book: a 3D cover that swings in, turns as you pass, and follows the pointer ---------- */
export function Book() {
  const t = useT().book
  const reduce = useReducedMotion()
  const sec = useRef(null), stage = useRef(null)

  const mx = useMotionValue(-0.4), my = useMotionValue(0)
  const ry = useSpring(useTransform(mx, [-1, 1], [-30, 8]), CALM)
  const rx = useSpring(useTransform(my, [-1, 1], [10, -10]), CALM)
  const move = e => {
    if (e.pointerType !== 'mouse' || reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1); my.set(((e.clientY - r.top) / r.height) * 2 - 1)
  }
  const rest = () => { mx.set(-0.4); my.set(0) }

  /* a slow quarter-turn of the whole object as the section passes */
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start end', 'end start'] })
  const sY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [16, -12])
  const sZ = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-2.5, 2])

  /* idle float only where there is no pointer tilt, only while visible */
  const touch = useMedia('(hover: none), (pointer: coarse)')
  const seen = useInView(stage)
  const float = touch && seen && !reduce

  return (
    <section className="sec" id="book" ref={sec} style={{ paddingTop: 0 }}><div className="wrap book g-book">
      <motion.div className="cov g-cov" ref={stage} onPointerMove={move} onPointerLeave={rest}
        initial="off" whileInView="on" viewport={{ once: true, amount: 0.35 }}
        variants={{ off: { opacity: 0 }, on: { opacity: 1, transition: { duration: 0.5, ease: EASE } } }}>
        <motion.div className="g-c3d"
          variants={{ off: { rotateY: -64, rotateX: 14, y: 50 }, on: { rotateY: 0, rotateX: 0, y: 0, transition: { type: 'spring', duration: 0.9, bounce: 0 } } }}>
          <motion.div className="g-c3d" style={{ rotateY: sY, rotateZ: sZ }}>
            <motion.div className="g-c3d"
              animate={float ? { y: [0, -12, 0], rotateX: [0, 3, 0] } : { y: 0, rotateX: 0 }}
              transition={float ? { duration: 6, ease: 'easeInOut', repeat: Infinity } : { duration: 0.6, ease: EASE }}>
              <motion.div className="cover" style={{ rotateY: ry, rotateX: rx }}>
                <i className="spine" /><i className="seeds" />
                <span className="auth" lang="mr">गुणवंत गरड</span>
                <div className="ttl2"><b lang="mr">डाळिंब एक्सपोर्ट ब्लूप्रिंट</b><p>Pomegranate Export Blueprint</p></div>
                <div className="imprint"><span>SmartAgri</span></div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
      <div className="g-btxt">
        <div className="eye">{t.eye}</div>
        <Rise className="g-rise"><h2>{t.h}</h2></Rise>
        <p className="lede">{t.lede}</p>
        <Stagger as="ul" className="toc g-toc" gap={0.08}>{t.toc.map(l => <Item as="li" key={l} y={18}>{l}</Item>)}</Stagger>
        <div className="btns"><a className="btn" href="#contact">{t.b}</a></div>
      </div>
    </div></section>
  )
}
