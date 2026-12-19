/* SmartAgri icon family. 24px grid, 1.75 stroke, round caps and joins, currentColor.
   Each icon pairs its line drawing with one soft tint shape (duotone). Small house marks recur:
   the pomegranate crown (a three-point notch) and the leaf. Decorative by default (aria-hidden). */

const T = 0.16 // tint opacity

function Svg({ size = 24, className, title, children }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" className={className}
      aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} focusable="false">
      {title && <title>{title}</title>}
      {children}
    </svg>
  )
}
const Tint = ({ d }) => <path d={d} fill="currentColor" fillOpacity={T} stroke="none" />
/* pomegranate crown notch, centred on (x, y) */
const crown = (x, y) => `M${x - 2.2} ${y + 0.9}l.7-1.9 1.5 1.1 1.5-1.1.7 1.9`

/* chat bubble with a handset inside */
export const IconWhatsApp = p => (
  <Svg {...p}>
    <Tint d="M12 3.5a8.5 8.5 0 0 0-7.3 12.9L3.6 20.4l4.1-1.1A8.5 8.5 0 1 0 12 3.5z" />
    <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.9L3.6 20.4l4.1-1.1A8.5 8.5 0 1 0 12 3.5z" />
    <path d="M9.2 8.4c.3-.3.8-.3 1 .1l.7 1.4c.1.3.1.6-.2.8l-.5.5a5.6 5.6 0 0 0 2.6 2.6l.5-.5c.2-.3.5-.3.8-.2l1.4.7c.4.2.4.7.1 1-.7.7-1.6.9-2.5.6a7.8 7.8 0 0 1-4.6-4.6c-.3-.9-.1-1.8.7-2.4z" strokeWidth="1.5" />
  </Svg>
)
export const IconPhone = p => (
  <Svg {...p}>
    <Tint d="M7 3.8c.6-.6 1.6-.5 2 .3l1.5 3c.3.6.2 1.3-.3 1.7l-1.1 1a11 11 0 0 0 5.1 5.1l1-1.1c.4-.5 1.1-.6 1.7-.3l3 1.5c.8.4.9 1.4.3 2-1.4 1.6-3.6 2.2-5.6 1.4A17 17 0 0 1 5.6 9.4c-.8-2-.2-4.2 1.4-5.6z" />
    <path d="M7 3.8c.6-.6 1.6-.5 2 .3l1.5 3c.3.6.2 1.3-.3 1.7l-1.1 1a11 11 0 0 0 5.1 5.1l1-1.1c.4-.5 1.1-.6 1.7-.3l3 1.5c.8.4.9 1.4.3 2-1.4 1.6-3.6 2.2-5.6 1.4A17 17 0 0 1 5.6 9.4c-.8-2-.2-4.2 1.4-5.6z" />
  </Svg>
)
export const IconMail = p => (
  <Svg {...p}>
    <Tint d="M3.5 8.5 12 14l8.5-5.5V17a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17z" />
    <rect x="3.5" y="5" width="17" height="14.5" rx="2.5" />
    <path d="m4.2 6.6 6.6 5.1a2 2 0 0 0 2.4 0l6.6-5.1" />
  </Svg>
)
/* map pin holding a pomegranate */
export const IconPin = p => (
  <Svg {...p}>
    <Tint d="M12 21.2s-6.8-5.8-6.8-11.4a6.8 6.8 0 0 1 13.6 0c0 5.6-6.8 11.4-6.8 11.4z" />
    <path d="M12 21.2s-6.8-5.8-6.8-11.4a6.8 6.8 0 0 1 13.6 0c0 5.6-6.8 11.4-6.8 11.4z" />
    <circle cx="12" cy="10.6" r="2.6" />
    <path d={crown(12, 7.2)} strokeWidth="1.4" />
  </Svg>
)
/* SmartCover unit: a sprout rising from soil in a culture jar */
export const IconUnit = p => (
  <Svg {...p}>
    <Tint d="M6.5 14.5h11v4a2.5 2.5 0 0 1-2.5 2.5H9a2.5 2.5 0 0 1-2.5-2.5z" />
    <path d="M6.5 9.5h11v9A2.5 2.5 0 0 1 15 21H9a2.5 2.5 0 0 1-2.5-2.5z" />
    <path d="M5.5 9.5h13M8.5 9.5V7a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2.5" />
    <path d="M12 17.5v-4.2" />
    <path d="M12 14.2c0-1.7 1.2-2.7 2.9-2.7 0 1.7-1.2 2.7-2.9 2.7zM12 15c0-1.4-1-2.3-2.4-2.3 0 1.4 1 2.3 2.4 2.3z" strokeWidth="1.4" />
    <path d="M8.8 18.6h.01M15 19h.01" strokeWidth="2" />
  </Svg>
)
export const IconUser = p => (
  <Svg {...p}>
    <Tint d="M4.8 20c.8-3.7 3.6-5.6 7.2-5.6s6.4 1.9 7.2 5.6z" />
    <circle cx="12" cy="8.2" r="3.7" />
    <path d="M4.8 20c.8-3.7 3.6-5.6 7.2-5.6s6.4 1.9 7.2 5.6" />
  </Svg>
)
export const IconMobile = p => (
  <Svg {...p}>
    <Tint d="M8.3 5h7.4v12.5H8.3z" />
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.8" />
    <path d="M10.8 19.2h2.4M10.8 5h2.4" />
  </Svg>
)
/* app: a phone screen with a leaf */
export const IconApp = p => (
  <Svg {...p}>
    <Tint d="M8.3 5h7.4v12.5H8.3z" />
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.8" />
    <path d="M10.8 19.2h2.4" />
    <path d="M9.6 14.6c0-3 1.8-4.8 4.8-4.8 0 3-1.8 4.8-4.8 4.8zM9.6 14.6l2.4-2.4" strokeWidth="1.5" />
  </Svg>
)
/* village: hut and a tree */
export const IconVillage = p => (
  <Svg {...p}>
    <Tint d="M3.8 20.5v-6.8L8.6 9.3l4.8 4.4v6.8z" />
    <circle cx="17.6" cy="11.6" r="3.1" fill="currentColor" fillOpacity={T} />
    <path d="M2.6 14.6 8.6 9l6 5.6M3.8 13.7v6.8h9.6v-6.8M7.2 20.5v-3.3h2.8v3.3" />
    <path d="M17.6 20.5v-5.8M17.6 8.5a3.1 3.1 0 0 1 0 6.2 3.1 3.1 0 0 1 0-6.2z" />
    <path d="M2 20.5h20" />
  </Svg>
)
/* orchard area: a pomegranate over field rows */
export const IconOrchard = p => (
  <Svg {...p}>
    <Tint d="M12 18.2a5.6 5.6 0 1 0 0-11.2 5.6 5.6 0 0 0 0 11.2z" />
    <circle cx="12" cy="12.6" r="5.6" />
    <path d={crown(12, 6.2)} />
    <path d="M2.8 21h3.6M10.2 21h3.6M17.6 21h3.6" />
  </Svg>
)
export const IconMessage = p => (
  <Svg {...p}>
    <Tint d="M5.5 4h13A2.5 2.5 0 0 1 21 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.6 3.6V17h-.9A2.5 2.5 0 0 1 3 14.5v-8A2.5 2.5 0 0 1 5.5 4z" />
    <path d="M5.5 4h13A2.5 2.5 0 0 1 21 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.6 3.6V17h-.9A2.5 2.5 0 0 1 3 14.5v-8A2.5 2.5 0 0 1 5.5 4z" />
    <path d="M7.5 9h9M7.5 12.4h5.6" />
  </Svg>
)
export const IconArrowUpRight = p => (
  <Svg {...p}>
    <path d="M7 17 17 7M9 7h8v8" />
  </Svg>
)
export const IconCheck = p => (
  <Svg {...p}>
    <Tint d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.4 2.7 2.7L16 9.8" />
  </Svg>
)
/* export: a container ship */
export const IconShip = p => (
  <Svg {...p}>
    <Tint d="M3 14.5h18l-2.3 4.6a2 2 0 0 1-1.8 1.1H7.1a2 2 0 0 1-1.8-1.1z" />
    <path d="M3 14.5h18l-2.3 4.6a2 2 0 0 1-1.8 1.1H7.1a2 2 0 0 1-1.8-1.1z" />
    <path d="M6.5 14.5v-4h4.5v4M11 14.5V8h4.5v6.5M15.5 14.5V12H18v2.5" />
  </Svg>
)
/* book with a leaf bookmark */
export const IconBook = p => (
  <Svg {...p}>
    <Tint d="M12 6.6C10 5.1 7 4.6 3.5 5.1v13c3.5-.5 6.5 0 8.5 1.5z" />
    <path d="M12 6.6C10 5.1 7 4.6 3.5 5.1v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5v-13c-3.5-.5-6.5 0-8.5 1.5zM12 6.6v13" />
    <path d="M15.5 5.4v3.8l1.3-1 1.3 1V5" strokeWidth="1.5" />
  </Svg>
)
/* pH: a drop with a scale */
export const IconDrop = p => (
  <Svg {...p}>
    <Tint d="M12 3.4s-6.2 6.8-6.2 11a6.2 6.2 0 0 0 12.4 0c0-4.2-6.2-11-6.2-11z" />
    <path d="M12 3.4s-6.2 6.8-6.2 11a6.2 6.2 0 0 0 12.4 0c0-4.2-6.2-11-6.2-11z" />
    <path d="M9.4 14.2h5.2M10.4 17h3.2" />
  </Svg>
)
export const IconRupee = p => (
  <Svg {...p}>
    <Tint d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
    <circle cx="12" cy="12" r="9" />
    <path d="M9 7.6h6M9 10.4h6M10.4 7.6c2.4 0 3.4 1.2 3.4 2.8s-1.3 2.8-3.4 2.8H9l4.6 3.9" />
  </Svg>
)
export const IconCalendar = p => (
  <Svg {...p}>
    <Tint d="M3.5 8a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v2h-17z" />
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M8 3v4M16 3v4M3.5 10h17M8 14h2M14 14h2M8 17.2h2" />
  </Svg>
)
export const IconWeather = p => (
  <Svg {...p}>
    <circle cx="9" cy="9" r="3.2" fill="currentColor" fillOpacity={T} />
    <path d="M9 3.2v1.3M3.2 9h1.3M4.9 4.9l.9.9M13.1 4.9l-.9.9M6.2 11.6A3.2 3.2 0 1 1 12 8" />
    <path d="M8.4 19.5h8.7a3.4 3.4 0 0 0 .4-6.8 4.8 4.8 0 0 0-9.1 1.3 2.8 2.8 0 0 0 0 5.5z" />
  </Svg>
)
export const IconLeaf = p => (
  <Svg {...p}>
    <Tint d="M5 19C5 10.6 10.6 5 19.5 4.5 19.5 13.4 13.9 19 5 19z" />
    <path d="M5 19C5 10.6 10.6 5 19.5 4.5 19.5 13.4 13.9 19 5 19zM5 19l8.6-8.6" />
  </Svg>
)
