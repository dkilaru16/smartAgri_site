/* Shared motion primitives. Read-only for section authors: import, don't edit. */
import { useRef } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'

export const EASE = [0.23, 1, 0.32, 1]
export const SPRING = { type: 'spring', duration: 0.8, bounce: 0 }

/* y offset that follows scroll while `ref` crosses the viewport. amount = px travelled each way. */
export function useParallax(ref, amount = 40) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-amount, amount])
}

/* Painting inside a .pframe that drifts slower than the page. Drop-in for <img className="art">. */
export function Art({ src, amount = 50, className = '', ...rest }) {
  const ref = useRef(null)
  const y = useParallax(ref, amount)
  return (
    <span className="artwrap" ref={ref} aria-hidden="true">
      <motion.img className={'art ' + className} src={src} alt="" loading="lazy" style={{ y }} {...rest} />
    </span>
  )
}

/* Masked rise: the block slides up from behind a clip edge when it enters view. Use per heading line or short block.
   The wrapper is what gets observed: a child pushed outside the clip never reports as visible. */
export function Rise({ children, delay = 0, as = 'div', className = '', ...rest }) {
  const Tag = motion[as] || motion.div
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '-10% 0px' })
  return (
    <span className={'rise ' + className} ref={ref} {...rest}>
      <Tag initial={{ y: '105%' }} animate={{ y: seen ? 0 : '105%' }} transition={{ duration: 0.9, ease: EASE, delay }}>{children}</Tag>
    </span>
  )
}

/* Stagger container + items: children fade up 24px one after another when the group enters view. */
export function Stagger({ children, gap = 0.07, as = 'div', ...rest }) {
  const Tag = motion[as] || motion.div
  return (
    <Tag initial="off" whileInView="on" viewport={{ once: true, margin: '-12% 0px' }}
      variants={{ on: { transition: { staggerChildren: gap } } }} {...rest}>{children}</Tag>
  )
}
export function Item({ children, as = 'div', y = 24, ...rest }) {
  const Tag = motion[as] || motion.div
  return (
    <Tag variants={{ off: { opacity: 0, y }, on: { opacity: 1, y: 0, transition: SPRING } }} {...rest}>{children}</Tag>
  )
}
