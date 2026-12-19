import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const { render } = await import(pathToFileURL('./dist-ssr/entry-server.js').href)
const html = render()
const file = './dist/index.html'
const page = readFileSync(file, 'utf8')
if (!page.includes('<div id="root"></div>')) throw new Error('root placeholder missing')
writeFileSync(file, page.replace('<div id="root"></div>', `<div id="root">${html}</div>`))
rmSync('./dist-ssr', { recursive: true, force: true })
console.log('prerendered', html.length, 'chars')
