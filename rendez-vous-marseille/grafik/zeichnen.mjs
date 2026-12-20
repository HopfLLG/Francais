// Zeichnet alle Bilder des Spiels als SVG nach src/assets. Aufruf: npm run grafik
// Eigene Zeichnungen, keine fremden Bildquellen. Die Spielwelt misst 1600 × 900 Einheiten.
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/assets')
let seed = 11
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const between = (a, b) => a + (b - a) * rnd()
const n = (v) => Math.round(v * 10) / 10

/* ---------- Farben ---------- */
const INK = '#1d2444'
const STONE = '#f3dcae', STONE_LIGHT = '#fbeccb', STONE_DARK = '#dfba80', STONE_SHADE = '#c99a66'
const TERRA = '#cf5f3c', TERRA_DARK = '#a8432b', TERRA_LIGHT = '#e58a5f'
const BLUE = '#24478c', BLUE_DARK = '#183267', BLUE_LIGHT = '#4470bd'
const SHADOW = '#4b4a86'
const GREEN = '#6d9440', GREEN_DARK = '#42692f', GREEN_LIGHT = '#a3bf52'

/* ---------- Werkzeuge ---------- */
const ink = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const path = (d, fill = 'none', w = 4, extra = '') => `<path d="${d}" fill="${fill}" ${w ? ink(w) : ''} ${extra}/>`
const rect = (x, y, w, h, fill, sw = 4, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${sw ? ink(sw) : ''} ${extra}/>`
const oval = (cx, cy, rx, ry, fill, sw = 4, extra = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${sw ? ink(sw) : ''} ${extra}/>`
const line = (x1, y1, x2, y2, w = 3, color = INK, extra = '') => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`
const group = (content, transform = '', extra = '') => `<g ${transform ? `transform="${transform}"` : ''} ${extra}>${content}</g>`
const shade = (d, opacity = 0.22) => `<path d="${d}" fill="${SHADOW}" opacity="${opacity}"/>`
const text = (x, y, size, content, fill = INK, extra = '') => `<text x="${x}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${content}</text>`
const save = (name, [x, y, w, h], content, defs = '') =>
  writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${defs ? `<defs>${defs}</defs>` : ''}${content}</svg>\n`)
const gradient = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`

/** Einzelne Steinfugen: Andeutung statt Raster */
function stones(x, y, w, h, count, color = STONE_SHADE) {
  let out = ''
  for (let i = 0; i < count; i++) {
    const a = x + rnd() * (w - 60), b = y + Math.round((rnd() * (h - 30)) / 28) * 28, l = between(28, 58)
    out += `<path d="M${n(a)} ${n(b)}h${n(l)}v${n(between(16, 24))}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" opacity="${n(between(0.5, 0.9))}"/>`
    if (rnd() > 0.6) out += rect(a + 4, b + 4, l - 6, 18, rnd() > 0.5 ? STONE_LIGHT : STONE_DARK, 0, 'opacity=".55"')
  }
  return out
}

/** Dachkante aus Mönch-und-Nonne-Ziegeln */
function roof(x, y, w, h) {
  let out = path(`M${x - 18} ${y + h}L${x + 14} ${y}H${x + w - 14}L${x + w + 18} ${y + h}Z`, TERRA)
  for (let row = 0; row < 3; row++) {
    const yy = y + (h * (row + 1)) / 3, inset = 14 - 32 * ((row + 1) / 3)
    for (let a = x + inset; a < x + w - inset - 6; a += 26) {
      const c = [TERRA, TERRA_LIGHT, TERRA_DARK, TERRA][Math.floor(rnd() * 4)]
      out += path(`M${n(a)} ${n(yy)}v${n(-h / 3 + 5)}q12 -9 24 0v${n(h / 3 - 5)}q-12 8 -24 0Z`, c, 2)
    }
  }
  return out
}

/** Fenster mit tiefblauen Läden. open: Läden aufgeklappt */
function windowAt(x, y, w = 62, h = 108, { pot = false, open = true } = {}) {
  const leaf = (lx) => {
    let s = rect(lx, y - 2, w * 0.5, h + 4, BLUE, 3.5)
    for (let k = y + 9; k < y + h - 6; k += 9) s += line(lx + 6, k, lx + w * 0.5 - 6, k, 2.5, k < y + h * 0.35 ? BLUE_LIGHT : BLUE_DARK)
    return s + line(lx + 3, y + h * 0.5, lx + w * 0.5 - 3, y + h * 0.5, 3)
  }
  let out = rect(x - 8, y - 14, w + 16, 12, STONE_LIGHT, 3)
  if (open) {
    out += rect(x, y, w, h, '#7fa9c9')
    out += `<path d="M${x + 4} ${y + h * 0.62}L${x + w - 4} ${y + 12}V${y + 4}H${x + 4}Z" fill="#cfe6ee" opacity=".8"/>`
    out += shade(`M${x + 2} ${y + 2}h${w - 4}v16h${4 - w}Z`, 0.45)
    out += line(x + w / 2, y, x + w / 2, y + h, 4, '#fff7e2') + line(x, y + h * 0.36, x + w, y + h * 0.36, 4, '#fff7e2') + line(x, y + h * 0.7, x + w, y + h * 0.7, 3, '#fff7e2')
    out += rect(x, y, w, h, 'none', 3.5) + leaf(x - w * 0.5 - 5) + leaf(x + w + 5)
    out += shade(`M${x + w * 1.5 + 5} ${y + 2}l9 8v${h}h-9Z`, 0.3)
  } else out += leaf(x) + leaf(x + w * 0.5)
  out += rect(x - 10, y + h, w + 20, 10, STONE_LIGHT, 3)
  if (pot) {
    for (let i = 0; i < 12; i++) out += oval(x + 4 + i * (w / 11) - 2, y + h - between(6, 24), 8, 7, i % 3 ? GREEN : GREEN_DARK, 0)
    for (let i = 0; i < 8; i++) out += oval(x + between(2, w - 2), y + h - between(10, 28), 5, 5, i % 2 ? '#e2503f' : '#f07a6a', 1.5)
    out += path(`M${x - 2} ${y + h - 8}h${w + 4}l-6 20h${-w + 8}Z`, TERRA, 3)
  }
  return out
}

/** Blattbüschel der Platane: viele kleine Formen in drei Tönen */
function foliage(cx, cy, rx, ry, count, size = 26) {
  const leaf = (x, y, s, c, a, w) =>
    `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${n(s / 10) })" d="M0 10C-3 6-9 8-10 3C-7 2-8-2-11-4C-7-5-5-5-4-4C-4-8-2-10 0-13C2-10 4-8 4-4C5-5 7-5 11-4C8-2 7 2 10 3C9 8 3 6 0 10Z" fill="${c}" ${w ? `stroke="${INK}" stroke-width="${n((w * 10) / s)}"` : ''} stroke-linejoin="round"/>`
  let out = ''
  for (const [share, color, shift, w] of [[0.45, GREEN_DARK, 8, 2.2], [0.35, GREEN, 0, 1.6], [0.2, GREEN_LIGHT, -10, 1.2]])
    for (let i = 0; i < count * share; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd())
      out += leaf(cx + Math.cos(a) * r * rx + shift * 0.6, cy + Math.sin(a) * r * ry + shift, size * between(0.75, 1.25), color, between(-70, 70), w)
    }
  return out
}

/* ========== 1. Himmel, Hügel und Meer ========== */
{
  const cloud = (x, y, s) => group(
    path('M0 40C-26 40-30 12-6 10C-4-14 34-20 46 0C62-14 92-6 92 14C114 12 120 40 98 40Z', '#fffaf0', 3.5) + shade('M-12 36C10 30 60 34 104 30C104 38 100 39 98 39H0Z', 0.14), `translate(${x} ${y}) scale(${s})`)
  let sky = rect(-200, -60, 2000, 700, 'url(#ciel)', 0)
  sky += `<circle cx="250" cy="40" r="260" fill="#fff3c4" opacity=".55"/><circle cx="250" cy="40" r="150" fill="#fff6d8" opacity=".7"/>`
  sky += cloud(560, 60, 1.3) + cloud(1330, 130, 1) + cloud(1580, 40, 1.4) + cloud(860, 150, 0.7)
  for (const [x, y, s] of [[1210, 110, 1], [1250, 135, 0.7], [1010, 92, 0.8]]) sky += path(`M${x} ${y}q${12 * s} ${-14 * s} ${22 * s} 0q${10 * s} ${-14 * s} ${22 * s} 0`, 'none', 3)
  // Meer
  sky += rect(1000, 400, 800, 120, '#3f8fb4', 0) + rect(1000, 400, 800, 16, '#8cc7d4', 0)
  for (let i = 0; i < 34; i++) sky += line(between(1010, 1780), between(420, 500), between(1010, 1780), 0, 0)
  for (let i = 0; i < 40; i++) { const x = between(1010, 1770), y = between(420, 505); sky += line(x, y, x + between(14, 40), y, 2.5, '#bfe3e4', 'opacity=".8"') }
  // Hügel mit der Basilika Notre-Dame de la Garde
  let hill = ''
  hill += path('M940 520C1020 440 1080 420 1150 360C1200 318 1232 300 1290 300C1350 302 1390 350 1450 392C1510 430 1570 450 1620 520Z', '#c7c08a', 3.5)
  hill += shade('M1290 300C1350 302 1390 350 1450 392C1510 430 1570 450 1620 520H1390C1380 440 1330 370 1290 300Z', 0.2)
  for (let i = 0; i < 46; i++) { const t = rnd(), x = 1010 + t * 540, top = x < 1290 ? 500 - (x - 1010) * 0.66 : 312 + (x - 1290) * 0.62; hill += rect(x, between(top + 24, 505), between(12, 22), between(9, 15), ['#fbeccb', '#f0c79a', '#eab08a'][i % 3], 1.6) }
  hill += path('M1226 306v-34h66v34Z', STONE_LIGHT, 3) + path('M1244 272v-16q14 -14 28 0v16Z', '#9fb9bd', 2.5)
  hill += path('M1284 304v-78h24v78Z', STONE_LIGHT, 3) + path('M1282 226h28l-6 -16h-16Z', STONE_DARK, 2.5) + path('M1292 210v-14q4 -12 8 0v14Z', '#f2bf3c', 2.2)
  for (const x of [1234, 1250, 1268]) hill += path(`M${x} 304v-14q5 -7 10 0v14Z`, BLUE_DARK, 1.5)
  sky += group(hill, 'translate(190 0)')
  save('ciel', [-200, -60, 2000, 1020], sky, gradient('ciel', [[0, '#62b6d9'], [0.55, '#a9d9de'], [1, '#fbe7c0']]))
}

/* ========== 2. Gebäude und Boden ========== */
const GROUND = 560
{
  let f = ''
  // Mauer rechts, davor der Brunnen-Ausgang als eigenes Bild
  f += rect(1040, 372, 800, 200, STONE) + stones(1050, 400, 760, 160, 40)
  f += path('M1030 376v-22h812v22Z', STONE_LIGHT)
  for (let x = 1040; x < 1800; x += 27) f += path(`M${x} 354q13 -20 27 0Z`, rnd() > 0.5 ? TERRA : TERRA_LIGHT, 2.5)
  // Hauptgebäude in der Mitte
  f += rect(520, 120, 540, 450, STONE) + stones(540, 140, 500, 420, 70)
  f += shade('M520 122h540v26H520Z', 0.28) + shade('M520 122h46v448h-46Z', 0.2)
  f += roof(512, 48, 556, 74) + rect(506, 118, 568, 14, STONE_LIGHT, 3.5)
  f += rect(520, 330, 540, 12, STONE_LIGHT, 3)
  f += windowAt(600, 172) + windowAt(760, 172, 62, 108, { pot: true }) + windowAt(920, 172)
  // Tür mit Vordach, Schriftzug und Uhr
  let door = ''
  door += path('M744 570V420q46 -46 92 0V570Z', STONE_LIGHT) + path('M756 570V428q34 -34 68 0V570Z', BLUE)
  door += line(790, 412, 790, 570, 3.5) + path('M764 470h20v84h-20ZM796 470h20v84h-20Z', BLUE_DARK, 2.5) + path('M764 456v-22q12 -12 20 -13v35ZM796 456v-35q10 2 20 13v22Z', '#9cc3d3', 2.5) + oval(785, 512, 3, 5, '#f2bf3c', 1.5)
  door += rect(690, 350, 200, 34, '#fff7e2', 3.5) + text(790, 375, 22, 'COLLÈGE', BLUE_DARK, 'letter-spacing="5"')
  door += rect(726, 560, 128, 12, STONE_LIGHT, 3.5) + rect(714, 570, 152, 12, STONE_DARK, 3.5)
  f += group(door, 'translate(66 0)')
  f += oval(706, 92, 33, 33, '#fff7e2', 4.5) + line(706, 92, 706, 72, 4) + line(706, 92, 723, 82, 5)
  for (let k = 0; k < 12; k++) f += line(706 + 27 * Math.cos((k * Math.PI) / 6), 92 + 27 * Math.sin((k * Math.PI) / 6), 706 + 23 * Math.cos((k * Math.PI) / 6), 92 + 23 * Math.sin((k * Math.PI) / 6), 2.5)
  // Linker Flügel, weiter vorn
  f += rect(-220, 60, 740, 528, STONE_LIGHT) + stones(-200, 90, 690, 480, 110)
  f += shade('M490 62h30v526h-30Z', 0.35) + shade('M-220 62h740v30h-740Z', 0.25)
  f += roof(-230, -50, 760, 112) + rect(-230, 56, 762, 16, STONE, 3.5)
  f += rect(-220, 322, 740, 13, STONE, 3)
  f += windowAt(-80, 136, 66, 124) + windowAt(96, 136, 66, 124, { pot: true }) + windowAt(268, 136, 66, 124) + windowAt(424, 136, 56, 124, { open: false })
  f += windowAt(-40, 384, 66, 116) 
  // Laterne und Regenrohr
  f += path('M508 74v500', 'none', 11) + `<path d="M508 74v500" stroke="${TERRA_DARK}" stroke-width="5" fill="none"/>`
  f += rect(418, 378, 9, 30, BLUE_DARK, 3) + path('M420 392h-28v12', 'none', 5) + path('M380 404h24l6 34h-36Z', '#fbe08a', 3.5) + path('M376 404h32l-16 -13Z', BLUE_DARK, 3)
  // Boden: helle Platten, Fugen laufen auf einen Fluchtpunkt zu
  f += rect(-200, GROUND, 2000, 420, 'url(#sol)', 0) + line(-200, GROUND + 26, 520, GROUND + 26, 5) + line(520, GROUND + 12, 1800, GROUND + 12, 5)
  f += rect(-200, GROUND + 26, 720, 14, STONE_SHADE, 0, 'opacity=".5"') + rect(520, GROUND + 12, 1280, 12, STONE_SHADE, 0, 'opacity=".5"')
  for (let i = -14; i <= 14; i++) { const x0 = 800 + i * 62, x1 = 800 + i * 190; f += `<path d="M${x0} ${GROUND + 34}L${x1} 960" stroke="#c99f6a" stroke-width="2.5" fill="none" opacity=".6"/>` }
  for (const y of [618, 652, 698, 758, 836, 930]) f += `<path d="M-200 ${y}H1800" stroke="#c99f6a" stroke-width="2.5" opacity=".55" stroke-dasharray="${n(between(200, 380))} 12"/>`
  for (let i = 0; i < 90; i++) { const y = between(610, 950); f += oval(between(-190, 1790), y, between(2, 5), 1.8, '#bf935c', 0, 'opacity=".6"') }
  // Aufgemaltes Himmel-und-Hölle-Spiel
  const box = (x, y, w, h, t) => path(`M${x} ${y}h${w}l8 ${h}h${-w - 8}Z`, 'none', 0, 'stroke="#fff7e2" stroke-width="5" opacity=".9"') + `<text x="${x + w / 2 + 3}" y="${y + h * 0.75}" font-size="${h * 0.7}" font-family="Georgia, serif" font-weight="700" text-anchor="middle" fill="#fff7e2" opacity=".9">${t}</text>`
  f += box(236, 800, 70, 30, 1) + box(242, 768, 66, 27, 2) + box(210, 738, 62, 25, 3) + box(278, 738, 62, 25, 4) + box(250, 710, 58, 23, 5)
  save('facades', [-200, -60, 2000, 1020], f, gradient('sol', [[0, '#eccb95'], [0.4, '#f5dcac'], [1, '#e9c08a']]))
}

/* ---------- Torbogen, in beiden Ausgängen gleich ---------- */
function arch(x, base, w, h, inside) {
  const r = w / 2, top = base - h
  let out = path(`M${x - 26} ${base}V${top + r}A${r + 26} ${r + 26} 0 0 1 ${x + w + 26} ${top + r}V${base}Z`, STONE_LIGHT, 4.5)
  out += `<clipPath id="bogen"><path d="M${x} ${base}V${top + r}A${r} ${r} 0 0 1 ${x + w} ${top + r}V${base}Z"/></clipPath><g clip-path="url(#bogen)">${inside}</g>`
  out += path(`M${x} ${base}V${top + r}A${r} ${r} 0 0 1 ${x + w} ${top + r}V${base}`, 'none', 4.5)
  for (let k = 1; k < 8; k++) { const a = Math.PI + (k * Math.PI) / 8; out += line(x + r + Math.cos(a) * r, top + r + Math.sin(a) * r, x + r + Math.cos(a) * (r + 26), top + r + Math.sin(a) * (r + 26), 3) }
  for (let y = top + r + 34; y < base - 10; y += 38) out += line(x - 26, y, x, y, 3) + line(x + w, y, x + w + 26, y, 3)
  out += shade(`M${x} ${base}V${top + r}A${r} ${r} 0 0 1 ${x + r} ${top}q-${r * 0.62} 18 -${r * 0.66} ${r}V${base}Z`, 0.4)
  return out
}

/* ========== 3. Ausgang links: Torbogen neben den Fahrrädern ========== */
{
  const x = 60, b = 300
  let inside = rect(x, 20, 130, 290, '#b9a27c', 0) + path(`M${x} 250h130v60h-130Z`, '#e8c791', 0)
  inside += path(`M${x + 66} 60h80v196h-80Z`, '#e9b98c', 3) + rect(x + 92, 100, 24, 40, BLUE, 2.5) + path(`M${x} 80l46 24v152h-46Z`, '#d99f78', 3) + path(`M${x + 20} 310l30 -62h30l34 62Z`, '#f6dfb4', 2.5)
  let s = arch(x, b, 130, 232, inside)
  const bike = (bx, by, color, k = 1) => {
    const wheel = (cx) => oval(cx, 0, 37, 37, 'none', 6) + oval(cx, 0, 31, 31, 'none', 1.5) + [0, 45, 90, 135].map((a) => line(cx - 30 * Math.cos((a * Math.PI) / 180), -30 * Math.sin((a * Math.PI) / 180), cx + 30 * Math.cos((a * Math.PI) / 180), 30 * Math.sin((a * Math.PI) / 180), 1.4)).join('')
    const tube = (d) => path(d, 'none', 10) + `<path d="${d}" fill="none" stroke="${color}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`
    return group(wheel(0) + wheel(104) + tube('M0 0L34 -48H84L42 0ZM42 0L30 -58M104 0L82 -62') + path('M18 -60h26', 'none', 9) + path('M82 -62q4 -14 22 -8', 'none', 6) + oval(42, 0, 9, 9, '#f2bf3c', 3) + path('M42 0l10 12', 'none', 4), `translate(${bx} ${by}) scale(${k})`)
  }
  s += path('M236 318V262q0 -10 10 -10h190q10 0 10 10v56', 'none', 10) + `<path d="M236 318V262q0 -10 10 -10h190q10 0 10 10v56" fill="none" stroke="#8fa3b8" stroke-width="4.5"/>`
  s += oval(345, 322, 125, 8, SHADOW, 0, 'opacity=".3"') + bike(264, 282, TERRA) + bike(324, 290, '#3e9a8c')
  save('sortie-gauche', [20, 30, 470, 310], s)
}

/* ========== 4. Ausgang rechts: Torbogen neben dem Brunnen ========== */
{
  const x = 60, b = 300
  let inside = rect(x, 20, 130, 290, '#9ed0da', 0) + path(`M${x} 250h130v60h-130Z`, '#e8c791', 0)
  inside += path(`M${x} 84l54 22v150h-54Z`, '#e7ad80', 3) + path(`M${x + 84} 96h60v160h-60Z`, '#f2d09c', 3) + rect(x + 96, 124, 22, 36, BLUE, 2.5) + path(`M${x + 16} 310l34 -62h28l36 62Z`, '#f6dfb4', 2.5)
  let s = arch(x, b, 130, 232, inside)
  // Wandbrunnen mit Löwenkopf
  s += path('M262 300V128q62 -62 124 0V300Z', STONE_DARK, 4.5) + path('M274 222V136q50 -48 100 0v86Z', STONE, 3.5) + path('M250 130h148l-10 -16h-128Z', STONE_LIGHT, 3.5)
  s += oval(324, 168, 30, 30, '#c79050') + oval(324, 170, 19, 20, '#e2b36f', 3) + oval(316, 166, 2.6, 3.4, INK, 0) + oval(332, 166, 2.6, 3.4, INK, 0) + path('M318 174h12l-6 7Z', INK, 2) + path('M314 186q10 8 20 0', 'none', 3)
  for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; s += line(324 + 22 * Math.cos(a), 169 + 22 * Math.sin(a), 324 + 28 * Math.cos(a), 169 + 28 * Math.sin(a), 2.5) }
  s += path('M319 190C317 214 319 232 316 252H334C330 232 332 214 330 190Z', '#8fdbe8', 2.5) + line(325, 200, 325, 244, 2.5, '#f2ffff')
  s += path('M240 250h168l-14 62H254Z', STONE_LIGHT, 4.5) + oval(324, 250, 84, 15, STONE, 4) + oval(324, 251, 70, 9.5, '#4fb4cb', 3) + oval(325, 252, 20, 4, '#d9f6f7', 1.5)
  s += path('M304 246l-9 -13M344 246l10 -12M324 242v-2', 'none', 3, '') + shade('M394 252l14 -2l-14 62h-40Z', 0.25)
  s += oval(330, 316, 98, 8, SHADOW, 0, 'opacity=".3"') + path('M262 280h40M330 290h44M284 298h30', 'none', 2.5, 'opacity=".5"')
  save('sortie-droite', [20, 30, 410, 300], s)
}

/* ========== 5. Aushang ========== */
{
  let s = oval(120, 318, 96, 10, SHADOW, 0, 'opacity=".35"')
  for (const x of [34, 192]) s += rect(x, 60, 15, 256, BLUE, 4) + rect(x + 9, 62, 5, 252, BLUE_DARK, 0)
  s += rect(14, 46, 212, 170, BLUE) + rect(27, 60, 186, 142, '#d9a066', 3.5)
  for (let i = 0; i < 60; i++) s += oval(between(32, 208), between(64, 198), 1.6, 1.6, '#b87c45', 0)
  s += path('M4 48L120 12L236 48v12H4Z', TERRA, 4.5) + path('M4 48L120 12L236 48', 'none', 4.5) + shade('M20 62h200v12H20Z', 0.35)
  const sheet = (x, y, w, h, a, fill, lines, extra = '') => group(rect(0, 0, w, h, fill, 3) + lines + extra + oval(w / 2, 6, 4.5, 4.5, TERRA, 2), `translate(${x} ${y}) rotate(${a})`)
  const scribble = (w, rows, y0) => Array.from({ length: rows }, (_, i) => line(9, y0 + i * 10, w - between(9, 24), y0 + i * 10, 2.6, '#6b7192')).join('')
  s += sheet(84, 70, 78, 122, 2, '#fffdf4', scribble(78, 2, 62) + line(12, 94, 62, 94, 3, '#6b7192') + line(12, 104, 50, 104, 3, '#6b7192'), path('M8 14h62v34h-62Z', BLUE_LIGHT, 2) + path('M14 44l14 -18l12 12l10 -8l14 14Z', '#fff3c4', 1.8) + path('M12 78h54', 'none', 0, `stroke="${TERRA}" stroke-width="9" stroke-linecap="round"`))
  s += sheet(38, 76, 40, 50, -5, '#ffe9a6', scribble(40, 3, 18)) + sheet(37, 138, 42, 54, 4, '#f7c9b4', scribble(42, 3, 20)) + sheet(168, 78, 40, 46, 6, '#cfe6ee', scribble(40, 2, 19)) + sheet(167, 134, 40, 56, -4, '#fffdf4', scribble(40, 4, 16))
  save('panneau', [-4, 4, 248, 328], s)
}

/* ========== 6. Platane ========== */
{
  let t = oval(250, 716, 130, 17, SHADOW, 0, 'opacity=".35"')
  t += path('M188 712C214 690 214 640 210 560C206 470 196 410 150 340L186 322C214 366 226 384 238 396C246 340 250 300 240 250L282 246C286 300 284 340 288 382C310 350 340 330 380 306L398 336C340 380 312 430 306 520C302 600 308 680 340 712C312 704 300 712 282 704C262 716 236 702 222 710C210 704 200 712 188 712Z', '#d8c9a3', 5)
  t += shade('M300 420C312 470 300 600 306 640C310 676 322 700 340 712C312 704 300 712 282 704C290 620 282 500 300 420Z', 0.3)
  for (const [x, y, w, h, c] of [[226, 470, 26, 34, '#b6a174'], [262, 540, 22, 40, '#a5a777'], [222, 590, 20, 30, '#efe3bf'], [258, 420, 18, 26, '#efe3bf'], [244, 640, 30, 22, '#b6a174'], [280, 470, 14, 34, '#8f9a66'], [232, 530, 14, 18, '#8f9a66']]) t += path(`M${x} ${y}q${w / 2} ${-h * 0.4} ${w} 0q${6} ${h * 0.5} ${-w * 0.2} ${h}q${-w * 0.7} ${4} ${-w * 0.8} ${-h * 0.4}Z`, c, 2.2)
  t += foliage(250, 170, 360, 120, 330) + foliage(60, 230, 130, 80, 80) + foliage(460, 230, 130, 80, 80) + foliage(250, 90, 250, 80, 130)
  save('platane', [-180, -60, 860, 800], t)

  // Schatten: Lichtflecken im Blau der Blätter
  let o = ''
  for (let i = 0; i < 170; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); o += `<ellipse cx="${n(480 + Math.cos(a) * r * 440)}" cy="${n(130 + Math.sin(a) * r * 96)}" rx="${n(between(22, 54))}" ry="${n(between(8, 17))}" fill="#000"/>` }
  let holes = ''
  for (let i = 0; i < 95; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); holes += `<ellipse cx="${n(480 + Math.cos(a) * r * 420)}" cy="${n(130 + Math.sin(a) * r * 88)}" rx="${n(between(6, 19))}" ry="${n(between(2.5, 6))}" fill="#fff"/>` }
  save('ombre', [0, 0, 960, 260], `<rect width="960" height="260" fill="${SHADOW}" mask="url(#m)"/>`, `<mask id="m"><g filter="url(#i)">${o}</g>${''}</mask><filter id="i"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>`.replace('</g>', '</g>' + holes.replaceAll('#fff', '#000')))
}

/* ========== 7. Figuren ========== */
const SKIN = '#c98a5c', SKIN_DARK = '#a66b42', HAIR = '#33223a', HAIR_LIGHT = '#6a4468'
/** Schuh, Spitze zeigt nach rechts */
const shoe = (x, y, c = '#fff7e2', flip = 1) => group(path('M-13 -16h22q4 8 18 10q8 2 7 10h-47Z', c, 3.5) + path('M-14 4h48v6h-48Z', TERRA, 3), `translate(${x} ${y}) scale(${flip} 1)`)

{ // Camille winkt
  let s = oval(112, 372, 72, 10, SHADOW, 0, 'opacity=".38"')
  s += path('M88 214L82 356h28l8 -104l10 104h28L146 214Z', BLUE) + path('M118 236v22M92 300q8 4 18 2M134 306q8 2 16 -2', 'none', 2.5) + shade('M132 216l14 0l10 140h-16Z', 0.3) + rect(80, 346, 32, 10, BLUE_LIGHT, 3) + rect(127, 346, 31, 10, BLUE_LIGHT, 3)
  s += shoe(92, 364, '#fff7e2', -1) + shoe(146, 364)
  // Arm hinten, winkend
  s += path('M150 134C172 128 182 104 186 74L206 78C204 118 190 152 158 166Z', TERRA) + path('M184 78c-4 -18 2 -38 8 -38c4 0 4 12 4 16c2 -10 4 -20 9 -19c5 2 1 14 0 20c4 -8 8 -12 11 -9c4 4 -4 16 -10 32Z', SKIN, 3.5)
  // Oberkörper
  s += path('M82 124C96 112 140 112 154 124C164 150 158 190 154 226H82C76 190 72 150 82 124Z', TERRA, 4.5) + path('M102 116L118 226H126L136 116Z', '#fff7e2', 3.5) + path('M108 150h22M110 168h20M112 186h17M114 204h13', 'none', 0, `stroke="${BLUE}" stroke-width="5"`)
  s += path('M102 114l-12 20l22 8ZM136 114l12 20l-20 8Z', TERRA_LIGHT, 3) + shade('M142 122q14 6 16 24q2 44 -4 78h-12q6 -50 0 -102Z', 0.3)
  // Arm vorn mit Tasche
  s += path('M84 128C66 140 58 176 62 214L82 214C82 186 88 168 94 156Z', TERRA) + path('M62 214q0 18 10 20q12 0 10 -20Z', SKIN, 3.5)
  s += path('M150 122L70 214', 'none', 6) + path('M44 208h54l6 62h-66Z', '#f2bf3c', 4) + path('M60 232q11 -14 22 0t-22 14Z', TERRA, 2.5) + shade('M88 210h10l6 60h-14Z', 0.25)
  // Kopf
  s += path('M106 96h26v24q-12 12 -26 0Z', SKIN_DARK, 3.5)
  s += `<g>${oval(116, 22, 25, 22, HAIR, 4)}${[[78, 52, 18], [80, 76, 16], [92, 34, 18], [116, 30, 20], [142, 36, 18], [156, 56, 17], [156, 80, 15]].map(([x, y, r]) => oval(x, y, r, r, HAIR, 4)).join('')}</g>`
  s += path('M86 60C84 94 98 110 118 110C140 110 152 92 150 60C144 40 96 38 86 60Z', SKIN, 4)
  s += path('M84 66C88 40 110 40 122 46C138 42 152 50 152 68C140 64 132 56 126 52C116 62 98 64 84 66Z', HAIR, 3.5) + path('M100 20q14 -12 30 -2M84 48q4 -10 12 -14M146 40q8 4 10 12', 'none', 0, `stroke="${HAIR_LIGHT}" stroke-width="4" stroke-linecap="round"`)
  s += oval(106, 78, 3.6, 4.8, INK, 0) + oval(134, 78, 3.6, 4.8, INK, 0) + path('M99 69q6 -4 12 -1M128 68q7 -3 13 1', 'none', 3) + path('M120 80q4 6 -1 8', 'none', 2.5) + path('M108 94q12 12 24 0q-12 3 -24 0Z', '#fff7e2', 2.8)
  s += oval(98, 89, 6, 3.6, TERRA, 0, 'opacity=".5"') + oval(142, 89, 6, 3.6, TERRA, 0, 'opacity=".5"') + oval(85, 92, 4, 5, '#f2bf3c', 2) + oval(152, 92, 4, 5, '#f2bf3c', 2)
  save('camille', [30, -6, 196, 392], s)
}

{ // Spielfigur von der Seite, zwei Schritte
  const body = (legs) => {
    let s = oval(90, 352, 56, 9, SHADOW, 0, 'opacity=".38"') + legs
    s += path('M52 116C34 116 28 130 28 160C28 190 34 202 50 204H74V116Z', '#f2bf3c', 4.5) + path('M30 162h36M44 118v-8q8 -8 16 0v8', 'none', 3.5) + rect(34, 166, 26, 26, '#e0a42a', 3, 'rx="5"')
    s += path('M66 108C80 98 106 100 114 114C122 140 120 180 116 214H64C60 180 58 136 66 108Z', '#3e9a8c', 4.5) + shade('M66 108q-8 30 -2 104h18q-10 -50 -4 -108Z', 0.28) + path('M64 204h53v12H64Z', '#2d7a70', 3.5)
    s += path('M70 112q-6 40 2 72', 'none', 5) + path('M84 124C74 146 78 176 98 198L114 186C102 170 100 150 106 130Z', '#4fb3a3', 4) + path('M98 198q4 14 14 10q10 -6 2 -22Z', '#e9b68d', 3.5)
    s += path('M78 84h24v22q-12 8 -24 0Z', '#d39a70', 3.5) + path('M66 92q24 20 46 4l6 12q-28 18 -58 0Z', '#2d7a70', 3.5)
    s += path('M66 48C64 82 78 96 98 96C116 96 122 80 120 62L126 70L119 74C122 40 108 26 92 26C76 26 66 34 66 48Z', '#e9b68d', 4)
    s += path('M62 70C50 40 64 12 94 12C112 12 124 22 122 42C110 34 100 42 88 42C90 56 84 60 80 60C82 72 76 82 72 84C66 82 64 78 62 70Z', '#7a4a2b', 4) + path('M72 30q10 -10 26 -8M68 46q2 -6 6 -10', 'none', 0, 'stroke="#b07a48" stroke-width="4" stroke-linecap="round"')
    return s + oval(107, 60, 3.4, 4.8, INK, 0) + path('M101 51q6 -4 12 -1M102 80q7 4 13 -1', 'none', 3) + oval(84, 66, 6, 8, '#e9b68d', 3) + oval(101, 72, 5.5, 3.2, TERRA, 0, 'opacity=".45"')
  }
  const pants = '#39406e'
  save('joueur-1', [10, 0, 150, 366], body(path('M66 212L70 336h24L96 250L100 336h24L116 212Z', pants) + path('M92 226v30', 'none', 2.5) + shoe(80, 344) + shoe(110, 344)))
  save('joueur-2', [10, 0, 150, 366], body(path('M86 212L112 268L132 326L110 336L92 284L66 212Z', pants) + shoe(122, 340) + path('M66 212L62 272L32 318L50 332L88 284L112 214Z', '#2e345c') + group(shoe(0, 0), 'translate(44 336) rotate(24)')))
}

/* ========== 8. Vordergrund ========== */
{
  let s = ''
  // Zweige oben links, Bank unten links, Lavendeltöpfe unten rechts
  s += path('M-200 -40C-100 0 20 10 150 70M-60 -10C-20 40 0 70 0 110', 'none', 11) + `<path d="M-200 -40C-100 0 20 10 150 70M-60 -10C-20 40 0 70 0 110" fill="none" stroke="#8a6b45" stroke-width="5"/>`
  s += foliage(-90, -10, 130, 70, 70, 34) + foliage(70, 30, 120, 50, 60, 32) + foliage(-10, 80, 60, 50, 30, 30)
  const pot = (x, y, k) => {
    let p = ''
    for (let i = 0; i < 30; i++) { const a = between(-0.62, 0.62), l = between(90, 150), tx = Math.sin(a) * l, ty = -Math.cos(a) * l; p += line(0, 0, tx, ty, 3.5, GREEN_DARK); for (let j = 0; j < 6; j++) p += oval(tx * (0.68 + j * 0.065) + between(-2, 2), ty * (0.68 + j * 0.065), 6.5, 5.5, ['#7d63b5', '#9a82cc', '#5d4796'][j % 3], 1.3) }
    return group(p + path('M-62 -6H62L48 96H-48Z', TERRA, 5) + rect(-70, -22, 140, 26, TERRA_LIGHT, 5) + shade('M24 4h36l-12 92H14Z', 0.3) + path('M-44 34q44 16 92 0', 'none', 3), `translate(${x} ${y}) scale(${k})`)
  }
  s += pot(1500, 860, 1.05) + pot(1650, 880, 1.2)
  for (const x of [-120, 118]) s += path(`M${x} 852v96M${x} 852l-12 -78`, 'none', 14) + `<path d="M${x} 852v96M${x} 852l-12 -78" fill="none" stroke="${BLUE_DARK}" stroke-width="6"/>`
  for (const [y, h] of [[770, 20], [798, 20], [846, 24]]) s += rect(-190, y, 360, h, BLUE, 4.5, 'rx="6"') + line(-178, y + 6, 156, y + 6, 3, BLUE_LIGHT)
  save('premier-plan', [-200, -60, 2000, 1020], s)
}

/* ========== 9. Porträt ========== */
{
  let s = rect(0, 0, 320, 320, 'url(#p)', 0) + `<circle cx="250" cy="60" r="90" fill="#fff3c4" opacity=".7"/>`
  s += path('M-10 330V210L60 196V330Z', STONE, 4) + windowAt(8, 226, 22, 60, { open: false })
  for (let i = 0; i < 70; i++) s += line(between(170, 320), between(0, 320), 0, 0, 0)
  s += path('M58 330C62 262 96 246 160 246C224 246 258 262 264 330Z', TERRA, 6) + path('M124 250L148 330H180L198 250Z', '#fff7e2', 5) + path('M134 282h56M140 304h46', 'none', 0, `stroke="${BLUE}" stroke-width="10"`) + path('M122 246l-28 34l38 20ZM200 246l26 34l-34 20Z', TERRA_LIGHT, 5) + shade('M222 252q36 14 42 78h-36q4 -50 -6 -78Z', 0.28)
  s += path('M134 200h54v50q-26 24 -54 0Z', SKIN_DARK, 5)
  s += [[160, 34, 46, 38], [84, 98, 34, 34], [78, 144, 30, 32], [84, 186, 26, 28], [112, 62, 36, 34], [160, 54, 42, 34], [208, 66, 36, 34], [236, 106, 33, 34], [242, 150, 29, 32], [236, 188, 24, 26]].map(([x, y, a, b]) => oval(x, y, a, b, HAIR, 5.5)).join('')
  s += path('M98 118C92 184 120 224 162 224C206 224 230 184 224 118C212 76 112 74 98 118Z', SKIN, 5.5) + shade('M224 118C230 184 206 224 162 224C196 206 208 170 204 100C216 104 222 110 224 118Z', 0.2)
  s += path('M94 130C100 78 146 76 170 90C200 78 230 92 228 134C204 128 188 112 176 100C156 122 120 126 94 130Z', HAIR, 5)
  s += path('M128 26q28 -18 58 0M88 84q8 -16 22 -24M212 46q18 8 24 22M70 140q0 -14 6 -22M120 106q22 -2 40 -14', 'none', 0, `stroke="${HAIR_LIGHT}" stroke-width="7" stroke-linecap="round"`)
  for (const x of [136, 190]) s += oval(x, 152, 14, 13, '#fffaf0', 4) + oval(x + 2, 153, 8, 9.5, '#5b3420', 2) + oval(x + 3, 154, 4, 5, INK, 0) + oval(x + 5, 149, 2.8, 2.8, '#fff', 0) + path(`M${x - 16} 146q14 -14 32 0`, 'none', 5)
  s += path('M118 130q16 -12 32 -4M176 126q18 -8 32 4', 'none', 6) + path('M166 158q8 14 -3 18', 'none', 4) + path('M138 188q26 28 52 0q-26 7 -52 0Z', '#fffaf0', 4.5) + path('M152 206q12 5 24 0', 'none', 3.5)
  s += oval(116, 178, 13, 8, TERRA, 0, 'opacity=".45"') + oval(210, 178, 13, 8, TERRA, 0, 'opacity=".45"') + oval(92, 186, 8, 11, '#f2bf3c', 3.5) + oval(230, 186, 8, 11, '#f2bf3c', 3.5)
  save('portrait-camille', [0, 0, 320, 320], s, gradient('p', [[0, '#7cc3db'], [1, '#fbe7c0']]))
}

/* ========== 10. Orte hinter den Ausgängen ========== */
{ // Sackgasse an der Sporthalle
  let s = rect(0, 0, 640, 400, '#8fcbd9', 0) + path('M0 300V90H640V300Z', '#e2e0d2', 5) + path('M-10 96V58Q320 -20 650 58V96Z', '#7f93b5', 5)
  for (let x = 30; x < 640; x += 46) s += line(x, 92, x, 296, 2.5, '#b9b7a6')
  s += rect(150, 112, 340, 48, '#fff7e2', 4.5) + text(320, 147, 34, 'GYMNASE', BLUE_DARK, 'letter-spacing="8"')
  s += rect(252, 186, 136, 116, TERRA, 5) + line(320, 186, 320, 302, 4) + path('M262 198h48v42h-48ZM330 198h48v42h-48Z', '#9cc3d3', 3) + path('M300 262h14M326 262h14', 'none', 6) + rect(276, 250, 88, 24, '#fffdf4', 3.5) + text(320, 268, 16, 'FERMÉ', TERRA_DARK)
  for (const x of [36, 526]) s += rect(x, 196, 78, 54, '#9cc3d3', 4) + line(x + 39, 196, x + 39, 250, 3) + line(x + 5, 240, x + 50, 202, 4, '#e6f4f4')
  s += path('M0 300H640V400H0Z', '#c9764f', 5) + path('M0 336H640M96 300L20 400M540 300L620 400M320 300V400', 'none', 0, 'stroke="#fff7e2" stroke-width="5"')
  s += oval(474, 352, 40, 7, SHADOW, 0, 'opacity=".35"') + oval(470, 326, 27, 27, '#e8873a', 4.5) + path('M443 326h54M470 299v54M451 306q16 20 0 40M489 306q-16 20 0 40', 'none', 3)
  s += path('M98 360l14 -54h12l14 54ZM88 360h60v10H88Z', '#f2843c', 4) + path('M107 326h22M103 342h30', 'none', 0, 'stroke="#fff7e2" stroke-width="7"')
  save('lieu-gymnase', [0, 0, 640, 400], s)
}
{ // Platz mit der Buchhandlung
  let s = rect(0, 0, 640, 400, 'url(#c)', 0)
  s += path('M0 310V40H170V310Z', '#eab08a', 5) + windowAt(62, 78, 40, 72, { pot: true }) + windowAt(62, 206, 40, 64)
  s += path('M500 310V60H650V310Z', '#f2d09c', 5) + windowAt(560, 92, 40, 72) + windowAt(560, 212, 40, 64, { pot: true }) + roof(498, 30, 160, 34)
  s += path('M170 310V22H500V310Z', STONE, 5) + stones(180, 40, 310, 120, 16) + roof(164, -14, 342, 40) + windowAt(226, 52, 40, 68) + windowAt(316, 52, 40, 68, { pot: true }) + windowAt(406, 52, 40, 68)
  s += rect(186, 150, 298, 32, BLUE, 4.5) + text(335, 174, 25, 'LIBRAIRIE', '#fff7e2', 'letter-spacing="6"')
  for (let i = 0; i < 10; i++) s += path(`M${186 + i * 30} 182h30l${i < 5 ? -4 : 4} 26q-14 9 -30 0Z`, i % 2 ? '#fff7e2' : TERRA, 3)
  s += rect(200, 216, 112, 84, '#4d6f8f', 4.5) + rect(358, 216, 112, 84, '#4d6f8f', 4.5) + rect(318, 214, 34, 96, BLUE, 4) + rect(325, 222, 20, 50, '#9cc3d3', 3)
  for (const x0 of [206, 364]) for (const y of [254, 294]) { let x = x0; while (x < x0 + 92) { const w = between(7, 13), h = between(20, 32); s += rect(x, y - h, w, h, [TERRA, '#f2bf3c', '#3e9a8c', '#fff7e2', BLUE_LIGHT, '#e58a8a'][Math.floor(rnd() * 6)], 1.8); x += w } s += line(x0 - 2, y, x0 + 100, y, 4) }
  s += path('M0 308H640V400H0Z', '#f0cf9b', 5) + path('M0 340H640M0 374H640M90 310L10 400M250 310L210 400M400 310L430 400M560 310L640 400', 'none', 0, 'stroke="#c99f6a" stroke-width="3"')
  s += oval(120, 372, 48, 7, SHADOW, 0, 'opacity=".35"') + path('M120 370V322M98 372h44', 'none', 6) + oval(120, 320, 38, 9, TERRA_LIGHT, 4) + path('M66 372V336h26v36M174 372V336h-26v36M66 336V302M174 336V302', 'none', 0, `stroke="${BLUE}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`)
  s += path('M540 372V286', 'none', 8) + path('M486 290Q540 226 596 290Q582 282 568 290Q554 282 540 290Q526 282 512 290Q500 282 486 290Z', '#f2bf3c', 4.5) + oval(540, 372, 40, 6, SHADOW, 0, 'opacity=".35"')
  save('lieu-place', [0, 0, 640, 400], s, gradient('c', [[0, '#62b6d9'], [1, '#fbe7c0']]))
}

/* ========== 11. Skizzen im Notizbuch: Bleistift, ohne Lösungstext ========== */
{
  const pen = (d, w = 4, c = '#34406f') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  const hatch = (d) => pen(d, 2.4, '#8b93b8')
  save('croquis-heure', [0, 0, 160, 120], pen('M80 14C106 12 124 34 124 58C126 86 104 106 80 106C54 108 36 84 36 60C36 34 54 16 80 14') + pen('M80 24v6M80 90v6M46 60h6M108 60h6', 4) + pen('M80 60h29', 4) + pen('M80 60l17 5', 6.5, TERRA) + hatch('M112 84l10 -8M104 94l16 -12M96 100l14 -10') + pen('M132 22l10 -8M138 36l14 -2', 3, TERRA))
  save('croquis-lieu', [0, 0, 160, 120], pen('M28 104V44h104v60ZM22 44l10 -22h96l10 22Z') + pen('M74 104V66h20v38M38 92V62h26v30ZM104 92V62h20v30Z', 3) + hatch('M42 88V72M48 88V68M54 88V74M108 88V70M114 88V74') + pen('M44 34h72M22 44q10 12 20 0q10 12 20 0q10 12 18 0q10 12 20 0q10 12 20 0q8 12 18 0', 3, TERRA) + pen('M12 106H150', 3))
  save('croquis-chemin', [0, 0, 160, 120], pen('M80 104V62q0 -18 15 -18t15 18v42', 4) + pen('M34 102c3 -18 2 -32 0 -46M30 58C12 60 10 40 24 37C24 22 48 18 52 32C66 32 64 54 50 54C45 60 37 60 30 58Z', 3.5) + pen('M6 112C24 102 46 116 68 106l8 -5M65 95l12 6l-5 12', 4.5, TERRA) + hatch('M36 36l8 7M28 43l8 7M88 64l10 -12M88 78l16 -20M90 92l14 -18') + pen('M118 84h36l-5 20h-26ZM136 84V62M124 62h24', 3.5) + pen('M128 72q4 5 8 0q4 -5 8 0M126 92q5 4 10 0q5 -4 10 0', 3.5, '#2b86a6'))
}
/* ========== 12. Symbol im Browser-Tab ========== */
save('icone', [0, 0, 64, 64], rect(2, 2, 60, 60, '#62b6d9', 4, 'rx="14"') + path('M14 58V32a18 18 0 0 1 36 0v26Z', STONE_LIGHT, 4) + path('M22 58V33a10 10 0 0 1 20 0v25Z', BLUE, 4) + oval(48, 16, 6, 6, '#f2bf3c', 3))

console.log('Bilder gezeichnet')
