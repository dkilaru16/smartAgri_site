import { useT } from '../i18n.js'

export const ease = [0.23, 1, 0.32, 1]
export const WA = 'https://wa.me/919923169931'
export const useEarly = () => WA + '?text=' + encodeURIComponent(useT().nav.early)

/* Static block. Fade-on-scroll everywhere is decoration (remove-animations), so content is simply there. */
// eslint-disable-next-line no-unused-vars
export const Up = ({ children, delay, as: Tag = 'div', ...rest }) => <Tag {...rest}>{children}</Tag>



export const WA_PATH = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.1-4.7-4.1-4.8-4.3-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4z'
export const Ico = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
export const CRED_ICONS = [
  <Ico key="a" d={<><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></>} />,
  <Ico key="b" d={<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>} />,
  <Ico key="c" d={<><path d="M7 20h10M12 20V10" /><path d="M12 10c0-4 3-6 7-6 0 4-3 6-7 6zM12 12c0-3-2-5-6-5 0 3 2 5 6 5z" /></>} />,
  <Ico key="d" d={<><path d="M3 12h13M12 6l6 6-6 6" /><path d="M21 4v16" /></>} />,
]
export const INFO_ICONS = [
  <Ico key="m" d={<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>} />,
  <Ico key="o" d={<><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>} />,
  <Ico key="u" d={<><path d="M3 21h18M5 21V9l7-5 7 5v12" /><path d="M10 21v-6h4v6" /></>} />,
]
