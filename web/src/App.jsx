import { useEffect, useState } from 'react'
import { LangCtx } from './i18n.js'
import { WA, WA_PATH } from './sections/shared.jsx'
import { Nav, Hero, Statement } from './sections/top.jsx'
import { Intro, Story } from './sections/app.jsx'
import { Glance, Export, Products, Book } from './sections/goods.jsx'
import { Pricing, Founder, Buyers, Contact, Footer } from './sections/close.jsx'

const initialLang = () => {
  try {
    if (!localStorage.getItem('sa-lang-default-v2')) {
      localStorage.setItem('sa-lang-default-v2', '1')
      localStorage.setItem('sa-lang', 'en')
      return 'en'
    }
    const s = localStorage.getItem('sa-lang')
    if (s === 'en' || s === 'mr') return s
  } catch { /* storage unavailable */ }
  return 'en'
}

export default function App() {
  const [lang, setLang] = useState(initialLang)
  useEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem('sa-lang', lang) } catch { /* storage unavailable */ }
  }, [lang])
  return (
    <LangCtx.Provider value={lang}>
      <Nav lang={lang} setLang={setLang} />
      <Hero />
      <Statement />
      <Intro />
      <Story />
      <Glance />
      <Export />
      <Products />
      <Book />
      <Pricing lang={lang} />
      <Founder />
      <Buyers />
      <Contact />
      <Footer />
      <a className="wa" href={WA} aria-label="WhatsApp">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d={WA_PATH} /></svg>
      </a>
    </LangCtx.Provider>
  )
}
