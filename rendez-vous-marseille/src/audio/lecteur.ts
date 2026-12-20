// Ein einziger Audiospieler für alle Stimmen. Safari erlaubt Ton ohne neuen Klick nur auf einem Spieler,
// der schon durch einen Klick gestartet wurde: So kann Camille direkt nach der Spielfigur sprechen.
/** fini: zu Ende gespielt. refuse: Der Browser verlangt erst einen Klick. panne: Die Datei lädt nicht. */
export type Issue = 'fini' | 'refuse' | 'panne'

let piste: HTMLAudioElement | undefined
let tour = 0
let garde: ReturnType<typeof setTimeout> | undefined

// Beim ersten Antippen kurz Stille abspielen: Danach darf der Spieler auch ohne Klick sprechen.
// `touchend` zusätzlich, weil das Spielfeld auf Tablets kein `click` auslöst. Nach dem Wischen lehnt Safari ab, dann gilt das nächste Antippen.
const SILENCE = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA' + 'gICA'.repeat(133)
const liberer = () => {
  const a = (piste ??= new Audio())
  // Spielt schon etwas, hat dieser oder ein früherer Klick den Spieler freigeschaltet
  if (!a.paused) return libre()
  a.src = SILENCE
  a.play().then(libre, () => {})
}
const libre = () => {
  for (const geste of ['click', 'touchend']) window.removeEventListener(geste, liberer)
}
for (const geste of ['click', 'touchend']) window.addEventListener(geste, liberer)

/** Spielt eine Aufnahme und bricht die vorige ab. Die Rückgabe hält sie an; `fin` kommt dann nicht mehr. */
export function jouer(url: string, vitesse: number, fin: (issue: Issue) => void, debut?: () => void): () => void {
  const a = (piste ??= new Audio())
  const moi = ++tour
  const arreter = () => {
    if (moi !== tour) return false
    tour++
    clearTimeout(garde)
    a.pause()
    return true
  }
  const finir = (issue: Issue) => arreter() && fin(issue)
  clearTimeout(garde)
  garde = setTimeout(() => finir('panne'), 8000)
  a.onplaying = () => {
    if (moi !== tour) return
    clearTimeout(garde)
    debut?.()
  }
  a.onended = () => finir('fini')
  a.onerror = () => finir('panne')
  a.src = url
  a.preservesPitch = true
  a.defaultPlaybackRate = a.playbackRate = vitesse
  a.play().catch((e: unknown) => finir(e instanceof DOMException && e.name === 'NotAllowedError' ? 'refuse' : 'panne'))
  return arreter
}
