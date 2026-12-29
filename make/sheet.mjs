// A contact sheet of every page, for looking at.  node make/sheet.mjs OUT.png [first] [last] [columns]
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright')
const { draw, PAGES, W, H } = await import('../docs/cat.js')
const [out, a = 1, z = PAGES, c = 8] = process.argv.slice(2)
let h = ''
for (let f = +a; f <= +z; f++) h += `<div><svg viewBox="0 0 ${W} ${H}">${draw(f)}</svg><b>${f}</b></div>`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1270, height: 690 } })
await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${c},1fr);gap:4px;background:#999;font:11px sans-serif}div{background:#fff;position:relative}svg{display:block;width:100%}b{position:absolute;right:3px;top:2px}</style>${h}`)
await p.screenshot({ path: out }); await b.close()
