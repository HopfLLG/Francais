// Macht aus den Ortsbildern fertige WebP-Dateien (braucht Google Chrome, macOS). Aufruf: npm run grafik
// Grund: Die Licht- und Schatteneffekte dieser SVGs live zu berechnen dauert Sekunden und lässt Tablets hängen.
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ASSETS = fileURLToPath(new URL('../src/assets/', import.meta.url))
/** Breite in Pixeln, Höhe im Verhältnis 8 : 5. Das Katzenfoto, der Kuchen im Chat und die Gegenstände von Kapitel 3 (durchsichtiger Grund) erscheinen nur klein. */
const ORTE = { 'lieu-gymnase': 1920, 'lieu-place': 1920, 'c2-classe': 1920, 'c2-trousse-ines': 1920, 'c2-voiture': 1920, 'c2-coffre': 1920, 'c2-coffre-trousse': 1920, 'c2-autocollant': 1920, 'c2-photo': 640,
  'c3-cuisine': 1920, 'c3-table': 1920, 'c3-assiette-vide': 1920, 'c3-fin': 1920, 'c3-gateau': 1280,
  ...Object.fromEntries(['epluche', 'couteau', 'couteau-pain', 'balance', 'gant', 'gant-ski', 'cuillere', 'enveloppe', 'couverture', 'assiettes', 'verres', 'fourchettes', 'petites-cuilleres', 'bols'].map((x) => [`c3-${x}`, 480])) }
const profile = mkdtempSync(join(tmpdir(), 'orte-'))
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
const gone = new Promise((r) => chrome.once('exit', r))
try {
  let page
  for (let i = 0; !page; i++) {
    if (i > 100) throw new Error('Chrome startet nicht')
    await new Promise((r) => setTimeout(r, 100))
    try {
      const port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]
      page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')
    } catch { /* noch nicht bereit */ }
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  for (const [name, WIDTH] of Object.entries(ORTE)) {
    const HEIGHT = WIDTH * 0.625
    const svg = readFileSync(join(ASSETS, `${name}.svg`)).toString('base64')
    const expression = `(async()=>{const i=new Image();i.src='data:image/svg+xml;base64,${svg}';await i.decode();const c=document.createElement('canvas');c.width=${WIDTH};c.height=${HEIGHT};c.getContext('2d').drawImage(i,0,0,${WIDTH},${HEIGHT});return c.toDataURL('image/webp',.9)})()`
    const answer = new Promise((r) => (ws.onmessage = (e) => r(JSON.parse(e.data))))
    ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
    const url = (await answer).result?.result?.value
    if (!url?.startsWith('data:image/webp')) throw new Error(`${name} ließ sich nicht umwandeln`)
    writeFileSync(join(ASSETS, `${name}.webp`), Buffer.from(url.split(',')[1], 'base64'))
  }
  ws.close()
  console.log('Ortsbilder umgewandelt')
} finally {
  chrome.kill()
  await gone
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
