import puppeteer from 'puppeteer-core'

const BASE = 'http://localhost:5199'
const OUT = '/downloads/shots'
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--force-color-profile=srgb'],
})

async function newPage(w, h, mobile) {
  const page = await browser.newPage()
  await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: !!mobile, hasTouch: !!mobile })
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE ERROR:', m.text()) })
  page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message))
  return page
}

async function settle(page) {
  await page.evaluate(() => document.fonts.ready)
  await new Promise((r) => setTimeout(r, 600))
  await page.evaluate(async () => {
    await new Promise((res) => {
      let y = 0
      const step = 500
      const t = setInterval(() => {
        window.scrollBy(0, step); y += step
        if (y > document.body.scrollHeight + 400) { clearInterval(t); res() }
      }, 40)
    })
    window.scrollTo(0, 0)
  })
  await new Promise((r) => setTimeout(r, 700))
}

import fs from 'fs'
const jobs = JSON.parse(fs.readFileSync('/tmp/jobs.json','utf8'))
for (const j of jobs) {
  const page = await newPage(j.w, j.h, j.mobile)
  await page.goto(BASE + j.path, { waitUntil: 'networkidle0' })
  if (j.before) await page.evaluate(j.before)
  await settle(page)
  await page.screenshot({ path: `${OUT}/${j.name}.png`, fullPage: j.full !== false })
  console.log('shot', j.name)
  if (j.after) console.log(j.name, 'after:', await page.evaluate(j.after))
  await page.close()
}
await browser.close()
