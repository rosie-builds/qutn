import puppeteer from 'puppeteer-core'
const BASE = 'https://rosie-builds.github.io/qutn/'
const O = '/downloads/shots'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb'] })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function mk(w, h, mobile) {
  const p = await browser.newPage()
  await p.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: !!mobile, hasTouch: !!mobile })
  p.on('pageerror', (e) => console.log('PAGE ERROR:', e.message))
  return p
}
async function settle(p, scroll = true) {
  await p.evaluate(() => document.fonts.ready); await wait(700)
  if (scroll) { await p.evaluate(async () => { await new Promise((res) => { let y = 0; const t = setInterval(() => { window.scrollBy(0, 500); y += 500; if (y > document.body.scrollHeight + 400) { clearInterval(t); res() } }, 35) }); window.scrollTo(0, 0) }); await wait(600) }
}
const d = await mk(1440, 900, false)
await d.goto(BASE, { waitUntil: 'networkidle0' }); await settle(d)
await d.screenshot({ path: `${O}/q-home-desktop.png`, fullPage: true })
await d.goto(BASE + '#/shop', { waitUntil: 'networkidle0' }); await settle(d, false)
await d.screenshot({ path: `${O}/q-shop-desktop.png` })
await d.goto(BASE + '#/product/sateen-400-sheet-set', { waitUntil: 'networkidle0' }); await settle(d, false)
await d.screenshot({ path: `${O}/q-product-desktop.png` })
await d.evaluate(() => { document.querySelector('.btn--accent')?.click() })
await wait(400)
await d.goto(BASE + '#/shop', { waitUntil: 'networkidle0' }); await settle(d, false)
await d.evaluate(() => { const q = document.querySelectorAll('.pcard .quick'); q[0]?.click(); q[1]?.click() })
await wait(400)
await d.goto(BASE + '#/cart', { waitUntil: 'networkidle0' }); await settle(d, false)
await d.screenshot({ path: `${O}/q-cart-desktop.png` })
await d.goto(BASE + '#/checkout', { waitUntil: 'networkidle0' }); await settle(d, false)
const inputs = await d.$$('.form input')
await inputs[0].type('محمد حسن'); await inputs[1].type('01001234567'); await inputs[2].type('mo@example.com'); await inputs[3].type('12 شارع التحرير، الدور الثالث')
await wait(300)
await d.screenshot({ path: `${O}/q-checkout-desktop.png` })
await d.click('.co-side button[type="submit"]'); await wait(1600)
await d.screenshot({ path: `${O}/q-order-desktop.png`, fullPage: true })
await d.goto(BASE + '#/orders', { waitUntil: 'networkidle0' }); await settle(d, false)
await d.screenshot({ path: `${O}/q-orders-desktop.png` })
const m = await mk(390, 844, true)
await m.goto(BASE, { waitUntil: 'networkidle0' }); await settle(m)
await m.screenshot({ path: `${O}/q-home-mobile.png`, fullPage: true })
await m.goto(BASE + '#/shop', { waitUntil: 'networkidle0' }); await settle(m, false)
await m.screenshot({ path: `${O}/q-shop-mobile.png` })
await m.goto(BASE + '#/product/waffle-robe', { waitUntil: 'networkidle0' }); await settle(m, false)
await m.screenshot({ path: `${O}/q-product-mobile.png` })
await m.evaluate(() => { document.querySelector('.btn--accent')?.click() }); await wait(400)
await m.goto(BASE + '#/cart', { waitUntil: 'networkidle0' }); await settle(m, false)
await m.screenshot({ path: `${O}/q-cart-mobile.png` })
await browser.close(); console.log('final shots done')
