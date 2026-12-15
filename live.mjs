import puppeteer from 'puppeteer-core'
const BASE = process.argv[2] || 'https://rosie-builds.github.io/qutn/'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb'] })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function page(w, h, mobile) {
  const p = await browser.newPage()
  await p.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: !!mobile, hasTouch: !!mobile })
  p.on('pageerror', (e) => console.log('PAGE ERROR:', e.message))
  p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text()) })
  return p
}
async function settle(p, scroll = true) {
  await p.evaluate(() => document.fonts.ready)
  await wait(700)
  if (scroll) {
    await p.evaluate(async () => { await new Promise((res) => { let y = 0; const t = setInterval(() => { window.scrollBy(0, 500); y += 500; if (y > document.body.scrollHeight + 400) { clearInterval(t); res() } }, 40) }); window.scrollTo(0, 0) })
    await wait(600)
  }
}
const d = await page(1440, 900, false)
await d.goto(BASE, { waitUntil: 'networkidle0' })
await settle(d)
await d.screenshot({ path: '/downloads/shots/live-home-desktop.png', fullPage: true })
await d.goto(BASE + '#/shop', { waitUntil: 'networkidle0' }); await settle(d)
await d.screenshot({ path: '/downloads/shots/live-shop-desktop.png', fullPage: false })
await d.goto(BASE + '#/product/sateen-400-sheet-set', { waitUntil: 'networkidle0' }); await settle(d, false)
await d.screenshot({ path: '/downloads/shots/live-product-desktop.png', fullPage: false })
const sw = await d.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)
const manifest = await d.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); const r = l ? await fetch(l.href) : null; const j = r ? await r.json() : null; return j ? { name: j.name, start: j.start_url, icons: j.icons.length } : null })
console.log('live service workers:', sw, '| manifest:', JSON.stringify(manifest))
const m = await page(390, 844, true)
await m.goto(BASE, { waitUntil: 'networkidle0' }); await settle(m)
await m.screenshot({ path: '/downloads/shots/live-home-mobile.png', fullPage: true })
await m.goto(BASE + '#/shop', { waitUntil: 'networkidle0' }); await settle(m, false)
await m.evaluate(() => { document.querySelectorAll('.pcard .quick')[0]?.click(); document.querySelectorAll('.pcard .quick')[1]?.click() })
await wait(600)
await m.screenshot({ path: '/downloads/shots/live-shop-mobile.png', fullPage: false })
await m.goto(BASE + '#/cart', { waitUntil: 'networkidle0' }); await settle(m, false)
await m.screenshot({ path: '/downloads/shots/live-cart-mobile.png', fullPage: false })
await m.goto(BASE + '#/product/waffle-robe', { waitUntil: 'networkidle0' }); await settle(m, false)
await m.screenshot({ path: '/downloads/shots/live-product-mobile.png', fullPage: false })
await browser.close()
console.log('done')
