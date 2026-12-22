import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence, animate, motion, useInView, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion,
  useScroll, useSpring, useTransform,
} from 'motion/react'
import { useT } from '../i18n.js'
import { WA, useEarly, CRED_ICONS } from './shared.jsx'
import { IconWhatsApp, IconMail, IconPin, IconUnit, IconUser, IconMobile, IconVillage, IconOrchard, IconMessage, IconArrowUpRight, IconCheck } from './icons.jsx'
import { Art, Rise, Stagger, Item, useParallax, EASE, SPRING } from './fx.jsx'
import QR from 'qrcode'
import { MAP_W, MAP_H, MAP_DOTS, MAP_PLACES, MAP_ROUTE } from './worldmap.js'

/* ---------- local helpers ---------- */

/* Fade-up once on entering view. */
function Fade({ as = 'div', delay = 0, y = 18, children, ...rest }) {
  const Tag = motion[as] || motion.div
  return (
    <Tag initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay }} {...rest}>{children}</Tag>
  )
}

/* Section heading: eyebrow and title rise from a mask, lede fades up after. */
function Head({ eye, h, lede, className = '' }) {
  return (
    <div className={'c-head ' + className}>
      {eye && <Rise className="c-rise"><div className="eye">{eye}</div></Rise>}
      <Rise as="h2" className="c-rise" delay={0.06}>{h}</Rise>
      {lede && <Fade as="p" className="lede" delay={0.18}>{lede}</Fade>}
    </div>
  )
}

/* Painted frame that opens from an inset clip while it scrolls in. Static under reduced motion. */
function useOpen(ref, from = 5, offset = ['start end', 'start 0.35']) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const side = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [from, 0])
  const top = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [36, 0])
  return useMotionTemplate`inset(${top}px ${side}% 0px ${side}% round var(--c-r))`
}

/* ---------- Route: a dotted world map with a shipment from Solapur to Europe, drawn by scroll ---------- */
const bz = (c, t) => {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, cc = 3 * u * t * t, d = t * t * t
  return [a * c[0][0] + b * c[1][0] + cc * c[2][0] + d * c[3][0], a * c[0][1] + b * c[1][1] + cc * c[2][1] + d * c[3][1]]
}
const r1 = v => Math.round(v * 10) / 10
/* land: one path of zero-length round-capped segments, built once */
const DOTS_D = MAP_DOTS.map(([x, y]) => `M${x} ${y}h0`).join('')
/* sea route: Catmull-Rom through the waypoints as cubics; tension below 1 keeps it tight at Suez and Gibraltar */
const SEA = (() => {
  const p = MAP_ROUTE, k = 0.8 / 6, out = []
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2
    out.push([p1, [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k], [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k], p2])
  }
  return out
})()
const SEA_D = 'M' + SEA[0][0].map(r1).join(' ') + SEA.map(c => 'C' + c.slice(1).map(q => q.map(r1).join(' ')).join(' ')).join('')
const { solapur: SOL, mumbai: MUM, rotterdam: ROT } = MAP_PLACES
const LAND_D = `M${SOL[0]} ${SOL[1]}L${MUM[0]} ${MUM[1]}`
/* arc-length table over inland leg + sea route, for the marker */
const SHIP = (() => {
  const pts = [SOL, MUM], cum = [0, Math.hypot(MUM[0] - SOL[0], MUM[1] - SOL[1])]
  const land = cum[1]
  let len = land
  SEA.forEach(c => { for (let i = 1; i <= 40; i++) { const q = bz(c, i / 40), o = pts[pts.length - 1]; len += Math.hypot(q[0] - o[0], q[1] - o[1]); pts.push(q); cum.push(len) } })
  const at = f => {
    const target = Math.min(1, Math.max(0, f)) * len
    let lo = 0, hi = cum.length - 1
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] < target) lo = m; else hi = m }
    const s = (target - cum[lo]) / (cum[hi] - cum[lo] || 1)
    return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * s, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * s]
  }
  return { at, landF: land / len }
})()
/* full box on desktop; a crop around the route on phones (CSS aspect-ratio matches each) */
const VB_WIDE = [0, 0, MAP_W, MAP_H], VB_CROP = [100, 110, 690, 350]

export function Route() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [vb, setVb] = useState(VB_WIDE)
  useLayoutEffect(() => {
    const mq = window.matchMedia('(max-width: 600px)')
    const upd = () => setVb(mq.matches ? VB_CROP : VB_WIDE)
    upd()
    mq.addEventListener('change', upd)
    return () => mq.removeEventListener('change', upd)
  }, [])
  const inView = useInView(ref, { margin: '10% 0px' })
  /* the ship sails on its own while the map is on screen: one clock, looped */
  const seen = useInView(ref, { amount: 0.35 })
  const clock = useMotionValue(0)
  useEffect(() => {
    if (reduce || !seen) return
    const c = animate(clock, 1, { duration: 12 * (1 - clock.get()), ease: 'linear', onComplete: () => { clock.set(0); loop() } })
    let l
    function loop() { l = animate(clock, 1, { duration: 12, ease: 'linear', repeat: Infinity }) }
    return () => { c.stop(); l && l.stop() }
  }, [seen, reduce, clock])
  const ez = v => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2)
  const prog = useTransform(clock, v => (reduce ? 1 : ez(Math.min(1, v / 0.8))))
  const fade = useTransform(clock, [0, 0.03, 0.9, 0.98, 1], reduce ? [1, 1, 1, 1, 1] : [0, 1, 1, 0, 0])
  const sea = useTransform(prog, v => Math.max(0, (v - SHIP.landF) / (1 - SHIP.landF)))
  const pctX = x => ((x - vb[0]) / vb[2]) * 100
  const pctY = y => ((y - vb[1]) / vb[3]) * 100
  const mx = useTransform(prog, v => pctX(SHIP.at(v)[0]) + '%')
  const my = useTransform(prog, v => pctY(SHIP.at(v)[1]) + '%')
  return (
    <div className={'c-map' + (inView ? ' is-on' : '')} ref={ref} aria-hidden="true">
      <svg viewBox={vb.join(' ')} width="100%" height="100%">
        <path className="c-land" d={DOTS_D} />
        <path d={LAND_D} fill="none" stroke="#e0243f" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="3 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={SEA_D} fill="none" stroke="#e0243f" strokeOpacity=".14" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <motion.path d={SEA_D} fill="none" stroke="#e0243f" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: sea, opacity: fade }} />
      </svg>
      <span className="c-place sol" style={{ left: pctX(SOL[0]) + '%', top: pctY(SOL[1]) + '%' }}><i className="c-ring" /><i className="c-pin" /></span>
      <span className="c-place eu" style={{ left: pctX(ROT[0]) + '%', top: pctY(ROT[1]) + '%' }}><i className="c-pin" /></span>
      <span className="c-mlbl sol" style={{ left: pctX(SOL[0]) + '%', top: pctY(SOL[1]) + '%' }}>India</span>
      <span className="c-mlbl eu" style={{ left: pctX(ROT[0]) + '%', top: pctY(ROT[1]) + '%' }}>Europe</span>
      <motion.span className="c-mkx" style={{ x: mx, opacity: fade }}><motion.span className="c-mky" style={{ y: my }}>
        <i className="c-ship"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c4143c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 14h18l-2.6 5.2a1.5 1.5 0 0 1-1.3.8H6.9a1.5 1.5 0 0 1-1.3-.8z" /><path d="M6 14V9h5v5M11 14V6h5v8M16 14v-3h3v3" /></svg></i>
      </motion.span></motion.span>
    </div>
  )
}

/* ---------- Pricing: live calculator with a spring-counted total ---------- */
export const TIERS = [3000, 2500, 2000, 1500, 1000]
export const priceOf = k => TIERS[Math.min(k, 4)]

const roll = {
  in: d => ({ y: d < 0 ? '-62%' : '62%', opacity: 0 }),
  still: { y: 0, opacity: 1, transition: { duration: 0.18, ease: EASE } },
  out: d => ({ y: d < 0 ? '62%' : '-62%', opacity: 0, transition: { duration: 0.18, ease: EASE } }),
}

export function Pricing({ lang }) {
  const t = useT().price
  const early = useEarly()
  const loc = lang === 'mr' ? 'mr-IN' : 'en-IN'
  const fmt = n => '₹' + Math.round(n).toLocaleString(loc)
  const [{ n, dir }, setS] = useState({ n: 3, dir: 0 })
  const setN = f => setS(s => {
    const v = Math.min(12, Math.max(1, typeof f === 'function' ? f(s.n) : f))
    return v === s.n ? s : { n: v, dir: Math.sign(v - s.n) }
  })
  const total = Array.from({ length: n }, (_, k) => priceOf(k)).reduce((a, b) => a + b, 0)
  const saved = n * 3000 - total
  const mv = useSpring(total, { stiffness: 120, damping: 20 })
  useEffect(() => { mv.set(total) }, [total, mv])
  const shown = useTransform(mv, v => '₹' + Math.round(v).toLocaleString(loc))
  const frame = useRef(null)
  const clip = useOpen(frame)
  const num = n.toLocaleString(loc)
  return (
    <section className="pricing c-pricing" id="pricing">
      <motion.div ref={frame} className="pframe paint c-frame" style={{ clipPath: clip }}>
        <Art src="./art/sky.webp" amount={50} />
        <i className="shade top" />
        <div className="wrap c">
          <Head eye={t.eye} h={t.h} lede={t.lede} />
          <Stagger className="calc" gap={0.1}>
            <Item className="panel">
              <h3>{t.q}</h3>
              <div className="stepper c-stepper">
                <button type="button" aria-label={t.fewer} disabled={n <= 1} onClick={() => setN(v => v - 1)}>−</button>
                <div className="c-count" aria-hidden="true">
                  <AnimatePresence initial={false} custom={dir}>
                    <motion.span key={n} custom={dir} variants={roll} initial="in" animate="still" exit="out">{num}</motion.span>
                  </AnimatePresence>
                </div>
                <span className="c-sr" aria-live="polite">{num}</span>
                <button type="button" aria-label={t.moreA} disabled={n >= 12} onClick={() => setN(v => v + 1)}>+</button>
              </div>
              <input className="c-range" type="range" min="1" max="12" value={n} onChange={e => setN(+e.target.value)}
                aria-label={t.range} style={{ '--c-f': (n - 1) / 11 }} />
              <div className="rows">
                {t.tiers.map((l, k) => {
                  const on = k < n || (k === 4 && n > 4)
                  return (
                    <div className={'prow' + (on ? ' on' : '')} key={k}>
                      <span>{l}</span>
                      <span className="bar"><motion.i initial={false} animate={{ scaleX: on ? TIERS[k] / 3000 : 0.04 }}
                        transition={{ type: 'spring', duration: 0.45, bounce: 0, delay: on ? k * 0.025 : 0 }} /></span>
                      <span>{fmt(TIERS[k])}</span>
                    </div>
                  )
                })}
              </div>
            </Item>
            <Item className="panel c-sum">
              <small className="c-sum-l">{t.total(num)}</small>
              <motion.div className="total c-total" key={loc}>{shown}</motion.div>
              <div className="c-save-row">
                {saved > 0
                  ? <motion.span key={saved} className="save" initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}>{t.save(fmt(saved))}</motion.span>
                  : <span className="save c-save-off">{t.more}</span>}
              </div>
              <p className="c-note">{t.note}</p>
              <div className="btns c-sum-btns"><a className="btn" href={early}>{t.b}</a></div>
            </Item>
          </Stagger>
          <Stagger className="steps3" gap={0.08}>
            {t.steps.map(([b, s], k) => <Item key={k}><b>{b}</b><span>{s}</span></Item>)}
          </Stagger>
        </div>
      </motion.div>
    </section>
  )
}

/* ---------- Founder: the quote inks in word by word as you scroll ---------- */
function Word({ p, range, reduce, children }) {
  const o = useTransform(p, range, reduce ? [1, 1] : [0.14, 1])
  return <motion.span style={{ opacity: o }}>{children}</motion.span>
}
function Ink({ text, className }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.88', 'end 0.5'] })
  const words = text.split(' ')
  const w = Math.min(0.3, 3 / words.length)
  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => {
        const s = words.length > 1 ? (i / (words.length - 1)) * (1 - w) : 0
        return <span key={i}>{i > 0 && ' '}<Word p={scrollYProgress} range={[s, s + w]} reduce={reduce}>{word}</Word></span>
      })}
    </p>
  )
}

const credIcon = {
  off: { scale: 0.4, opacity: 0, rotate: -20 },
  on: { scale: 1, opacity: 1, rotate: 0, transition: { type: 'spring', duration: 0.6, bounce: 0, delay: 0.18 } },
}

export function Founder() {
  const t = useT().founder
  const mref = useRef(null)
  const y = useParallax(mref, 46)
  return (
    <section className="sec c-founder"><div className="wrap c">
      <div className="c-qm" ref={mref} aria-hidden="true"><motion.div className="qmark" style={{ y }}>“</motion.div></div>
      <Ink className="quote c-quote" text={t.q} />
      <Fade className="c-by" delay={0.05}><span className="byline"><span className="mono">GG</span><span>{t.by}</span></span></Fade>
      <Stagger className="creds" gap={0.08}>{t.creds.map(([b, s], k) => (
        <Item key={k} className="cred">
          <motion.span className="ci" aria-hidden="true" variants={credIcon}>{CRED_ICONS[k]}</motion.span><b>{b}</b><span>{s}</span>
        </Item>
      ))}</Stagger>
    </div></section>
  )
}

/* ---------- Buyers: always English, for European importers ---------- */
export function Buyers() {
  const pts = [['MRL from day one', 'Spray schedules planned around EU limits, not only checked at harvest.'], ['Traceable farms', 'Export‑registered plots with spray and nutrition records in the app.'], ['Residue testing', 'Pre‑harvest samples tested at accredited laboratories.'], ['Agronomy‑led', 'Founded by an entomologist with IPM training in Israel.']]
  return (
    <section className="sec buyers c-buyers" id="buyers" lang="en"><div className="wrap" style={{ position: 'relative' }}>
      <Head className="c" eye="For European importers" h="Residue‑free Indian pomegranates. Grown for Europe."
        lede="Traceable, export‑registered farms in Solapur, Maharashtra, working to EU Maximum Residue Limits since 2015." />
      <Route />
      <Stagger className="grid4" gap={0.08}>{pts.map(([b, s]) => <Item key={b} className="glass"><h3>{b}</h3><p>{s}</p></Item>)}</Stagger>
      <Fade className="btns" style={{ justifyContent: 'center' }}><a className="btn" href="#contact">Request a quote</a><a className="btn line" href="mailto:founder@thesmartagri.com">founder@thesmartagri.com</a></Fade>
    </div></section>
  )
}

/* ---------- FAQ + contact ---------- */
/* Accordion row. Height opens with grid-template-rows 0fr -> 1fr (CSS), no layout animation in JS.
   Controlled when `open`/`onToggle` are given, otherwise keeps its own state. */
export function Q({ q, a, open: openProp, onToggle }) {
  const [own, setOwn] = useState(false)
  const open = openProp ?? own
  const id = useId()
  return (
    <div className={'q c-q' + (open ? ' open' : '')}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle || (() => setOwn(o => !o))}>
        <span>{q}</span><span className="c-plus" aria-hidden="true" />
      </button>
      <div className="c-qa" id={id} role="region" inert={!open}>
        <div className="c-qa-in"><p>{a}</p></div>
      </div>
    </div>
  )
}

/* form field: label above, hairline box with a leading icon */
function Field({ label, icon: Ic, full, area, ...input }) {
  return (
    <Item as="label" y={14} className={'c-field' + (full ? ' full' : '')}>
      <span className="c-flabel">{label}</span>
      <span className={'c-fbox' + (area ? ' area' : '')}>
        <Ic size={18} className="c-fico" />
        {area ? <textarea {...input} /> : <input {...input} />}
      </span>
    </Item>
  )
}

/* reason picker: a radio group of chips (roving tabindex, arrow keys). Feeds a hidden input named like the old select. */
function Chips({ name, label, opts, value, onChange }) {
  const id = useId()
  const refs = useRef([])
  const key = (e, i) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    let next = step ? (i + step + opts.length) % opts.length : e.key === 'Home' ? 0 : e.key === 'End' ? opts.length - 1 : -1
    if (next < 0) return
    e.preventDefault()
    onChange(opts[next])
    refs.current[next]?.focus()
  }
  return (
    <Item y={14} className="c-field full">
      <span className="c-flabel" id={id}>{label}</span>
      <div className="c-chips" role="radiogroup" aria-labelledby={id}>
        {opts.map((o, i) => {
          const on = o === value
          return (
            <button key={o} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} ref={el => { refs.current[i] = el }}
              className={'c-chip' + (on ? ' on' : '')} onClick={() => onChange(o)} onKeyDown={e => key(e, i)}>
              {on && <motion.span className="c-chip-bg" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', duration: 0.35, bounce: 0 }} />}
              <span className="c-chip-t">{on && <IconCheck size={15} className="c-chip-ic" />}{o}</span>
            </button>
          )
        })}
      </div>
      <input type="hidden" name={name} value={value} />
    </Item>
  )
}

const ROW_ICONS = [IconMail, IconPin, IconUnit]

export function Contact() {
  const t = useT().contact
  const [link, setLink] = useState(null)
  const [openQ, setOpenQ] = useState(-1)
  const [reason, setReason] = useState(null)
  const r = t.opts.includes(reason) ? reason : t.opts[0]
  useEffect(() => { if (!link) return; const id = setTimeout(() => setLink(null), 9000); return () => clearTimeout(id) }, [link])
  const submit = e => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const txt = `${t.f.n}: ${f.get('n')}\n${t.f.m}: ${f.get('m')}\n${t.f.v}: ${f.get('v')}\n${t.f.a}: ${f.get('a')}\n${t.f.r}: ${f.get('r')}\n${f.get('msg')}`
    setLink(WA + '?text=' + encodeURIComponent(txt))
  }
  const [wa, ...rest] = t.info
  return (
    <section className="sec light c-contact" id="contact"><div className="wrap">
      <div className="c-cbox">
        <div className="c-cside">
          <div className="c-cpaint">
            <Art src="./art/hills.webp" amount={40} />
            <i className="c-cshade" />
            <Head eye={t.eye} h={t.h} />
          </div>
          <Stagger className="c-crows" gap={0.07}>
            <Item y={16}>
              <a className="c-crow main" href={WA}>
                <span className="c-badge wa"><IconWhatsApp size={24} /></span>
                <span className="c-ctext"><small>{wa[0]}</small><b>{wa[1]}</b></span>
                <IconArrowUpRight size={20} className="c-carr" />
              </a>
            </Item>
            {rest.map(([l, v], k) => {
              const Ic = ROW_ICONS[k]
              const body = <><span className="c-badge"><Ic size={22} /></span><span className="c-ctext"><small>{l}</small><b>{v}</b></span></>
              return (
                <Item y={16} key={k}>
                  {k === 0 ? <a className="c-crow" href={'mailto:' + v}>{body}</a> : <div className="c-crow">{body}</div>}
                </Item>
              )
            })}
          </Stagger>
        </div>
        <Stagger as="form" className="c-form" gap={0.05} onSubmit={submit}>
          <Field label={t.f.n} icon={IconUser} name="n" required autoComplete="name" />
          <Field label={t.f.m} icon={IconMobile} name="m" required type="tel" inputMode="numeric" autoComplete="tel" />
          <Field label={t.f.v} icon={IconVillage} name="v" autoComplete="address-level2" />
          <Field label={t.f.a} icon={IconOrchard} name="a" type="number" min="0" step="0.5" inputMode="decimal" />
          <Chips name="r" label={t.f.r} opts={t.opts} value={r} onChange={setReason} />
          <Field label={t.f.msg} icon={IconMessage} name="msg" full area />
          <Item as="button" y={14} className="btn full c-submit" type="submit"><IconWhatsApp size={20} />{t.f.send}</Item>
        </Stagger>
      </div>
      <Stagger className="faq" gap={0.06}>{t.faq.map(([q, a], i) => (
        <Item key={q} y={16}><Q q={q} a={a} open={openQ === i} onToggle={() => setOpenQ(o => (o === i ? -1 : i))} /></Item>
      ))}</Stagger>
      <AnimatePresence>
        {link && (
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: '100%' }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: '100%', transition: { duration: 0.2, ease: EASE } }} transition={{ duration: 0.4, ease: EASE }}>
            {t.ready} <a href={link} target="_blank" rel="noopener">{t.open}</a>
          </motion.div>
        )}
      </AnimatePresence>
    </div></section>
  )
}

export function QRCode({ text }) {
  const q = QR.create(text, { errorCorrectionLevel: 'M' })
  const n = q.modules.size, d = q.modules.data
  let p = ''
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[y * n + x]) p += `M${x} ${y}h1v1h-1z`
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} width="150" height="150" role="img" aria-label="WhatsApp QR">
      <rect x="-2" y="-2" width={n + 4} height={n + 4} rx="2" fill="#fff" /><path d={p} fill="#1d1d1f" />
    </svg>
  )
}

/* ---------- Journey: a looping thread drawn across the footer painting, with section pills ----------
   The path is authored in a design box (h: 1000x500 wide, v: 400x1000 tall for phones) as anchors with tangents.
   Waves between anchors are cubics whose handles follow those tangents; loops are self-crossing cubics.
   The path is scaled to the measured box (so the stroke never stretches), and pills sit at their anchors
   in percent of the box: the same numbers that build the path, so they stay on the line at any size. */
const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l] }
const LOOP_H = { len: 90, h: 110, u: [1, 0] }
const LOOP_V = { len: 60, h: 80, u: unit([1, 0.35]) }
const JR = {
  h: { W: 1000, H: 500, a: [
    { p: [-20, 260], d: [1, 0] },
    { p: [80, 250], d: [1, -0.2], k: 'app' },
    { loop: [118, 226], side: -1, ...LOOP_H },
    { p: [252, 262], d: [1, 0.35], k: 'export' },
    { p: [410, 256], d: [1, -0.3], k: 'products' },
    { loop: [453, 290], side: 1, ...LOOP_H },
    { p: [595, 266], d: [1, -0.3], k: 'book' },
    { p: [755, 250], d: [1, 0.1], k: 'pricing' },
    { loop: [795, 226], side: -1, ...LOOP_H },
    { p: [925, 258], d: [1, 0.2], k: 'contact' },
    { p: [1020, 262], d: [1, 0] },
  ] },
  v: { W: 400, H: 1000, a: [
    { p: [200, -20], d: [0, 1] },
    { p: [100, 100], d: [0, 1], k: 'app' },
    { loop: [172, 182], side: -1, ...LOOP_V },
    { p: [300, 270], d: [0, 1], k: 'export' },
    { p: [100, 430], d: [0, 1], k: 'products' },
    { loop: [172, 512], side: 1, ...LOOP_V },
    { p: [300, 600], d: [0, 1], k: 'book' },
    { p: [100, 760], d: [0, 1], k: 'pricing' },
    { loop: [172, 842], side: -1, ...LOOP_V },
    { p: [300, 930], d: [0, 1], k: 'contact' },
    { p: [240, 1020], d: [0, 1] },
  ] },
}
const JR_HREF = { app: '#app', export: '#export', products: '#products', book: '#book', pricing: '#pricing', contact: '#contact' }
const cub = (c, t) => {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, cc = 3 * u * t * t, d = t * t * t
  return [a * c[0][0] + b * c[1][0] + cc * c[2][0] + d * c[3][0], a * c[0][1] + b * c[1][1] + cc * c[2][1] + d * c[3][1]]
}
/* Build cubics (in design units), then scale to the box and measure. Pure maths: runs on the server too. */
function journey(mode, w, h) {
  const { W, H, a } = JR[mode]
  const sx = w / W, sy = h / H
  const curves = [], stops = []
  let cur = { p: a[0].p, d: unit(a[0].d) }
  const wave = (to, dIn) => {
    const k = 0.4 * Math.hypot(to[0] - cur.p[0], to[1] - cur.p[1])
    curves.push([cur.p, [cur.p[0] + cur.d[0] * k, cur.p[1] + cur.d[1] * k], [to[0] - dIn[0] * k, to[1] - dIn[1] * k], to])
  }
  for (const n of a.slice(1)) {
    if (n.loop) {
      const { loop: S, u, len, h: lh, side } = n
      const nn = [-u[1] * side, u[0] * side]
      const fwd = [2.2 * len * u[0], 2.2 * len * u[1]], off = [lh * nn[0], lh * nn[1]]
      wave(S, unit([fwd[0] + off[0], fwd[1] + off[1]]))
      const E = [S[0] + len * u[0], S[1] + len * u[1]]
      curves.push([S, [S[0] + fwd[0] + off[0], S[1] + fwd[1] + off[1]], [S[0] - 1.2 * len * u[0] + off[0], S[1] - 1.2 * len * u[1] + off[1]], E])
      cur = { p: E, d: unit([fwd[0] - off[0], fwd[1] - off[1]]) }
    } else {
      const d = unit(n.d)
      wave(n.p, d)
      cur = { p: n.p, d }
      if (n.k) stops.push({ k: n.k, seg: curves.length, x: (n.p[0] / W) * 100, y: (n.p[1] / H) * 100 })
    }
  }
  const sc = c => c.map(([x, y]) => [x * sx, y * sy])
  const scaled = curves.map(sc)
  const f = v => Math.round(v * 10) / 10
  const d = 'M' + scaled[0][0].map(f).join(' ') + scaled.map(c => 'C' + c.slice(1).map(p => p.map(f).join(' ')).join(' ')).join('')
  /* arc-length table across all curves */
  const N = 48, pts = [scaled[0][0]], cum = [0], segStart = []
  let len = 0
  scaled.forEach(c => {
    segStart.push(len)
    for (let i = 1; i <= N; i++) { const p = cub(c, i / N), q = pts[pts.length - 1]; len += Math.hypot(p[0] - q[0], p[1] - q[1]); pts.push(p); cum.push(len) }
  })
  const at = fr => {
    const target = Math.min(1, Math.max(0, fr)) * len
    let lo = 0, hi = cum.length - 1
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] < target) lo = m; else hi = m }
    const s = (target - cum[lo]) / (cum[hi] - cum[lo] || 1)
    return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * s, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * s]
  }
  return { d, at, w, h, stops: stops.map(s => ({ ...s, f: (s.seg < segStart.length ? segStart[s.seg] : len) / len })) }
}

function Pill({ prog, f, x, y, href, children }) {
  const opacity = useTransform(prog, [f - 0.03, f], [0.35, 1])
  const scale = useTransform(prog, [f - 0.03, f], [0.9, 1])
  return <motion.a className="c-pill" href={href} style={{ left: x + '%', top: y + '%', opacity, scale }}>{children}</motion.a>
}

function Journey() {
  const nav = useT().nav
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [box, setBox] = useState({ mode: 'h', w: 1200, h: 600 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const mq = window.matchMedia('(max-width: 899px)')
    const upd = () => {
      const mode = mq.matches ? 'v' : 'h', w = el.clientWidth, h = el.clientHeight
      if (w && h) setBox(b => (b.mode === mode && b.w === w && b.h === h ? b : { mode, w, h }))
    }
    upd()
    const ro = new ResizeObserver(upd)
    ro.observe(el)
    mq.addEventListener('change', upd)
    return () => { ro.disconnect(); mq.removeEventListener('change', upd) }
  }, [])
  const g = useMemo(() => journey(box.mode, box.w, box.h), [box])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.0005 })
  const prog = useTransform(smooth, v => (reduce ? 1 : Math.min(1, Math.max(0, v))))
  const mx = useTransform(prog, v => (g.at(v)[0] / g.w) * 100 + '%')
  const my = useTransform(prog, v => (g.at(v)[1] / g.h) * 100 + '%')
  return (
    <div className={"c-jr " + box.mode} ref={ref}>
      <svg className="c-jr-svg" viewBox={`0 0 ${g.w} ${g.h}`} preserveAspectRatio="none" aria-hidden="true">
        <motion.path d={g.d} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: prog }} />
      </svg>
      {!reduce && (
        <motion.span className="c-mkx" style={{ x: mx }} aria-hidden="true"><motion.span className="c-mky" style={{ y: my }}><i className="c-jdot" /></motion.span></motion.span>
      )}
      {g.stops.map(s => <Pill key={s.k} prog={prog} f={s.f} x={s.x} y={s.y} href={JR_HREF[s.k]}>{nav[s.k]}</Pill>)}
    </div>
  )
}

/* split a heading into two lines at the middle word, for a two-step masked rise */
const twoLines = s => {
  const w = s.split(' ')
  if (w.length < 2) return [s]
  const k = Math.ceil(w.length / 2)
  return [w.slice(0, k).join(' '), w.slice(k).join(' ')]
}

export function Footer() {
  const T = useT(), t = T.foot
  const early = useEarly()
  const reduce = useReducedMotion()
  const fref = useRef(null), qref = useRef(null)
  const clip = useOpen(fref, 4, ['start end', 'start 0.45'])
  const rx = useSpring(0, { stiffness: 180, damping: 28 })
  const ry = useSpring(0, { stiffness: 180, damping: 28 })
  const lean = e => {
    if (e.pointerType !== 'mouse' || reduce || !qref.current) return
    const r = qref.current.getBoundingClientRect()
    const cl = v => Math.max(-1, Math.min(1, v))
    ry.set(cl((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)) * 7)
    rx.set(-cl((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)) * 7)
  }
  const rest = () => { rx.set(0); ry.set(0) }
  return (
    <motion.footer ref={fref} className="pframe ffoot c-frame c-foot" style={{ clipPath: clip }} onPointerMove={lean} onPointerLeave={rest}>
      <Art src="./art/branch.webp" amount={60} />
      <i className="shade foot c-shade" />
      <div className="wrap">
        <div className="fcta">
          <div className="c-cta">
            <h2 className="big">{twoLines(T.cta.h).map((l, i) => <Rise key={i} as="span" className="c-rise" delay={i * 0.1}>{l}</Rise>)}</h2>
            <Fade as="p" delay={0.22}>{T.cta.p}</Fade>
            <Fade className="btns" delay={0.3}><a className="btn" href={early}>{T.hero.b1}</a></Fade>
          </div>
          <motion.div className="c-qrwrap" initial={{ opacity: 0, y: 48, rotate: -9, scale: 0.92 }} whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            viewport={{ once: true, margin: '-10% 0px' }} transition={{ ...SPRING, delay: 0.15 }}>
            <motion.div ref={qref} className="qr" style={{ rotateX: rx, rotateY: ry, transformPerspective: 700 }}>
              <QRCode text={early} /><small>{T.cta.scan}</small>
            </motion.div>
          </motion.div>
        </div>
      </div>
      <Journey />
      <div className="wrap">
        <Stagger className="g c-links" gap={0.08}>
          <Item><img className="flogo" src="./logo.png" alt="SmartAgri" width="106" height="56" loading="lazy" />{t.tag}<br />{t.place}</Item>
          <Item><b>{t.p}</b><a href="#app">{t.app}</a><a href="#products">SmartCover</a><a href="#products">{t.ph}</a><a href="#book">{t.book}</a></Item>
          <Item><b>{t.s}</b><a href="#export">{t.exp}</a><a href="#buyers">{t.buyers}</a><a href="#pricing">{t.price}</a></Item>
          <Item><b>{t.c}</b><a href={WA}>WhatsApp 9923169931</a><a href="mailto:founder@thesmartagri.com">founder@thesmartagri.com</a><span className="c-addr">Plot no. 23, Mahatma Phulenagar, Karad Road, Pandharpur</span></Item>
        </Stagger>
        <Fade className="legal" y={0}>© 2026 SmartAgri. {t.rights} <a className="c-priv" href="/privacy">{t.privacy}</a></Fade>
      </div>
    </motion.footer>
  )
}
