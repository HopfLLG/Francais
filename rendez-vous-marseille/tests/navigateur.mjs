// Spielt das gebaute Spiel in Chrome durch: Maus, Tastatur, Touch, ohne und mit (nachgestelltem) Supabase.
// Aufruf: npm run test:navigateur [Ordner für Bildschirmfotos]. Berührt nie das echte Supabase-Projekt.
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const tmp = mkdtempSync(join(tmpdir(), 'marseille-'))
const shots = process.argv[2]
if (shots) mkdirSync(shots, { recursive: true })
const jeu = JSON.parse(readFileSync(join(root, 'src/content/jeu.fr.json'), 'utf8'))
let failed = 0, count = 0
const check = (name, ok, info = '') => { count++; if (!ok) failed++; console.log(ok ? 'ok    ' : 'FEHLER', name, ok ? '' : info) }
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
async function until(what, fn, ms = 12000) {
  const end = Date.now() + ms
  for (;;) { const v = await fn(); if (v) return v; if (Date.now() > end) throw new Error('Nicht eingetreten: ' + what); await pause(30) }
}
const listen = (handler) => new Promise((r) => { const s = createServer(handler); s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port })) })

/* Nachgestelltes Supabase */
const cloud = { mode: 'ok', users: 0, rows: new Map(), log: [] }
const supabase = await listen((req, res) => {
  const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' }
  let body = ''
  req.on('data', (d) => (body += d)).on('end', () => {
    const send = (status, data) => { res.writeHead(status, headers); res.end(data === undefined ? '' : JSON.stringify(data)) }
    if (req.method === 'OPTIONS') return send(200)
    cloud.log.push({ method: req.method, url: req.url, body })
    if (req.url.startsWith('/auth/v1/signup')) {
      if (cloud.mode === 'refuse') return send(422, { code: 422, error_code: 'anonymous_provider_disabled', msg: 'Anonymous sign-ins are disabled' })
      const id = `00000000-0000-4000-8000-00000000000${++cloud.users}`
      const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
      const exp = Math.floor(Date.now() / 1000) + 3600
      return send(200, { access_token: `${part({ alg: 'HS256', typ: 'JWT' })}.${part({ sub: id, exp, role: 'authenticated', is_anonymous: true })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r' + id, user: { id, aud: 'authenticated', role: 'authenticated', is_anonymous: true } })
    }
    if (req.url.startsWith('/auth/v1/logout')) return send(204)
    const token = req.headers.authorization?.split('.')[1]
    const user = token && JSON.parse(Buffer.from(token, 'base64url')).sub
    if (!user) return send(401, { message: 'anon' })
    if (req.method === 'POST') {
      const row = JSON.parse(body)
      if (cloud.mode === 'gone') { cloud.mode = 'ok'; return send(409, { code: '23503', message: 'fk' }) }
      if (row.user_id !== user) return send(403, { code: '42501', message: 'rls' })
      cloud.rows.set(user, row); return send(201)
    }
    send(200, cloud.rows.has(user) ? [cloud.rows.get(user)] : [])
  })
})

/* Zwei Fassungen bauen: ohne und mit Supabase-Angaben */
const build = (name, env) => execFileSync('npx', ['vite', 'build', '--logLevel', 'error', '--outDir', join(tmp, name)], { cwd: root, env: { ...process.env, ...env } })
build('sans', { VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' })
build('avec', { VITE_SUPABASE_URL: `http://127.0.0.1:${supabase.port}`, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' })
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg' }
let tonAus = false // true: Der Server liefert keine Aufnahmen
const site = async (name) => {
  const web = await listen((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace('/unter/ordner/', '/')
    if (tonAus && path.endsWith('.mp3')) { res.writeHead(404); return res.end() }
    try { const data = readFileSync(join(tmp, name, path === '/' ? 'index.html' : path)); res.writeHead(200, { 'content-type': types[extname(path)] ?? 'text/html' }); res.end(data) } catch { res.writeHead(404); res.end() }
  })
  return { ...web, url: `http://127.0.0.1:${web.port}/unter/ordner/` }
}
const sans = await site('sans'), avec = await site('avec')

const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${join(tmp, 'profil')}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' })
try {
  const target = await until('Chrome', async () => { try { return (await (await fetch(`http://127.0.0.1:${readFileSync(join(tmp, 'profil/DevToolsActivePort'), 'utf8').split('\n')[0]}/json/list`)).json()).find((t) => t.type === 'page') } catch { return null } })
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  let id = 0; const wait = {}, errors = []
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
    wait[m.id]?.(m)
  }
  const p = (method, params = {}) => new Promise((r, no) => { const n = ++id; const timer = setTimeout(() => no(new Error(`Zeit abgelaufen: ${method} ${JSON.stringify(params).slice(0, 300)}`)), 15000); wait[n] = (m) => (clearTimeout(timer), m.error ? no(new Error(method + ': ' + m.error.message)) : r(m.result)); ws.send(JSON.stringify({ id: n, method, params })) })
  const js = async (expression) => { const r = await p('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description + '\n' + expression); return r.result.value }
  await p('Runtime.enable'); await p('Page.enable')
  // Vergleiche unabhängig von geschützten Leerzeichen
  await p('Page.addScriptToEvaluateOnNewDocument', { source: `window.txt=(e)=>(e?.textContent??'').replaceAll('\\u00a0',' ')` })
  // Nachgestellte Sprachausgabe: stumm, überall gleich. „voix“ steuert, welche Stimmen das Gerät hat.
  const parler = (voix, kaputt = false) => p('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{
    window.dit=[];let t;const voix=${JSON.stringify(voix)};
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>voix,addEventListener(){},cancel(){clearTimeout(t)},
      speak(u){window.dit.push({text:u.text,rate:u.rate,voix:u.voice.name});if(${kaputt}){setTimeout(()=>u.onerror?.({error:'synthesis-failed'}),20);return}setTimeout(()=>u.onstart?.(),5);t=setTimeout(()=>u.onend?.(),60000)}}})})()` })
  const VOIX = [{ name: 'Anna', lang: 'de-DE', localService: true }, { name: 'Flo', lang: 'fr-FR', localService: true }, { name: 'Google français', lang: 'fr-FR', localService: false }, { name: 'Thomas', lang: 'fr_FR', localService: true }]
  await parler(VOIX)
  // Aufnahmen laufen wirklich, aber stumm; „joue“ merkt sich, was wie schnell abgespielt wurde
  await p('Page.addScriptToEvaluateOnNewDocument', { source: `window.joue=[];const spiel=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(/musique/.test(this.src)){window.musique=this;return spiel.call(this)}if(this.src.startsWith('data:'))return spiel.call(this);const e={src:this.src,rate:this.playbackRate,ton:false};window.joue.push(e);this.addEventListener('playing',()=>{e.ton=true});return spiel.call(this)}` })
  let site_ = sans.url, label = ''
  const c = (name, ok, info) => check(`${label}: ${name}`, ok, info)
  const size = (width, height, mobile = false, scale = 1) => Promise.all([p('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile }), p('Emulation.setTouchEmulationEnabled', { enabled: mobile })])
  const motion = (value) => p('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
  const ready = () => until('Hof bereit', () => js(`!!document.querySelector('.champ[data-state=ready],.jeu--recit')`))
  const load = async (url = site_) => { site_ = url; const mark = Math.random(); await js(`window.alt=${mark}`); await p('Page.navigate', { url }); await until('neue Seite', () => js(`window.alt!==${mark}&&document.readyState==='complete'`)); await ready() }
  const fresh = async (url) => { await load(url); await js('localStorage.clear()'); await load(url) }
  const settle = () => js(`Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))).then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))`)
  const shot = async (name) => { if (!shots) return; await settle(); writeFileSync(join(shots, `${label}-${name}.png`), Buffer.from((await p('Page.captureScreenshot')).data, 'base64')) }
  const title = () => js(`document.querySelector('.panneau-ui h2')?.textContent ?? ''`)
  const opened = (t) => until('Feld ' + t, async () => (await title()).includes(t))
  const closed = () => until('Hof frei', async () => (await title()) === '')
  const saved = () => js(`JSON.parse(localStorage.getItem('rendez-vous-marseille:partie'))`)
  const click = async (x, y) => {
    await pause(360) // Schutzpause nach einem Bildwechsel, siehe src/ui/garde.ts
    if (touch) { await p('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
    else { await p('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); for (const type of ['mousePressed', 'mouseReleased']) await p('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }) }
  }
  let touch = false
  // Trifft die Mitte wirklich; scheitert, wenn etwas davorliegt
  const button = async (text) => {
    const find = `[...document.querySelectorAll('button')].find(b=>!b.closest('[inert]')&&((b.getAttribute('aria-label')??'')===T||txt(b).includes(T)))`
    await until('Knopf ' + text, () => js(`(()=>{const T=${JSON.stringify(text)};const b=${find};b?.scrollIntoView({block:'center'});return !!b})()`))
    await settle()
    const r = await js(`(()=>{const T=${JSON.stringify(text)};const b=${find};const q=b.getBoundingClientRect();const x=q.x+q.width/2,y=q.y+q.height/2;return {x,y,hit:b.contains(document.elementFromPoint(x,y))}})()`)
    if (!r.hit) throw new Error('Verdeckt: ' + text)
    await click(r.x, r.y)
  }
  const spotPoint = (spot) => js(`(()=>{const f=document.querySelector('.champ').getBoundingClientRect();const b=document.querySelector('[data-endroit=${spot}]');const s=getComputedStyle(b);const n=k=>parseFloat(s.getPropertyValue(k));return {x:f.x+n('--x')+n('--w')/2,y:f.y+n('--y')+n('--h')/2}})()`)
  const tapSpot = async (spot) => { await settle(); const { x, y } = await spotPoint(spot); await click(x, y) }
  const overflow = () => js(`(()=>{const w=innerWidth;const bad=[...document.querySelectorAll('.barre *,.panneau-ui *,.endroits *')].filter(e=>!e.closest('.lecteur,.outil__nom,[inert]')&&e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect();return r.right>w+1||r.left<-1}).map(e=>e.className||e.tagName);return (document.documentElement.scrollWidth>w?['Seite']:[]).concat(bad).join()})()`)
  // Kapitel 2 und 3: jedes sichtbare Bild geladen, kein Platzhalter mehr
  const bilder = async (name) => { if (!(await js(`!!document.querySelector('.jeu--recit')`))) return; const fehlt = `[...document.querySelectorAll('.jeu--recit img')].filter(i=>i.offsetParent&&!(i.complete&&i.naturalWidth)).map(i=>i.src).concat([...document.querySelectorAll('.jeu--recit .ebauche, .jeu--recit .personne__initiale')].map(e=>'Platzhalter '+txt(e))).join(' | ')`; await until('Bilder', async () => !(await js(fehlt)), 5000).catch(() => {}); const o = await js(fehlt); c('Bilder vollständig: ' + name, o === '', o) }
  const fits = async (name) => { const o = await overflow(); await bilder(name); c('nichts ragt heraus: ' + name, o === '', o); await shot(name) }
  const blocks = Object.fromEntries(jeu.telephone.blocs.map((b) => [b.id, b.texte]))
  const says = (t) => until('Text ' + t, () => js(`txt(document.querySelector('.panneau-ui')).includes(${JSON.stringify(t)})`))

  const ecrire = async (texte) => { await js(`(()=>{const e=document.querySelector('.libre textarea');e.focus();e.select()})()`); await p('Input.insertText', { text: texte }); await until('Text im Feld', () => js(`document.querySelector('.libre textarea').value===${JSON.stringify(texte)}`)) }

  /** Ganzes Spiel mit Maus oder Finger */
  const play = async () => {
    await opened('rendez-vous qui change'); await fits('01-intro')
    await button('Écouter'); await until('Einstieg wird vorgelesen', () => js(`window.joue.at(-1)?.ton&&/\\/intro-[^/]*\\.mp3$/.test(window.joue.at(-1).src)`)); await pause(400)
    await button("C'est parti"); await closed(); await fits('02-hof')
    // Hintergrundmusik: läuft nach dem ersten Klick, Abschalten bleibt auch nach dem Neuladen
    const musik = (an) => until(an ? 'Musik an' : 'Musik aus', () => js(`(window.musique ? !window.musique.paused && window.musique.currentTime > 0 : false)===${an}`))
    await musik(true); await button('Musique'); await musik(false); await load(); await opened('rendez-vous qui change'); await button("C'est parti"); await closed(); await pause(300)
    c('abgeschaltete Musik bleibt aus und wird nicht geladen', (await js('window.musique===undefined')) && (await js(`document.querySelector('.outil--icone').getAttribute('aria-pressed')`)) === 'false'); await button('Musique'); await musik(true)
    if (!touch) {
      const { x, y } = await spotPoint('droite'); await p('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await until('Etikett', () => js(`document.querySelector('.etiquette')?.textContent==='La sortie de droite'`)); await shot('03-hover')
    }
    // Falscher Ausgang
    await tapSpot('gauche'); await opened('Devant le gymnase'); c('falscher Ausgang gespeichert', (await saved()).position === 'gymnase'); await fits('04-gymnase')
    await button('Relire le carnet'); await opened('Mon carnet'); c('leeres Notizbuch verrät nichts', !(await js(`/15 h 15|librairie|fontaine/.test(txt(document.querySelector('.carnet')))`))); await fits('05-carnet-leer')
    await button('Fermer'); await opened('Devant le gymnase'); await button('Retourner dans la cour'); await closed()
    c('zurück im Hof', (await saved()).position === 'gauche')
    // Richtiger Ausgang ohne Hinweise: kein Abschluss möglich
    await tapSpot('droite'); await opened('Sur la place'); await says('Demande d\'abord à Camille'); c('kein Schreiben ohne Hinweise', !(await js(`document.body.textContent.includes('Écrire à Inès')`)))
    await button('Retourner dans la cour'); await closed()
    await button('Téléphone'); await opened('Inès'); c('Handy zeigt offene Schritte', await js(`document.querySelectorAll('.etapes li[data-done=false]').length===3`)); c('Terminkarte: Uhrzeit und Ort noch offen', await js(`document.querySelectorAll('.rdv__verifier').length===2&&txt(document.querySelector('.rdv')).includes('14 h 30')`)); await fits('06-handy-frueh'); await button('Aller dans la cour'); await closed()
    // Aushang
    await tapSpot('panneau'); await opened('Sortie au Vieux-Port'); await until('Hinweis', async () => (await saved()).hints.join() === 'heure'); await fits('07-aushang'); await button('Fermer'); await closed()
    // Camille
    await tapSpot('camille'); await opened('Camille')
    c('Text erst nach dem Hören', !(await js(`txt(document.querySelector('.panneau-ui')).includes('Tu es dans le groupe')`)))
    await until('Camille grüßt von selbst: Stopp-Knopf', () => js(`txt(document.querySelector('.ecoute')).includes('Arrêter')`)); await until('Aufnahme läuft', () => js('window.joue[0]?.ton')); c('Musik schweigt, solange Camille spricht', await js('window.musique.paused')); await button('Arrêter'); await musik(true); await fits('08-camille'); await button('Plus lentement'); await until('langsame Aufnahme läuft', () => js('window.joue[1]?.ton'))
    const joue = await js('window.joue'); c('Aufnahme von Camille, normal und langsam', joue.length === 2 && joue.every((d) => /\/bonjour-[^/]*\.mp3$/.test(d.src)) && joue[1].rate < joue[0].rate && (await js('window.dit.length')) === 0, JSON.stringify(joue))
    await button('À quelle heure'); await until('Spielfigur spricht', () => js(`window.joue.at(-1).ton&&/\\/a-quelle-heure-[^/]*\\.mp3$/.test(window.joue.at(-1).src)`)); c('Musik schweigt, solange die Spielfigur spricht', await js('window.musique.paused')); await until('verstummt', () => js(`txt(document.querySelector('.ecoute')).includes('Écouter')`)); await until('Camille antwortet von selbst', () => js(`window.joue.at(-1).ton&&/\\/heure-[^/]*\\.mp3$/.test(window.joue.at(-1).src)&&txt(document.querySelector('.ecoute')).includes('Arrêter')`)); c('Musik schweigt auch bei Camilles Antwort', await js('window.musique.paused')); await button('Arrêter'); await until('Knopf heißt Réécouter', () => js(`txt(document.querySelector('.ecoute')).includes('Réécouter')`)); c('nächster Satz wieder verdeckt', !(await js(`txt(document.querySelector('.panneau-ui')).includes('Regarde sur le panneau')`)))
    await button('Afficher le texte'); await fits('08-camille-texte')
    await says('Regarde sur le panneau'); await button('Et on se retrouve où'); await says('devant la librairie')
    c('Ort notiert', (await saved()).hints.join() === 'heure,lieu')
    await button('Tu peux répéter'); await says('li-brai-rie'); await until('Aufnahme passt zum Satz', () => js(`/\\/lieu-simple-[^/]*\\.mp3$/.test(window.joue.at(-1).src)`)); await button("c'est où"); await says('traverse la cour')
    await button("je n'ai pas compris"); await says('À côté des vélos ? Non'); await js(`document.querySelector('.aide').open=true`); await fits('09-nachfrage'); await button('une fontaine'); await says('tête de lion'); await button('Super, merci'); await closed(); await until('Abschied hörbar', () => js(`window.joue.at(-1).ton&&/\\/super-merci/.test(window.joue.at(-1).src)`)); await musik(true); c('nach dem Abschied läuft die Musik wieder', true)
    await button('Carnet'); await opened('Mon carnet'); c('drei Hinweise mit Skizze', await js(`document.querySelectorAll('.carnet li img').length===3`)); c('Terminkarte vollständig', await js(`!document.querySelector('.rdv__verifier')&&['15 h 15','devant la librairie'].every(x=>txt(document.querySelector('.rdv')).includes(x))&&!txt(document.querySelector('.carnet')).includes('Aller dans la cour')`)); await fits('10-carnet'); await button('Fermer'); await closed()
    // Neuladen
    await load(); c('nach Neuladen im Hof mit Hinweisen', (await title()) === '' && (await saved()).hints.length === 3 && (await saved()).position === 'camille')
    await tapSpot('camille'); await opened('Camille'); await button('Afficher le texte'); await says('Re-salut'); await button('Non, c'); await closed()
    await tapSpot('droite'); await opened('Sur la place'); await says("C'est ici"); await fits('11-platz')
    await load(); await opened('Sur la place'); c('nach Neuladen auf dem Platz', true)
    // Nachricht
    await button('Écrire à Inès'); await opened('Inès'); c('Terminkarte beim Schreiben', await js(`txt(document.querySelector('.atelier .rdv')).includes('15 h 15')`)); await fits('12-handy')
    for (const b of ['salut', 'verbe', 'heure-ancienne', 'lieu-librairie']) await button(blocks[b])
    await button('Envoyer'); await says("l'ancienne heure"); c('falsche Uhrzeit wird nicht gesendet', !(await saved()).finished); await fits('13-falsch')
    await button('Relire le carnet'); await opened('Mon carnet'); await button('Fermer'); await opened('Inès'); await says('à quatorze heures trente'); c('Entwurf bleibt erhalten', await js(`document.querySelectorAll('.morceaux [aria-pressed=true]').length===4`))
    await button(blocks['heure-ancienne']); await button(blocks['heure-nouvelle']); await button(blocks.fin); await fits('14-fertig')
    await button('Envoyer'); await says("À toi d'écrire"); await says('Ou tu préfères te promener ?'); await says('Worauf hast du Lust?'); c('erste Nachricht ist noch kein Abschluss', !(await saved()).finished); await fits('14b-libre')
    await button('Envoyer'); await says('phrase complète'); await ecrire('Je voudrais mange une glace.'); c('Hinweis verschwindet beim Schreiben', !(await js(`!!document.querySelector('.libre .astuce')`)))
    await button('Envoyer'); await says('Et pourquoi'); await says('Vérifie le verbe'); await fits('14c-hinweise')
    await ecrire('Je voudrais visiter le port parce que c\'est '); await button('œ'); c('Akzentknopf schreibt ins Feld', (await js(`document.querySelector('.libre textarea').value`)).endsWith("c'est œ"))
    await button('Fermer'); await opened('Sur la place'); await button('Écrire à Inès'); await says("À toi d'écrire"); c('Antwort bleibt beim Schließen erhalten', (await js(`document.querySelector('.libre textarea').value`)).endsWith("c'est œ"))
    await ecrire('Je voudrais manger une glace.'); await button('Envoyer'); await says('Et pourquoi'); c('Hinweis hält nicht auf', await js(`txt(document.querySelector('.libre')).includes('Envoyer quand même')`)); await button('Envoyer quand même')
    await says('Bravo'); await says(jeu.telephone.libre.suites.glace); await says('Eisdiele'); c('eigene Antwort im Chat', (await js(`txt(document.querySelector('.bulle--libre'))`)) === 'Je voudrais manger une glace.'); await says('Mme Hopf'); c('Antwort wird nicht gespeichert', !(await js(`JSON.stringify(localStorage)`)).includes('glace'))
    c('Chatblase', (await js(`txt(document.querySelector('.bulle--envoyee'))`)) === "Salut Inès ! On se retrouve devant la librairie à quinze heures quinze. À tout à l'heure !"); c('Abschluss gespeichert', (await saved()).finished); await js(`document.querySelector('.panneau-ui').scrollTo(0,0)`); await fits('15-gesendet')
    await load(); await button('Téléphone'); await says('Bravo'); await says("n'est pas enregistrée"); await says(jeu.telephone.libre.suites.autre); c('Abschluss nach Neuladen', true)
    await button('Fermer'); await opened('Sur la place')
    // Neues Spiel über die Kopfleiste, erst mit Nein
    await js(`document.querySelector('.barre nav button:last-child').click()`); await opened('Commencer'); await fits('16-neu'); await button('Non, continuer'); await opened('Sur la place'); c('Nein behält den Stand', (await saved()).finished)
    await js(`document.querySelector('.barre nav button:last-child').click()`); await button('Oui, recommencer'); await opened('rendez-vous qui change')
    c('Neues Spiel leert alles', JSON.stringify(await saved()) === '{"hints":[],"position":"depart","finished":false}')
    await button("C'est parti"); await closed(); await button('Téléphone'); c('keine alte Nachricht', !(await js(`!!document.querySelector('.bulle--envoyee')`)))
  }

  const only = process.argv[3]
  const run = async (name, fn) => { if (only && only !== name) return; label = name; errors.length = 0; const t0 = Date.now(); try { await fn() } catch (e) { await shot('ABBRUCH').catch(() => {}); check(`${name}: Ablauf`, false, e.message) } check(`${name}: keine Skriptfehler`, errors.length === 0, errors.join('\n')); console.log(`       (${name}: ${Math.round((Date.now() - t0) / 1000)} s)`) }

  await run('laptop', async () => { touch = false; await size(1400, 900); await fresh(sans.url); await play() })
  await run('handy', async () => { touch = true; await size(390, 844, true, 2); await fresh(sans.url); await play(); touch = false })
  await run('tablet', async () => { touch = true; await size(1024, 768, true, 2); await fresh(sans.url); await play(); touch = false })
  await run('klein', async () => { touch = true; await size(320, 568, true, 2); await fresh(sans.url); await play(); touch = false })
  await run('quer', async () => { touch = true; await size(844, 390, true, 2); await fresh(sans.url); await play(); touch = false })

  await run('tastatur', async () => {
    // Weder Aufnahme noch französische Gerätestimme: Nach dem ersten Versuch steht der Text da
    tonAus = true; const stumm = await parler([VOIX[0], VOIX[2]]); await size(1280, 720); await motion('reduce'); await fresh(sans.url)
    const press = async (key, shift = false) => { const code = { Tab: 9, Enter: 13, Escape: 27 }[key]; for (const type of ['keyDown', 'keyUp']) await p('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code, modifiers: shift ? 8 : 0, ...(key === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }) }
    const focus = () => js(`(()=>{const a=document.activeElement;return a===document.body?'':(a.getAttribute('aria-label')??txt(a))})()`)
    const go = async (text) => { const seen = []; for (let i = 0; i < 40; i++) { const f = await focus(); if (f.includes(text)) { const o = await js(`(()=>{const s=getComputedStyle(document.activeElement);return s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>=2})()`); if (!o) c('Fokus sichtbar: ' + text, false); await press('Enter'); return } seen.push(f); await press('Tab') } throw new Error(`Per Tab nicht erreichbar: ${text} (${seen.join(' | ')})`) }
    await opened('rendez-vous qui change'); c('Fokus auf Überschrift', (await focus()).includes('rendez-vous qui change'))
    await go("C'est parti"); await closed()
    const seen = []; for (let i = 0; i < 12; i++) { await press('Tab'); seen.push(await focus()) }
    c('alle vier Orte per Tab', ['gauche', 'panneau', 'Camille', 'droite'].every((s) => seen.some((f) => f.includes(s))), seen.join(' | '))
    await until('Ort im Fokus', async () => { await press('Tab'); return (await focus()).includes('sortie de droite') })
    c('Fokus zeigt Etikett', await until('Etikett', () => js(`document.querySelector('.etiquette')?.textContent==='La sortie de droite'`))); await shot('fokus')
    await go("Le panneau d'affichage"); await opened('Sortie au Vieux-Port'); await press('Escape'); await closed(); await until('Fokus zurück', async () => (await focus()).includes('panneau')); c('Escape führt zum Aushang zurück', true)
    await go('Parler à Camille'); await opened('Camille'); await says('Tu es dans le groupe'); c('ohne Aufnahme und Stimme keine Hörknöpfe', !(await js(`!!document.querySelector('.ecoute')`))); await go("Où est-ce qu'on"); await says('devant la librairie'); await go("C'est où"); await says('traverse'); await go('Merci beaucoup'); await closed()
    await go('La sortie de gauche'); await opened('Devant le gymnase'); await go('Retourner'); await closed(); await until('Fokus', async () => (await focus()).includes('sortie de gauche'))
    await go('La sortie de droite'); await opened('Sur la place'); await go('Écrire'); await opened('Inès')
    await go('Envoyer'); c('leere Nachricht wird nicht gesendet', !(await saved()).finished)
    for (const b of jeu.telephone.solution) await go(blocks[b])
    await go('Envoyer'); await until('Fokus Schreibaufgabe', async () => (await focus()).includes("À toi d'écrire")); await ecrire(jeu.telephone.libre.exemple); await go('Envoyer'); await says('Bravo'); c('Nachricht per Tastatur', await js(`txt(document.querySelector('.bulle--envoyee')).startsWith('Salut Inès ! Le rendez-vous a changé : on se retrouve')`)); await until('Fokus Abschluss', async () => (await focus()).includes('Bravo'))
    await go('Nouvelle partie'); await opened('rendez-vous qui change')
    tonAus = false; await p('Page.removeScriptToEvaluateOnNewDocument', { identifier: stumm.identifier }); await motion('no-preference')
  })

  await run('unterbrechung', async () => {
    await size(1400, 900); await fresh(sans.url); await button("C'est parti"); await closed()
    await tapSpot('droite'); await button('Carnet'); await opened('Mon carnet'); await pause(1800)
    c('Öffnen des Notizbuchs bricht den Gang ab', (await title()) === 'Mon carnet' && (await saved())?.position !== 'place')
    await button('Fermer'); await closed(); await tapSpot('gauche'); await tapSpot('camille'); await opened('Camille'); await pause(600); c('letztes Ziel gilt', (await saved()).position === 'camille')
    for (const junk of ['kaputt{', '{"hints":["x","heure"],"position":"mond","finished":"ja"}', 'null', '[]']) { await js(`localStorage.setItem('rendez-vous-marseille:partie',${JSON.stringify(junk)})`); await load() }
    c('beschädigter Speicher startet trotzdem', (await title()) !== undefined)
    const s = await p('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{get(){throw new Error('gesperrt')}})` })
    const mark = Math.random(); await js(`window.alt=${mark}`); await p('Page.navigate', { url: site_ }); await until('neu', () => js(`window.alt!==${mark}&&document.readyState==='complete'`)); await ready(); await button("C'est parti"); await closed(); await tapSpot('panneau'); await opened('Sortie'); c('läuft mit gesperrtem Speicher', true)
    await p('Page.removeScriptToEvaluateOnNewDocument', { identifier: s.identifier })
  })

  await run('stimme', async () => {
    await size(1400, 900); await motion('reduce'); tonAus = true; await fresh(sans.url)
    await button("C'est parti"); await tapSpot('camille'); await opened('Camille'); await until('Gerätestimme von selbst', () => js('window.dit.length===1'))
    const dit = await js('window.dit[0]'); c('Aufnahme fehlt: lokale Gerätestimme springt ein', dit.text === jeu.dialogue.noeuds.bonjour.texte && dit.voix === 'Thomas', JSON.stringify(dit))
    await button('À quelle heure'); await until('Gerätestimme antwortet von selbst', () => js('window.dit.length===2')); c('Gerätestimme spricht den nächsten Satz', (await js('window.dit[1].text')) === jeu.dialogue.noeuds.heure.texte)
    // Wie Safari: Ton ohne Klick wird abgelehnt. Danach muss die Aufnahme per Knopf weiter gehen.
    tonAus = false; const sperre = await p('Page.addScriptToEvaluateOnNewDocument', { source: `window.gesperrt=0;window.klick=0;addEventListener('click',()=>{window.klick=performance.now()},true);{const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!/musique/.test(this.src)&&performance.now()-window.klick>500){window.gesperrt++;return Promise.reject(new DOMException('gesperrt','NotAllowedError'))}return play.call(this)}}` })
    await fresh(sans.url); await button("C'est parti"); await tapSpot('camille'); await opened('Camille'); await until('Begrüßung versucht', () => js('window.joue.length+window.gesperrt>0')); await js('window.gesperrt=0'); await button('À quelle heure'); await until('abgelehnt', () => js('window.gesperrt===1')); await pause(200)
    c('abgelehnter Ton: Knopf bleibt, Text verdeckt', await js(`txt(document.querySelector('.ecoute')).includes('Écouter')&&!txt(document.querySelector('.dialogue__phrase')).includes('panneau')`)); await button('Écouter'); await until('Aufnahme nach Klick', () => js(`window.joue.at(-1).ton&&/\\/heure-/.test(window.joue.at(-1).src)`)); c('danach keine Gerätestimme', (await js('window.dit.length')) === 0)
    await p('Page.removeScriptToEvaluateOnNewDocument', { identifier: sperre.identifier })
    // Gespräch schließen, während die Spielfigur spricht: Camille bleibt still
    await fresh(sans.url); await button("C'est parti"); await tapSpot('camille'); await opened('Camille'); await until('Begrüßung', () => js('window.joue.at(-1)?.ton')); await button('À quelle heure'); await until('Spielfigur', () => js('window.joue.length===2&&window.joue[1].ton')); await button('Fermer'); await closed(); await pause(3000); c('nach dem Schließen spricht Camille nicht', (await js('window.joue.length')) === 2)
    tonAus = true; const s = await parler(VOIX, true); await fresh(sans.url)
    await button("C'est parti"); await tapSpot('camille'); await opened('Camille'); await button('Écouter'); await says('Tu es dans le groupe'); tonAus = false; c('beides gestört: Text erscheint von selbst', !(await js(`!!document.querySelector('.ecoute')`)))
    await p('Page.removeScriptToEvaluateOnNewDocument', { identifier: s.identifier }); await motion('no-preference')
  })

  await run('hilfe', async () => {
    await size(1400, 900); await motion('reduce'); await fresh(sans.url)
    const texte = () => js(`txt(document.querySelector('.panneau-ui'))`)
    const stand = async (s) => { await js(`localStorage.setItem('rendez-vous-marseille:partie',${JSON.stringify(JSON.stringify(s))})`); await load() }
    // Schnelle Klicks: Der zweite trifft die neue Antwort an derselben Stelle und darf nicht zählen
    await button("C'est parti"); await tapSpot('camille'); await opened('Camille'); await pause(400)
    const r = await js(`(()=>{const q=document.querySelector('.reponses button').getBoundingClientRect();return {x:q.x+40,y:q.y+q.height/2}})()`)
    await p('Input.dispatchMouseEvent', { type: 'mouseMoved', ...r })
    for (const clickCount of [1, 2, 3]) for (const type of ['mousePressed', 'mouseReleased']) await p('Input.dispatchMouseEvent', { type, ...r, button: 'left', clickCount })
    await pause(200); c('Dreifachklick überspringt keinen Satz', (await saved()).hints.join() === 'lieu', JSON.stringify(await saved()))
    await pause(400); await js(`document.querySelector('.reponses button').focus()`)
    for (let i = 0; i < 6; i++) await p('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', autoRepeat: i > 0 })
    await p('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
    await button('Afficher le texte'); c('gehaltene Enter-Taste geht nur einen Satz weiter', (await texte()).includes(jeu.dialogue.noeuds.chemin.texte), await texte())
    // Falscher Ausgang, immer wieder: Die Hilfe wird genauer, der Weg zurück bleibt offen
    const g = jeu.lieux.gymnase.encore
    await stand({ hints: ['heure', 'lieu', 'chemin'], position: 'camille', finished: false })
    for (const [n, tip] of [[1, null], [2, g.chemin], [3, g.montrer], [4, g.montrer]]) {
      await tapSpot('gauche'); await opened('Devant le gymnase'); const t = await texte()
      c(`falscher Ausgang, ${n}. Mal`, [g.chemin, g.montrer, g.sansChemin].every((x) => t.includes(x) === (x === tip)), t); await button('Retourner dans la cour'); await closed()
    }
    // Vom falschen Ausgang über das Notizbuch direkt in den Hof
    await stand({ hints: ['heure'], position: 'gymnase', finished: false }); await button('Carnet'); await opened('Mon carnet'); c('Terminkarte: nur der Ort ist offen', await js(`document.querySelectorAll('.rdv__verifier').length===1`)); await button('Aller dans la cour'); await closed(); c('Knopf führt in den Hof', (await saved()).position === 'gauche')
    // Immer dieselbe falsche Uhrzeit: Verweis, genauer Tipp, Musterlösung, dann selbst bauen
    await stand({ hints: ['heure', 'lieu', 'chemin'], position: 'place', finished: false }); await button('Écrire à Inès'); await opened('Inès')
    for (const b of ['salut', 'verbe', 'heure-ancienne', 'lieu-librairie']) await button(blocks[b])
    const ret = jeu.telephone.retours.ancienneHeure, modele = jeu.telephone.modele.titre
    for (const [n, da, weg] of [[1, [ret.indice], [ret.aide, modele]], [2, [ret.aide], [ret.indice, modele]], [3, [ret.aide, modele], []]]) {
      await button('Envoyer'); await pause(80); const t = await texte(); c(`falsche Antwort, ${n}. Mal`, da.every((x) => t.includes(x)) && !weg.some((x) => t.includes(x)), t)
    }
    await shot('musterloesung'); c('Musterlösung wird nicht eingesetzt', (await js(`document.querySelectorAll('.morceaux [aria-pressed=true]').length`)) === 4 && !(await texte()).includes("À toi d'écrire"))
    await button(blocks['heure-ancienne']); c('Musterlösung bleibt beim Nachbauen stehen', (await texte()).includes(modele)); await button(blocks['heure-nouvelle']); await button('Envoyer'); await says("À toi d'écrire")
    await motion('no-preference')
  })

  await run('supabase', async () => {
    await size(1400, 900); await motion('reduce'); await fresh(avec.url); cloud.log = []
    const status = () => js(`document.querySelector('.statut').textContent`)
    const row = () => [...cloud.rows.values()].at(-1)
    await pause(300); c('Ohne Spielzug keine Anmeldung', cloud.log.length === 0, JSON.stringify(cloud.log))
    await button("C'est parti"); await tapSpot('panneau'); await opened('Sortie')
    await until('online', async () => (await status()) === 'Enregistré en ligne'); await until('Zeile', () => row()?.hints.join() === 'heure')
    c('nur die vereinbarten Angaben', Object.keys(row()).sort().join() === 'finished,hints,position,user_id')
    c('eigener Sitzungsname', await js(`Object.keys(localStorage).sort().join()==='rendez-vous-marseille:partie,rendez-vous-marseille:session'`), await js(`Object.keys(localStorage).join()`))
    await js(`localStorage.removeItem('rendez-vous-marseille:partie')`); await load(); c('Stand aus Supabase geholt', (await title()) === '' && (await js(`document.querySelector('.compte')?.textContent`)) === '1')
    const users = cloud.users
    await button('Nouvelle partie'); await button('Oui, recommencer'); await until('Zeile leer', () => row().hints.length === 0 && row().position === 'depart'); c('Neues Spiel leert auch online, gleiche Sitzung', cloud.users === users)
    cloud.mode = 'gone'; await button("C'est parti"); await tapSpot('panneau'); await opened('Sortie'); await until('nur lokal', async () => (await status()) === 'Enregistré sur cet appareil'); await load(); await tapSpot('camille'); await opened('Camille'); await until('neue Sitzung', () => cloud.users === users + 1 && row().hints.join() === 'heure'); c('gelöschte Sitzung wird ersetzt', true)
    cloud.mode = 'refuse'; await fresh(avec.url); cloud.log = []; await button("C'est parti"); await tapSpot('panneau'); await opened('Sortie'); await button('Fermer'); await tapSpot('camille'); await opened('Camille'); await button("Où est-ce qu'on"); await until('Ort notiert', async () => (await saved()).hints.length === 2); await pause(300)
    c('abgelehnte Anmeldung: Spiel läuft lokal, ein Versuch', (await status()) === 'Enregistré sur cet appareil' && (await saved()).hints.length === 2 && cloud.log.length === 1, JSON.stringify(cloud.log))
    cloud.mode = 'ok'; await js(`window.dispatchEvent(new Event('online'))`); await until('nachgeholt', () => row()?.hints.join() === 'heure,lieu'); c('wieder online: Stand nachgeholt', true)
    supabase.s.closeAllConnections(); supabase.s.close(); await load(); await button('Non, c').catch(() => {}); await tapSpot('gauche'); await opened('Devant le gymnase'); c('Supabase nicht erreichbar: Spiel läuft', (await saved()).position === 'gymnase')
    await motion('no-preference')
  })
  /* ---------- Kapitel 2 ---------- */
  const c2 = JSON.parse(readFileSync(join(root, 'src/content/chapitre2.fr.json'), 'utf8'))
  const phraseC2 = (id) => c2.trier.phrases.find((x) => x.id === id).texte
  const ansicht = () => js(`txt([...document.querySelectorAll('.panneau-ui')].find(e=>!e.closest('[inert]')))`)
  const etape = (e) => until('Schritt ' + e, () => js(`document.querySelector('.jeu--recit')?.dataset.etape===${JSON.stringify(e)}`))
  const zeigt = (t) => until('Text ' + t, async () => (await ansicht()).includes(t))
  const standC2 = async (e) => { await js(`localStorage.setItem('rendez-vous-marseille:chapitre2',${JSON.stringify(JSON.stringify({ etape: e, ouvert: true }))})`); await load(); await etape(e) }
  const trieC2 = async (categorie) => { for (const x of c2.trier.phrases) { const at = await (async () => { await js(`[...document.querySelectorAll('.tri li')].find(l=>txt(l).includes(${JSON.stringify(x.texte)})).scrollIntoView({block:'center'})`); return js(`(()=>{const l=[...document.querySelectorAll('.tri li')].find(l=>txt(l).includes(${JSON.stringify(x.texte)}));const b=[...l.querySelectorAll('button')].find(b=>txt(b)===${JSON.stringify(c2.trier.categories[categorie ?? x.categorie])});const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2}})()`) })(); await click(at.x, at.y) } }
  const offen = () => js(`document.querySelectorAll('.mystere .rdv__verifier').length`)
  const kapitel = async (n) => { await button('Chapitres'); await zeigt('Quel chapitre ?'); await button('Chapitre ' + n) }
  /** Kapitel 2 ganz durchspielen. `fehler`: auch falsche Wege und alle Hilfen */
  const playC2 = async (fehler) => {
    await button('Chapitres'); await zeigt('Un dîner, trois malentendus'); c('Kapitelwahl: aktuelles Kapitel markiert', await js(`txt(document.querySelector('.chapitres [aria-current]')).includes('Chapitre 1')`)); await fits('c2-00-kapitelwahl'); await button('Chapitre 2'); await etape('intro'); await fits('c2-01-intro')
    await button("Mener l'enquête"); await etape('classe'); await fits('c2-02-classe')
    await button('Ouvrir la trousse'); await button('Le stylo'); await zeigt("j'écris toujours en noir"); await button('La gomme'); c('weiter erst, wenn alles angesehen ist', !(await ansicht()).includes('Continuer')); await button('La photo'); await button('Retourner la photo'); await zeigt('Pistou'); await fits('c2-03-trousse'); await button('Continuer')
    await etape('camille'); c('Camilles Text zuerst verdeckt', !(await ansicht()).includes('bizarre')); await fits('c2-04-camille')
    await button('Afficher le texte'); await zeigt('bizarre')
    if (fehler) { await button("C'est ta trousse, ça"); await zeigt('ma trousse est rouge'); await button('Alors') } else await button('Regarde')
    await zeigt('Elle est devant le gymnase'); await button("Merci, j'y vais"); await etape('ines'); await zeigt('Je suis stressée'); await fits('c2-05-ines')
    if (fehler) { await button("C'est quoi, un contrôle"); await zeigt("C'est un test en classe") }
    await button('Elle est comment'); await zeigt('fermeture éclair jaune'); await button('Ma trousse aussi'); await etape('description')
    const choisir = async (...i) => { for (const x of i) await button(c2.description.phrases[x].texte) }
    if (fehler) {
      await button('Vérifier'); await zeigt('Choisis trois phrases'); await choisir(0, 1, 2); await button('Vérifier'); await zeigt(c2.description.phrases[1].indice); await button('Vérifier'); await zeigt(c2.description.phrases[1].aide); await button('Revoir la trousse'); await button('La photo'); await fits('c2-06-fehler'); await choisir(1, 4)
    } else await choisir(0, 2, 4)
    await fits('c2-06-description'); await button('Vérifier'); await etape('photo'); await button('Retourner la photo'); await fits('c2-07-photo'); await button('Montrer la photo'); await etape('pistou')
    await until('Meldung', () => js(`txt(document.querySelector('.avis')).includes('Noté dans le carnet')`)); await button('Carnet'); c('Karte: Besitzerin geklärt, zwei Fragen offen', (await offen()) === 2 && (await ansicht()).includes('à Inès')); await fits('c2-08-carnet'); await button('Fermer')
    await button('Continuer'); await zeigt('Demande à Camille'); await button('Continuer'); await until('Es klingelt', () => js(`window.joue.at(-1)?.ton&&/sonnerie-/.test(window.joue.at(-1).src)`)); await button('Continuer')
    await etape('recit'); await button("J'ai trouvé la trousse d'Inès"); await zeigt('Tout à coup, ma mère a freiné'); await fits('c2-09-recit')
    if (fehler) { await button('Tu peux répéter plus lentement'); await until('Bericht langsam', () => js(`(window.joue.at(-1)?.rate<1&&/c2-rapport/.test(window.joue.at(-1).src))||window.dit.at(-1)?.rate===0.6`)); await button('Ça veut dire quoi'); await zeigt('arrêter la voiture très vite') }
    await button("Mais c'était la trousse"); await zeigt('une seule trousse'); await button('Continuer'); await etape('trier')
    if (fehler) {
      await button('Vérifier'); await zeigt(c2.trier.incomplet); await trieC2('action')
      for (const [da, weg] of [[c2.trier.indice, c2.trier.astuce], [c2.trier.astuce, c2.trier.modele], [c2.trier.modele, c2.trier.astuce]]) { await button('Vérifier'); await zeigt(da); c('Hilfe gestaffelt: ' + da.slice(0, 20), !(await ansicht()).includes(weg)) }
      await fits('c2-10-modell'); await button('Carnet'); await zeigt('Le récit de Camille'); await button('Fermer'); c('Zuordnung bleibt nach dem Notizbuch', (await js(`document.querySelectorAll('.tri [aria-pressed=true]').length`)) === 6)
    }
    await trieC2(); await fits('c2-10-trier'); await button('Vérifier'); await etape('ordonner')
    if (fehler) {
      for (const x of c2.ordonner.affichage) await button(phraseC2(x))
      for (const da of [c2.ordonner.indice, c2.ordonner.astuce, c2.ordonner.modele]) { await button('Vérifier'); await zeigt(da) }
      await fits('c2-11-modell'); for (const x of c2.ordonner.affichage) await js(`[...document.querySelectorAll('.morceaux button')].find(b=>txt(b).includes(${JSON.stringify(phraseC2(x))})).click()`)
    }
    for (const x of c2.ordonner.solution) await button(phraseC2(x))
    await fits('c2-11-ordonner'); await button('Vérifier'); await etape('chercher')
    if (fehler) { await button('Dans la valise'); await zeigt('falscher Freund'); await fits('c2-12-valise'); await button("Dans le sac d'Inès"); await zeigt('elle a cherché partout') }
    await button('Dans le coffre'); await zeigt("J'envoie un message"); c('Karte: Vermutung erst danach', true); await button('Continuer'); await etape('mere'); await fits('c2-13-mere')
    await button('Carnet'); c('Karte: Vermutung bleibt offen', (await offen()) === 1 && (await ansicht()).includes('Peut-être dans le coffre')); await button('Fermer')
    if (fehler) { await button('Salut ! Ouvre le coffre'); await zeigt('Commence par'); await button('Est-ce que tu peux'); await zeigt('dis « vous »') }
    await button('Est-ce que vous pouvez'); await zeigt('Bien sûr'); await button('Continuer'); await etape('coffre')
    if (fehler) { await button('Le sac de sport'); await button("La bouteille d'eau"); await zeigt('Camille hat an einer Stelle') }
    await button('La couverture'); await fits('c2-14-coffre'); await button('Ouvrir la trousse'); await zeigt('Mon stylo noir'); await button('Continuer'); await etape('mot')
    await button('Carnet'); c('Karte: alles geklärt', (await offen()) === 0); await button('Fermer')
    if (fehler) { await ecrire('Salut Monsieur'); await button('Envoyer'); await zeigt('Explique un peu plus'); await ecrire('Salut Monsieur, hier il y avait beaucoup de monde sur la route et les sacs étaient ouverts dans le coffre.'); await button('Envoyer'); await zeigt('Vérifie la salutation'); await zeigt('Erzähl auch, was passiert ist'); await zeigt('Envoyer quand même') }
    await ecrire('Bonjour Monsieur, hier la mère de Camille a freiné et des affaires sont tombées. Ce matin, Inès a cherché sa trousse partout.'); await fits('c2-15-mot')
    await button('Envoyer'); await etape('fin'); await zeigt('a cherché sa trousse partout.'); await zeigt('Je vais en parler avec Inès'); await fits('c2-16-fin')
    c('Text wird nicht gespeichert', !(await js(`JSON.stringify(localStorage)`)).includes('Monsieur'))
    await load(); await etape('fin'); await zeigt("n'est pas enregistré"); c('nach dem Neuladen: Kapitel 2, Text weg', true)
  }
  await run('chapitre2', async () => {
    await size(1400, 900); await fresh(sans.url); await button("C'est parti"); await tapSpot('panneau'); await opened('Sortie'); await button('Fermer'); await closed()
    await playC2(true)
    await kapitel(1); await ready(); await until('Hof', () => js(`!!document.querySelector('.champ')`)); c('Kapitel 1 behält seinen Stand', (await saved()).hints.join() === 'heure')
    await kapitel(2); await etape('fin'); c('Kapitel 2 behält seinen Stand', true)
    await js(`document.querySelector('.barre nav button:last-child').click()`); await zeigt('Rejouer le chapitre ?'); await button('Oui, recommencer'); await etape('intro'); c('Neubeginn lässt Kapitel 1 in Ruhe', (await saved()).hints.join() === 'heure')
    // Ohne Aufnahme und ohne Stimme steht Camilles Text da
    tonAus = true; await parler([]); await standC2('chercher'); await button('Écouter').catch(() => {}); await zeigt('On ne sait pas où est ta trousse'); c('ohne Ton: Text sichtbar', true); tonAus = false; await parler(VOIX)
    // Nur Tastatur: Entdecken, Auswählen, Ordnen
    await standC2('ordonner'); const taste = async (key, code) => { for (const type of ['keyDown', 'keyUp']) await p('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code, ...(key === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }) }
    const vers = async (t) => { for (let i = 0; i < 40; i++) { if (await js(`document.activeElement.tagName==='BUTTON'&&txt(document.activeElement).includes(${JSON.stringify(t)})`)) return; await taste('Tab', 9) } throw new Error('Nicht per Tab erreichbar: ' + t) }
    for (const x of c2.ordonner.solution) { await vers(phraseC2(x)); await taste('Enter', 13) }
    await vers('Vérifier'); await taste('Enter', 13); await etape('chercher'); c('Ordnen nur mit der Tastatur', true)
    c('Fokus auf der neuen Überschrift', await js(`document.activeElement.tagName==='H2'`))
    c('keine Programmfehler', errors.length === 0, errors.join(' | '))
  })
  await run('chapitre2handy', async () => {
    touch = true; await size(390, 844, true, 2); await fresh(sans.url); await playC2(false); touch = false
  })
  await run('chapitre2tablet', async () => {
    touch = true; await size(820, 1180, true, 1); await fresh(sans.url); await playC2(true)
    await size(1180, 820, true, 1); await js(`localStorage.clear()`); await load(); await playC2(false)
    for (const [w, h] of [[320, 568], [844, 390]]) { await size(w, h, true, 1); for (const e of ['classe', 'ines', 'trier', 'mot', 'fin']) { await standC2(e); await fits(`c2-klein-${w}-${e}`) } }
    touch = false
  })
  /* ---------- Kapitel 3 ---------- */
  const c3 = JSON.parse(readFileSync(join(root, 'src/content/chapitre3.fr.json'), 'utf8'))
  const standC3 = async (e) => { await js(`localStorage.setItem('rendez-vous-marseille:chapitre3',${JSON.stringify(JSON.stringify({ etape: e, ouvert: true }))})`); await load(); await etape(e) }
  const gewaehlt = () => js(`document.querySelectorAll('.feuille--scene .morceaux [aria-pressed=true]').length`)
  const trieC3 = async (alles) => { for (const x of c3.trier.phrases) { await js(`[...document.querySelectorAll('.tri li')].find(l=>txt(l).includes(${JSON.stringify(x.texte)})).scrollIntoView({block:'center'})`); const at = await js(`(()=>{const l=[...document.querySelectorAll('.tri li')].find(l=>txt(l).includes(${JSON.stringify(x.texte)}));const b=[...l.querySelectorAll('button')].find(b=>txt(b)===${JSON.stringify(c3.trier.categories[alles ?? x.categorie])});const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2}})()`); await click(at.x, at.y) } }
  /** Der neue Satz ist nach einer Antwort ohne Scrollen zu sehen */
  const imBlick = async (wann) => { await settle(); c('Reaktion im Blick: ' + wann, await js(`(()=>{const q=document.querySelector('.feuille--scene .dialogue__phrase').getBoundingClientRect();return q.top>=0&&q.top<innerHeight-40})()`)) }
  const spricht = (id) => until('Aufnahme ' + id, () => js(`window.joue.at(-1)?.ton&&window.joue.at(-1).src.includes('/${id}-')`))
  const fiches = () => js(`document.querySelectorAll('.malentendus .fiche').length`)
  const baue = async (...ids) => { for (const x of ids) await button(c3.peser.phrases.find((y) => y.id === x).texte) }
  const pose = async (...ids) => { for (const x of ids) await button(c3.table.objets.find((y) => y.id === x).nom) }
  const ARTICLE = "Samedi soir, j'étais chez Camille. Sa mère m'a demandé de mettre le couvert. Je ne savais pas ce que ça voulait dire. Camille m'a expliqué le mot. Mon conseil : pose des questions !"
  /** Kapitel 3 ganz durchspielen. `fehler`: auch falsche Wege und alle Hilfen */
  const playC3 = async (fehler) => {
    await kapitel(3); await etape('intro'); await fits('c3-01-intro'); await button('Écouter'); await spricht('c3-intro'); await button('Allons-y'); await etape('message')
    // Opas Nachricht bleibt stehen
    const opa = () => js(`(()=>{const m=document.querySelector('.message');const f=m.parentElement;return txt(m).includes('Haselnüsse')&&m.scrollHeight<=m.clientHeight+1&&m.offsetHeight<=f.clientHeight+1})()`)
    await zeigt('Entre !'); c('Opas Nachricht ist da', await opa()); await fits('c3-02-message')
    if (fehler) { await button('Apfelkuchen mit'); await zeigt('Je ne parle pas allemand'); await zeigt('Sag auf Französisch'); await imBlick('Nachfrage'); await fits('c3-02-nachfrage'); await button('Le gâteau du voisin'); await zeigt('Nebenbemerkung') }
    await button('Un gâteau aux pommes'); await zeigt('au four ?'); await imBlick('Backzeit')
    if (fehler) { await button('Cent quatre-vingts'); await zeigt('Trois heures'); await button('Cent cinquante'); await zeigt('Suche in der Nachricht') }
    await button('Quarante-cinq'); await zeigt('allergique aux noisettes')
    if (fehler) { await button('Non, il n'); await zeigt('C\'est sûr'); await button('Je ne sais pas'); await zeigt('Regarde dans le message') }
    c('Opas Nachricht bleibt sichtbar', await opa()); c('Nachricht verdeckt nichts', await js(`(()=>{const a=document.querySelector('.message').parentElement.getBoundingClientRect(),b=document.querySelector('.scene h2').getBoundingClientRect();return b.top>=a.bottom-1||b.left>=a.right-1})()`)); await fits('c3-03-noisettes'); await button('sans noisettes'); await zeigt('Parfait'); await button('Continuer')
    // Umschreiben, Runde 1
    await etape('eplucher'); await spricht('c3-besoin'); c('Camille beginnt von selbst', true); c('Camilles Text zuerst verdeckt', !(await ansicht()).includes('De quoi')); c('Denkblase: deutsches Wort, französisches nicht', (await ansicht()).includes('der Sparschäler')); await fits('c3-04-denkblase')
    await button('Afficher le texte'); await zeigt('De quoi est-ce que tu as besoin'); await button('Je ne sais pas comment'); await zeigt('Umschreibe, was du brauchst'); await fits('c3-05-umschreiben')
    if (fehler) { await button('un truc en métal'); await spricht('c-est-un-truc-en-metal'); await spricht('c3-metal'); c('Camille antwortet mit Aufnahme', true); await zeigt('beaucoup de choses en métal'); await button('pour couper'); await zeigt('Ah, un couteau'); await fits('c3-05-messer'); await button('plus grand'); await zeigt('Un couteau à pain'); await button('plus petit') } else await button('un petit objet')
    await zeigt('un épluche-légumes'); await fits('c3-05-sparschaeler'); await button('Continuer'); await etape('peser')
    // Runde 2
    if (fehler) {
      await button('Vérifier'); await zeigt(c3.peser.incomplet); await baue('objet', 'qui', 'manger', 'grammes', 'ilya')
      for (const [da, weg] of [[c3.peser.indice, c3.peser.astuce], [c3.peser.astuce, c3.peser.modele], [c3.peser.modele, c3.peser.astuce]]) { await button('Vérifier'); await zeigt(da); c('Waage, Hilfe gestaffelt: ' + da.slice(0, 20), !(await ansicht()).includes(weg)) }
      await fits('c3-06-modell'); await js(`document.querySelectorAll('.morceaux [aria-pressed=true]').forEach(b=>b.click())`); await until('Satz leer', async () => (await gewaehlt()) === 0)
    }
    await baue(...c3.peser.solution); c('Satz wächst mit', (await js(`txt(document.querySelector('.brouillon p'))`)) === "C'est un objet qu'on utilise pour savoir combien de grammes il y a."); await fits('c3-06-waage'); await button('Vérifier'); await etape('balance'); await spricht('c-est-un-objet-qu-on-utilise-pour-savoir-combien-de-grammes'); await spricht('c3-balance'); c('gebauter Satz, danach Camille von selbst', true); await zeigt('Ah, une balance'); await button('Continuer'); await etape('gant')
    // Runde 3
    const gants = async (...i) => { for (const x of i) await button(c3.gant.phrases[x].texte) }
    if (fehler) {
      await button('Vérifier'); await zeigt('Choisis trois phrases')
      await gants(0, 1); await button('Vérifier'); await zeigt('Un gant pour le ski'); await zeigt('bei Kälte oder bei Hitze'); await settle(); c('Camilles Reaktion ganz im Blick', await js(`(()=>{const q=document.querySelector('.retour').getBoundingClientRect();return q.top>=0&&(q.bottom<=innerHeight||q.height>innerHeight-120)})()`)); await until('Camille reagiert hörbar', () => js(`window.joue.at(-1)?.ton&&/c3-ski/.test(window.joue.at(-1).src)`)); await fits('c3-07-skihandschuh')
      await gants(1, 3); await button('Vérifier'); await zeigt('Une cuillère'); await gants(3, 2, 4)
    } else await gants(0, 2, 4)
    await fits('c3-07-handschuh'); await button('Vérifier'); await etape('four'); await spricht('c3-gant'); await zeigt('Ah, le gant de cuisine'); await button('Continuer')
    // Haltepunkt
    await etape('pause'); await button('Faire une pause'); await zeigt('genau hier weiter'); await fits('c3-08-pause'); await load(); await etape('pause'); c('nach der Pause geht es hier weiter', true); await button('Continuer')
    await etape('couvert'); await zeigt('mettre le couvert'); await zeigt('Das Kuvert?'); await fits('c3-09-couvert')
    if (fehler) { await button('une enveloppe'); await zeigt("C'est pour qui"); await fits('c3-09-umschlag'); await button('Continuer') } else { await button('ça veut dire, « mettre'); await zeigt('Bonne question'); await button('Continuer') }
    await spricht('c3-couvert'); c('Camille spricht nach „Continuer“ von selbst', true); await button('Afficher le texte'); await zeigt("ce n'est pas une enveloppe"); await button('Carnet'); c('Karte: noch nichts geklärt', (await fiches()) === 0); await button('Fermer')
    await button("Ah, d'accord"); await zeigt('un faux ami'); await button('Continuer'); await etape('table'); await spricht('c3-quatre'); c('Hörauftrag beginnt von selbst', true)
    await until('Meldung', () => js(`txt(document.querySelector('.avis')).includes('Noté dans le carnet')`)); await button('Carnet'); c('Karte: erstes Missverständnis', (await fiches()) === 1 && (await ansicht()).includes('À découvrir')); await fits('c3-10-karte'); await button('Fermer')
    // Tisch decken
    await button('Cacher le texte'); c('Hörauftrag: Text verdeckt', !(await ansicht()).includes('Ce soir, on est quatre')); const richtig = c3.table.objets.filter((x) => x.juste).map((x) => x.id)
    if (fehler) {
      await button('Vérifier'); await zeigt(c3.table.incomplet); await button('3'); await pose('assiettes', 'bols')
      for (const [da, weg] of [[c3.table.indice, c3.table.astuce], [c3.table.astuce, c3.table.modele], ['Ce soir, on est quatre', c3.table.astuce]]) { await button('Vérifier'); await zeigt(da); c('Tisch, Hilfe gestaffelt: ' + da.slice(0, 20), !(await ansicht()).includes(weg)) }
      await fits('c3-11-modell'); await pose('assiettes', 'bols')
    }
    await button('4'); await pose(...richtig); await fits('c3-11-tisch'); await button('Vérifier'); await etape('merci')
    // Merci
    await zeigt('Oh, il a l\'air super bon'); await button('Continuer'); await zeigt('Tu veux du gâteau ?'); c('nur eine Antwort: Merci', await js(`document.querySelectorAll('.feuille--scene .reponses button').length===1`)); await fits('c3-12-merci'); await button('Merci !'); await zeigt('ton assiette est vide'); await fits('c3-13-leer')
    if (fehler) { await button("il n'y a plus"); await zeigt('Ist der Kuchen leer'); await button("n'est pas bon"); await zeigt('Sie isst ihn selbst') }
    await button('je ne veux pas de gâteau'); await button('Afficher le texte'); await zeigt('ma mère a compris'); await button('Continuer'); await zeigt('goûter ton gâteau')
    if (fehler) { await button('Merci !'); await zeigt('Pas seulement'); await button('Je veux du gâteau'); await zeigt('un peu direct') }
    await button('Oui, je veux bien'); await zeigt('Il est vraiment très bon'); await button('je ne savais pas'); await zeigt("Ce n'est pas grave"); await button('Continuer')
    await etape('pouces'); await zeigt('presse mes pouces'); c('Opas zweite Nachricht', await js(`txt(document.querySelector('.message')).includes('Ich drücke ihr die Daumen')`)); await fits('c3-14-daumen')
    if (fehler) { await button('une tradition'); await zeigt('nicht wörtlich'); await imBlick('Tradition'); await button('Attention à tes mains'); await zeigt('Was wünscht man') }
    await button('bonne chance'); await zeigt('on croise les doigts'); await button('Continuer'); await etape('trier')
    await button('Carnet'); c('Karte: alle drei geklärt', (await fiches()) === 3 && !(await js(`txt(document.querySelector('.malentendus')).includes('À découvrir')`))); await fits('c3-15-karte-voll'); await button('Fermer')
    if (fehler) { await button('Vérifier'); await zeigt(c3.trier.incomplet); await trieC3('pas'); for (const da of [c3.trier.indice, c3.trier.astuce, c3.trier.modele]) { await button('Vérifier'); await zeigt(da) } await fits('c3-16-modell') }
    await trieC3(); await fits('c3-16-zuordnen'); await button('Vérifier'); await etape('blog')
    // Schreiben
    c('Schreibfeld erst nach der Wahl', !(await js(`!!document.querySelector('.libre')`))); await fits('c3-17-wahl')
    if (fehler) {
      await button('Les pouces'); await zeigt('Inès a compris que'); await ecrire('Trop court.'); await button('Envoyer'); await zeigt('Raconte un peu plus')
      await ecrire("Samedi soir, j'étais chez Camille. Je ne comprends pas le mot et tout le monde est autour de la table. Mon conseil : pose des questions et regarde bien."); await button('Envoyer'); await zeigt("Qu'est-ce qui s'est passé"); await zeigt('Nenne das Wort'); await zeigt('Envoyer quand même')
      await button('Le couvert'); await zeigt("J'ai pensé que"); c('Text bleibt beim Themenwechsel', (await js(`document.querySelector('.libre textarea').value`)).startsWith('Samedi soir'))
    } else await button('Le couvert')
    await ecrire(ARTICLE); await fits('c3-18-schreiben'); await button('Carnet'); await button('Fermer'); c('Text bleibt hinter dem Notizbuch', (await js(`document.querySelector('.libre textarea').value`)) === ARTICLE)
    await button('Envoyer'); await etape('fin'); await zeigt('pose des questions !'); await zeigt('parfaite pour le blog'); await zeigt('Camille m\'a expliqué : le couvert'); await zeigt('Mme Hopf'); await fits('c3-19-fin')
    c('keine Gerätestimme nötig', (await js('window.dit.length')) === 0, JSON.stringify(await js('window.dit')))
    c('Artikel wird nicht gespeichert', !(await js(`JSON.stringify(localStorage)`)).includes('Samedi'))
    await load(); await etape('fin'); await zeigt("n'est pas enregistré"); await button('Merci !'); await zeigt('Mon assiette était vide'); c('nach dem Neuladen: Text weg, alle Beispiele wählbar', true)
  }
  await run('chapitre3', async () => {
    await size(1400, 900); await fresh(sans.url); await button("C'est parti"); await tapSpot('panneau'); await opened('Sortie'); await button('Fermer'); await closed()
    await playC3(true)
    await kapitel(2); await etape('intro'); await kapitel(3); await etape('fin'); c('Kapitel 2 und 3 haben getrennte Stände', true)
    await kapitel(1); await ready(); await until('Hof', () => js(`!!document.querySelector('.champ')`)); c('Kapitel 1 behält seinen Stand', (await saved()).hints.join() === 'heure')
    await button('Chapitres'); await zeigt('Quel chapitre ?'); await button('Chapitre 1'); await closed(); c('aktuelles Kapitel schließt nur die Auswahl', true)
    await kapitel(3); await etape('fin'); await js(`document.querySelector('.barre nav button:last-child').click()`); await zeigt('Rejouer le chapitre ?'); await button('Oui, recommencer'); await etape('intro'); c('Neubeginn lässt Kapitel 1 in Ruhe', (await saved()).hints.join() === 'heure')
    for (const junk of ['kaputt{', '{"etape":"mond","ouvert":true}', 'null']) { await js(`localStorage.setItem('rendez-vous-marseille:chapitre3',${JSON.stringify(junk)})`); await load() }
    c('beschädigter Stand von Kapitel 3 startet trotzdem', true)
    // Ohne Aufnahme und ohne Stimme steht Camilles Text da
    const stumm = await parler([]); tonAus = true; await standC3('table'); await button('Écouter').catch(() => {}); await zeigt('Ce soir, on est quatre'); c('ohne Ton: Text sichtbar', true); tonAus = false; await p('Page.removeScriptToEvaluateOnNewDocument', { identifier: stumm.identifier })
    // Nur Tastatur: Satz bauen und Tisch decken
    const taste = async (key, code) => { for (const type of ['keyDown', 'keyUp']) await p('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code, ...(key === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }) }
    const vers = async (t) => { for (let i = 0; i < 60; i++) { if (await js(`document.activeElement.tagName==='BUTTON'&&txt(document.activeElement).includes(${JSON.stringify(t)})`)) return; await taste('Tab', 9) } throw new Error('Nicht per Tab erreichbar: ' + t) }
    await standC3('peser'); for (const x of c3.peser.solution) { await vers(c3.peser.phrases.find((y) => y.id === x).texte); await taste('Enter', 13) }
    await vers('Vérifier'); await taste('Enter', 13); await etape('balance'); c('Satz bauen nur mit der Tastatur', true)
    await standC3('table'); await vers('4'); await taste('Enter', 13); for (const x of c3.table.objets.filter((y) => y.juste)) { await vers(x.nom); await taste('Enter', 13) }
    await vers('Vérifier'); await taste('Enter', 13); await etape('merci'); c('Tisch decken nur mit der Tastatur', true)
  })
  await run('chapitre3handy', async () => { touch = true; await size(390, 844, true, 2); await fresh(sans.url); await button("C'est parti"); await closed(); await playC3(true); touch = false })
  await run('chapitre3tablet', async () => {
    touch = true; await size(1180, 820, true, 1); await fresh(sans.url); await button("C'est parti"); await closed(); await playC3(true)
    await size(820, 1180, true, 1); await js(`localStorage.clear()`); await load(); await button("C'est parti"); await closed(); await playC3(false)
    for (const [w, h] of [[320, 568], [844, 390]]) { await size(w, h, true, 1); for (const e of ['message', 'eplucher', 'peser', 'gant', 'table', 'pouces', 'trier', 'blog', 'fin']) { await standC3(e); await fits(`c3-klein-${w}-${e}`) }
      await standC3('message'); c(`Opas Nachricht ganz zu sehen: ${w}`, await js(`(()=>{const m=document.querySelector('.message');const b=m.parentElement.getBoundingClientRect();if(document.querySelector('.scene h2').getBoundingClientRect().top<b.bottom-1)return false;return m.offsetHeight>150&&m.offsetHeight<=m.parentElement.clientHeight+1&&m.scrollHeight<=m.clientHeight+1})()`)); await button('Apfelkuchen mit'); await zeigt('Je ne parle pas allemand'); await imBlick(`Nachfrage ${w}`); await shot(`c3-klein-${w}-nachfrage`) }
    touch = false
  })
  ws.close()
} finally {
  chrome.kill(); for (const x of [sans.s, avec.s, supabase.s]) { x.closeAllConnections(); x.close() }
  await new Promise((r) => (chrome.exitCode !== null || chrome.signalCode ? r() : chrome.once('exit', r)))
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
console.log(failed ? `${failed} von ${count} Prüfungen fehlgeschlagen` : `Alle ${count} Prüfungen bestanden`)
process.exitCode = failed ? 1 : 0
