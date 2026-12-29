// The whole flip book: draw(f) gives the picture on page f, 1 to PAGES, as SVG.
// One unit is a tenth of a millimetre on paper. Everything has to make sense in both directions.
export const PAGES = 58, W = 680, H = 500
export const INK = '#1e1b24', MUG = '#e8502f', WOOD = '#e9b44c', EYE = '#ffe58a'
const SHELF = 250, EDGE = 395, FLOOR = 465

// A track is a list of [page, value]; in between it eases from one to the next.
const at = (track, f) => {
  if (f <= track[0][0]) return track[0][1]
  for (let i = 1; i < track.length; i++) {
    const [a, x] = track[i - 1], [b, y] = track[i]
    if (f <= b) { const t = (f - a) / (b - a); return x + (y - x) * t * t * (3 - 2 * t) }
  }
  return track.at(-1)[1]
}
const T = {
  // where it looks: 0 is at you, 1 is at the mug
  look:  [[5,0],[8,1],[17,1],[19,0],[22,0],[24,1],[28,1],[30,0],[32,0],[33,1],[45,1],[48,0]],
  down:  [[5,0],[8,.5],[17,.5],[19,0],[22,0],[24,.5],[28,.5],[30,0],[32,0],[33,.5],[38,1.3],[45,1.3],[48,0]],
  lean:  [[9,0],[13,.25],[17,.4],[23,.4],[27,.65],[31,.65],[34,1],[45,.9],[49,0]],
  reach: [[9,0],[13,1],[36,1],[42,0]],
  mug:   [[13,290],[17,318],[23,318],[27,348],[31,348],[34,392]],
  sleep: [[49,0],[55,1]],
  lids:  [[2,1],[3,.1],[4,1],[50,1],[55,0]],
  tilt:  [[17,0],[19,-9],[22,-9],[24,0],[28,0],[30,10],[32,10],[33,0],[38,8],[45,8],[48,-6],[50,-6],[55,10]],
  line:  [[45,1],[50,0]],
  tail:  [[1,-1],[6,1],[11,-1],[16,1],[21,-1],[26,1],[30,-1],[34,1.4],[39,-1.4],[42,0],[47,1],[52,-.6],[58,.3]],
}
const FALL = 34, SMASH = 40, SETTLE = 46

const SIT   = [[112,250],[98,215],[108,170],[138,132],[175,122],[206,145],[216,190],[222,232],[226,250],[170,251]]
const SLEEP = [[100,250],[80,225],[92,192],[130,174],[170,176],[208,192],[234,212],[246,236],[242,250],[170,251]]
const mix = (a, b, t) => a + (b - a) * t, n = x => +x.toFixed(1)
const spline = p => {
  let d = `M${n(p[0][0])} ${n(p[0][1])}`
  for (let i = 0, k = p.length; i < k; i++) {
    const a = p[(i + k - 1) % k], b = p[i], c = p[(i + 1) % k], e = p[(i + 2) % k]
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(n).join(' ')}`
  }
  return d + 'Z'
}

export function head(x, y, { look = 0, down = 0, lids = 1, tilt = 0, scale = 1 } = {}) {
  const ex = look * 11, ey = down * 7 - 2
  const eye = s => lids < .15
    ? `<path d="M${n(s + ex - 10)} ${n(ey + 2)}q10 8 20 0" fill="none" stroke="${EYE}" stroke-width="3.5" stroke-linecap="round"/>`
    : `<ellipse cx="${n(s + ex)}" cy="${n(ey)}" rx="12" ry="${n(13 * lids)}" fill="${EYE}"/><ellipse cx="${n(s + ex + look * 5)}" cy="${n(ey + down * 4 * lids)}" rx="${n(5 + (1 - look) * 1.5)}" ry="${n(9 * lids)}" fill="${INK}"/>`
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(tilt)}) scale(${scale})">
<path d="M-41-8L-37-54L-10-34L10-34L37-54L41-8Z" fill="${INK}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
<ellipse rx="49" ry="39" fill="${INK}"/>
<path d="M-44 12l-24-5M-44 19l-23 5M44 12l24-5M44 19l23 5" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
${eye(-19)}${eye(19)}<path d="M${n(ex * 1.3 - 5)} ${n(ey + 15)}h10l-5 6z" fill="#f59a9a" stroke="#f59a9a" stroke-width="2" stroke-linejoin="round"/></g>`
}

const mugArt = `<path d="M24-13h9q11 0 11 12t-11 12h-9" fill="none" stroke="${MUG}" stroke-width="8"/>
<path d="M-27-27h54v44q0 10-10 10h-34q-10 0-10-10z" fill="${MUG}"/>
<path d="M0 14C-22-1-13-14-5-13Q-1-12 0-7Q1-12 5-13C13-14 22-1 0 14Z" fill="${EYE}"/>`
// Seven slices from a point near the middle. Each lands somewhere of its own: x, turn, height of the hop.
const CUTS = [8, 62, 105, 160, 215, 262, 318]
const REST = [[588,75,70],[520,-20,45],[472,150,60],[432,40,30],[398,-65,55],[345,130,75],[552,200,95]]

function pieces(f, id, x, y, r) {
  const t = Math.min(1, (f - SMASH) / (SETTLE - SMASH))
  return CUTS.map((a, i) => {
    const b = CUTS[(i + 1) % 7] + (i === 6 ? 360 : 0), rad = d => d * Math.PI / 180, m = rad((a + b) / 2)
    const cx = 3 + 17 * Math.cos(m), cy = -2 + 17 * Math.sin(m), k = rad(r)
    const sx = x + cx * Math.cos(k) - cy * Math.sin(k), sy = y + cx * Math.sin(k) + cy * Math.cos(k)
    const [ex, turn, hop] = REST[i], ty = FLOOR - 11, u = 1 - (1 - t) ** 1.6
    const px = mix(sx, ex, u), py = mix(sy, ty, t) - hop * 4 * t * (1 - t)
    const p = d => `${n(3 + 90 * Math.cos(rad(d)))} ${n(-2 + 90 * Math.sin(rad(d)))}`
    return `<clipPath id="${id}-${i}"><path d="M3-2L${p(a)}L${p((a + b) / 2)}L${p(b)}Z"/></clipPath>
<g transform="translate(${n(px)} ${n(py)}) rotate(${n(r + turn * u)}) translate(${n(-cx)} ${n(-cy)})"><g clip-path="url(#${id}-${i})">${mugArt}</g></g>`
  }).join('')
}

export function draw(f, id = 'p' + f) {
  const v = Object.fromEntries(Object.entries(T).map(([k, t]) => [k, at(t, f)]))
  // the mug
  const t = Math.max(0, Math.min(1, (f - FALL) / (SMASH - FALL)))
  const mx = v.mug + 62 * t ** .6, my = SHELF - 27 + (FLOOR - SHELF) * t * t, mr = 165 * t
  const mug = f <= SMASH ? `<g transform="translate(${n(mx)} ${n(my)}) rotate(${n(mr)})">${mugArt}</g>` : pieces(f, id, mx, my, mr)
  const bang = f >= SMASH && f < SMASH + 3 ? [200, 235, 270, 305, 340].map(d => {
    const a = d * Math.PI / 180, r0 = 52 + (f - SMASH) * 22, r1 = r0 + 26 - (f - SMASH) * 6
    return `M${n(mx + r0 * Math.cos(a))} ${n(FLOOR + r0 * Math.sin(a))}L${n(mx + r1 * Math.cos(a))} ${n(FLOOR + r1 * Math.sin(a))}`
  }).join('') : ''
  // the cat
  const breath = v.sleep * 3 * Math.sin((f - 49) * .7)
  const body = SIT.map((p, i) => {
    const h = (SHELF - p[1]) / 125
    return [mix(p[0], SLEEP[i][0], v.sleep) + v.lean * 48 * h, mix(p[1], SLEEP[i][1], v.sleep) + (v.lean * 16 - breath) * Math.max(0, h)]
  })
  const hx = mix(184, 224, v.sleep) + v.lean * 62, hy = mix(97, 208, v.sleep) + v.lean * 26 + Math.max(0, v.down - .5) * 14
  const sx = 200 + v.lean * 30, sy = 180 + v.lean * 8
  const px = mix(mix(216, 226, v.sleep), v.mug - 38, v.reach), py = mix(238, 226, v.reach) - 30 * v.reach * (1 - v.reach) * 4 * .5
  const arm = `M${n(sx)} ${n(sy)}Q${n(mix(sx, px, .45))} ${n(mix(sy, py, .5) + 14 * v.reach)} ${n(px)} ${n(py)}`
  const s = v.tail
  return `<path d="M0 ${FLOOR}H${W}V${H}H0Z" fill="#f3eee4"/><path d="M0 ${FLOOR}H${W}" stroke="${INK}" stroke-width="3"/>
${mug}${bang && `<path d="${bang}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`}
<path d="M0 ${SHELF}H${EDGE}V${SHELF + 16}H0Z" fill="${WOOD}"/><path d="M300 ${SHELF + 16}v44q0-44-60-44z" fill="${INK}"/>
<path d="M118 238C${n(92)} 262 ${n(112 + s * 8)} 300 ${n(108 + s * 14)} 326S${n(108 + s * 34)} 366 ${n(116 + s * 44)} 358" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
<path d="${spline(body)}" fill="${INK}"/>
<g transform="translate(-3 2)" opacity="${n(v.line)}"><path d="${arm}" fill="none" stroke="#fff" stroke-width="24" pathLength="100" stroke-dasharray="0 38 62"/><circle cx="${n(px)}" cy="${n(py)}" r="12" fill="#fff"/></g>
<path d="${arm}" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
${head(hx, hy, v)}`
}
