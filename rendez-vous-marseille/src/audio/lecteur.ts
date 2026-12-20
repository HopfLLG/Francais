// Ein einziger Audiospieler für alle Stimmen. Safari erlaubt Ton ohne neuen Klick nur auf einem Spieler,
// der schon durch einen Klick gestartet wurde: So kann Camille direkt nach der Spielfigur sprechen.
/** fini: zu Ende gespielt. refuse: Der Browser verlangt erst einen Klick. panne: Die Datei lädt nicht. */
export type Issue = 'fini' | 'refuse' | 'panne'

let piste: HTMLAudioElement | undefined
let tour = 0
let garde: ReturnType<typeof setTimeout> | undefined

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
