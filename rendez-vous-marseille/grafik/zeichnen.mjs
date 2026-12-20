// Zeichnet alle Bilder des Spiels als SVG nach src/assets. Aufruf: npm run grafik
// Eigene Zeichnungen, keine fremden Bildquellen. Die Spielwelt misst 1600 × 900 Einheiten.
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/assets')
const n = (v) => Math.round(v * 10) / 10

/* ---------- Farben ---------- */
const INK = '#1d2444'
const TERRA = '#cf5f3c'

/* ---------- Werkzeuge ---------- */
const ink = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const path = (d, fill = 'none', w = 4, extra = '') => `<path d="${d}" fill="${fill}" ${w ? ink(w) : ''} ${extra}/>`
const rect = (x, y, w, h, fill, sw = 4, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${sw ? ink(sw) : ''} ${extra}/>`
const oval = (cx, cy, rx, ry, fill, sw = 4, extra = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${sw ? ink(sw) : ''} ${extra}/>`
const line = (x1, y1, x2, y2, w = 3, color = INK, extra = '') => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`
const group = (content, transform = '', extra = '') => `<g ${transform ? `transform="${transform}"` : ''} ${extra}>${content}</g>`
const text = (x, y, size, content, fill = INK, extra = '') => `<text x="${x}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${content}</text>`
const save = (name, [x, y, w, h], content, defs = '') =>
  writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${defs ? `<defs>${defs}</defs>` : ''}${content}</svg>\n`)
const gradient = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`

/* ---------- Bauteile im Clay-Stil ----------
   Weiche Formen ohne Kontur. Licht von oben links, Schatten unten rechts.
   ton() gibt den Farbverlauf, knete() die plastische Kante samt Schlagschatten. Der Filter arbeitet je Gruppe:
   Teile, die sich berühren, in getrennte Gruppen legen, sonst verschmelzen ihre Kanten. */
const TON = { // hell, mittel, dunkel
  marine: ['#4b64ab', '#34498a', '#28396d'], bleu: ['#6f8fce', '#4f70b3', '#3b5894'], nacht: ['#3b4f92', '#2b3d7a', '#212f60'],
  terre: ['#ee8f65', '#db6f49', '#bd5535'], creme: ['#fdf0d3', '#f3dfb9', '#e0c191'], blanc: ['#fffaf0', '#f8ecdb', '#e6d1b8'],
  mur: ['#f8e3bf', '#efd3a6', '#dfb988'], peche: ['#efb593', '#e2a07c', '#cb835f'], sable: ['#f8deb2', '#efcd9c', '#dfb37e'],
  jaune: ['#fcd86c', '#f0bd45', '#d4962c'], rouge: ['#f4725c', '#df4a3a', '#b93329'], rose: ['#f08f92', '#df7079', '#c25561'],
  vert: ['#6cb98a', '#4b9c6e', '#377d56'], feuille: ['#8dbb62', '#659a48', '#4a7a38'], beton: ['#f1ebdd', '#ddd5c5', '#c2b5a0'], bahn: ['#e79c76', '#d5805a', '#b96644'], orange: ['#f9a95e', '#ee8536', '#c9641f'],
  eau: ['#cdf3f6', '#7ecfe0', '#469fbe'], metall: ['#cdd7e4', '#9aabc2', '#6d7f9a'], abricot: ['#f8d3ae', '#f0bf96', '#dfa47b'], ziegel: ['#e07a52', '#c65d3b', '#a3452b'], sol: ['#f4d5a3', '#e9c28d', '#d8a871'], wolke: ['#ffffff', '#fbf4ea', '#dcd3dc'], huegel: ['#d3d596', '#b4bb74', '#8c9558'],
  laub1: ['#c3dc7e', '#9cc158', '#739a41'], laub3: ['#6f9f50', '#4d7d3c', '#38622f'], rinde: ['#f0e3c2', '#dcc99f', '#b79f76'], rinde2: ['#c6c995', '#a9ac78', '#888d5c'], rinde3: ['#d3ba8c', '#b9a072', '#957e55'],
  kork: ['#e2ab70', '#cf945b', '#b87c45'], zettel1: ['#fff0b8', '#fde296', '#eac873'], zettel2: ['#fcd5c4', '#f5bea8', '#e0a48d'], zettel3: ['#dceff5', '#c2dfea', '#a3c5d4'], lavande1: ['#c3aeea', '#9a80d2', '#7258ac'], lavande2: ['#a189d8', '#7a60b8', '#574091'],
  haut1: ['#e3a676', '#c9885d', '#a56841'], haut2: ['#fdd9b9', '#f2bf98', '#d6986f'], haut3: ['#f9cfa6', '#e9b285', '#ca8c60'], haar1: ['#6b4c70', '#43304d', '#2b1d37'], haar2: ['#ae7746', '#85532e', '#613a20'], haar3: ['#6a4a42', '#45302d', '#2d1d1f'],
  terre2: ['#f9b48c', '#ec9068', '#d0704b'], jean: ['#5b80c8', '#3b63aa', '#294a84'], jean2: ['#8aa8e0', '#6688cc', '#4a6aad'], pull: ['#6dcdbb', '#45a695', '#2f8074'], pull2: ['#4fae9e', '#31877b', '#23675e'], hose: ['#626ca4', '#474f85', '#333a66'], hose2: ['#4a5286', '#383f6c', '#282e52'],
  laine: ['#d97f8c', '#b9546a', '#8d3850'], gris: ['#c9c7cc', '#a09ea6', '#75737e'], gris2: ['#8d8a95', '#6b6874', '#4d4a57'], asphalt: ['#9c97a6', '#827d8e', '#6a6577'],
  verre: ['#a9b6d6', '#8299c0', '#6b88ad'], fond: ['#4f4450', '#75696f', '#94868a'],
}
const ton = (name) => `url(#t-${name})`
/** Eigene Zufallsfolge, damit die übrigen Bilder gleich bleiben */
let knetSeed = 7
const wackel = (a) => (((knetSeed = (knetSeed * 16807) % 2147483647) / 2147483647) * 2 - 1) * a
/** Vieleck mit runden Ecken und leicht gewölbten Seiten, nie ganz gerade */
function weichD(punkte, r, bauch = 0.5) {
  const N = punkte.length, mx = punkte.reduce((a, p) => a + p[0], 0) / N, my = punkte.reduce((a, p) => a + p[1], 0) / N
  const ecken = punkte.map((p, i) => { const zu = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.min(r, l * 0.48) * (1 + wackel(0.12)); return [p[0] + ((q[0] - p[0]) * t) / l, p[1] + ((q[1] - p[1]) * t) / l] }; return { p, ein: zu(punkte[(i + N - 1) % N]), aus: zu(punkte[(i + 1) % N]) } })
  let d = `M${n(ecken[0].aus[0])} ${n(ecken[0].aus[1])}`
  for (let i = 1; i <= N; i++) {
    const a = ecken[i - 1].aus, e = ecken[i % N], x = (a[0] + e.ein[0]) / 2, y = (a[1] + e.ein[1]) / 2, nx = e.ein[1] - a[1], ny = a[0] - e.ein[0], l = Math.hypot(nx, ny) || 1
    const z = (nx * (x - mx) + ny * (y - my) < 0 ? -1 : 1) * 2 * (bauch + wackel(bauch * 0.6)) / l
    d += `Q${n(x + nx * z)} ${n(y + ny * z)} ${n(e.ein[0])} ${n(e.ein[1])}Q${n(e.p[0])} ${n(e.p[1])} ${n(e.aus[0])} ${n(e.aus[1])}`
  }
  return d + 'Z'
}
const weich = (punkte, r, farbe, bauch) => path(weichD(punkte, r, bauch), ton(farbe), 0)
const block = (x, y, w, h, r, farbe) => weich([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r * 1.35, farbe, Math.min(0.7, Math.min(w, h) * 0.022))
const rund = (cx, cy, rx, ry, farbe) => oval(cx, cy, rx, ry, ton(farbe), 0)
const form = (d, farbe) => path(d, ton(farbe), 0)
/** stufe: fein (Sprossen, Bücher), mittel (Läden, Ziegel), gross (Mauern), flach (ohne Schlagschatten) */
const knete = (content, stufe = 'mittel') => `<g filter="url(#k-${stufe})">${content}</g>`
/** Unsichtbarer Rand für schmale Teile: Der Filter reicht nur 30 % über die Gruppe hinaus und schnitte den Schatten sonst ab */
const luft = (x, y, w, h) => `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="none"/>`
/** kante, blur: Wölbung; hell, dunkel: Licht- und Schattenkante; spiegel: Glanzstreifen knapp innerhalb der Lichtkante */
const kneteFilter = (id, kante, blur, hell, dunkel, [dx, dy, streu, kraft], spiegel = 0.7) =>
  `<filter id="k-${id}" x="-.3" y="-.3" width="1.6" height="1.6" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="w"/>`
  + `<feOffset in="w" dx="${-kante}" dy="${-kante * 1.15}" result="a"/><feComposite in="SourceAlpha" in2="a" operator="out" result="b"/><feFlood flood-color="#4a1c30" flood-opacity="${dunkel}"/><feComposite in2="b" operator="in" result="unten"/>`
  + `<feOffset in="w" dx="${kante * 0.8}" dy="${kante}" result="c"/><feComposite in="SourceAlpha" in2="c" operator="out" result="d"/><feFlood flood-color="#fff1d2" flood-opacity="${hell}"/><feComposite in2="d" operator="in" result="oben"/>`
  + `<feOffset in="w" dx="${n(kante * 1.35)}" dy="${n(kante * 1.7)}" result="h"/><feComposite in="c" in2="h" operator="arithmetic" k2="2.4" k3="-2.4" result="i"/><feFlood flood-color="#fffaf0" flood-opacity="${spiegel}"/><feComposite in2="i" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="spiegel"/>`
  + (kraft ? `<feGaussianBlur in="SourceAlpha" stdDeviation="${streu}"/><feOffset dx="${dx}" dy="${dy}" result="e"/><feFlood flood-color="#64262a" flood-opacity="${kraft}" result="f"/><feComposite in2="e" operator="in" result="schatten"/>`
    + `<feOffset in="w" dx="${n(dx * 0.3)}" dy="${n(dy * 0.35)}" result="g"/><feComposite in="f" in2="g" operator="in" result="kontakt"/>` : '')
  + `<feMerge>${kraft ? '<feMergeNode in="schatten"/><feMergeNode in="kontakt"/>' : ''}<feMergeNode in="SourceGraphic"/><feMergeNode in="unten"/><feMergeNode in="oben"/><feMergeNode in="spiegel"/></feMerge></filter>`
/** Knetstruktur: ein geprägtes Rauschen über dem fertigen Bild, nur einmal je Bild. [x, y, w, h]: Bildfläche */
const struktur = (content) => `<g filter="url(#struktur)">${content}</g>`
const strukturFilter = ([x, y, w, h], kraft = 1) => {
  const grau = (v, o) => `${v} 0 0 0 ${o} `.repeat(3) + '0 0 0 0 1'
  const schicht = (id, freq, oktaven, staerke, versatz) => `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oktaven}" seed="4" result="${id}r"/><feColorMatrix in="${id}r" values="${grau(staerke, 0.5 - staerke / 2)}" result="${id}1"/><feColorMatrix in="${id}r" values="${grau(-staerke, 0.5 + staerke / 2)}"/><feOffset dx="${versatz}" dy="${versatz}" result="${id}2"/><feComposite in="${id}1" in2="${id}2" operator="arithmetic" k2=".5" k3=".5" result="${id}"/>`
  return `<filter id="struktur" filterUnits="userSpaceOnUse" x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" color-interpolation-filters="sRGB">`
    + schicht('delle', '.018 .026', 2, 1.6, 5)
    + `<feComposite in="SourceGraphic" in2="delle" operator="arithmetic" k2="1" k3="${0.17 * kraft}" k4="${-0.085 * kraft}"/><feComposite in2="SourceGraphic" operator="in"/></filter>`
}
const KNETE = Object.entries(TON).map(([name, [a, b, c]]) => `<linearGradient id="t-${name}" x1=".1" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')
  + '<radialGradient id="glanz"><stop offset="0" stop-color="#fff3dc"/><stop offset="1" stop-color="#fff3dc" stop-opacity="0"/></radialGradient>'
  + kneteFilter('fein', 1, 0.85, 0.35, 0.6, [1.5, 2.1, 1.2, 0.55], 0.6) + kneteFilter('mittel', 1.9, 1.6, 0.26, 0.66, [3.6, 5.2, 3, 0.56], 0.62)
  + kneteFilter('gross', 4.2, 4.2, 0.4, 0.6, [5, 4, 5, 0.58], 0.3) + kneteFilter('flach', 1.8, 1.6, 0.4, 0.55, [0, 0, 0, 0], 0.45) + kneteFilter('vorn', 2.6, 2.2, 0.26, 0.66, [5, 8.5, 4.6, 0.62], 0.65)
  + '<filter id="weich" x="-.4" y="-.6" width="1.8" height="2.2"><feGaussianBlur stdDeviation="3.2"/></filter>'
/** Nur die Verläufe und Filter, die ein Bild wirklich benutzt */
const knetDefs = (bild) => KNETE.match(/<(linearGradient|radialGradient|filter) id=.*?<\/\1>/g).filter((d) => bild.includes(`url(#${d.match(/id="([^"]+)"/)[1]})`)).join('')
/** Weicher Schatten am Boden */
const bodenSchatten = (d, kraft = 0.34) => `<path d="${d}" fill="#7a3f2c" opacity="${kraft}" filter="url(#weich)"/>`
/** Kleines Glanzlicht */
const glanz = (cx, cy, rx, ry, winkel = -20, kraft = 0.5) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" transform="rotate(${winkel} ${n(cx)} ${n(cy)})" fill="url(#glanz)" opacity="${kraft}"/>`

/** Laden mit aufgesetzten Lamellen */
const laden = (x, y, w, h) => {
  const anzahl = Math.max(4, Math.round(h / 10) - 1), schritt = (h - 16) / (anzahl - 1)
  return { blatt: block(x, y, w, h, 5.6, 'marine'), lamellen: Array.from({ length: anzahl }, (_, i) => block(x + w * 0.2, y + 8 + i * schritt - 2.1, w * 0.6, 4.2, 2, 'marine')).join('') }
}
/** Fenster mit Sturz, Sprossen, Läden und Fensterbank. x, y, w, h: Öffnung ohne Läden */
function fenster(x, y, w, h, { lw = w * 0.5 } = {}) {
  const a = laden(x - lw - 3, y - 2, lw, h + 4), b = laden(x + w + 3, y - 2, lw, h + 4), m = x + w / 2, d = 3
  const spalte = (w - 3 * d) / 2, reihe = (h - 4 * d) / 3
  let scheiben = ''
  for (const i of [0, 1]) for (const j of [0, 1, 2]) {
    const sx = x + d + i * (spalte + d), sy = y + d + j * (reihe + d)
    scheiben += rect(sx - 1, sy - 1, spalte + 2, reihe + 2, ton('verre'), 0) + path(`M${n(sx)} ${n(sy)}h${n(spalte)}v${n(reihe * 0.25)}L${n(sx + spalte * 0.25)} ${n(sy + reihe)}h${n(-spalte * 0.25)}Z`, '#e9ecf8', 0, 'opacity=".2"')
    scheiben += path(`M${n(sx)} ${n(sy)}h${n(spalte)}v2h${n(2 - spalte)}v${n(reihe - 2)}h-2Z`, '#3d4672', 0, 'opacity=".35"')
  }
  const rahmen = path(`M${n(x - 1)} ${n(y)}h${n(w + 2)}v${n(h)}h${n(-w - 2)}Z` + [0, 1].flatMap((i) => [0, 1, 2].map((j) => { const a = x + d + i * (spalte + d), b = y + d + j * (reihe + d), q = 2.4; return `M${n(a)} ${n(b + q)}V${n(b + reihe - q)}q0 ${q} ${q} ${q}H${n(a + spalte - q)}q${q} 0 ${q} ${-q}V${n(b + q)}q0 ${-q} ${-q} ${-q}H${n(a + q)}q${-q} 0 ${-q} ${q}Z` })).join(''), ton('creme'), 0)
  return knete(a.blatt + b.blatt) + glanz(x - lw * 0.62 - 3, y + h * 0.3, lw * 0.3, h * 0.34, 0, 0.34) + glanz(x + w + 3 + lw * 0.38, y + h * 0.3, lw * 0.3, h * 0.34, 0, 0.34) + knete(a.lamellen + b.lamellen, 'fein') + scheiben + knete(rahmen, 'fein')
    + knete(block(m - w * 0.66, y - 13, w * 1.32, 13.5, 4.8, 'creme') + block(m - w * 0.69, y + h - 2, w * 1.38, 12.5, 4.8, 'creme'))
}
/** Blattwerk aus runden Ballen mit roten Blüten. Punkte relativ zur Mitte, breite skaliert */
function blattwerk(cx, cy, breite, bluete = true) {
  const k = breite / 60, ballen = (liste, farbe) => liste.map(([x, y, r, q]) => rund(cx + x * k, cy + y * k, r * k, (q ?? r) * k, farbe)).join('')
  let s = knete(ballen([[-21, 4, 9.5, 8], [2, 5, 10, 8], [23, 5, 8.5, 8]], 'feuille'), 'mittel') + knete(ballen([[-21, -7, 10.5, 9.5], [14, -8, 11, 9.5]], 'feuille'), 'fein') + knete(ballen([[-6, -4, 10, 9], [25, 0, 9.5, 8.5]], 'feuille'), 'fein')
  if (bluete) {
    const rot = [[-17, -1], [15, -5], [-19, 9.5], [17, 8], [3, 6]], hinten = [[-8, -6], [-5, 5], [23, 0]]
    s += knete(ballen(hinten.map(([x, y]) => [x, y, 5.7]), 'rouge'), 'fein') + knete(ballen(rot.map(([x, y]) => [x, y, 5.8]), 'rouge'), 'fein') + [...hinten, ...rot].map(([x, y]) => glanz(cx + (x - 1.6) * k, cy + (y - 1.9) * k, 2.6 * k, 2 * k, -20, 0.8)).join('')
  }
  return s
}
/** Blumenkasten: Terrakottatopf mit Blattwerk, oben mittig bei cx, y */
const blumenkasten = (cx, y, w = 50) => blattwerk(cx, y - 12.5, w * 1.2)
  + knete(weich([[cx - w * 0.44, y + 3], [cx + w * 0.44, y + 3], [cx + w * 0.35, y + 25], [cx - w * 0.35, y + 25]], 7, 'terre', 0.7) + luft(cx - w * 0.7, y - 8, w * 1.4, 46), 'vorn') + knete(block(cx - w / 2, y - 0.5, w, 9.5, 4, 'terre') + luft(cx - w * 0.6, y - 6, w * 1.2, 24)) + glanz(cx - w * 0.16, y + 15, w * 0.15, 5.5, 8, 0.5)
/** Reihe von Büchern: [Farbe, Breite, Höhe], steht auf y. Nachbarn in zwei Gruppen, damit jede Kante bleibt */
function buecher(x, y, liste) {
  const gruppen = ['', '']
  liste.forEach(([farbe, w, h], i) => { gruppen[i % 2] += block(x, y - h, w - 0.2, h, 2.2, farbe); x += w })
  return gruppen.map((g) => knete(g, 'fein')).join('')
}
/** Dachziegel: überlappende Ballen in Reihen, die unterste liegt vorn. y: Mitte der untersten Reihe */
function ziegel(x, y, w, reihen, { rx = 14.6, ry = 9, schritt = 11.5 } = {}) {
  let s = ''
  for (let r = reihen - 1; r >= 0; r--) {
    const gruppen = ['', ''], anzahl = Math.round(w / (rx * 1.95)), weite = w / anzahl
    let licht = ''
    for (let i = 0; i <= anzahl - (r % 2 ? 0 : 1); i++) {
      const cx = x + (i + (r % 2 ? 0 : 0.5)) * weite, cy = y - r * schritt
      gruppen[i % 2] += group(rund(0, 0, rx * (1 + wackel(0.04)), ry * (1 + wackel(0.07)), 'terre'), `translate(${n(cx)} ${n(cy + wackel(0.6))}) rotate(${n(wackel(5))})`)
      licht += glanz(cx - rx * 0.25, cy - ry * 0.4, rx * 0.55, ry * 0.4, -8, 0.85)
    }
    const rand = luft(x - 20, y - r * schritt - 20, w + 40, 50)
    s += knete(gruppen[0] + rand) + knete(gruppen[1] + rand) + licht
  }
  return s
}
/** Stuhl von der Seite. r = 1: Lehne links, -1: Lehne rechts */
const stuhl = (x, y, r = 1) => group(knete(block(-3.2, -76, 6.4, 76, 3, 'marine') + block(23, -34, 6.4, 34, 3, 'marine') + luft(-20, -76, 65, 76)) + knete(rund(13, -36, 17.5, 5.8, 'marine') + luft(-12, -48, 50, 28)), `translate(${x} ${y}) scale(${r} 1)`)

/* ---------- Knetlook ohne Filter, für die großen Hofbilder ----------
   Auf dem iPad werden Himmel und Gebäude in voller Auflösung zu Texturen. Filter über so große Flächen wären zu langsam.
   Die Wölbung entsteht aus Strichen mit hell-dunklem Verlauf innerhalb der Form, der Schatten aus gestaffelten Strichen. */
/** form(i) liefert den Pfad, um i nach innen versetzt. lage: V für breite, H für hohe, D für gedrungene Formen */
const relief = (form, farbe, lage, k = 4, tief = 0) => {
  const d = form(0), strich = (i, w, o) => `<path d="${form(i)}" fill="none" stroke="url(#kante${lage})" stroke-width="${n(w)}" opacity="${o}"/>`
  const schatten = tief ? `<g transform="translate(${n(tief * 0.55)} ${n(tief * 0.8)})" fill="#5d2630" stroke="#5d2630" stroke-linejoin="round"><path d="${d}" stroke="none" opacity=".2"/>${[0.5, 1, 1.5].map((f) => `<path d="${d}" fill="none" stroke-width="${n(tief * f)}" opacity=".09"/>`).join('')}</g>` : ''
  return schatten + `<path d="${d}" fill="${ton(farbe)}"/>` + strich(k * 0.5, k, 0.42) + strich(k * 0.3, k * 0.5, 0.6)
}
/** Rundes Vieleck bzw. Block als Relief; gleiche Zufallszahlen für alle Versätze */
const rVieleck = (punkte, r, farbe, { k, tief, bauch = 0.4, lage } = {}) => {
  const start = knetSeed, N = punkte.length, mx = punkte.reduce((a, p) => a + p[0], 0) / N, my = punkte.reduce((a, p) => a + p[1], 0) / N
  const xs = punkte.map((p) => p[0]), ys = punkte.map((p) => p[1]), v = (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))
  return relief((i) => { knetSeed = start; return weichD(punkte.map(([x, y]) => [x - Math.sign(x - mx) * i, y - Math.sign(y - my) * i]), Math.max(r - i * 0.6, 0.8), bauch) }, farbe, lage ?? (v > 2.2 ? 'V' : v < 0.45 ? 'H' : 'D'), k, tief)
}
const rBlock = (x, y, w, h, r, farbe, opt) => rVieleck([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r * 1.3, farbe, opt)
/** Ballen mit Kugelverlauf */
const rRund = (cx, cy, rx, ry, farbe, schein = 0.5) => oval(cx, cy, rx, ry, `url(#r-${farbe})`, 0) + (schein ? glanz(cx - rx * 0.28, cy - ry * 0.42, rx * 0.5, ry * 0.36, -10, schein) : '')
const KANTEN = [['V', 0, 1], ['H', 1, 0], ['D', 1, 1]].map(([id, x, y]) => `<linearGradient id="kante${id}" x1="0" y1="0" x2="${x}" y2="${y}"><stop offset="0" stop-color="#fffaf0"/><stop offset=".42" stop-color="#fffaf0" stop-opacity="0"/><stop offset=".58" stop-color="#4a1c30" stop-opacity="0"/><stop offset="1" stop-color="#4a1c30"/></linearGradient>`).join('')
const KUGELN = Object.entries(TON).map(([name, [a, b, c]]) => `<radialGradient id="r-${name}" cx=".36" cy=".28" r=".78"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')
/** Verläufe für Hofbilder, nur die benutzten */
const hofDefs = (bild) => (knetDefs(bild) + (KANTEN + KUGELN).match(/<(linearGradient|radialGradient) id=.*?<\/\1>/g).filter((d) => bild.includes(`url(#${d.match(/id="([^"]+)"/)[1]})`)).join(''))
/** Dunkler Saum, der nach unten (oder rechts) ausläuft: Schatten unter Dach und Sims, im Winkel zweier Mauern */
const saum = (x, y, w, h, richtung = 'unten', kraft = 0.4) => rect(x, y, w, h, `url(#saum-${richtung})`, 0, `opacity="${kraft}"`)
const SAUM = [['unten', 0, 0, 0, 1], ['rechts', 0, 0, 1, 0], ['links', 1, 0, 0, 0]].map(([id, a, b, c, d]) => `<linearGradient id="saum-${id}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"><stop offset="0" stop-color="#5d2630"/><stop offset="1" stop-color="#5d2630" stop-opacity="0"/></linearGradient>`).join('')
/** Flache Delle oder Beule in einer Wand */
const delle = (cx, cy, rx, ry, hell) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${hell ? 'glanz' : 'stand'})" opacity="${hell ? 0.3 : 0.07}"/>`
/** Ziegelreihen; die unterste liegt vorn. y: Mitte der untersten Reihe */
function hofZiegel(x, y, w, reihen, rx, ry, schritt) {
  const anzahl = Math.round(w / (rx * 1.9)), weite = w / anzahl
  let s = ''
  for (let r = reihen - 1; r >= 0; r--) {
    const versatz = r % 2 ? 0 : 0.5, cy = y - r * schritt
    let reihe = ''
    for (let i = 0; i <= anzahl - (r % 2 ? 0 : 1); i++) { const cx = x + (i + versatz) * weite; reihe += oval(cx + 1.5, cy + 3, rx, ry, '#5d2630', 0, 'opacity=".28"') + rRund(cx, cy + wackel(0.7), rx * (1 + wackel(0.04)), ry * (1 + wackel(0.06)), ['terre', 'terre', 'ziegel'][Math.floor((wackel(1) + 1) * 1.49)], 0.55) }
    s += reihe
  }
  return s
}
/** Fenster im Hof. x, y, w, h: Öffnung; die Läden stehen daneben oder sind geschlossen */
function hofFenster(x, y, w, h, { kasten = false, offen = true } = {}) {
  const lw = w * 0.5
  const laden = (lx) => {
    const zeilen = Array.from({ length: Math.round((h - 14) / 10) }, (_, i) => `M${n(lx + lw * 0.24)} ${n(y + 9 + i * 10)}h${n(lw * 0.52)}`).join('')
    return rBlock(lx, y - 3, lw, h + 6, 5, 'marine', { k: 4, tief: 5 }) + `<path d="${zeilen}" transform="translate(.8 1.9)" stroke="#1f2d60" stroke-width="3.6" stroke-linecap="round" opacity=".75"/><path d="${zeilen}" stroke="#6b86cc" stroke-width="2.8" stroke-linecap="round"/>`
  }
  let s = ''
  if (offen) {
    const d = 4, sp = (w - 3 * d) / 2, re = (h - 4 * d) / 3
    s += rBlock(x - 2, y - 2, w + 4, h + 4, 3, 'creme', { k: 2.5, tief: 3 })
    for (const i of [0, 1]) for (const j of [0, 1, 2]) { const a = x + d + i * (sp + d), b = y + d + j * (re + d); s += rect(a, b, sp, re, ton('verre'), 0, 'rx="2.5"') + path(`M${n(a)} ${n(b + 2)}h${n(sp)}v${n(re * 0.22)}L${n(a + sp * 0.28)} ${n(b + re)}H${n(a)}Z`, '#eef1fb', 0, 'opacity=".22"') + path(`M${n(a)} ${n(b)}h${n(sp)}v3h${n(3 - sp)}v${n(re - 3)}h-3Z`, '#3d4672', 0, 'opacity=".38"') }
    s += laden(x - lw - 5) + laden(x + w + 5)
  } else s += laden(x - 0.5) + laden(x + lw + 0.5)
  s += rBlock(x - 10, y - 17, w + 20, 15, 5, 'creme', { k: 3.5, tief: 5 }) + rBlock(x - 12, y + h, w + 24, 13, 5, 'creme', { k: 3.5, tief: 5 })
  if (kasten) {
    const cx = x + w / 2, u = y + h - 6, b = (dx, dy, r, f) => rRund(cx + dx, u + dy, r, r * 0.9, f, f === 'rouge' ? 0.8 : 0.35)
    for (const [dx, dy, r] of [[-27, -6, 11], [27, -6, 11], [-9, -5, 12], [10, -6, 12], [-21, -15, 11], [19, -16, 12], [0, -15, 11]]) s += b(dx, dy, r, 'feuille')
    for (const [dx, dy] of [[-25, -12], [-13, -20], [-8, -8], [5, -17], [15, -9], [25, -15], [19, -23]]) s += b(dx, dy, 5.8, 'rouge')
    s += rVieleck([[cx - w * 0.5, u + 2], [cx + w * 0.5, u + 2], [cx + w * 0.41, u + 25], [cx - w * 0.41, u + 25]], 7, 'terre', { k: 4, tief: 5 }) + rBlock(cx - w * 0.57, u - 3, w * 1.14, 10, 4, 'terre', { k: 3, tief: 2 })
  }
  return s
}
const HOF = '<radialGradient id="stand"><stop offset=".35" stop-color="#7a3f2c"/><stop offset="1" stop-color="#7a3f2c" stop-opacity="0"/></radialGradient>' + SAUM

/* ========== 1. Himmel, Hügel und Meer ========== */
{
  knetSeed = 7
  let s = rect(-200, -60, 2000, 1020, 'url(#himmel)', 0)
  const wolke = (x, y, k) => [[6, 26, 34, 17], [88, 27, 33, 16], [30, 10, 26, 23], [64, 6, 29, 25], [47, 27, 40, 17]].map(([a, b, rx, ry]) => rRund(x + a * k, y + b * k, rx * k, ry * k, 'wolke', 0.6)).join('')
  s += wolke(560, 60, 1.3) + wolke(1330, 130, 1) + wolke(1580, 40, 1.4) + wolke(860, 150, 0.7)
  for (const [x, y, k] of [[1210, 110, 1], [1250, 135, 0.7], [1010, 92, 0.8]]) s += `<path d="M${x} ${y}q${12 * k} ${-14 * k} ${22 * k} 0q${10 * k} ${-14 * k} ${22 * k} 0" fill="none" stroke="#34498a" stroke-width="${4.5 * k}" stroke-linecap="round" stroke-linejoin="round"/>`
  s += rect(1000, 400, 800, 120, '#4d9fc0', 0) + rect(1000, 400, 800, 14, '#9ad2dd', 0)
  // Hügel mit der Basilika Notre-Dame de la Garde
  const huegel = (i) => `M${1120 + i} 520C1208 ${448 + i} 1270 ${424 + i} 1340 ${362 + i}C1390 ${320 + i} 1424 ${301 + i} 1480 ${301 + i}C1540 ${303 + i} 1580 ${351 + i} 1640 ${393 + i}C1700 ${431 + i} 1760 ${451 + i} ${1812 - i} 520Z`
  s += relief(huegel, 'huegel', 'V', 12) + '<ellipse cx="1420" cy="345" rx="90" ry="26" fill="url(#glanz)" opacity=".4" transform="rotate(-24 1420 345)"/>'
  for (const [x, y, r] of [[1372, 352, 9], [1388, 345, 7], [1546, 330, 9], [1562, 341, 8], [1580, 352, 10], [1530, 346, 7]]) s += rRund(x, y, r, r * 0.9, 'feuille', 0.4)
  for (const [x, y, f] of [[1402, 338, 'creme'], [1498, 336, 'abricot'], [1600, 368, 'creme'], [1350, 366, 'abricot'], [1628, 384, 'abricot']]) s += rBlock(x, y - 14, 20, 16, 2.5, f, { k: 2, tief: 2 }) + rBlock(x - 2, y - 19, 24, 7, 3, 'terre', { k: 2 })
  s += rBlock(1414, 270, 72, 38, 4, 'creme', { k: 4, tief: 3 }) + rRund(1446, 263, 17, 16, 'metall', 0.6) + rBlock(1426, 264, 40, 9, 3.5, 'creme', { k: 2.5 })
  s += rBlock(1473, 222, 27, 86, 4, 'creme', { k: 4, tief: 3 }) + rBlock(1473, 246, 27, 6, 2, 'terre', { k: 1.6 }) + rBlock(1473, 264, 27, 6, 2, 'terre', { k: 1.6 }) + rBlock(1470, 214, 33, 11, 4, 'sable', { k: 3 })
  s += rVieleck([[1482, 198], [1491, 198], [1494, 215], [1479, 215]], 3, 'jaune', { k: 2.5 }) + rRund(1486.5, 194, 5.5, 6, 'jaune', 0.8)
  for (const x of [1421, 1437, 1453]) s += `<path d="M${x} 306v-15a5.5 5.5 0 0 1 11 0v15Z" fill="${ton('marine')}"/>`
  s += `<path d="M1481 240v-5a5 5 0 0 1 10 0v5Z" fill="${ton('marine')}"/>`
  save('ciel', [-200, -60, 2000, 1020], s, gradient('himmel', [[0, '#6cbbe0'], [0.4, '#a5d9e8'], [0.6, '#dceee6'], [1, '#f6e6c4']]) + hofDefs(s))
}

/* ========== 2. Gebäude und Boden ========== */
const GROUND = 560
{
  knetSeed = 7
  const stein = (liste, farbe = 'creme') => liste.map(([x, y, w, h = 24]) => `<g opacity=".62">${rBlock(x, y, w, h, 6, farbe, { k: 3.5 })}</g>`).join('')
  // Mauer rechts. Gleiche Farbe wie der linke Flügel, damit beide Ausgänge gleich auffallen
  let s = rBlock(1030, 362, 800, 214, 4, 'mur', { k: 8, bauch: 0, lage: 'V' }) + delle(1440, 470, 90, 60, true) + delle(1640, 520, 120, 40) + delle(1120, 500, 70, 50)
  s += stein([[1108, 408, 48], [1086, 470, 40], [1372, 404, 34], [1596, 420, 52], [1650, 452, 44], [1590, 500, 40], [1712, 400, 50], [1730, 486, 46]])
  s += saum(1030, 376, 780, 26, 'unten', 0.4) + hofZiegel(1034, 349, 780, 1, 15.5, 10.5, 0) + rBlock(1026, 354, 800, 22, 7, 'creme', { k: 5, tief: 4, bauch: 0 })
  // Hauptgebäude in der Mitte
  s += rBlock(514, 110, 548, 470, 5, 'abricot', { k: 9, tief: 7, bauch: 0, lage: 'D' }) + delle(690, 300, 110, 46, true) + delle(980, 480, 80, 70, true) + delle(880, 310, 120, 40)
  s += stein([[580, 304, 44], [716, 300, 50], [868, 302, 42], [924, 360, 46], [588, 356, 40], [926, 520, 44], [994, 440, 46], [700, 136, 44], [858, 138, 48], [1004, 136, 38]], 'sable')
  s += saum(520, 131, 540, 34, 'unten', 0.45) + saum(520, 128, 62, 450, 'rechts', 0.42)
  s += rect(516, 54, 548, 70, '#a8492f', 0, 'rx="12"') + hofZiegel(510, 111, 560, 5, 17.5, 11.5, 13.5) + rBlock(504, 117, 572, 17, 6, 'creme', { k: 5, tief: 6, bauch: 0 })
  s += rBlock(516, 327, 548, 15, 5, 'creme', { k: 4.5, tief: 4, bauch: 0 })
  s += hofFenster(600, 172, 62, 108) + hofFenster(760, 172, 62, 108, { kasten: true }) + hofFenster(920, 172, 62, 108)
  // Tür mit Schriftzug
  const bogen = (x, w, y, unten) => (i) => `M${x + i} ${unten - i}V${y + w / 2}A${w / 2 - i} ${w / 2 - i} 0 0 1 ${x + w - i} ${y + w / 2}V${unten - i}Z`
  s += relief(bogen(806, 100, 388, 572), 'creme', 'D', 7, 6) + relief(bogen(822, 68, 404, 572), 'marine', 'D', 5) + '<path d="M856 408V570" stroke="#1f2d60" stroke-width="2.6" opacity=".8"/>'
  for (const x of [830, 861]) s += rBlock(x, 474, 21, 82, 5, 'nacht', { k: 3 })
  s += `<path d="M830 462v-24a26 26 0 0 1 21 -24v48ZM861 462v-48a26 26 0 0 1 21 24v24Z" fill="${ton('verre')}" stroke="#263870" stroke-width="2" stroke-linejoin="round"/>` + rRund(850, 515, 3.6, 4.6, 'jaune', 0.9)
  s += rBlock(754, 347, 204, 38, 9, 'blanc', { k: 5, tief: 7 }) + text(857.2, 374.6, 22, 'COLLÈGE', '#fffaf0', 'letter-spacing="5"') + text(856, 373.5, 22, 'COLLÈGE', '#2b3d7a', 'letter-spacing="5"')
  // Uhr
  s += oval(709, 98, 37, 37, '#5d2630', 0, 'opacity=".3"') + rRund(706, 92, 36, 36, 'marine', 0) + oval(706, 92, 29, 29, ton('blanc'), 0) + `<circle cx="706" cy="92" r="29" fill="none" stroke="url(#kanteD)" stroke-width="3" transform="rotate(180 706 92)" opacity=".6"/>`
  for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; s += line(706 + 25 * Math.cos(a), 92 + 25 * Math.sin(a), 706 + 21.5 * Math.cos(a), 92 + 21.5 * Math.sin(a), k % 3 ? 2 : 3.4, '#34498a') }
  s += line(706, 92, 706, 73.5, 4, '#263870') + line(706, 92, 719, 84.5, 5, '#263870') + rRund(706, 92, 3.6, 3.6, 'terre', 0.6)
  // Linker Flügel, weiter vorn
  s += rBlock(-232, 44, 752, 548, 6, 'mur', { k: 10, tief: 9, bauch: 0, lage: 'D' }) + delle(60, 320, 150, 60, true) + delle(380, 300, 110, 50, true) + delle(210, 440, 90, 60) + delle(-90, 350, 120, 50)
  s += stein([[-176, 288, 50], [-28, 290, 46], [372, 286, 44], [30, 350, 44], [60, 430, 40], [334, 352, 44], [440, 350, 40], [330, 452, 34], [452, 436, 38], [-150, 350, 50], [-160, 520, 46], [60, 520, 34], [208, 100, 46], [20, 96, 44]])
  s += saum(-220, 73, 738, 36, 'unten', 0.45) + saum(474, 73, 46, 515, 'links', 0.28)
  s += rect(-226, -56, 750, 120, '#a8492f', 0, 'rx="14"') + hofZiegel(-236, 47, 764, 8, 20, 13, 15) + rBlock(-240, 55, 772, 19, 7, 'creme', { k: 5.5, tief: 7, bauch: 0 })
  s += rBlock(-230, 319, 750, 16, 5, 'creme', { k: 4.5, tief: 4, bauch: 0 })
  s += hofFenster(-80, 136, 66, 124) + hofFenster(96, 136, 66, 124, { kasten: true }) + hofFenster(268, 136, 66, 124) + hofFenster(424, 136, 56, 124, { offen: false }) + hofFenster(-40, 384, 66, 116)
  // Regenrohr und Laterne
  s += rBlock(502, 72, 13, 500, 5, 'terre', { k: 5, tief: 4, bauch: 0 }) + [120, 300, 470].map((y) => rBlock(498.5, y, 20, 8, 3, 'ziegel', { k: 2.5 })).join('')
  s += '<circle cx="392" cy="424" r="52" fill="url(#schein)"/>' + rBlock(415, 375, 13, 36, 5, 'marine', { k: 4, tief: 4 }) + '<path d="M421 390h-21q-8 0 -8 9" fill="none" stroke="#263870" stroke-width="7" stroke-linecap="round"/><path d="M421 388.5h-21q-8 0 -8 7" fill="none" stroke="#6b86cc" stroke-width="2" stroke-linecap="round" opacity=".7"/>'
  s += rVieleck([[378, 407], [406, 407], [411, 441], [373, 441]], 6, 'jaune', { k: 5, tief: 5 }) + glanz(386, 420, 5, 12, 8, 0.9) + rVieleck([[384, 394], [400, 394], [414, 409], [370, 409]], 5, 'marine', { k: 3.5, tief: 2 }) + rBlock(370, 438, 44, 7, 3, 'marine', { k: 2.5 })

  // Boden: Platten laufen auf einen Fluchtpunkt zu, jede zweite Reihe versetzt
  s += rect(-200, GROUND - 2, 2000, 462, '#cb9767', 0)
  const xBei = (i, y) => 800 + i * (62 + (128 * (y - 594)) / 366), reihen = [576, 601, 632, 674, 730, 806, 906, 1010]
  for (let r = 0; r < reihen.length - 1; r++) {
    const a = reihen[r] + 0.8, b = reihen[r + 1] - 0.8, f = 0.6 + r * 0.28
    for (let i = -20 + (r % 2); i < 20; i += 2) {
      if (Math.max(xBei(i + 2, a), xBei(i + 2, b)) < -205 || Math.min(xBei(i, a), xBei(i, b)) > 1805) continue
      s += rVieleck([[xBei(i, a) + f, a], [xBei(i + 2, a) - f, a], [xBei(i + 2, b) - f, b], [xBei(i, b) + f, b]], 4 + r * 1.5, ['sable', 'sable', 'sol'][Math.floor((wackel(1) + 1) * 1.49)], { k: 1.6 + r * 0.5, bauch: 0.2 + r * 0.06, lage: 'V' })
    }
  }
  // Gehweg vor den Mauern: links vorn, rechts weiter hinten
  for (let x = 520; x < 1800; x += 92) s += rBlock(x + 0.6, 557, 90.8, 18, 4, 'creme', { k: 4, bauch: 0.2 })
  s += saum(520, 575, 1290, 26, 'unten', 0.42)
  for (let x = -216; x < 500; x += 92) s += rBlock(x + 0.6, 557, 90.8, 31, 5, 'creme', { k: 5, bauch: 0.2 })
  s += `<path d="M-200 588H520L538 575V584Q530 606 500 606H-200Z" fill="url(#saum-unten)" opacity=".38"/>`
  s += saum(-200, 557, 720, 9, 'unten', 0.35) + saum(520, 557, 1290, 8, 'unten', 0.35)
  // Aufgemaltes Himmel-und-Hölle-Spiel aus dünnen Knetrollen
  const feld = (x, y, w, h, t) => { const d = `M${x} ${y}h${w}l8 ${h}h${-w - 8}Z`; return `<path d="${d}" transform="translate(1 1.8)" fill="none" stroke="#8a5233" stroke-width="5.5" stroke-linejoin="round" opacity=".4"/><path d="${d}" fill="none" stroke="#fdf1dc" stroke-width="5.5" stroke-linejoin="round"/>` + [[1, 1.4, '#8a5233', 0.4], [0, 0, '#fdf1dc', 1]].map(([dx, dy, f, o]) => `<text x="${x + w / 2 + 3 + dx}" y="${y + h * 0.78 + dy}" font-size="${n(h * 0.76)}" font-family="Georgia, serif" font-weight="700" text-anchor="middle" fill="${f}" opacity="${o}">${t}</text>`).join('') }
  s += feld(236, 800, 70, 30, 1) + feld(242, 768, 66, 27, 2) + feld(210, 738, 62, 25, 3) + feld(278, 738, 62, 25, 4) + feld(250, 710, 58, 23, 5)
  save('facades', [-200, -60, 2000, 1020], s, HOF + '<radialGradient id="schein"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>' + hofDefs(s))
}

/** Beliebige Form als Relief: Licht- und Schattenkante wandern innen am Umriss entlang. w: Breite der Wölbung */
const rForm = (id, d, farbe, w = 24, tief = 0) => {
  const lagen = (f, von, o) => Array.from({ length: 10 }, (_, i) => 1 - i / 10).map((t) => `<path d="${d}" transform="translate(${n(von * w * t * 0.46)} ${n(von * w * t * 0.3)})" fill="none" stroke="${f}" stroke-width="${n(w * t)}" opacity="${o}"/>`).join('')
  const schatten = tief ? [0.4, 0.8, 1.2].map((f) => `<path d="${d}" transform="translate(${n(tief * 0.6)} ${n(tief * 0.8)})" fill="#5d2630" stroke="#5d2630" stroke-width="${n(tief * f)}" stroke-linejoin="round" opacity=".1"/>`).join('') : ''
  return schatten + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${ton(farbe)}"/><g clip-path="url(#${id})">${lagen('#4a1c30', -1, 0.046)}${lagen('#fffaf0', 1, 0.055)}</g>`
}
/** Platanenlaub: Knetballen in drei Lagen, obenauf weiche Blätter. ellipsen: [cx, cy, rx, ry]; anzahl: Ballen je Lage von hinten nach vorn */
function laub(ellipsen, anzahl, r, blaetter) {
  const zufall = () => (wackel(1) + 1) / 2, flaeche = ellipsen.reduce((a, e) => a + e[2] * e[3], 0)
  const punkt = (rand) => { let z = zufall() * flaeche; const e = ellipsen.find((q) => (z -= q[2] * q[3]) <= 0) ?? ellipsen[0], a = zufall() * Math.PI * 2, q = Math.sqrt(zufall()); return [e[0] + Math.cos(a) * q * (e[2] - rand), e[1] + Math.sin(a) * q * (e[3] - rand)] }
  // Aus vielen Vorschlägen den mit dem größten Abstand nehmen: gleichmäßig verteilt, trotzdem unregelmäßig
  const verteilt = (zahl, rand) => { const liste = []; for (let i = 0; i < zahl; i++) { let best, weit = -1; for (let k = 0; k < 14; k++) { const p = punkt(rand), d = Math.min(1e9, ...liste.map((q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.25))); if (d > weit) { weit = d; best = p } } liste.push(best) } return liste.sort((a, b) => b[1] - a[1]) }
  let s = ''
  ;[['laub3', 1.12, 0.75, 7], ['feuille', 0.98, 0.85, 0], ['laub1', 0.76, 1.25, -9]].forEach(([farbe, f, rand, dy], lage) => {
    for (const [x, y] of verteilt(anzahl[lage], r * rand)) {
      const a = r * f * (1 + wackel(0.14)), b = a * (0.86 + wackel(0.05))
      s += oval(x + a * 0.1, y + dy + a * 0.2, a * 1.1, b * 1.1, 'url(#laubschatten)', 0, 'opacity=".62"') + rRund(x, y + dy, a, b, farbe, lage === 2 ? 0.5 : 0.34)
    }
  })
  for (const [x, y] of verteilt(blaetter, r * 0.6)) {
    const k = (r / 40) * (1 + wackel(0.16)), farbe = ['laub1', 'feuille', 'laub1'][Math.floor(zufall() * 2.99)], lage = `rotate(${n(wackel(50))}) scale(${n(k * 10) / 10})`
    s += `<g transform="translate(${n(x)} ${n(y - 6)})"><use href="#blatt" transform="translate(2.4 4) ${lage}" fill="#1f3d26" stroke="#1f3d26" opacity=".34"/><g transform="${lage}"><use href="#blatt" fill="${ton(farbe)}" stroke="${ton(farbe)}"/><path d="M0 15V-9M0 5L-9 -3M0 5L9 -3" fill="none" stroke="#3f6b33" stroke-width="1.7" stroke-linecap="round" opacity=".5"/><path d="M-11 -6Q-6 -8 -3 -14" fill="none" stroke="#fffbe0" stroke-width="2.2" stroke-linecap="round" opacity=".5"/></g></g>`
  }
  return s
}
const LAUB = '<radialGradient id="laubschatten"><stop offset=".62" stop-color="#1c3a25"/><stop offset="1" stop-color="#1c3a25" stop-opacity="0"/></radialGradient><path id="blatt" d="M0 15C-5 10 -12 13 -14 5C-11 3 -15 -3 -17 -6C-12 -8 -8 -7 -6 -6C-7 -12 -3 -15 0 -19C3 -15 7 -12 6 -6C8 -7 12 -8 17 -6C15 -3 11 3 14 5C12 13 5 10 0 15Z" stroke-width="4" stroke-linejoin="round"/>'

/* ---------- Torbogen und Gasse, in beiden Ausgängen gleich (rechts gespiegelt) ----------
   Hofbilder: kein Schlagschatten nach außen, weil Phaser daraus den Umriss baut, und wenige Filter wegen der Ladezeit. */
/** Schatten einer Vertiefung: gestaffelte Striche entlang der Kante, ohne Filter. Nur innerhalb einer Schnittmaske */
const mulde = (d, breite = 26, kraft = 0.065) => Array.from({ length: 10 }, (_, i) => `<path d="${d}" fill="none" stroke="#4a1c30" stroke-width="${n((breite * (i + 1)) / 10)}" opacity="${kraft}"/>`).join('')
/** Weicher Fleck unter einem Gegenstand, ohne Filter */
const standSchatten = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#stand)" opacity=".5"/>`
const STAND = '<radialGradient id="stand"><stop offset=".35" stop-color="#7a3f2c"/><stop offset="1" stop-color="#7a3f2c" stop-opacity="0"/></radialGradient>'
function torbogen(x, base, w, h, gespiegelt) {
  const r = w / 2, top = base - h, cy = top + r, m = x + r, aussen = r + 26
  const oeffnung = `M${x} ${base}V${cy}A${r} ${r} 0 0 1 ${x + w} ${cy}V${base}`
  // Gasse: Haus am Ende, zwei Häuser mit Dachkante, Pflaster
  let g = rect(x, top, w, h, 'url(#gasse)', 0)
  g += knete(block(x + 30, 150, 70, 112, 4, 'creme') + weich([[x + 34, 132], [x + 96, 132], [x + 104, 154], [x + 26, 154]], 6, 'terre') + block(x + 49, 172, 8, 26, 3, 'marine') + block(x + 73, 172, 8, 26, 3, 'marine') + block(x + 56, 222, 18, 40, 6, 'marine'), 'fein') + rect(x + 58, 174, 14, 22, ton('verre'), 0)
  g += knete(weich([[x - 12, 100], [x + 40, 128], [x + 40, 262], [x - 12, 280]], 5, 'peche') + weich([[x + 90, 128], [x + w + 12, 100], [x + w + 12, 280], [x + 90, 262]], 5, 'mur'), 'flach')
  g += rect(x, 252, w, 60, '#b97f52', 0)
  g += knete(weich([[x + 45, 254], [x + 85, 254], [x + 92, 272], [x + 38, 272]], 4, 'sable') + weich([[x - 6, 254], [x + 42, 254], [x + 35, 272], [x - 14, 272]], 4, 'sable') + weich([[x + 88, 254], [x + 136, 254], [x + 144, 272], [x + 95, 272]], 4, 'sable')
    + weich([[x + 37, 274], [x + 93, 274], [x + 104, 306], [x + 26, 306]], 5, 'sable') + weich([[x - 14, 274], [x + 34, 274], [x + 23, 306], [x - 14, 306]], 5, 'sable') + weich([[x + 96, 274], [x + 144, 274], [x + 144, 306], [x + 107, 306]], 5, 'sable')
    + weich([[x - 14, 84], [x + 46, 117], [x + 46, 131], [x - 14, 101]], 6, 'terre') + weich([[x + 84, 117], [x + w + 14, 84], [x + w + 14, 101], [x + 84, 131]], 6, 'terre')
    + block(x + 10, 150, 7, 36, 3, 'marine') + block(x + 28, 154, 6, 31, 3, 'marine') + block(x + 96, 154, 6, 31, 3, 'marine') + block(x + 113, 150, 7, 36, 3, 'marine') + block(x + 102, 208, 17, 52, 5, 'marine') + block(x + 9, 212, 26, 8, 3, 'terre') + rund(x + 16, 209, 5, 5, 'feuille') + rund(x + 27, 209, 5.5, 5, 'feuille') + rund(x + 21.5, 206, 4, 4, 'rouge'), 'fein')
  g += rect(x + 17.5, 154, 10, 30, ton('verre'), 0) + rect(x + 102.5, 154, 10, 30, ton('verre'), 0)
  if (gespiegelt) g = group(g, `translate(${2 * x + w} 0) scale(-1 1)`)
  // Bogen aus einzelnen Steinen; die dunkle Fläche dahinter schließt die Fugen
  const steine = ['', ''], punkt = (a, rr) => [m + Math.cos(a) * rr, cy + Math.sin(a) * rr], teil = Math.PI / 9
  for (let k = 0; k < 9; k++) { const a = Math.PI + k * teil + 0.006, b = a + teil - 0.012, mitte = k === 4; steine[k % 2] += weich([punkt(a, r), punkt(a, aussen + (mitte ? 4 : 0)), punkt(b, aussen + (mitte ? 4 : 0)), punkt(b, r)], 6, mitte ? 'terre' : 'creme', 1.3) }
  const hoehe = (base - cy) / 4
  for (let k = 0; k < 4; k++) for (const sx of [x - 26, x + w]) steine[(k + 1) % 2] += block(sx, cy + k * hoehe + 0.5, 26, hoehe - 1, 5, 'creme')
  return `<clipPath id="bogen"><path d="${oeffnung}Z"/></clipPath><g clip-path="url(#bogen)">${g}${mulde(oeffnung)}</g>`
    + path(`M${x - 25} ${base}V${cy}A${aussen - 1} ${aussen - 1} 0 0 1 ${x + w + 25} ${cy}V${base}H${x + w}V${cy}A${r} ${r} 0 0 0 ${x} ${cy}V${base}Z`, '#b98a5c', 0)
    + knete(steine[0], 'flach') + knete(steine[1], 'flach')
}
const sortieDefs = (s) => knetDefs(s) + STAND + gradient('gasse', [[0, '#7cc3e2'], [1, '#d6ecec']])

/* ========== 3. Ausgang links: Torbogen neben den Fahrrädern ========== */
{
  knetSeed = 7
  let s = torbogen(60, 300, 130, 232, false)
  const strich = (d, w, farbe) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  const fahrrad = (bx, by, farbe) => {
    const kreis = (cx, r) => `M${cx - r} 0a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`
    const speichen = (cx) => [0, 45, 90, 135].map((g) => { const c = 31 * Math.cos((g * Math.PI) / 180), d = 31 * Math.sin((g * Math.PI) / 180); return `M${n(cx - c)} ${n(-d)}L${n(cx + c)} ${n(d)}` }).join('')
    const raeder = strich(speichen(0) + speichen(104), 1.8, '#f3e6cd') + knete(strich(kreis(0, 36), 8, ton('nacht')) + strich(kreis(104, 36), 8, ton('nacht')), 'flach') + strich(kreis(0, 31) + kreis(104, 31), 2, '#f3e6cd')
    const rahmen = strich('M0 0L34 -48H84L42 0ZM42 0L30 -58M104 0L81 -64', 8, ton(farbe)) + strich('M81 -64q5 -13 21 -7', 7, ton('nacht')) + block(15, -67, 31, 9, 4.2, 'nacht')
      + rund(0, 0, 6, 6, 'jaune') + rund(104, 0, 6, 6, 'jaune') + rund(42, 0, 10, 10, 'jaune') + strich('M42 0l9 13h7', 4.5, ton('nacht'))
    return group(raeder + knete(rahmen, 'fein') + glanz(58, -50, 18, 2.2, 0, 0.7), `translate(${bx} ${by})`)
  }
  s += standSchatten(345, 322, 130, 10)
  s += knete(strich('M236 318V262q0 -11 11 -11h188q11 0 11 11v56', 8, ton('metall')), 'flach') + fahrrad(264, 281, 'terre') + fahrrad(324, 288, 'vert')
  save('sortie-gauche', [20, 30, 470, 310], s, sortieDefs(s))
}

/* ========== 4. Ausgang rechts: Torbogen neben dem Brunnen ========== */
{
  knetSeed = 7
  let s = torbogen(60, 300, 130, 232, true)
  s += standSchatten(328, 315, 100, 11)
  // Rückwand mit Nische
  const nische = 'M276 226V140q48 -42 96 0v86Z'
  s += knete(form('M260 306V140Q260 124 272 115Q324 74 376 115Q388 124 388 140V306Z', 'peche'), 'flach') + `<clipPath id="nische"><path d="${nische}"/></clipPath><g clip-path="url(#nische)">${path(nische, '#c98a66', 0)}${mulde(nische, 22, 0.055)}</g>`
  // Löwenkopf: Mähne aus Ballen, Gesicht, Schnauze
  let maehne = ''
  for (let k = 0; k < 11; k++) { const a = (k * 2 * Math.PI) / 11 - Math.PI / 2; maehne += rund(324 + Math.cos(a) * 25, 166 + Math.sin(a) * 25, 10.5, 10.5, 'orange') }
  s += knete(maehne + rund(324, 166, 24, 24, 'orange')) + knete(rund(308, 149, 6.5, 6.5, 'jaune') + rund(340, 149, 6.5, 6.5, 'jaune') + rund(324, 167, 21, 21, 'jaune'), 'fein')
  s += path('M315 183q9 12 18 0Z', '#6b2a22', 0) + knete(rund(317.5, 177, 7.5, 6.3, 'creme') + rund(330.5, 177, 7.5, 6.3, 'creme') + rund(324, 171.5, 4.6, 3.4, 'nacht'), 'fein')
  for (const a of [315.5, 332.5]) s += oval(a, 162.5, 3, 3.7, INK, 0) + oval(a - 0.9, 161.2, 1, 1.2, '#fff', 0)
  // Becken, Wasser, Strahl
  s += knete(weich([[244, 252], [404, 252], [392, 313], [256, 313]], 13, 'creme', 1.2), 'flach') + knete(rund(324, 251, 85, 15.5, 'creme'), 'flach')
  s += `<clipPath id="wasser"><ellipse cx="324" cy="251" rx="71" ry="9.8"/></clipPath><g clip-path="url(#wasser)">${rect(250, 240, 148, 24, ton('eau'), 0)}${mulde('M253 251a71 9.8 0 1 1 142 0a71 9.8 0 1 1 -142 0Z', 8, 0.06)}</g>`
  s += '<ellipse cx="325" cy="252.5" rx="31" ry="4.6" fill="none" stroke="#f2ffff" stroke-width="1.8" opacity=".75"/><ellipse cx="325" cy="252.5" rx="18" ry="2.8" fill="#f2ffff" opacity=".8"/>'
  s += knete(form('M319 186Q324 190 329 186C331 206 331 230 335 252Q325 257 314 252C318 230 318 206 319 186Z', 'eau') + rund(306, 243, 3, 3.4, 'eau') + rund(344, 242, 3.2, 3.6, 'eau') + rund(301, 236, 2, 2.3, 'eau') + rund(350, 234, 1.9, 2.2, 'eau'), 'fein') + glanz(322.5, 214, 2, 20, 2, 0.9) + glanz(288, 272, 22, 6, 4, 0.7)
  save('sortie-droite', [20, 30, 410, 300], s, sortieDefs(s))
}

/* ========== 5. Aushang ========== */
{
  knetSeed = 7
  let s = standSchatten(120, 318, 108, 9)
  for (const x of [33, 190]) s += rBlock(x, 60, 18, 257, 7, 'marine', { k: 4 }) + rBlock(x - 5, 306, 28, 12, 5, 'nacht', { k: 4 })
  // Rahmen, Korkfläche liegt vertieft darin
  s += rBlock(13, 46, 214, 172, 13, 'marine', { k: 6 })
  const kork = 'M36 61H204Q212 61 212 69V195Q212 203 204 203H36Q28 203 28 195V69Q28 61 36 61Z'
  s += `<clipPath id="kork"><path d="${kork}"/></clipPath><path d="${kork}" fill="${ton('kork')}"/><g clip-path="url(#kork)">`
  for (let i = 0; i < 44; i++) { const x = 120 + wackel(90), y = 132 + wackel(69); s += oval(x, y, 1.9, 1.6, '#9c6238', 0, 'opacity=".5"') + oval(x + 0.7, y + 1, 1.5, 1, '#fff1d2', 0, 'opacity=".35"') }
  s += mulde(kork, 18, 0.06) + saum(20, 58, 200, 24, 'unten', 0.55) + '</g>'
  // Zettel aus dünn ausgerollter Knete, mit Kugeln angedrückt
  const rolle = (d, w = 3, farbe = '#7b86ad') => `<path d="${d}" transform="translate(.5 .9)" fill="none" stroke="#4a1c30" stroke-width="${w}" stroke-linecap="round" opacity=".28"/><path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round"/>`
  const zeilen = (w, anzahl, y) => rolle(Array.from({ length: anzahl }, (_, i) => `M9 ${y + i * 10}H${n(w - 14 - wackel(5))}`).join(''))
  const zettel = (x, y, w, h, winkel, farbe, inhalt) => group(rBlock(0, 0, w, h, 5, farbe, { k: 3, tief: 5 }) + inhalt + oval(w / 2 + 1.6, 9, 6, 5.4, '#4a1c30', 0, 'opacity=".28"') + rRund(w / 2, 6.5, 5.8, 5.8, 'rouge', 0.9), `translate(${x} ${y}) rotate(${winkel})`)
  s += zettel(37, 77, 42, 52, -5, 'zettel1', zeilen(42, 3, 21)) + zettel(36, 139, 43, 54, 4, 'zettel2', zeilen(43, 3, 22)) + zettel(168, 78, 40, 48, 6, 'zettel3', zeilen(40, 2, 22)) + zettel(166, 137, 40, 57, -4, 'blanc', zeilen(40, 4, 19))
  const bild = 'M12 17H66Q69 17 69 20V47Q69 50 66 50H12Q9 50 9 47V20Q9 17 12 17Z'
  s += zettel(83, 70, 78, 124, 2, 'blanc', `<clipPath id="bild"><path d="${bild}"/></clipPath><g clip-path="url(#bild)"><path d="${bild}" fill="${ton('bleu')}"/>${rRund(56, 27, 5.5, 5.5, 'jaune', 0.8)}${rRund(26, 56, 21, 18, 'creme', 0.6)}${rRund(54, 57, 19, 14, 'sable', 0.5)}${mulde(bild, 8, 0.05)}</g>`
    + rolle('M12 61H64M12 71H56M12 97H62M12 107H50') + rBlock(8, 78, 62, 11, 5, 'terre', { k: 3, tief: 2 }))
  // Dach: Giebel und zwei Reihen Ziegel darauf
  s += saum(16, 60, 208, 15, 'unten', 0.5)
  s += rVieleck([[10, 59], [120, 14], [230, 59]], 12, 'ziegel', { k: 5, lage: 'D' })
  for (const seite of [-1, 1]) for (let i = 5; i >= 0; i--) { const cx = 120 + seite * (12 + i * 19), cy = 22 + i * 7.1; s += `<g transform="rotate(${seite * 21} ${n(cx)} ${n(cy)})">${oval(cx + 1.2, cy + 3, 14.5, 8.4, '#5d2630', 0, 'opacity=".3"')}${rRund(cx, cy, 14.5, 8.4, i % 2 ? 'terre' : 'ziegel', 0.6)}</g>` }
  s += rRund(120, 17, 11, 9.5, 'terre', 0.7) + rBlock(4, 55, 232, 12, 6, 'terre', { k: 5 })
  save('panneau', [-4, 4, 248, 328], s, hofDefs(s) + STAND + SAUM)
}

/* ========== 6. Platane ========== */
{
  knetSeed = 7
  let t = standSchatten(258, 716, 150, 18)
  t += rForm('stamm', 'M184 712C212 690 214 640 210 560C206 470 196 400 92 268L132 240C196 336 226 382 238 394C246 340 250 300 240 250L282 246C286 300 284 340 288 380C310 340 360 300 420 250L446 284C350 366 312 430 306 520C302 600 308 676 344 706Q347 715 336 716C314 722 300 712 284 718C264 724 240 712 224 718C210 722 180 722 184 712Z', 'rinde', 46)
  // Rindenflecken: flach aufgedrückte Knetplättchen
  for (const [x, y, rx, ry, f] of [[236, 470, 14, 19, 'rinde3'], [279, 548, 12, 22, 'rinde2'], [232, 606, 11, 17, 'creme'], [264, 426, 10, 14, 'creme'], [262, 655, 16, 12, 'rinde3'], [291, 478, 8, 17, 'rinde2'], [240, 538, 8, 10, 'rinde2'], [262, 502, 7, 8, 'creme'], [222, 668, 8, 11, 'rinde2'], [281, 612, 8, 10, 'creme']])
    t += rVieleck(Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + wackel(0.3); return [x + Math.cos(a) * rx * (1.35 + wackel(0.28)), y + Math.sin(a) * ry * (1.3 + wackel(0.24))] }), 9, f, { k: 1.3, tief: 0.7, lage: 'D', bauch: 0.8 })
  t += `<g clip-path="url(#stamm)">${saum(60, 262, 420, 170, 'unten', 0.66)}</g>`
  t += laub([[250, 170, 358, 122], [64, 222, 150, 88], [452, 222, 150, 88], [250, 92, 250, 88]], [52, 50, 30], 52, 46)
  save('platane', [-180, -60, 860, 800], t, hofDefs(t) + STAND + SAUM + LAUB)

  // Schatten am Boden: weiche Flecken, dazwischen Licht
  const flecken = (anzahl, rx, ry, a, b, f) => Array.from({ length: anzahl }, () => { const w = wackel(Math.PI), r = Math.sqrt(Math.abs(wackel(1))), m = 1 + wackel(0.4); return oval(480 + Math.cos(w) * r * rx, 130 + Math.sin(w) * r * ry, a * m, b * m, `url(#${f})`, 0) }).join('')
  const verlauf = (id, farbe, ab) => `<radialGradient id="${id}"><stop offset="${ab}" stop-color="${farbe}"/><stop offset="1" stop-color="${farbe}" stop-opacity="0"/></radialGradient>`
  save('ombre', [0, 0, 960, 260], '<rect width="960" height="260" fill="#5b2b45" mask="url(#m)"/>', verlauf('f', '#fff', 0.55) + verlauf('l', '#000', 0.4) + `<mask id="m">${flecken(120, 420, 98, 52, 19, 'f')}${flecken(58, 410, 92, 19, 6.5, 'l')}</mask>`)
}

/* ========== 7. Figuren ==========
   Gleiche Bauteile für Hoffigur und Porträt, damit die Personen überall gleich aussehen. */
let teilNr = 0
const misch = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
/** Licht und Schatten aus der Farbe selbst, damit Haut, Haar und Stoff satt bleiben */
const teil = (d, farbe, w = 12, tief = 0) => {
  const id = `teil${++teilNr}`, [a, , c] = TON[farbe], hell = misch(a, '#fff6e0', 0.28), dunkel = misch(c, '#4a1c30', 0.42)
  const lagen = (f, von, o) => [1, 0.84, 0.68, 0.52, 0.36, 0.2].map((t) => `<path d="${d}" transform="translate(${n(von * w * t * 0.46)} ${n(von * w * t * 0.3)})" fill="none" stroke="${f}" stroke-width="${n(w * t)}" opacity="${o}"/>`).join('')
  const schatten = tief ? [0.4, 0.8, 1.2].map((f) => `<path d="${d}" transform="translate(${n(tief * 0.6)} ${n(tief * 0.8)})" fill="#5d2630" stroke="#5d2630" stroke-width="${n(tief * f)}" stroke-linejoin="round" opacity=".1"/>`).join('') : ''
  return schatten + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${ton(farbe)}"/><g clip-path="url(#${id})">${lagen(dunkel, -1, 0.13)}${lagen(hell, 1, 0.12)}</g>`
}
/** Knetrolle entlang einer Linie: Finger, Träger, Brauen */
const rRolle = (d, w, farbe, tief = w * 0.22) => {
  const [a, b, c] = TON[farbe], strich = (breite, f, v, o = 1) => `<path d="${d}" transform="translate(${n(-v * 0.6)} ${n(-v)})" fill="none" stroke="${f}" stroke-width="${n(breite)}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`
  return (tief ? strich(w, '#5d2630', -tief, 0.26) : '') + strich(w, c, 0) + strich(w * 0.8, b, w * 0.08) + strich(w * 0.3, a, w * 0.22, 0.85)
}
const wange = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * 0.72)}" fill="url(#wange)"/>`
const FIGUR = STAND + SAUM + '<radialGradient id="wange"><stop offset=".1" stop-color="#e4573c" stop-opacity=".5"/><stop offset="1" stop-color="#e4573c" stop-opacity="0"/></radialGradient>'
/** Schuh, Spitze zeigt nach rechts */
const schuh = (x, y, lage = '') => group(teil('M-14 -12Q-14 -18 -8 -18H6Q11 -18 13 -12Q16 -7 26 -5Q35 -3 35 5Q35 9 31 9H-11Q-15 9 -15 5Z', 'blanc', 10) + rRolle('M4 -13l7 -3M8 -8l7 -3', 2.4, 'bleu', 0.6) + rBlock(-17, 3, 54, 9, 4, 'terre', { k: 3 }), `translate(${x} ${y}) ${lage}`)
/** Gesicht von vorn, Mitte bei 118/78. nah: Porträt mit genauer gezeichneten Augen */
function gesicht(haut, braue, iris, nah) {
  let s = teil('M83 68C82 98 98 115 118 115C138 115 154 98 153 68C152 34 84 34 83 68Z', haut, 24)
  s += wange(95, 92, 11) + wange(141, 92, 11)
  for (const x of [105, 131]) s += nah
    ? oval(x + 0.6, 78.8, 7.2, 7.8, '#5d2630', 0, 'opacity=".3"') + oval(x, 78.4, 6.8, 6.7, '#fffaf2', 0) + oval(x + 0.4, 78.4, 5.2, 6, iris, 0) + oval(x + 0.5, 78.7, 3.2, 3.9, '#21141c', 0) + oval(x - 1.3, 76.2, 1.7, 1.9, '#fff', 0) + oval(x + 2.2, 81.3, 0.8, 0.9, '#fff', 0, 'opacity=".8"') + `<path d="M${x - 7.7} 76.3Q${x} 68.2 ${x + 7.7} 76.3" fill="none" stroke="#2a1a26" stroke-width="2.7" stroke-linecap="round"/>`
    : oval(x, 78, 4.2, 5.6, '#2a1a26', 0) + oval(x - 1.3, 75.8, 1.5, 1.8, '#fff', 0)
  s += rRolle('M97 65.5Q104 60.5 111 64.5M125 64.5Q132 60.5 139 65.5', 3.2, braue, 0.5)
  s += oval(119, 89.5, 5.2, 3.8, '#5d2630', 0, 'opacity=".2"') + rRund(118, 87, 4.8, 4, haut, 0.7)
  return s + `<path d="M105 95Q118 101 131 95Q130 108 118 108Q106 108 105 95Z" fill="#7c2730"/><path d="M107 96.2Q118 101.2 129 96.2Q128 101.5 118 101.5Q108 101.5 107 96.2Z" fill="#fffaf2"/><path d="M111 105.5Q118 101.5 125 105.5Q122 108 118 108Q114 108 111 105.5Z" fill="#e8716a"/>`
}
/** Geringeltes T-Shirt mit Hals; die Jacke liegt darüber */
const shirt = (haut) => teil('M96 124Q98 116 108 116H130Q140 116 142 124V228H96Z', 'blanc', 16) + rRolle([144, 161, 178, 195, 212].map((y) => `M100 ${y}H138`).join(''), 5.4, 'bleu', 0.8)
  + teil('M107 100H131V116Q119 128 107 116Z', haut, 10) + path('M107 106Q119 122 131 106V100H107Z', '#5d2630', 0, 'opacity=".24"')
/** Camille bis zur Hüfte. Im Porträt hängen beide Arme */
function camilleOben(nah) {
  let s = ''
  const locke = (x, y, r, q = r) => oval(x + 1.1, y + 2, r, q, '#160c20', 0, 'opacity=".34"') + rRund(x, y, r, q, 'haar1', 0.42)
  for (const l of [[118, 20, 25, 21], [78, 50, 19], [77, 75, 17], [93, 30, 19], [118, 28, 21], [143, 31, 19], [159, 52, 18], [160, 77, 16]]) s += locke(...l)
  if (!nah) {
    s += teil('M144 128C166 126 176 106 181 84Q183 76 191 78L202 80Q210 82 208 90C204 124 188 154 154 170Z', 'terre', 18)
    s += rRolle('M196 64L187 43M198 62L197 36M201 63L208 39M203 66L216 49', 8.5, 'haut1', 1) + rRolle('M194 70L183 60', 8, 'haut1', 1) + rRund(198, 66, 12, 12.5, 'haut1', 0.4)
    s += group(rBlock(-15, -6, 30, 12, 5, 'terre2', { k: 3, tief: 1.5 }), 'translate(195 81) rotate(10)')
  } else s += teil('M146 124Q160 126 166 146C174 172 176 200 176 230H146Z', 'terre', 14)
  s += shirt('haut1')
  // Jacke: zwei Vorderteile, darauf der Kragen
  s += teil('M87 127Q93 117 105 116Q110 170 117 216Q119 229 108 229H90Q81 229 80 220C74 190 76 148 87 127Z', 'terre', 20, 2.5) + teil('M151 127Q145 117 133 116Q130 170 126 216Q125 229 136 229H147Q156 229 157 220C161 190 162 148 151 127Z', 'terre', 20, 2.5)
  s += teil('M105 110Q92 117 89 129Q88 134 93 136L108 143Q113 144 112 138Z', 'terre2', 8, 2) + teil('M133 110Q146 117 149 129Q150 134 145 136L130 143Q125 144 126 138Z', 'terre2', 8, 2)
  for (const y of [160, 182, 204]) s += rRund(133 - (y - 160) * 0.05, y, 2.8, 2.8, 'jaune', 0.7)
  s += nah ? '' : rRolle('M147 126L78 212', 6, 'nacht', 2)
  // Arm vorn, Hand hält die Tasche
  if (!nah) s += rRund(72, 217, 9.5, 9.5, 'haut1', 0.5)
  s += teil('M88 126Q74 126 67 148C59 172 57 190 58 206Q59 215 68 215L80 214Q88 213 87 205C86 188 90 176 95 160Q100 132 88 126Z', 'terre', 18, 2) + rBlock(56, 203, 33, 12, 5, 'terre2', { k: 3, tief: 1 })
  if (!nah) {
    s += rRolle('M54 220Q56 208 70 207Q86 207 88 220', 4.5, 'orange', 1) + rVieleck([[42, 216], [100, 216], [106, 272], [36, 272]], 10, 'jaune', { k: 6, tief: 4, lage: 'D' })
    s += teil('M71 259C56 249 55 236 63 234Q69 233 71 239Q73 233 79 234C87 236 86 249 71 259Z', 'terre', 7, 1) + rRund(66, 217, 5, 5.6, 'haut1', 0.5) + rRund(75, 217, 5, 5.6, 'haut1', 0.5)
  }
  // Kopf: Ohrringe, Gesicht, Locken am Haaransatz
  for (const x of [83, 153]) s += rRund(x, 93, 5, 7, 'haut1', 0.3) + rRund(x, 103, 4.6, 4.6, 'jaune', 0.9)
  s += gesicht('haut1', 'haar1', '#6b3d22', nah)
  for (const l of [[84, 66, 9], [152, 66, 9], [90, 54, 11], [147, 54, 11], [102, 46, 12], [135, 46, 12], [118, 43, 13]]) s += locke(...l)
  return s
}
{ // Camille winkt
  knetSeed = 7; teilNr = 0
  let s = standSchatten(116, 372, 68, 9)
  s += teil('M117 214V250C121 285 125 320 126 350Q127 360 142 360Q157 360 157 350C155 300 153 260 151 214Z', 'jean', 18) + teil('M84 214C82 260 80 310 82 350Q83 360 97 360Q111 360 112 350C113 310 117 280 119 250V214Z', 'jean', 18)
  s += schuh(95, 364, 'scale(-1 1)') + schuh(143, 364) + rBlock(80, 341, 34, 13, 5, 'jean2', { k: 3.5, tief: 1 }) + rBlock(124, 341, 35, 13, 5, 'jean2', { k: 3.5, tief: 1 })
  s += camilleOben(false)
  save('camille', [30, -6, 196, 392], s, hofDefs(s) + FIGUR)
}

/** Spielfigur von der Seite. schritt: zweites Laufbild */
function joueur(schritt) {
  knetSeed = 7; teilNr = 0
  let s = standSchatten(90, 352, 58, 8)
  s += schritt
    ? schuh(121, 340, 'rotate(-8)') + teil('M84 206H114C118 240 129 285 133 316Q135 327 122 330Q110 332 107 323C101 298 92 262 84 240Z', 'hose2', 16) + schuh(45, 335, 'rotate(26)') + teil('M65 206H113C113 240 102 268 89 288L62 326Q54 335 42 327Q31 318 37 308L60 272C66 250 65 230 65 206Z', 'hose', 18)
    : schuh(108, 344) + teil('M88 206H116C118 250 122 290 123 326Q123 336 111 336Q99 336 98 326L92 250Z', 'hose2', 16) + schuh(80, 344) + teil('M65 206H104C102 250 99 290 98 326Q98 336 84 336Q70 336 69 326Q65 260 65 206Z', 'hose', 18)
  // Rucksack
  s += rRolle('M44 120v-8q0 -9 9 -9q9 0 9 9v6', 5, 'nacht') + teil('M62 112C38 111 27 128 27 160C27 190 34 206 50 206H78V112Z', 'jaune', 20) + rRolle('M33 151Q48 156 66 154', 3.4, 'orange', 0.6) + rBlock(31, 163, 34, 32, 9, 'jaune', { k: 4.5, tief: 2.5 }) + rRolle('M39 173h17', 3.4, 'orange', 0.6)
  // Pullover, Träger, Hals und Kapuze
  s += teil('M68 110C82 98 106 100 114 114C124 140 122 180 118 208Q116 217 107 217H74Q65 217 63 208C59 180 58 136 68 110Z', 'pull', 22, 2) + rBlock(61, 204, 59, 14, 6, 'pull2', { k: 4 }) + rRolle('M74 110Q65 150 73 190', 7, 'nacht', 1.6)
  s += teil('M80 80H106V106Q92 114 80 106Z', 'haut2', 10) + path('M80 88Q96 106 106 92V106Q92 114 80 106Z', '#5d2630', 0, 'opacity=".22"') + teil('M63 98Q61 90 68 92Q92 110 112 94Q119 92 121 100Q122 108 117 112Q92 130 64 112Q60 106 63 98Z', 'pull2', 12, 2)
  // Arm schwingt im zweiten Bild leicht nach vorn
  s += group(rRund(109, 203, 10, 10.5, 'haut2', 0.6) + teil('M85 122C73 146 75 176 92 198Q98 206 106 200L114 194Q121 188 116 181C105 166 104 150 109 132Q111 120 100 116Q90 113 85 122Z', 'pull', 14, 2.5) + group(rBlock(-13, -5, 26, 11, 5, 'pull2', { k: 3 }), 'translate(105 194) rotate(-38)'), schritt ? 'rotate(-13 96 126)' : '')
  // Kopf im Profil
  s += teil('M65 56C61 86 78 100 97 100C116 100 124 86 123 66C122 40 108 24 92 24C75 24 67 38 65 56Z', 'haut2', 20) + wange(101, 79, 9) + oval(124.6, 73.5, 6.4, 5.2, '#5d2630', 0, 'opacity=".18"') + rRund(124, 71, 6.4, 5.4, 'haut2', 0.7)
  s += oval(108, 63, 3.9, 5.4, '#2a1a26', 0) + oval(109.3, 60.8, 1.4, 1.7, '#fff', 0) + rRolle('M101 52Q107 48 114 51', 3.2, 'haar2', 0.5) + `<path d="M103 84Q110 90 117 83" fill="none" stroke="#8a3032" stroke-width="3" stroke-linecap="round"/>`
  s += teil('M60 72C45 40 62 7 94 7C116 7 130 22 125 41Q123 48 115 45C106 41 99 46 91 45C92 57 87 63 82 63C83 76 77 88 70 88C64 87 62 80 60 72Z', 'haar2', 22, 1.5)
  s += rRolle('M70 30Q80 17 98 17', 4, 'haar2', 0) + rRolle('M64 52Q64 42 70 37', 4, 'haar2', 0)
  return s + rRund(84, 70, 7, 9, 'haut2', 0.5) + oval(84.5, 70.5, 3.2, 5, '#a8613f', 0, 'opacity=".35"')
}
for (const i of [1, 2]) { const s = joueur(i === 2); save(`joueur-${i}`, [10, 0, 150, 366], s, hofDefs(s) + FIGUR) }

/* ========== 8. Vordergrund ========== */
{
  knetSeed = 7
  // Zweige oben links, Bank unten links, Lavendeltöpfe unten rechts
  const zweig = 'M-200 -40C-100 0 20 10 150 70M-60 -10C-20 40 0 70 0 110', strich = (d, w, farbe, extra = '') => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`
  let s = strich(zweig, 13, '#7d5f3e') + strich(zweig, 8, '#a5845a', 'transform="translate(-1 -1.5)"') + strich(zweig, 2.5, '#e0c79b', 'transform="translate(-2 -3)" opacity=".8"')
  s += laub([[-90, -14, 140, 76], [66, 24, 122, 56], [-14, 76, 74, 56]], [16, 15, 9], 42, 17)
  const topf = (x, y, k) => {
    let stiele = '', blueten = ''
    for (let i = 0; i < 24; i++) {
      const a = -0.6 + (i / 23) * 1.2 + wackel(0.05), l = 122 + wackel(26), tx = Math.sin(a) * l, ty = -Math.cos(a) * l, bogen = `M${n(tx * 0.08)} 0Q${n(tx * 0.35)} ${n(ty * 0.6)} ${n(tx)} ${n(ty)}`
      stiele += strich(bogen, 5, '#42692f') + strich(bogen, 2.4, '#8dbb62', 'transform="translate(-.8 0)"')
      let rispe = ''
      for (let j = 0; j < 6; j++) { const t = 0.66 + j * 0.073, r = 9 - j * 0.75; rispe += rRund(tx * t + wackel(2.6), ty * t, r, r * 0.86, ['lavande1', 'lavande2'][(i + j) % 2], 0) }
      blueten += oval(tx * 0.84 + 3, ty * 0.84 + 5, 11, 27, '#2c1f4d', 0, `opacity=".2" transform="rotate(${n((a * 180) / Math.PI)} ${n(tx * 0.84)} ${n(ty * 0.84)})"`) + rispe + glanz(tx * 0.9 - 2, ty * 0.9 - 2, 3.6, 8, n((a * 180) / Math.PI), 0.6)
    }
    const p = stiele + blueten + rVieleck([[-62, -8], [62, -8], [50, 98], [-50, 98]], 13, 'terre', { k: 10, lage: 'D' }) + `<path d="M-58 4H58L56 26H-56Z" fill="url(#saum-unten)" opacity=".5"/>` + rBlock(-71, -23, 142, 28, 10, 'terre', { k: 8 })
      + strich('M-40 42q40 15 80 0', 5, '#7c2f26', 'opacity=".55"') + strich('M-40 42q40 15 80 0', 2.4, '#ffc9a0', 'opacity=".6" transform="translate(.6 3)"') + glanz(-30, 26, 17, 9, 12, 0.6)
    return group(p, `translate(${x} ${y}) scale(${k})`)
  }
  s += topf(1500, 860, 1.05) + topf(1650, 880, 1.2)
  for (const x of [-120, 118]) s += rBlock(x - 10, 762, 20, 190, 8, 'nacht', { k: 6 })
  for (const [y, h] of [[766, 25], [797, 25], [843, 31]]) s += rBlock(-192, y, 364, h, 11, 'marine', { k: 8, tief: 7 })
  s += glanz(80, 852, 60, 4, 0, 0.5)
  save('premier-plan', [-200, -60, 2000, 1020], s, hofDefs(s) + SAUM + LAUB)
}

/* ========== 9. Porträts ========== */
let figurInes, figurMutter // für das Essen in Kapitel 3 noch einmal gebraucht
const portraetWolke = (x, y, k) => [[-26, 6, 20, 13], [24, 7, 22, 13], [-4, -5, 24, 20]].map(([a, b, c, d]) => rRund(x + a * k, y + b * k, c * k, d * k, 'wolke', 0)).join('')
{ // Camille, dieselbe Zeichnung wie im Hof
  knetSeed = 7; teilNr = 0
  let s = rect(0, 0, 320, 320, 'url(#p)', 0) + `<circle cx="262" cy="56" r="96" fill="url(#glanz)" opacity=".9"/>` + portraetWolke(268, 70, 1)
  s += rBlock(-24, 150, 92, 190, 12, 'mur', { k: 8 }) + rBlock(-30, 138, 106, 18, 7, 'creme', { k: 5, tief: 5 }) + hofFenster(4, 196, 40, 84, { offen: false })
  s += group(camilleOben(true), 'translate(-70 5) scale(1.95)')
  save('portrait-camille', [0, 0, 320, 320], s, hofDefs(s) + FIGUR + gradient('p', [[0, '#7cc3e2'], [1, '#e9eedd']]))
}
{ // Inès, für den Chat
  knetSeed = 7; teilNr = 0
  const straehne = (d) => `<path d="${d}" fill="none" stroke="#150b12" stroke-width="1.8" stroke-linecap="round" opacity=".38"/><path d="${d}" transform="translate(1.5 .4)" fill="none" stroke="#b08a7c" stroke-width="1.3" stroke-linecap="round" opacity=".4"/>`
  let f = teil('M75 72C70 14 166 14 161 72C162 104 174 134 168 170H68C62 134 74 104 75 72Z', 'haar3', 26)
  f += teil('M146 124Q162 126 168 146C176 172 178 200 178 230H146Z', 'jaune', 14) + teil('M90 124Q74 126 68 146C60 172 58 200 58 230H90Z', 'jaune', 14) + shirt('haut3')
  f += teil('M87 127Q93 117 104 116Q108 170 113 216V229H80C74 190 76 148 87 127Z', 'jaune', 20, 2.5) + teil('M151 127Q145 117 134 116Q131 170 128 216V229H157C161 190 162 148 151 127Z', 'jaune', 20, 2.5)
  f += teil('M106 109Q90 114 87 128Q87 135 94 136Q106 137 112 130Q114 126 112 120Z', 'jaune', 9, 2) + teil('M132 109Q148 114 151 128Q151 135 144 136Q132 137 126 130Q124 126 126 120Z', 'jaune', 9, 2)
  f += gesicht('haut3', 'haar3', '#4d6b3a', true)
  // Lange Strähnen vor den Schultern, Seitenscheitel mit Spange
  const links = 'M86 50C70 66 77 96 72 120C68 138 71 152 80 151C91 149 94 134 92 119C90 102 84 92 89 68Z', rechts = 'M150 50C165 64 159 88 162 106C163 119 151 121 149 110C147 96 151 84 147 68Z'
  f += teil(links, 'haar3', 14, 2) + straehne('M80 76C81 98 78 118 77 138M86 94C88 110 87 126 83 141') + teil(rechts, 'haar3', 14, 2) + straehne('M155 74C154 88 156 100 156 111')
  f += teil('M80 74C73 32 98 14 120 14C146 14 163 34 156 74Q155 80 151 75C149 58 140 50 130 42C118 57 100 63 86 75Q81 80 80 74Z', 'haar3', 20, 1.5) + straehne('M129 38C114 48 98 54 87 64M124 28C108 34 94 44 86 54M136 40C146 48 151 56 154 66M134 28C146 34 154 44 156 54') + glanz(104, 27, 17, 6, -24, 0.5)
  f += group(rBlock(-9, -3.5, 18, 7, 3, 'rouge', { k: 2, tief: 1 }), 'translate(146 50) rotate(52)')
  figurInes = f
  let s = rect(0, 0, 320, 320, 'url(#p)', 0) + `<circle cx="56" cy="50" r="90" fill="url(#glanz)" opacity=".9"/>` + portraetWolke(48, 74, 1)
  // Meer und Segelboot
  s += rect(0, 206, 320, 114, ton('bleu'), 0) + rRolle('M-6 208H326', 7, 'eau', 0) + rRolle('M8 236q12 7 24 0M262 246q12 7 24 0M20 268q10 6 20 0', 4, 'eau', 1)
  s += rRolle('M288 130V202', 5, 'creme', 1) + teil('M283 134Q284 130 280 133Q262 160 254 184Q253 189 258 189H280Q283 189 283 185Z', 'blanc', 10, 2) + teil('M293 146Q293 142 296 146Q310 164 315 184Q316 189 311 189H296Q293 189 293 186Z', 'terre', 8, 2) + teil('M250 197H326V214Q324 222 312 222H270Q256 220 250 202Z', 'marine', 10, 2)
  s += group(f, 'translate(-70 5) scale(1.95)')
  save('portrait-ines', [0, 0, 320, 320], s, hofDefs(s) + FIGUR + gradient('p', [[0, '#7cc3e2'], [1, '#e9eedd']]))
}

/* ========== 10. Orte hinter den Ausgängen ========== */
{ // Sackgasse an der Sporthalle
  knetSeed = 7
  const himmel = rect(0, 0, 640, 400, 'url(#c)', 0)
  const wolke = (x, y, k) => knete([[0, 0, 22, 11], [20, -8, 17, 13], [40, -1, 20, 11]].map(([a, b, rx, ry]) => rund(x + a * k, y + b * k, rx * k, ry * k, 'blanc')).join(''))
  let s = wolke(44, 25, 0.9) + wolke(556, 22, 1)
  // Wand aus senkrechten Paneelen, gewölbtes Dach
  s += rect(-8, 70, 656, 246, '#a58f78', 0)
  const paneele = ['', '']
  for (let i = 0; i < 14; i++) paneele[i % 2] += block(-2.5 + i * 46, 78, 45.4, 226, 6, 'beton')
  s += knete(paneele[0]) + knete(paneele[1]) + bodenSchatten('M-8 92H648V110H-8Z', 0.5)
  s += knete(form('M-16 88V66Q-16 56 -4 53Q320 -22 644 53Q656 56 656 66V88Z', 'bleu') + luft(-16, 10, 672, 110), 'vorn') + glanz(215, 36, 130, 10, -7, 0.6)
  s += knete(block(-14, 80, 668, 17, 6, 'marine') + luft(-14, 70, 668, 50), 'vorn')
  // Fenster
  for (const x of [34, 524]) {
    s += knete(block(x - 6, 188, 94, 66, 7, 'creme'))
    for (const a of [x + 1, x + 43]) s += rect(a, 195, 38, 50, ton('verre'), 0, 'rx="4"') + path(`M${a} 199q0 -4 4 -4h30q4 0 4 4v10L${a + 10} 245h-6q-4 0 -4 -4Z`, '#e9ecf8', 0, 'opacity=".22"') + path(`M${a} 199q0 -4 4 -4h30q4 0 4 4h-32q-3 0 -3 3v39q-3 0 -3 -3Z`, '#3d4672', 0, 'opacity=".4"')
    s += knete(block(x - 11, 248, 104, 13, 5, 'creme') + luft(x - 21, 238, 124, 40))
  }
  // Schild
  s += knete(block(146, 112, 348, 50, 11, 'blanc') + luft(136, 100, 368, 80), 'vorn') + knete(text(320, 149, 34, 'GYMNASE', ton('marine'), 'textLength="240" lengthAdjust="spacing"'), 'fein')
  // Sockel, geschlossene Doppeltür mit Stufe
  s += knete(block(-12, 298, 664, 14, 4, 'creme') + luft(-12, 288, 664, 36))
  s += knete(block(244, 177, 152, 129, 9, 'marine')) + knete(block(253, 186, 66, 118, 5, 'terre') + block(321, 186, 66, 118, 5, 'terre'))
  for (const a of [262, 330]) s += knete(block(a, 195, 48, 42, 5.5, 'creme'), 'fein') + rect(a + 4.5, 199.5, 39, 33, ton('verre'), 0, 'rx="3.5"') + path(`M${a + 4.5} 203q0 -3.5 3.5 -3.5h32q3.5 0 3.5 3.5v5L${a + 18} 232.5h-10q-3.5 0 -3.5 -3.5Z`, '#e9ecf8', 0, 'opacity=".22"')
  s += knete(block(292, 280, 20, 7, 3, 'jaune') + block(328, 280, 20, 7, 3, 'jaune'), 'fein')
  s += path('M286 250L320 238L354 250', 'none', 0, 'stroke="#5b3040" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"') + knete(rund(320, 238, 3, 3, 'jaune'), 'fein')
  s += knete(weich([[272, 247], [367, 245.5], [368, 272.5], [273, 274]], 7, 'blanc') + luft(262, 236, 116, 52), 'vorn') + text(320.6, 267.3, 18, 'FERMÉ', '#fffaf0', 'textLength="74" lengthAdjust="spacing"') + text(320, 266.5, 18, 'FERMÉ', '#b5302a', 'textLength="74" lengthAdjust="spacing"')
  s += knete(block(232, 302, 176, 14, 5.5, 'creme') + luft(222, 290, 196, 40))
  // Sportplatz mit Linien aus hellen Knetrollen
  s += knete(form('M-12 313H652V412H-12Z', 'bahn'), 'flach') + bodenSchatten('M-8 312H225V316H415V312H648V322H-8Z', 0.5)
  s += knete(weich([[-12, 337], [652, 337], [652, 342.5], [-12, 342.5]], 2.5, 'blanc', 0.2) + weich([[318, 340], [322.5, 340], [323.5, 412], [317, 412]], 2.5, 'blanc', 0.2)
    + weich([[66, 340], [71.5, 340], [18, 412], [11, 412]], 2.5, 'blanc', 0.2) + weich([[568.5, 340], [574, 340], [629, 412], [622, 412]], 2.5, 'blanc', 0.2), 'fein')
  // Kegel
  s += bodenSchatten('M92 376h74q26 2 22 7q-40 8 -92 1Z', 0.42) + knete(block(84, 365, 78, 13, 5.5, 'orange') + luft(74, 355, 98, 34))
  s += knete(weich([[116, 300], [130, 300], [149, 369], [97, 369]], 6, 'orange', 0.4) + luft(80, 290, 86, 92), 'vorn')
  s += knete(weich([[111, 317], [135, 317], [139.5, 331], [106.5, 331]], 3, 'blanc', 0.3) + weich([[103.5, 343], [142.5, 343], [146.5, 357], [99.5, 357]], 3, 'blanc', 0.3), 'fein') + glanz(115, 334, 3.4, 24, 13, 0.6)
  // Ball
  const naht = 'M441 343Q470 354 499 343M470 312Q463 341 470 370M450 320Q467 341 450 362M490 320Q473 341 490 362'
  s += bodenSchatten('M448 368h44q34 2 30 8q-34 8 -70 1Z', 0.45) + knete(rund(470, 341, 30, 30, 'orange') + luft(430, 300, 90, 90), 'vorn')
  s += `<path d="${naht}" fill="none" stroke="#7c3420" stroke-width="2.8" stroke-linecap="round"/>` + group(`<path d="${naht}" fill="none" stroke="#ffd9a6" stroke-width="1" stroke-linecap="round" opacity=".55"/>`, 'translate(1.3 1.5)') + glanz(459, 326, 12, 8, -30, 0.95)
  save('lieu-gymnase', [0, 0, 640, 400], himmel + struktur(s), gradient('c', [[0, '#7cc3e2'], [1, '#b5dfe9']]) + knetDefs(s) + strukturFilter([0, 0, 640, 400]))
}
{ // Platz mit der Buchhandlung
  knetSeed = 7
  let s = rect(0, 0, 640, 400, 'url(#c)', 0)
  const himmel = s
  s = rect(146, 62, 20, 260, '#8f4c36', 0) + rect(504, 70, 20, 250, '#a8744c', 0)
  // Häuser links und rechts, davor die Buchhandlung
  s += knete(block(-14, 32, 170, 288, 10, 'peche'), 'gross') + knete(block(514.5, 44, 150, 276, 9, 'mur'), 'gross') + ziegel(508, 55, 142, 3)
  s += path('M96 58H157V318H96Z', 'url(#ecke)', 0, 'filter="url(#weich)"') + knete(block(157.5, 6, 356, 314.5, 10, 'mur'), 'gross') + ziegel(134, 13, 410, 2)
  s += fenster(42, 72, 46, 80) + blumenkasten(66, 141) + fenster(42, 208, 46, 70)
  s += fenster(574, 88, 46, 77) + fenster(574, 217, 46, 68) + blumenkasten(600, 274, 44)
  for (const x of [217, 314, 411]) s += fenster(x, 45, 46, 73, { lw: 21.5 })
  s += blumenkasten(337, 110)
  // Schaufenster und Tür
  for (const [x, oben, unten] of [
    [188, [['terre', 10.6, 20], ['bleu', 12.2, 26], ['bleu', 8, 25], ['terre', 7.6, 21], ['rose', 8, 27], ['terre', 11.6, 19], ['blanc', 9, 20], ['jaune', 13, 28], ['rose', 9, 27], ['rose', 8.4, 24]],
      [['vert', 9.4, 27], ['rose', 12.6, 24], ['bleu', 12.6, 30], ['terre', 10.8, 22], ['rose', 8.2, 32], ['jaune', 7.8, 23], ['terre', 13, 27], ['vert', 13, 31], ['vert', 9.6, 25]]],
    [357, [['bleu', 7.6, 31], ['terre', 10.8, 28], ['rose', 10, 30], ['jaune', 13, 21], ['bleu', 13, 29], ['terre', 13, 22], ['rose', 12.6, 27], ['bleu', 10.4, 31], ['terre', 10.6, 27]],
      [['blanc', 11.6, 24], ['bleu', 12, 29], ['bleu', 9.2, 31], ['jaune', 7.6, 21], ['blanc', 8.8, 28], ['blanc', 10.6, 25], ['vert', 9.2, 22], ['bleu', 9.4, 29], ['blanc', 8.6, 27], ['blanc', 7.6, 22], ['rose', 8.4, 30]]],
  ]) {
    s += knete(block(x, 213, 124, 99, 7.5, 'marine')) + rect(x + 6, 221, 112, 83, ton('fond'), 0, 'rx="5"') + path(`M${x + 6} 221h112v22h-112Z`, 'url(#tief)', 0)
    s += buecher(x + 8.4, 260.5, oben) + knete(block(x + 5, 260, 114, 4.8, 2, 'marine') + luft(x, 250, 124, 26)) + buecher(x + 8.4, 303.5, unten) + knete(block(x + 3, 302.5, 118, 7.5, 3, 'marine') + luft(x, 292, 124, 30))
  }
  s += knete(block(314.5, 213, 40, 107.5, 5, 'marine')) + knete(block(322, 224, 25, 59, 4, 'nacht'), 'flach') + rect(325, 228, 19, 51, ton('verre'), 0, 'rx="4"') + path('M325 262L344 238V230.5q0 -2.5 -2.5 -2.5H327.5q-2.5 0 -2.5 2.5Z', '#eef1fb', 0, 'opacity=".22"') + knete(rund(349, 283, 2, 2, 'jaune'), 'fein')
  // Markise: Streifen einzeln, damit jede Kante rund bleibt
  const streifen = ['', '']
  for (let i = 0; i < 10; i++) { const a = 176 + i * 32, b = 171.5 + i * 32.9; streifen[i % 2] += weich([[a + 0.3, 181], [a + 31.7, 181], [b + 32.6, 218.5], [b + 0.3, 218.5]], 10.5, i % 2 ? 'blanc' : 'terre', 0.6) }
  s += knete(streifen[0] + luft(165, 170, 341, 68), 'vorn') + knete(streifen[1] + luft(165, 170, 341, 68), 'vorn') + Array.from({ length: 10 }, (_, i) => glanz(184.5 + i * 32.3, 198, 6.5, 11, 6 - i * 1.2, 0.75)).join('')
  s += knete(block(175, 146, 321, 39, 9, 'marine') + luft(165, 132, 341, 72), 'vorn') + glanz(262, 155, 84, 8, -1, 0.55) + knete(text(335, 176, 28, 'LIBRAIRIE', ton('blanc'), 'textLength="208" lengthAdjust="spacing"'), 'fein')
  // Platten
  s += rect(-8, 316, 656, 96, '#a96f47', 0)
  const oben = [-100, 72, 241, 406, 578, 760], mitte = [-150, 41, 228, 415, 605, 800], unten = [-210, 8, 210, 425, 636, 850]
  for (const [a, b, y1, y2] of [[oben, mitte, 320, 353.4], [mitte, unten, 354.6, 408]]) {
    const platten = ['', '']
    for (let i = 0; i < 5; i++) platten[i % 2] += weich([[a[i] + 1, y1], [a[i + 1] - 1, y1], [b[i + 1] - 1, y2], [b[i] + 1, y2]], 7, 'sable', 0.7)
    s += knete(platten[0], 'flach') + knete(platten[1], 'flach')
  }
  s += bodenSchatten('M0 318H640V328H0Z', 0.5)
  // Tisch, Stühle, Sonnenschirm
  s += bodenSchatten('M46 384h44l20 -4h60l22 7q-30 12 -74 10q-50 2 -72 -13Z') + bodenSchatten('M536 384q30 -8 70 -2q30 5 26 10q-40 8 -80 2Z')
  s += stuhl(47.5, 387) + stuhl(162.5, 387, -1)
  s += knete(block(101, 334, 8, 50, 3, 'marine') + luft(80, 334, 50, 50)) + knete(rund(105, 383, 23.5, 7.4, 'marine') + luft(75, 368, 60, 34)) + knete(rund(105, 331, 42.5, 12.4, 'terre') + luft(55, 310, 100, 50), 'vorn') + glanz(90, 327, 25, 5, -4, 0.9)
  s += knete(block(549, 290, 9, 92, 3, 'marine') + luft(528, 290, 50, 92)) + knete(rund(553.5, 383, 24.5, 7.6, 'marine') + luft(523, 368, 61, 34)) + knete(rund(553.5, 262, 4.4, 4.6, 'jaune'), 'fein')
  s += knete(form('M495 294C507 275 529 263 553.5 263C580 263 602 277 612.5 295C616 301 610 304.5 605 301C598 296 592 296 586 300C580 304 572 303 566 299C559 295 550 295 543 299C536 303 530 303 524 299C517 295 511 297 504 301C498 304.5 491 301 495 294Z', 'jaune') + luft(485, 250, 137, 76), 'vorn') + glanz(533, 279, 25, 8.5, -22, 1) + glanz(531, 277, 12, 3.6, -24, 0.8)
  save('lieu-place', [0, 0, 640, 400], himmel + struktur(s), gradient('c', [[0, '#7cc3e2'], [1, '#b5dfe9']]) + gradient('tief', [[0, '#2a1a28" stop-opacity=".75'], [1, '#2a1a28" stop-opacity="0']]) + '<linearGradient id="ecke"><stop offset="0" stop-color="#7a3426" stop-opacity="0"/><stop offset="1" stop-color="#7a3426" stop-opacity=".42"/></linearGradient>' + knetDefs(s) + strukturFilter([0, 0, 640, 400]))
}

/* ========== 11. Skizzen im Notizbuch: Bleistift, ohne Lösungstext ========== */
{
  const pen = (d, w = 4, c = '#34406f') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  const hatch = (d) => pen(d, 2.4, '#8b93b8')
  save('croquis-heure', [0, 0, 160, 120], pen('M80 14C106 12 124 34 124 58C126 86 104 106 80 106C54 108 36 84 36 60C36 34 54 16 80 14') + pen('M80 24v6M80 90v6M46 60h6M108 60h6', 4) + pen('M80 60h29', 4) + pen('M80 60l17 5', 6.5, TERRA) + hatch('M112 84l10 -8M104 94l16 -12M96 100l14 -10') + pen('M132 22l10 -8M138 36l14 -2', 3, TERRA))
  save('croquis-lieu', [0, 0, 160, 120], pen('M28 104V44h104v60ZM22 44l10 -22h96l10 22Z') + pen('M74 104V66h20v38M38 92V62h26v30ZM104 92V62h20v30Z', 3) + hatch('M42 88V72M48 88V68M54 88V74M108 88V70M114 88V74') + pen('M44 34h72M22 44q10 12 20 0q10 12 20 0q10 12 18 0q10 12 20 0q10 12 20 0q8 12 18 0', 3, TERRA) + pen('M12 106H150', 3))
  save('croquis-chemin', [0, 0, 160, 120], pen('M80 104V62q0 -18 15 -18t15 18v42', 4) + pen('M34 102c3 -18 2 -32 0 -46M30 58C12 60 10 40 24 37C24 22 48 18 52 32C66 32 64 54 50 54C45 60 37 60 30 58Z', 3.5) + pen('M6 112C24 102 46 116 68 106l8 -5M65 95l12 6l-5 12', 4.5, TERRA) + hatch('M36 36l8 7M28 43l8 7M88 64l10 -12M88 78l16 -20M90 92l14 -18') + pen('M118 84h36l-5 20h-26ZM136 84V62M124 62h24', 3.5) + pen('M128 72q4 5 8 0q4 -5 8 0M126 92q5 4 10 0q5 -4 10 0', 3.5, '#2b86a6'))
}
/* ========== 12. Kapitel 2: Le mystère des deux trousses ==========
   Wichtiges gehört in die Mitte (x 200 bis 440, y 80 bis 325): Auf breiten Displays schneidet das Spiel die Seiten ab, im Hochformat oben und unten. */
{
  const FLAECHE = [0, 0, 640, 400]
  const neu = () => { knetSeed = 7; teilNr = 0 }
  const ort = (name, hinten, s, defs = '') => save(name, FLAECHE, hinten + struktur(s), hofDefs(s) + SAUM + FIGUR.replace(STAND + SAUM, '') + defs + strukturFilter(FLAECHE))
  const HIMMEL = gradient('c', [[0, '#7cc3e2'], [1, '#b5dfe9']])
  const kreide = (x, y, size, t, extra = '') => text(x, y, size, t, '#f6f1e2', `opacity=".9" ${extra}`)

  /** Kopf der grauen Katze Pistou, Mitte bei 0/0, etwa 104 breit */
  const katze = () => {
    let s = ''
    for (const r of [1, -1]) s += group(teil('M-47 -14L-43 -60Q-40 -69 -32 -63L-6 -40Z', 'gris', 12) + teil('M-39 -28L-37 -50Q-35 -54 -31 -51L-19 -40Z', 'rose', 5), `scale(${r} 1)`)
    s += teil('M-53 2C-55 -34 -28 -48 0 -48C28 -48 55 -34 53 2C51 34 26 46 0 46C-26 46 -51 34 -53 2Z', 'gris', 22, 2)
    s += rRolle('M0 -42V-25M-15 -39L-12 -26M15 -39L12 -26M-48 4L-37 7M-46 16L-36 16M48 4L37 7M46 16L36 16', 5, 'gris2', 0.5)
    for (const x of [-21, 21]) s += oval(x + 1, -2, 12.6, 13.2, '#3d3a46', 0, 'opacity=".35"') + oval(x, -3, 11.8, 12.4, '#cfe07a', 0) + oval(x, -3, 5.4, 10, '#1f1a24', 0) + oval(x - 3, -8, 3, 3.4, '#fff', 0)
    s += rRund(-10, 21, 14, 11, 'blanc', 0.4) + rRund(10, 21, 14, 11, 'blanc', 0.4) + teil('M-7 10Q0 7 7 10Q6 17 0 18Q-6 17 -7 10Z', 'rose', 4)
    return s + `<path d="M0 18V24M-11 26Q-5 32 0 25Q5 32 11 26" fill="none" stroke="#5b3040" stroke-width="2.4" stroke-linecap="round"/><path d="M-26 20L-62 14M-26 26L-60 30M26 20L62 14M26 26L60 30" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/>`
  }
  /** Pistou liegt auf einem Kissen. Für das Foto und, verkleinert, für das Sofortbild im Mäppchen */
  const katzenbild = () => rect(0, 0, 640, 400, ton('peche'), 0) + rect(0, 262, 640, 138, ton('terre'), 0)
    + teil('M40 286C36 250 80 244 130 246H520C580 244 606 256 600 290C606 350 590 372 520 370H120C56 372 36 346 40 286Z', 'jaune', 34, 5)
    + teil('M210 316C196 232 270 176 372 176C478 176 548 236 544 296C542 326 520 332 480 332H250Q214 334 210 316Z', 'gris', 44, 5)
    + rRolle('M396 188Q404 212 396 238M438 194Q450 218 444 246M480 212Q494 236 490 262', 13, 'gris2', 1)
    + rRolle('M528 306C520 344 440 348 372 338', 30, 'gris', 4) + rRolle('M386 340L372 338', 28, 'gris2', 0)
    + teil('M196 318Q198 298 222 298H256Q280 300 280 320Q278 336 258 336H216Q196 336 196 318Z', 'blanc', 12, 3) + teil('M286 318Q288 298 312 298H342Q366 300 366 320Q364 336 346 336H306Q286 336 286 318Z', 'blanc', 12, 3)
    + group(katze(), 'translate(272 196) scale(1.75)')

  /** Geschlossenes Mäppchen, Mitte bei 0/0, 208 × 100. Beide sehen gleich aus, das ist der Kern der Geschichte */
  const REISS = (y, von, bis) => knete(block(von, y - 8, bis - von, 16, 7, 'jaune') + luft(von - 12, y - 20, bis - von + 24, 40))
    + `<path d="M${von + 10} ${y}H${bis - 10}" stroke="#8a5a14" stroke-width="7" stroke-dasharray="3 4.2" opacity=".55"/><path d="M${von + 10} ${y}H${bis - 10}" stroke="#8a5a14" stroke-width="1.6" opacity=".7"/>`
  const trousse = () => knete(form('M-96 -26Q-96 -50 -70 -50H70Q96 -50 96 -26L104 24Q106 50 80 50H-80Q-106 50 -104 24Z', 'bleu') + luft(-125, -66, 250, 136), 'gross')
    + REISS(-25, -88, 88) + `<path d="M-88 34Q0 42 88 34" fill="none" stroke="#2f4a86" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round" opacity=".75"/>`
    + knete(rund(72, -25, 8, 8, 'jaune') + weich([[67, -20], [78, -20], [81, 8], [65, 8]], 5, 'jaune', 0.4) + luft(50, -44, 46, 64)) + oval(73, 2, 2.6, 2.8, '#8a5a14', 0, 'opacity=".6"') + glanz(-50, 2, 34, 11, -6, 0.45)
  const holz = (y) => knete(block(-20, y, 680, 420 - y, 9, 'kork'), 'gross') + `<path d="M0 ${y + 30}Q180 ${y + 22} 330 ${y + 32}T640 ${y + 28}M0 ${y + 70}Q200 ${y + 80} 360 ${y + 68}T640 ${y + 74}M0 ${y + 112}Q160 ${y + 104} 320 ${y + 114}T640 ${y + 110}" fill="none" stroke="#9c6231" stroke-width="2.4" opacity=".35"/>`

  { // Klassenraum: Tafel, Schultasche und das geschlossene Mäppchen
    neu()
    let s = rect(-8, -8, 656, 290, ton('mur'), 0) + knete(block(-12, 232, 664, 15, 5, 'creme') + luft(-12, 220, 664, 40))
    s += knete(block(160, 34, 320, 166, 9, 'terre') + luft(140, 20, 360, 200), 'vorn') + rect(172, 46, 296, 142, '#2f6b52', 0, 'rx="6"') + path('M172 52q0 -6 6 -6h284q6 0 6 6v10h-296Z', '#123a2c', 0, 'opacity=".4"')
    s += kreide(320, 124, 38, 'Bonjour !') + `<path d="M232 142Q320 134 408 142" fill="none" stroke="#f3d27a" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>`
    s += knete(block(200, 196, 240, 10, 4, 'kork') + luft(190, 186, 260, 34)) + knete(block(228, 189, 24, 7, 3, 'blanc') + block(260, 189, 17, 7, 3, 'jaune') + block(372, 185, 36, 11, 4, 'marine'), 'fein')
    s += fenster(38, 70, 78, 122, { lw: 0.1 }) + knete(block(518, 60, 96, 124, 6, 'blanc') + luft(500, 46, 132, 160)) + path('M534 84h64M534 98h64M534 112h46', 'none', 0, 'stroke="#6d7f9a" stroke-width="4" stroke-linecap="round"') + knete(block(534, 126, 20, 42, 3, 'bleu') + block(556, 126, 20, 42, 3, 'blanc') + block(578, 126, 20, 42, 3, 'rouge'), 'fein')
    s += holz(266) + bodenSchatten('M136 308h122l24 8q-70 14 -150 2Z', 0.5) + bodenSchatten('M236 322h188l22 8q-100 15 -212 2Z', 0.5)
    // Tasche hinten links, offen
    s += knete(`<path d="M166 170Q168 140 194 140Q220 140 222 170" fill="none" stroke="${ton('terre2')}" stroke-width="10" stroke-linecap="round"/>` + luft(140, 120, 110, 70)) + knete(block(134, 162, 122, 152, 28, 'terre') + luft(114, 146, 162, 190), 'gross') + knete(block(150, 172, 90, 18, 8, 'nacht'), 'flach') + knete(block(150, 236, 90, 60, 13, 'terre2') + luft(140, 226, 112, 84)) + knete(block(184, 230, 22, 18, 5, 'jaune'), 'fein')
    s += group(trousse(), 'translate(340 278) scale(.93)')
    ort('c2-classe', '', s)
  }
  { // Offenes Mäppchen von Inès: grüner Stift, Fischradiergummi, Katzenfoto
    neu()
    let s = holz(-30) + bodenSchatten('M196 316h250l26 10q-140 18 -290 2Z', 0.55)
    s += knete(form('M206 226C214 196 428 196 436 226C430 252 212 252 206 226Z', 'nacht'), 'flach')
    // Foto
    s += group(knete(block(-45, -54, 90, 112, 3, 'blanc') + luft(-62, -70, 130, 148), 'vorn') + `<svg x="-38" y="-47" width="76" height="76" viewBox="72 0 400 400">${katzenbild()}</svg>`, 'translate(256 154) rotate(-9)')
    // Stift
    s += group(knete(block(-8, -78, 16, 170, 5, 'vert') + luft(-30, -98, 60, 210)) + knete(block(-9.5, -92, 19, 38, 7, 'feuille') + luft(-30, -110, 60, 70)) + knete(block(6, -84, 5, 38, 2.4, 'jaune'), 'fein') + glanz(-3, 4, 3, 44, 0, 0.7), 'translate(331 176) rotate(7)')
    // Fisch, schaut nach oben rechts
    s += group(teil('M-30 2C-48 -20 -60 -22 -62 -14Q-56 2 -62 18C-60 26 -48 22 -30 2Z', 'rose', 9, 2) + teil('M-4 -24Q10 -42 24 -36Q20 -26 22 -20Z', 'rose', 7) + teil('M-38 2C-24 -32 30 -36 46 0C32 34 -22 32 -38 2Z', 'rose', 17, 3) + rRolle('M12 -20Q4 0 12 20M-6 -10Q-11 0 -6 10M-18 -7Q-22 1 -18 9', 3.2, 'rouge', 0.3) + oval(27, -7, 6.5, 6.8, '#fffaf2', 0) + oval(28.5, -6.6, 3.4, 3.8, '#21141c', 0) + oval(27, -8.6, 1.2, 1.3, '#fff', 0) + rRolle('M34 9Q38 8 41 5', 2.4, 'rouge', 0), 'translate(391 176) rotate(-58) scale(1.02)')
    // Vordere Tasche mit offenem Reißverschluss
    s += knete(form('M204 228C230 250 410 250 438 228L450 296Q452 326 424 326H218Q190 326 192 296Z', 'bleu') + luft(170, 200, 302, 150), 'gross')
    s += knete(`<path d="M206 229C232 250 410 250 436 229" fill="none" stroke="${ton('jaune')}" stroke-width="13" stroke-linecap="round"/>` + luft(180, 206, 282, 60)) + '<path d="M210 231C236 250 406 250 432 231" fill="none" stroke="#8a5a14" stroke-width="6" stroke-dasharray="3 4.2" opacity=".55"/>'
    s += knete(rund(437, 229, 8, 8, 'jaune') + weich([[434, 233], [445, 231], [455, 258], [439, 261]], 5, 'jaune', 0.4) + luft(416, 208, 56, 68)) + '<path d="M208 308Q320 318 434 308" fill="none" stroke="#2f4a86" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round" opacity=".75"/>' + glanz(262, 280, 44, 14, -5, 0.45)
    ort('c2-trousse-ines', '', s)
  }
  { // Foto von Pistou
    neu()
    ort('c2-photo', '', katzenbild())
  }
  const gruen = 'vert' // das Auto von Camilles Mutter
  { // Straße vor dem Collège, Auto von hinten, Kofferraum zu
    neu()
    let s = knete(block(-16, 52, 672, 222, 8, 'mur'), 'gross') + ziegel(-14, 47, 668, 3)
    for (const x of [44, 140, 448, 544]) s += fenster(x, 118, 48, 80, { lw: 19 })
    s += knete(block(206, 72, 228, 46, 11, 'blanc') + luft(190, 58, 260, 76), 'vorn') + knete(text(320, 106, 32, 'COLLÈGE', ton('marine'), 'textLength="180" lengthAdjust="spacing"'), 'fein')
    s += knete(block(-14, 258, 668, 18, 5, 'creme') + luft(-14, 246, 668, 46)) + knete(block(-14, 274, 668, 60, 5, 'beton'), 'flach') + knete(block(-14, 296, 668, 130, 5, 'asphalt'), 'flach') + knete(block(-14, 288, 668, 13, 5, 'creme') + luft(-14, 276, 668, 40))
    s += knete([20, 490].map((x) => block(x, 366, 130, 9, 4, 'blanc')).join(''), 'fein')
    s += bodenSchatten('M196 328h254l34 8q-150 22 -300 2Z', 0.75)
    s += knete(block(206, 286, 38, 52, 12, 'nacht') + block(396, 286, 38, 52, 12, 'nacht'))
    // Dach mit Heckscheibe, Karosserie, Klappe
    s += knete(form('M226 232Q234 168 254 156Q320 142 386 156Q406 168 414 232Z', gruen) + luft(206, 136, 228, 110), 'gross')
    s += knete(form('M246 220Q250 180 264 172Q320 163 376 172Q390 180 394 220Z', 'nacht'), 'fein') + form('M252 216Q255 184 268 177Q320 169 372 177Q385 184 388 216Z', 'verre') + path('M268 177Q290 172 312 171L284 216H252Q255 184 268 177Z', '#e9ecf8', 0, 'opacity=".24"')
    s += knete(form('M194 256Q194 226 224 224H416Q446 226 446 256V296Q446 312 430 312H210Q194 312 194 296Z', gruen) + luft(174, 204, 292, 130), 'gross')
    s += '<path d="M236 228Q234 284 248 286H392Q406 284 404 228" fill="none" stroke="#1f5238" stroke-width="3" stroke-linecap="round" opacity=".7"/>' + glanz(290, 238, 56, 7, -2, 0.7)
    s += knete(block(200, 240, 29, 34, 10, 'rouge') + block(411, 240, 29, 34, 10, 'rouge')) + glanz(210, 249, 7, 6, -20, 0.9) + glanz(421, 249, 7, 6, -20, 0.9)
    s += knete(block(284, 258, 72, 18, 4, 'blanc')) + rect(286, 260, 8, 14, '#34498a', 0, 'rx="2"') + rect(346, 260, 8, 14, '#34498a', 0, 'rx="2"') + path('M301 267h10M316 267h10M331 267h8', 'none', 0, 'stroke="#3d3a46" stroke-width="5" stroke-linecap="round"') + knete(block(302, 242, 36, 8, 3.5, 'metall'), 'fein')
    s += knete(block(186, 296, 268, 22, 10, 'metall') + luft(166, 280, 308, 56), 'vorn') + glanz(280, 302, 80, 4, 0, 0.8)
    ort('c2-voiture', rect(0, 0, 640, 60, 'url(#c)', 0), s, HIMMEL)
  }
  /** Offener Kofferraum. gefunden: Decke zur Seite geschoben, darunter das Mäppchen */
  const coffre = (gefunden) => {
    neu()
    let s = rect(-8, -8, 656, 350, ton('mur'), 0) + knete(block(-14, 318, 668, 110, 5, 'asphalt'), 'flach') + bodenSchatten('M110 372h420l40 10q-240 24 -500 2Z', 0.8)
    s += knete(block(128, 320, 60, 66, 16, 'nacht') + block(452, 320, 60, 66, 16, 'nacht'))
    // Karosserie mit Öffnung, hochgeklappte Heckklappe
    s += knete(form('M112 190Q116 118 160 108H480Q524 118 528 190V316Q528 344 500 344H140Q112 344 112 316Z', gruen) + luft(90, 90, 460, 276), 'gross')
    s += knete(form('M158 24Q160 8 180 6Q320 -6 460 6Q480 8 482 24L496 92Q498 108 480 108H160Q142 108 144 92Z', gruen) + luft(124, -14, 392, 140), 'gross')
    s += knete(form('M184 26Q320 12 456 26L464 74Q320 64 176 74Z', 'nacht'), 'fein') + form('M191 32Q320 19 449 32L456 68Q320 58 184 68Z', 'verre') + path('M191 32Q240 27 290 25L262 62Q220 64 184 68Z', '#e9ecf8', 0, 'opacity=".24"')
    s += knete(block(284, 84, 72, 14, 6, 'metall'), 'fein')
    s += rRolle('M170 110L176 152M470 110L464 152', 7, 'metall', 2)
    s += path('M168 140Q168 124 186 124H454Q472 124 472 140V266Q472 284 454 284H186Q168 284 168 266Z', '#3b3346', 0) + path('M190 140H450V224H190Z', '#564a5e', 0, 'opacity=".8"') + path('M168 284L192 222H448L472 284Z', '#7d6f7c', 0) + `<path d="M168 140Q168 124 186 124H454Q472 124 472 140V158H168Z" fill="url(#saum-unten)" opacity=".5"/>`
    // Sporttasche
    s += bodenSchatten('M186 262h92l10 6q-50 10 -106 2Z', 0.8)
    s += knete(`<path d="M208 206Q212 174 232 174Q252 174 256 206" fill="none" stroke="${ton('jaune')}" stroke-width="8" stroke-linecap="round"/>` + luft(186, 158, 92, 64)) + knete(block(180, 198, 100, 68, 22, 'rouge') + luft(164, 184, 134, 100), 'vorn') + knete(block(192, 208, 76, 8, 4, 'blanc'), 'fein') + knete(block(206, 230, 48, 25, 7, 'terre2'), 'fein') + glanz(206, 224, 12, 7, -20, 0.5)
    // Wasserflasche
    s += bodenSchatten('M418 262h32l10 5q-22 8 -48 1Z', 0.8) + knete(block(420, 190, 32, 76, 10, 'eau') + luft(404, 160, 64, 120)) + knete(block(426, 172, 20, 20, 5, 'eau'), 'fein') + knete(block(424, 162, 24, 14, 5, 'marine'), 'fein') + knete(block(418.5, 214, 35, 26, 3, 'blanc'), 'fein') + path('M436 219q7 9 0 15q-7 -6 0 -15Z', '#4f70b3', 0) + glanz(427, 204, 3.5, 16, 0, 0.9)
    // Karierte Wolldecke mit Fransen: deckt das Mäppchen zu oder liegt zusammengeschoben dahinter
    const decke = (umriss, saumlinie, laengs, quer, falten) => {
      const fransen = Array.from({ length: 17 }, (_, i) => `M${n(saumlinie[0] + (i * (saumlinie[1] - saumlinie[0])) / 16)} ${n(saumlinie[2] + (i % 2) * 2)}v9`).join('')
      return rRolle(fransen, 3.6, 'creme', 0.8) + knete(form(umriss, 'laine') + luft(246, 156, 188, 136), 'vorn') + `<clipPath id="decke"><path d="${umriss}"/></clipPath><g clip-path="url(#decke)" fill="none"><g stroke="#f6dfae" stroke-width="9" opacity=".75"><path d="${laengs}"/><path d="${quer}"/></g><g stroke="#24356b" stroke-width="2.6" opacity=".7"><path d="${laengs}" transform="translate(9 0)"/><path d="${quer}" transform="translate(0 8)"/></g><path d="${falten}" stroke="#3a1830" stroke-width="7" stroke-linecap="round" opacity=".16"/><path d="${falten}" transform="translate(-5 -1)" stroke="#fff3dc" stroke-width="3.5" stroke-linecap="round" opacity=".3"/></g>`
    }
    if (!gefunden) {
      s += bodenSchatten('M262 270h154l10 6q-80 12 -172 2Z', 0.85)
      s += decke('M262 262C262 240 270 222 286 216Q298 206 318 210Q340 200 362 209Q384 206 394 218C408 226 414 244 415 262Q404 270 392 263Q378 271 364 264Q350 272 336 264Q322 271 308 264Q294 271 282 263Q272 269 262 262Z', [268, 410, 264],
        'M300 200Q284 234 282 280M340 196Q336 236 338 280M380 200Q390 236 392 280', 'M256 234Q340 216 422 234M256 254Q340 240 422 254', 'M318 214Q308 236 312 260M362 212Q372 236 366 260')
    } else {
      s += decke('M274 218C270 196 284 182 304 184Q318 168 342 176Q366 166 382 180C404 180 414 198 410 220Q398 230 384 222Q366 230 348 223Q330 230 312 223Q290 230 274 218Z', [280, 406, 224],
        'M306 166Q296 200 300 240M342 164Q336 200 342 240M380 166Q390 200 384 240', 'M262 198Q340 182 422 198M262 216Q340 204 422 216', 'M322 180Q310 200 318 220M360 178Q374 200 364 220')
      s += bodenSchatten('M280 276h126l12 6q-70 12 -148 1Z', 0.9) + group(trousse(), 'translate(344 245) scale(.66)')
    }
    // Ladekante, Leuchten, Stoßstange
    s += knete(block(150, 278, 340, 19, 8, gruen) + luft(130, 262, 380, 52), 'vorn')
    s += knete(block(122, 194, 34, 78, 13, 'rouge') + block(484, 194, 34, 78, 13, 'rouge')) + glanz(134, 212, 8, 13, -10, 0.9) + glanz(496, 212, 8, 13, -10, 0.9)
    s += knete(block(100, 314, 440, 32, 14, 'metall') + luft(80, 296, 480, 70), 'vorn') + glanz(250, 322, 130, 5, 0, 0.8) + knete(block(274, 317, 92, 24, 5, 'blanc')) + rect(277, 320, 10, 18, '#34498a', 0, 'rx="2"') + rect(353, 320, 10, 18, '#34498a', 0, 'rx="2"') + path('M297 329h12M315 329h12M333 329h10', 'none', 0, 'stroke="#3d3a46" stroke-width="6" stroke-linecap="round"')
    ort(gefunden ? 'c2-coffre-trousse' : 'c2-coffre', '', s)
  }
  coffre(false)
  coffre(true)
  { // Mäppchen von Inès mit Katzenaufkleber
    neu()
    let s = holz(-30) + bodenSchatten('M214 262h214l26 10q-120 18 -254 2Z', 0.55) + group(trousse(), 'translate(320 205) scale(1.12)')
    s += group(knete(oval(0, -6, 43, 43, ton('blanc'), 0) + luft(-60, -66, 120, 120), 'fein') + group(katze(), 'scale(.58)'), 'translate(304 225) rotate(-7)')
    ort('c2-autocollant', '', s)
  }

  /** Porträts wie Camille und Inès */
  const portraet = (name, hinten, figur, lage = 'translate(-70 5) scale(1.95)') => {
    const s = hinten + group(figur, lage)
    save(name, [0, 0, 320, 320], s, hofDefs(s) + FIGUR + gradient('p', [[0, '#7cc3e2'], [1, '#e9eedd']]))
  }
  const schultern = (farbe) => teil('M146 124Q162 126 168 146C176 172 178 200 178 230H146Z', farbe, 14) + teil('M90 124Q74 126 68 146C60 172 58 200 58 230H90Z', farbe, 14)
  { // Camilles Mutter: Locken hochgebunden, gelbes Tuch
    neu()
    const locke = (x, y, r, q = r) => oval(x + 1.1, y + 2, r, q, '#160c20', 0, 'opacity=".34"') + rRund(x, y, r, q, 'haar1', 0.42)
    let f = ''
    for (const l of [[98, 12, 15], [138, 12, 15], [118, 4, 18, 15], [108, 20, 15], [130, 20, 15]]) f += locke(...l)
    f += teil('M80 80C74 34 98 24 118 24C138 24 162 34 156 80Z', 'haar1', 18) + schultern('vert')
    f += teil('M84 124Q96 116 108 116H130Q142 116 154 124L158 230H80Z', 'vert', 16) + teil('M106 98H132V116L119 140L106 116Z', 'haut1', 10) + path('M106 106Q119 122 132 106V100H106Z', '#5d2630', 0, 'opacity=".24"')
    f += teil('M106 110Q93 116 91 128L110 148L119 138Z', 'feuille', 7, 2) + teil('M132 110Q145 116 147 128L128 148L119 138Z', 'feuille', 7, 2) + rRund(119, 162, 2.8, 2.8, 'jaune', 0.7)
    for (const x of [83, 153]) f += rRund(x, 91, 5, 7, 'haut1', 0.3) + `<circle cx="${x}" cy="106" r="7" fill="none" stroke="#8a5a14" stroke-width="3.4" opacity=".5"/><circle cx="${x - 0.4}" cy="105.4" r="7" fill="none" stroke="${TON.jaune[0]}" stroke-width="2.6"/>`
    f += gesicht('haut1', 'haar1', '#5a3420', true) + '<path d="M99 92Q95 98 98 104M137 92Q141 98 138 104" fill="none" stroke="#6b3524" stroke-width="1.3" stroke-linecap="round" opacity=".3"/>'
    f += teil('M82 68C80 38 98 28 118 28C138 28 156 38 154 68C146 52 134 47 118 47C102 47 90 52 82 68Z', 'haar1', 12, 1) + teil('M80 54C88 32 102 25 118 25C134 25 148 32 156 54L151 61C143 45 132 39 118 39C104 39 93 45 85 61Z', 'jaune', 8, 1.5) + rRolle('M100 37Q104 33 108 32M128 32Q134 33 138 37', 2.6, 'orange', 0.3)
    figurMutter = f
    portraet('portrait-mere', rect(0, 0, 320, 320, 'url(#p)', 0) + `<circle cx="262" cy="56" r="96" fill="url(#glanz)" opacity=".9"/>` + portraetWolke(50, 70, 0.9) + rBlock(-24, 190, 92, 150, 12, 'mur', { k: 8 }) + rBlock(-30, 178, 106, 18, 7, 'creme', { k: 5, tief: 5 }) + rBlock(262, 190, 92, 150, 12, 'mur', { k: 8 }) + rBlock(254, 178, 106, 18, 7, 'creme', { k: 5, tief: 5 }), f, 'translate(-55 30) scale(1.82)')
  }
  { // M. Blanc: graues Haar, Brille, Schnurrbart, vor der Tafel
    neu()
    let f = teil('M79 78C72 34 92 20 118 20C146 20 164 34 157 78Z', 'gris', 18) + schultern('marine') + shirt('haut2')
    f += teil('M96 124Q98 116 108 116H130Q140 116 142 124V230H96Z', 'blanc', 16) + teil('M107 98H131V114Q119 126 107 114Z', 'haut2', 10) + path('M107 106Q119 122 131 106V100H107Z', '#5d2630', 0, 'opacity=".24"')
    f += teil('M113 125H125L128 134L124 200L119 208L114 200L110 134Z', 'rouge', 7, 1.5) + teil('M106 112L119 125L108 138L96 120Z', 'blanc', 6, 1.5) + teil('M132 112L119 125L130 138L142 120Z', 'blanc', 6, 1.5)
    f += teil('M87 127Q91 118 99 117L114 190V229H80C74 190 76 148 87 127Z', 'marine', 18, 2.5) + teil('M151 127Q147 118 139 117L124 190V229H157C161 190 162 148 151 127Z', 'marine', 18, 2.5)
    for (const x of [83, 153]) f += rRund(x, 82, 5.4, 8, 'haut2', 0.3)
    f += gesicht('haut2', 'gris2', '#3f6ea5', true)
    f += '<path d="M102 52Q118 48 134 52M106 45.5Q118 43 130 45.5" fill="none" stroke="#a5653f" stroke-width="1.5" stroke-linecap="round" opacity=".4"/>'
    f += teil('M80 74C74 38 96 22 120 22C146 22 162 40 156 74Q154 79 151 74C150 60 146 52 139 46C124 52 104 50 94 45C88 52 86 62 85 74Q82 79 80 74Z', 'gris', 14, 1.5)
    f += teil('M118 92.5C110 89 102 92 98 99C106 102 113 101 118 97.5C123 101 130 102 138 99C134 92 126 89 118 92.5Z', 'gris', 6, 1)
    for (const [w, c, o, v] of [[4.2, '#2a1a26', 0.3, 1.2], [3.4, '#34303f', 1, 0], [1, '#8f8a9c', 0.9, -0.7]]) f += `<g transform="translate(${n(v * 0.6)} ${v})" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"><rect x="92.5" y="68" width="23" height="20" rx="8"/><rect x="120.5" y="68" width="23" height="20" rx="8"/><path d="M115.5 76Q118 73.5 120.5 76M92.5 75L84 73M143.5 75L152 73"/></g>`
    portraet('portrait-blanc', rect(0, 0, 320, 320, ton('mur'), 0) + rBlock(-20, 34, 360, 196, 9, 'terre', { k: 6, tief: 4 }) + rect(-8, 48, 336, 168, '#2f6b52', 0) + saum(-8, 48, 336, 16) + kreide(40, 112, 34, 'x²') + kreide(281, 112, 34, '= 9'), f)
  }

  /* ---------- Kapitel 3: Un dîner, trois malentendus ----------
     Gegenstände einzeln auf durchsichtigem Grund, 320 × 200, Mitte bei 160/100. Die Szenen benutzen dieselben Zeichnungen. */
  const ding = (name, s) => save(name, [0, 0, 320, 200], struktur(s), hofDefs(s) + strukturFilter([0, 0, 320, 200]))
  const teller = (rx, ry, rand = 'bleu') => knete(rund(0, 0, rx, ry, 'blanc') + luft(-rx - 14, -ry - 12, 2 * rx + 30, 2 * ry + 30), 'mittel')
    + `<ellipse rx="${n(rx * 0.86)}" ry="${n(ry * 0.85)}" fill="none" stroke="${TON[rand][1]}" stroke-width="${n(rx * 0.05)}" opacity=".8"/>` + oval(0, ry * 0.03, rx * 0.66, ry * 0.64, TON.blanc[2], 0) + oval(rx * 0.015, ry * 0.07, rx * 0.63, ry * 0.6, TON.blanc[1], 0) + glanz(-rx * 0.26, -ry * 0.22, rx * 0.3, ry * 0.16, -8, 0.9)
  /** Besteck liegt waagerecht, Griff rechts, etwa 200 lang */
  const griff = (x, b, farbe) => knete(block(x, -b / 2, 100 - x, b, b / 2, farbe) + luft(x - 14, -24, 130 - x, 48), 'mittel') + glanz(x + (100 - x) / 2, -b * 0.2, (100 - x) * 0.34, b * 0.16, 0, 0.8)
  const gabel = () => knete(form('M-58 -17H-97Q-101 -14 -97 -11H-62V-7H-99Q-103 -4 -99 -1H-62V2H-99Q-103 5 -99 8H-62V11H-97Q-101 14 -97 18H-58C-44 18 -38 7 -24 5H16V-4H-24C-38 -6 -44 -17 -58 -17Z', 'metall') + luft(-118, -30, 150, 62), 'fein') + griff(4, 13, 'metall')
  const loeffel = () => knete(form('M-100 0C-100 -22 -78 -27 -58 -25C-40 -23 -36 -7 -22 -5H16V5H-22C-36 7 -40 23 -58 25C-78 27 -100 22 -100 0Z', 'metall') + luft(-118, -40, 150, 80), 'mittel') + oval(-67, 0, 25, 17, TON.metall[2], 0, 'opacity=".55"') + oval(-65, 2, 23, 15, TON.metall[1], 0) + glanz(-74, -7, 13, 5, -14, 0.9) + griff(4, 12, 'metall')
  const messer = () => knete(form('M14 -13V11H-72C-92 10 -100 2 -102 -7C-90 -12 -80 -13 -66 -13Z', 'metall') + luft(-118, -28, 150, 56), 'mittel') + path('M10 4H-74C-84 4 -92 0 -97 -5', 'none', 0, 'stroke="#fffaf0" stroke-width="3" stroke-linecap="round" opacity=".7"') + griff(8, 22, 'marine') + [34, 78].map((x) => oval(x, 0, 3, 3, TON.metall[0], 0)).join('')
  const brotmesser = () => {
    const zaehne = Array.from({ length: 17 }, () => `q-3.4 6 -6.8 0`).join('')
    return knete(form(`M22 -14V10${zaehne}C-100 10 -116 4 -118 -8Q-117 -14 -108 -14Z`, 'metall') + luft(-134, -30, 176, 60), 'mittel') + glanz(-46, -6, 56, 4, 0, 0.9) + griff(16, 25, 'ziegel') + [40, 80].map((x) => oval(x, 0, 3.4, 3.4, TON.jaune[0], 0)).join('')
  }
  /** Glas mit Wasser, steht auf 0/0, 48 breit und 74 hoch */
  const glas = () => bodenSchatten('M-20 -2h44q18 3 8 7q-28 5 -54 0Z', 0.35) + `<path d="M-24 -72L-18 -6Q-17 1 0 1Q17 1 18 -6L24 -72Z" fill="#cdeef3" opacity=".62"/><path d="M-21.5 -46L-18 -7Q-17 0 0 0Q17 0 18 -7L21.5 -46Q0 -39 -21.5 -46Z" fill="${TON.eau[1]}" opacity=".85"/><ellipse cy="-46" rx="21.5" ry="5" fill="#d9f6f8" opacity=".9"/><ellipse cy="-72" rx="24" ry="6.4" fill="#eefafa" opacity=".55" stroke="#fff" stroke-width="2.6"/><path d="M-24 -72L-18 -6Q-17 1 0 1Q17 1 18 -6L24 -72" fill="none" stroke="#6b9fb4" stroke-width="2.4" opacity=".75"/><path d="M-15 -60L-11.5 -14" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>`
  const apfel = (x, y, r, farbe = 'rouge') => group(knete(form('M0 -24C-12 -34 -34 -28 -34 -2C-34 22 -16 34 0 29C16 34 34 22 34 -2C34 -28 12 -34 0 -24Z', farbe) + luft(-46, -44, 92, 92), 'mittel') + path('M-9 -26Q0 -18 9 -26', 'none', 0, 'stroke="#5d2630" stroke-width="3" stroke-linecap="round" opacity=".45"') + rRolle('M0 -24Q1 -36 7 -41', 4.6, 'haar2', 0.8) + teil('M4 -32Q14 -46 30 -40Q22 -27 4 -32Z', 'feuille', 6, 1) + glanz(-15, -10, 8, 12, 24, 0.85), `translate(${x} ${y}) scale(${r / 34})`)
  /** Ein Streusel: kantiger Teigkrümel. Nicht rund zeichnen, sonst sehen die Streusel wie Nüsse aus (Opas Kuchen ist ohne Haselnüsse) */
  const krume = (x, y, r, i) => {
    const e = Array.from({ length: 6 }, (_, k) => { const w = k * 60 + wackel(18), t = r * (0.95 + wackel(0.3)); return [x + Math.cos((w * Math.PI) / 180) * t, y + Math.sin((w * Math.PI) / 180) * t * 0.78] })
    return oval(x + r * 0.2, y + r * 0.45, r, r * 0.75, '#9a6230', 0, 'opacity=".28"') + teil(weich(e, r * 0.35, 'sable').match(/ d="([^"]+)"/)[1], ['sable', 'sable', 'kork', 'sable', 'jaune'][i % 5], r * 0.7, 0.6)
  }
  /** Streuselkuchen: Mitte der Oberseite bei 0/0. fehlt: Winkelbereich der schon gegessenen Stücke, 90 zeigt nach vorn */
  const kuchen = (rx, ry, h, fehlt) => {
    const p = (w, r = 1, tief = 0) => [Math.cos((w * Math.PI) / 180) * rx * r, Math.sin((w * Math.PI) / 180) * ry * r + tief], xy = (q) => `${n(q[0])} ${n(q[1])}`
    const drin = (x, y) => { if (!fehlt) return true; const w = (Math.atan2(y / ry, x / rx) * 180) / Math.PI; return w < fehlt[0] - 4 || w > fehlt[1] + 4 || Math.hypot(x / rx, y / ry) < 0.06 }
    let s = knete(form(`M${-rx} 0A${rx} ${ry} 0 0 1 ${rx} 0V${h}A${rx} ${ry} 0 0 1 ${-rx} ${h}Z`, 'kork') + luft(-rx - 16, -ry - 14, 2 * rx + 34, 2 * ry + h + 34), 'mittel')
    for (let i = 0; i <= 26; i++) { const w = 4 + (i * 172) / 26, [x, y] = p(w); if (!fehlt || w < fehlt[0] || w > fehlt[1]) s += line(x, y + 3, x, y + h - 2, rx * 0.022, '#8a5a2c', 'opacity=".4"') }
    s += knete(rund(0, 0, rx, ry, 'sable'), 'flach') + oval(0, 0, rx * 0.92, ry * 0.91, '#d99f58', 0)
    // Apfelscheiben im Kreis, darüber Streusel
    for (let i = 0; i < 12; i++) { const w = i * 30 + 12, [x, y] = p(w, 0.7); if (drin(x, y)) s += group(teil(`M${n(-rx * 0.15)} 0Q0 ${n(-rx * 0.14)} ${n(rx * 0.15)} 0Q0 ${n(rx * 0.07)} ${n(-rx * 0.15)} 0Z`, i % 2 ? 'jaune' : 'creme', rx * 0.06, 1), `translate(${n(x)} ${n(y)}) scale(1 ${n((ry / rx) * 1.25)}) rotate(${w + 90})`) }
    const krumen = []
    for (let i = 0; i < 400; i++) { const r = Math.sqrt(Math.abs(wackel(1))) * 0.9, [x, y] = p(wackel(180), r); if (drin(x, y)) krumen.push([x, y, rx * (0.036 + Math.abs(wackel(0.03)))]) }
    krumen.sort((a, b) => a[1] - b[1]).forEach(([x, y, r], i) => { s += krume(x, y, r, i) })
    if (fehlt) {
      const [a, b] = fehlt, A = p(a), B = p(b), At = p(a, 1, h), Bt = p(b, 1, h)
      s += path(`M0 0L${xy(A)}L${xy(At)}A${rx} ${ry} 0 0 1 ${xy(Bt)}L${xy(B)}Z`, TON.blanc[1], 0)
      for (const [E, T, hell] of [[A, At, 0.12], [B, Bt, 0]]) {
        const streifen = (von, bis, f) => path(`M0 ${n(h * von)}L${n(E[0])} ${n(E[1] + h * von)}L${n(E[0])} ${n(E[1] + h * bis)}L0 ${n(h * bis)}Z`, f, 0)
        s += streifen(0, 1, TON.sable[1]) + streifen(0.28, 0.62, TON.jaune[0]) + streifen(0.82, 1, TON.kork[1]) + path(`M0 0L${xy(E)}L${xy(T)}L0 ${h}Z`, '#5d2630', 0, `opacity="${hell}"`)
      }
      s += bodenSchatten(`M0 ${n(h * 0.9)}L${xy(At)}L${xy(Bt)}Z`, 0.22)
    }
    return s
  }
  /** Ein Stück Kuchen, Spitze nach links vorn, etwa 100 breit */
  const stueck = () => {
    let s = bodenSchatten('M-44 36L46 34L56 22L40 44Q0 50 -44 42Z', 0.4)
    s += knete(form('M-52 8L46 12L46 40L-50 34Z', 'sable') + form('M46 12L54 -12V14L46 40Z', 'kork') + luft(-66, -38, 136, 94), 'mittel') + path('M-51.5 15L46 19.5V29.5L-51 24Z', TON.jaune[0], 0) + path('M-50.5 30L46 34.5V40L-50 34.5Z', TON.kork[1], 0)
    s += knete(form('M-54 8Q-54 2 -46 0L30 -24Q42 -27 50 -18Q57 -8 48 10Q46 14 40 13Z', 'sable'), 'fein')
    for (let i = 0; i < 80; i++) { const u = Math.abs(wackel(1)) ** 0.6, v = wackel(1), x = -48 + u * 94, y = 5 - u * 9 + v * (2 + u * 14); s += krume(x, y, 3.6 + Math.abs(wackel(2.4)), i) }
    return s + group(teil('M-15 0Q0 -14 15 0Q0 7 -15 0Z', 'creme', 6, 1), 'translate(14 -6) rotate(-14)')
  }
  /** Platz bei Tisch: Gabel links, Messer rechts, vom Gast aus gesehen. drueben: Der Gast sitzt gegenüber */
  const gedeck = (x, y, rx, drueben) => { const v = drueben ? -1 : 1, w = drueben ? 180 : 0; return group(bodenSchatten('M-96 14h200q20 20 -10 28q-100 16 -190 -4Z', 0.3) + teller(100, 42) + group(gabel(), `translate(${-134 * v} 4) rotate(${84 + w}) scale(.5 .62)`) + group(messer(), `translate(${134 * v} 4) rotate(${96 + w}) scale(.5 .62)`), `translate(${x} ${y}) scale(${n(rx) / 100})`) }
  const tischdecke = (y) => knete(form(`M${-20} ${y}H660V420H-20Z`, 'bleu'), 'gross') + Array.from({ length: 13 }, (_, i) => line(320 + (i - 6) * 46, y + 4, 320 + (i - 6) * 92, 410, 9, '#fffaf0', 'opacity=".16"')).join('') + [0.12, 0.32, 0.6, 0.94].map((t) => line(-20, y + 8 + (400 - y) * t, 660, y + 8 + (400 - y) * t, 5 + 9 * t, '#fffaf0', 'opacity=".16"')).join('')
  const wand = (bis) => rect(-8, -8, 656, bis + 20, ton('peche'), 0)
  const platte = (rx, ry) => teller(rx, ry, 'terre')

  { // Küche: Herd in der Mitte, Äpfel und Mehl auf der Arbeitsplatte
    neu()
    let s = rect(-8, -8, 656, 200, ton('mur'), 0) + rect(-8, 190, 656, 220, TON.vert[2], 0)
    // Kacheln
    for (let r = 0; r < 3; r++) s += knete(Array.from({ length: 15 }, (_, i) => block(-30 + i * 46 + (r % 2) * 23, 92 + r * 33, 43, 30, 5, (i + r) % 5 === 0 ? 'eau' : 'blanc')).join(''), 'fein')
    s += fenster(52, 22, 66, 86, { lw: 0.1 }) + knete(block(464, 46, 150, 11, 4, 'kork') + luft(450, 32, 180, 46))
    for (const [x, f, h] of [[484, 'rouge', 30], [520, 'jaune', 24], [556, 'vert', 32]]) s += knete(block(x, 46 - h, 26, h, 6, f) + block(x - 2, 40 - h, 30, 9, 4, 'creme'), 'fein')
    // Dunstabzug
    s += knete(form('M286 -10H354V44L404 84H236L286 44Z', 'metall') + luft(216, -20, 210, 124), 'vorn') + knete(block(228, 78, 184, 13, 5, 'metall') + luft(210, 66, 222, 42))
    // Unterschränke und Arbeitsplatte
    for (const x of [-14, 112, 428, 554]) s += knete(block(x, 206, 122, 168, 7, 'vert') + luft(x - 12, 192, 150, 200)) + knete(block(x + 14, 222, 94, 130, 6, 'feuille'), 'flach') + knete(rund(x < 300 ? x + 100 : x + 22, 284, 6, 6, 'jaune'), 'fein')
    s += knete(block(-16, 372, 672, 44, 4, 'ziegel'), 'flach')
    // Backofen
    s += knete(block(230, 196, 180, 178, 10, 'blanc') + luft(212, 182, 220, 210), 'vorn') + knete(block(240, 205, 160, 30, 7, 'metall'), 'flach')
    for (const x of [258, 284, 356, 382]) s += knete(rund(x, 220, 8.5, 8.5, 'marine'), 'fein') + line(x, 220, x, 213.5, 2.4, '#fffaf0')
    s += knete(block(304, 211, 32, 18, 4, 'nacht'), 'flach') + text(320, 225, 13, '180', '#f9a95e')
    s += knete(block(246, 262, 148, 96, 9, 'nacht') + luft(230, 250, 182, 124)) + `<rect x="256" y="272" width="128" height="76" rx="7" fill="#5a2c24"/><ellipse cx="320" cy="336" rx="62" ry="26" fill="${TON.orange[1]}" opacity=".55" filter="url(#weich)"/>` + line(262, 320, 378, 320, 3, '#cdd7e4', 'opacity=".7"') + path('M256 279q0 -7 7 -7h46l-38 76h-8q-7 0 -7 -7Z', '#e9ecf8', 0, 'opacity=".12"')
    s += knete(block(252, 245, 136, 11, 5.5, 'metall') + luft(236, 234, 170, 36))
    s += knete(block(-16, 184, 672, 17, 5, 'kork') + luft(-16, 170, 672, 48), 'vorn') + knete(block(238, 179, 164, 9, 4, 'nacht') + luft(224, 168, 194, 34))
    // Topf
    s += knete(block(282, 136, 76, 42, 10, 'rouge') + block(268, 146, 16, 9, 4, 'rouge') + block(356, 146, 16, 9, 4, 'rouge') + luft(254, 112, 134, 80), 'vorn') + knete(block(277, 128, 86, 11, 5, 'rouge') + rund(320, 124, 8, 6, 'marine') + luft(262, 110, 118, 42)) + glanz(298, 152, 6, 13, 8, 0.7)
    // Äpfel in der Schale
    s += apfel(176, 138, 17) + apfel(212, 138, 17, 'vert') + apfel(194, 129, 18) + bodenSchatten('M160 184h78l8 5q-40 6 -92 0Z', 0.5) + knete(form('M146 146H242Q240 184 210 184H178Q148 184 146 146Z', 'bleu') + luft(130, 130, 130, 70), 'vorn') + glanz(172, 160, 14, 7, 10, 0.7) + apfel(120, 169, 15)
    // Mehltüte und Eier
    s += bodenSchatten('M424 184h62l10 5q-40 6 -78 0Z', 0.5) + knete(weich([[422, 108], [482, 106], [487, 184], [419, 184]], 8, 'blanc') + luft(404, 90, 100, 112), 'vorn') + knete(block(420, 98, 64, 16, 5, 'creme') + luft(406, 86, 92, 42)) + knete(block(426, 132, 54, 24, 4, 'terre'), 'flach') + text(453, 149, 13, 'FARINE', '#fffaf0', 'textLength="46" lengthAdjust="spacing"')
    s += knete(rund(510, 174, 9, 11, 'abricot') + luft(494, 156, 36, 36)) + knete(rund(530, 176, 9, 10, 'blanc') + luft(514, 160, 36, 34))
    ort('c3-cuisine', '', s)
  }
  { // Gedeckter Tisch mit Kuchen
    neu()
    let s = wand(90) + fenster(296, -14, 52, 82, { lw: 22 }) + knete(block(130, 10, 78, 58, 6, 'kork') + luft(114, -4, 112, 92)) + rect(138, 18, 62, 42, ton('eau'), 0, 'rx="3"') + form('M138 60V46Q156 30 172 44Q186 34 200 48V60Z', 'huegel')
    s += knete(block(434, 16, 70, 54, 6, 'jaune') + luft(418, 2, 104, 88)) + group(apfel(0, 0, 17), 'translate(469 47)') + tischdecke(92)
    for (const x of [196, 444]) s += gedeck(x, 138, 47, true)
    s += group(glas(), 'translate(160 206) scale(.62)') + group(glas(), 'translate(408 206) scale(.62)')
    s += bodenSchatten('M254 222h132l14 8q-80 20 -160 0Z', 0.45) + group(platte(78, 29), 'translate(320 212)') + group(kuchen(64, 23, 22), 'translate(320 187)')
    for (const [x, y, r] of [[198, 316, 66], [442, 316, 66]]) s += gedeck(x, y, r)
    s += group(glas(), 'translate(234 286) scale(.84)') + group(glas(), 'translate(478 286) scale(.84)')
    ort('c3-table', '', s)
  }
  { // Alle essen, nur der eigene Teller vorn ist leer
    neu()
    const person = (f, x, name, k = 0.98) => group(f.replace(/teil(\d+)/g, `${name}$1`), `translate(${n(x - 118 * k)} ${n(150 - 80 * k)}) scale(${k})`)
    let s = wand(240) + knete(block(120, 8, 96, 44, 6, 'kork') + luft(104, -6, 130, 76)) + rect(128, 16, 80, 28, ton('eau'), 0, 'rx="3"') + fenster(446, -30, 60, 92, { lw: 0.1 })
    s += person(camilleOben(true), 200, 'ca') + person(figurInes, 440, 'in') + person(figurMutter, 320, 'me', 1)
    s += tischdecke(226)
    for (const x of [200, 320, 440]) s += group(bodenSchatten('M-40 8h84q12 8 -4 12q-40 6 -78 -2Z', 0.35) + teller(44, 15) + group(stueck(), 'translate(0 -13) scale(.5)') + group(gabel(), 'translate(22 -32) rotate(-58) scale(.28)'), `translate(${x} 248)`)
    s += bodenSchatten('M150 328h116l14 6q-60 16 -142 0Z', 0.45) + group(platte(74, 26), 'translate(204 318)') + group(kuchen(60, 21, 20, [35, 120]), 'translate(204 294)')
    s += gedeck(390, 314, 74)
    ort('c3-assiette-vide', '', s)
  }
  { // Das Stück auf dem eigenen Teller
    neu()
    let s = wand(110) + fenster(292, -22, 60, 92, { lw: 24 }) + tischdecke(110)
    s += bodenSchatten('M206 180h226l18 8q-120 24 -262 0Z', 0.45) + group(platte(118, 38), 'translate(320 168)') + group(kuchen(94, 29, 28, [40, 112]), 'translate(320 130)')
    s += group(glas(), 'translate(466 226) scale(1.05)') + gedeck(320, 286, 122) + group(stueck(), 'translate(322 262) scale(1.32)')
    ort('c3-fin', '', s)
  }
  { // Das Foto für Opa: der Kuchen von oben
    neu()
    let s = holz(-30) + bodenSchatten('M150 300h340l30 12q-190 40 -400 0Z', 0.5) + group(platte(196, 108), 'translate(320 214)') + group(kuchen(158, 82, 34), 'translate(320 180)')
    s += apfel(92, 130, 36) + apfel(556, 300, 34, 'vert') + group(gabel(), 'translate(92 270) rotate(-72) scale(.9)')
    ort('c3-gateau', '', s)
  }

  { // Gegenstände
    const mitte = (s, lage = '') => group(s, `translate(160 100) ${lage}`)
    neu()
    // Sparschäler, dazu ein Streifen Apfelschale
    ding('c3-epluche', group(rRolle('M-26 -46Q-64 -56 -72 -28T-104 6Q-120 24 -98 34', 15, 'rouge', 2) + knete(form('M-30 -56Q-40 -56 -38 -44L-22 -2Q-16 12 -11 18V78Q-11 92 2 92Q15 92 15 78V18Q20 12 26 -2L42 -44Q44 -56 34 -56Q28 -56 26 -50L12 -8Q2 0 -8 -8L-22 -50Q-24 -56 -30 -56Z', 'vert') + luft(-58, -74, 120, 186), 'vorn')
      + knete(block(-36, -62, 76, 19, 6, 'metall') + luft(-50, -76, 104, 48)) + rect(-25, -55.5, 54, 4.6, '#3d3a46', 0, 'rx="2.3" opacity=".75"') + glanz(2, 50, 4.4, 26, 0, 0.7), 'translate(176 94) rotate(24) scale(.95)'))
    ding('c3-couteau', mitte(messer(), 'rotate(-24) scale(1.3)'))
    ding('c3-couteau-pain', mitte(brotmesser(), 'translate(10 0) rotate(-24) scale(1.32)'))
    ding('c3-fourchettes', mitte(gabel(), 'rotate(-24) scale(1.36)'))
    ding('c3-cuillere', mitte(loeffel(), 'rotate(-24) scale(1.36)'))
    ding('c3-petites-cuilleres', mitte(group(loeffel(), 'translate(-6 -32) rotate(-24) scale(.92)') + group(loeffel(), 'translate(10 34) rotate(-24) scale(.92)')))
    ding('c3-assiettes', mitte(teller(128, 72), 'translate(0 4)'))
    ding('c3-verres', mitte(glas(), 'translate(0 86) scale(2.2 2.3)'))
    ding('c3-bols', mitte(bodenSchatten('M-44 70h96l18 8q-60 12 -130 0Z', 0.35) + knete(form('M-34 60H34L38 78H-38Z', 'bleu') + luft(-60, 40, 122, 60), 'mittel') + knete(form('M-92 -32Q-88 44 -42 66H42Q88 44 92 -32Z', 'bleu') + luft(-110, -60, 222, 148), 'vorn') + knete(rund(0, -32, 92, 25, 'blanc') + luft(-110, -70, 222, 76)) + oval(0, -29, 80, 18, TON.blanc[2], 0) + oval(3, -25, 72, 13, TON.blanc[1], 0) + path('M-84 6Q0 36 84 6', 'none', 0, 'stroke="#fffaf0" stroke-width="7" stroke-linecap="round" opacity=".8"') + glanz(-52, 8, 12, 20, 22, 0.5), 'translate(0 -10)'))
    // Küchenwaage mit Schale, die Anzeige zeigt Gramm
    ding('c3-balance', mitte(bodenSchatten('M-70 82h150l14 6q-80 14 -172 0Z', 0.35) + knete(weich([[-62, 16], [62, 16], [80, 84], [-80, 84]], 14, 'terre') + luft(-98, 2, 200, 104), 'vorn') + knete(block(-14, 0, 28, 20, 5, 'metall') + luft(-28, -12, 56, 46)) + knete(form('M-94 -56H94Q86 2 44 6H-44Q-86 2 -94 -56Z', 'blanc') + luft(-112, -74, 226, 98), 'vorn') + knete(rund(0, -56, 94, 17, 'blanc') + luft(-112, -84, 226, 56)) + oval(0, -53, 82, 11, TON.blanc[2], 0) + glanz(-50, -24, 16, 12, 24, 0.8)
      + knete(block(-45, 34, 90, 34, 7, 'nacht') + luft(-60, 22, 120, 62)) + text(0, 60, 25, '300 g', '#a9e6c0')))
    // Ofenhandschuh: gesteppt, mit Daumen und Aufhänger
    const hand = 'M-40 54L-44 -20C-46 -74 -24 -92 2 -92C30 -92 46 -72 45 -32Q62 -46 74 -36Q84 -26 74 -10L44 36V54Z'
    ding('c3-gant', mitte(rRolle('M44 66Q66 62 62 78Q56 88 42 80', 5, 'creme', 1) + knete(form(hand, 'rouge') + luft(-62, -110, 158, 184), 'gross') + `<clipPath id="hand"><path d="${hand}"/></clipPath><g clip-path="url(#hand)" fill="none" stroke="#7c1f1a" stroke-width="2.2" stroke-dasharray="6 4" opacity=".55"><path d="M-90 -50L60 100M-90 -90L90 90M-60 -100L100 60M-20 -100L110 30M90 -90L-60 60M60 -110L-70 20M100 -50L-30 80"/></g>` + knete(block(-50, 48, 104, 32, 9, 'creme') + luft(-66, 34, 138, 60), 'vorn') + glanz(-18, -52, 10, 20, 12, 0.5), 'translate(-10 4) rotate(8)'))
    // Skihandschuh mit fünf Fingern
    ding('c3-gant-ski', mitte(knete([[-33, -50, 20, 66, -10], [-11, -68, 21, 80, -3], [12, -66, 21, 78, 4], [34, -48, 19, 62, 12]].map(([x, y, b, h, w]) => group(block(-b / 2, 0, b, h, 9, 'marine'), `translate(${x} ${y}) rotate(${w})`)).join('') + luft(-64, -90, 130, 110), 'vorn') + group(knete(block(-11, -44, 22, 62, 10, 'marine') + luft(-26, -58, 54, 90), 'vorn'), 'translate(54 26) rotate(48)') + knete(block(-44, -14, 88, 66, 18, 'marine') + luft(-60, -30, 122, 98), 'vorn')
      + knete(block(-50, 46, 100, 34, 11, 'jaune') + luft(-66, 32, 134, 62), 'vorn') + knete(block(-38, 36, 76, 10, 4, 'rouge'), 'fein') + '<path d="M-4 -6V26M-18 2L10 18M-18 18L10 2" stroke="#eefafa" stroke-width="4.4" stroke-linecap="round"/><path d="M-9 -3l5 5l5 -5M-9 23l5 -5l5 5" fill="none" stroke="#eefafa" stroke-width="3" stroke-linecap="round"/>', 'translate(-4 4) rotate(-6)'))
    // Briefumschlag
    ding('c3-enveloppe', mitte(knete(block(-104, -64, 208, 132, 8, 'blanc') + luft(-122, -80, 246, 168), 'vorn') + `<path d="M-99 64L-18 4M99 64L18 4" stroke="${TON.blanc[2]}" stroke-width="4" stroke-linecap="round"/>` + knete(form('M-104 -56Q-104 -64 -94 -64H94Q104 -64 104 -56L10 16Q0 24 -10 16Z', 'creme') + luft(-122, -80, 246, 120), 'mittel') + knete(rund(0, 14, 17, 17, 'rouge') + luft(-28, -14, 58, 58), 'fein') + path('M0 22C-12 14 -9 4 0 9C9 4 12 14 0 22Z', '#fde0d6', 0), 'rotate(-6) scale(1.1)'))
    // Gefaltete Wolldecke
    const lage = (y, h, f) => { const d = `M-96 ${y + 10}Q-98 ${y} -84 ${y}H92Q106 ${y} 106 ${y + h / 2}T92 ${y + h}H-84Q-98 ${y + h} -96 ${y + h - 10}Z`; return knete(form(d, f) + luft(-116, y - 16, 242, h + 34), 'vorn') + `<clipPath id="lage${y + 99}"><path d="${d}"/></clipPath><g clip-path="url(#lage${y + 99})">` + [-70, -22, 26, 74].map((x) => line(x, y, x, y + h, 11, '#f6dfae', 'opacity=".75"') + line(x + 11, y, x + 11, y + h, 3, '#24356b', 'opacity=".65"')).join('') + line(-110, y + h * 0.5, 120, y + h * 0.5, 7, '#f6dfae', 'opacity=".5"') + '</g>' }
    ding('c3-couverture', mitte(bodenSchatten('M-96 72h196l16 8q-110 14 -226 0Z', 0.35) + rRolle(Array.from({ length: 8 }, (_, i) => `M-94 ${-50 + i * 17}h-13`).join(''), 5, 'creme', 1) + lage(34, 44, 'laine') + lage(-10, 46, 'laine') + lage(-54, 46, 'laine'), 'translate(0 -10)'))
  }
  { // Opa: weißer Bart, runde Brille, Schiebermütze
    neu()
    let f = teil('M80 92C72 60 82 44 118 44C154 44 164 60 156 92Z', 'blanc', 14) + schultern('laine') + teil('M84 126Q96 116 108 116H130Q142 116 154 126L158 230H80Z', 'laine', 18) + teil('M105 98H133V120Q119 130 105 120Z', 'haut2', 10)
    f += teil('M98 116Q119 132 140 116L146 126Q119 148 92 126Z', 'creme', 8, 2) + rRolle('M119 150V226', 3, 'laine', 1) + [160, 184, 208].map((y) => rRund(119, y, 3.6, 3.6, 'jaune', 0.7)).join('')
    for (const x of [82, 154]) f += rRund(x, 83, 6, 9, 'haut2', 0.3)
    f += gesicht('haut2', 'gris', '#4a7a9c', true)
    f += teil('M82 78C80 112 96 136 118 137C140 136 156 112 154 78C151 92 146 97 137 95C130 91 124 90 118 93C112 90 106 91 99 95C90 97 85 92 82 78Z', 'blanc', 14, 2)
    f += '<path d="M106 99Q118 104 130 99Q128 110 118 110Q108 110 106 99Z" fill="#7c2730"/><path d="M110 107Q118 103 126 107Q122 110 118 110Q114 110 110 107Z" fill="#e8716a"/>' + teil('M118 92C110 87 99 90 93 99C102 104 112 103 118 98C124 103 134 104 143 99C137 90 126 87 118 92Z', 'blanc', 7, 1)
    for (const [w, c, o, v] of [[4.2, '#2a1a26', 0.28, 1.2], [3.2, '#8a5a14', 1, 0], [1, '#fcd86c', 0.9, -0.7]]) f += `<g transform="translate(${n(v * 0.6)} ${v})" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"><circle cx="105" cy="78.5" r="12"/><circle cx="131.5" cy="78.5" r="12"/><path d="M117 77Q118.3 74.5 119.6 77M93 77L83 75M143.5 77L153 75"/></g>`
    f += teil('M76 58C70 30 94 12 122 13C150 14 166 32 160 56C152 48 138 45 118 45C98 45 84 50 76 58Z', 'jean', 18, 2) + teil('M78 60C84 44 102 41 120 41C138 41 154 46 159 58C146 54 134 53 119 53C103 53 90 55 78 60Z', 'marine', 8, 2.5) + rRund(120, 13, 5, 3.6, 'marine', 0.6)
    portraet('portrait-opa', rect(0, 0, 320, 320, 'url(#p)', 0) + `<circle cx="56" cy="50" r="90" fill="url(#glanz)" opacity=".9"/>` + portraetWolke(272, 66, 0.9) + rRund(16, 210, 70, 62, 'laub3') + rRund(306, 214, 72, 66, 'laub3') + rBlock(-20, 236, 360, 100, 8, 'huegel', { k: 8 }) + apfel(38, 190, 13) + apfel(290, 186, 13) + apfel(16, 222, 13) + apfel(312, 226, 13), f, 'translate(-64 8) scale(1.9)')
  }
}

/* ========== 13. Symbol im Browser-Tab ========== */
{ // Torbogen wie an den Ausgängen, dahinter Himmel, Sonne und Meer. Nur Verläufe, damit es auch winzig klar bleibt
  knetSeed = 7; teilNr = 0
  const bogen = 'M21 66V34a11 11 0 0 1 22 0V66Z'
  let s = `<clipPath id="kachel"><rect x="2" y="2" width="60" height="60" rx="14"/></clipPath><g clip-path="url(#kachel)">` + rect(2, 2, 60, 60, 'url(#c)', 0) + glanz(16, 12, 20, 12, 0, 0.8)
  s += teil('M9 66V34C9 4 55 4 55 34V66Z', 'terre', 9, 2) + `<path d="${bogen}" fill="#9fdcf0"/>` + rRund(32, 38, 5.6, 5.6, 'jaune', 0.8) + `<clipPath id="bogen"><path d="${bogen}"/></clipPath><g clip-path="url(#bogen)">` + rect(20, 45, 24, 22, ton('bleu'), 0) + '</g>'
  s += `<path d="M21 62V34a11 11 0 0 1 22 0V62" fill="none" stroke="${TON.creme[2]}" stroke-width="5"/><path d="M20.6 62V33.6a11 11 0 0 1 22 0V62" fill="none" stroke="${TON.creme[0]}" stroke-width="3.4"/></g>`
  save('icone', [0, 0, 64, 64], s, gradient('c', [[0, '#5fb6da'], [1, '#b5dfe9']]) + hofDefs(s))
}

console.log('Bilder gezeichnet')
