// Page, PDFs and card.  PLAYWRIGHT=path/to/playwright/index.mjs node make/build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright')
const { draw, head, PAGES, W, H, INK } = await import('../docs/cat.js')
const docs = f => new URL('../docs/' + f, import.meta.url)
writeFileSync(docs('index.html'), readFileSync(new URL('page.html', import.meta.url), 'utf8').replace('FIRST', draw(1)))

const font = `@font-face{font-family:Bagel;src:url(data:font/woff2;base64,${readFileSync(docs('fonts/bagel-fat-one.woff2')).toString('base64')})}@font-face{font-family:Atkinson;font-weight:700;src:url(data:font/woff2;base64,${readFileSync(docs('fonts/atkinson-700.woff2')).toString('base64')})}`
const LEAVES = PAGES + 2, SHEETS = LEAVES / 10
const cover = (word, colour, how, face) => `<path d="M0 0H${W}V${H}H0Z" fill="${colour}"/>
<g font-family="Bagel" fill="${INK}" text-anchor="middle"><text x="340" y="150" font-size="132">${word}</text><text x="340" y="462" font-size="36" font-family="Atkinson" font-weight="700">${how}</text></g>${head(340, 310, { ...face, scale: 2 })}`
// Leaf 1 is the front cover, leaf 60 is the other front cover, and the pictures go in between.
const leaf = i => i === 1 ? cover('Bad Cat', '#f2c14e', 'start here and flick forwards', { look: 1, down: .6, lids: .7 })
  : i === LEAVES ? cover('Good Cat', '#8fd0c0', 'start here and flick backwards', { lids: 1 }) : draw(i - 1)
const sheet = s => `<section>${[...Array(10).keys()].map(k => {
  const i = k * SHEETS + s + 1
  return `<div><i><b>${i}</b>pile ${'ABCDEFGHIJ'[k]}</i><svg viewBox="0 0 ${W} ${H}">${leaf(i)}</svg></div>`
}).join('')}<svg class="cut" viewBox="0 0 180 250"><path d="M0 0H180V250H0ZM90 0V250M0 50H180M0 100H180M0 150H180M0 200H180" fill="none" stroke="#999" stroke-width=".2"/></svg><p>Bad Cat / Good Cat, sheet ${s + 1} of ${SHEETS}. dylanbotler.com/bad-cat-good-cat</p></section>`

const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } })
for (const [name, w, h] of [['a4', 210, 297], ['letter', 215.9, 279.4]]) {
  await p.setContent(`<style>${font}@page{size:${w}mm ${h}mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Atkinson;font-weight:700}
section{position:relative;width:${w}mm;height:${h - .2}mm;padding:${(h - 250) / 2}mm ${(w - 180) / 2}mm 0;display:grid;grid-template-columns:90mm 90mm;grid-auto-rows:50mm;align-content:start;break-after:page;overflow:hidden}
section:last-child{break-after:auto}
div{display:flex}i{width:22mm;font-style:normal;font-size:7pt;color:#777;text-align:center;padding-top:16mm}i b{display:block;font:17pt Bagel}
svg{width:68mm;height:50mm;display:block;overflow:hidden}
.cut{position:absolute;left:${(w - 180) / 2}mm;top:${(h - 250) / 2}mm;width:180mm;height:250mm;overflow:visible}
p{position:absolute;left:0;right:0;bottom:4.5mm;margin:0;text-align:center;font-size:7pt;color:#777}</style>${[...Array(SHEETS).keys()].map(sheet).join('')}`)
  await p.evaluate(() => document.fonts.ready)
  await p.pdf({ path: docs(`bad-cat-good-cat-${name}.pdf`).pathname, preferCSSPageSize: true, printBackground: true })
}
await p.setContent(`<style>${font}body{margin:0;background:#f2c14e;width:1200px;height:630px;overflow:hidden;font:100px/1 Bagel;color:${INK};position:relative}
div{position:absolute;top:36px;width:552px;background:#fff}svg{display:block;width:100%}span{position:absolute;top:470px;width:552px;text-align:center}s{position:absolute;left:600px;top:0;width:600px;height:630px;background:#8fd0c0}</style>
<s></s><div style="left:24px"><svg viewBox="0 0 ${W} ${H}">${draw(31)}</svg></div><div style="left:624px"><svg viewBox="0 0 ${W} ${H}">${draw(1, 'z')}</svg></div><span style="left:24px">Bad Cat</span><span style="left:624px">Good Cat</span>`)
await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: docs('card.png').pathname })
await b.close()
