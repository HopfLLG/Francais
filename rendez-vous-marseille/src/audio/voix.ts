// Camilles Stimme: zuerst die Aufnahme, sonst die französische Stimme des Geräts, sonst nur Text.
// Gerätestimmen nur, wenn sie lokal laufen: Der Text verlässt das Gerät nicht.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import textes from '../assets/voix/textes.json'
import { apresJoueur, taireJoueur } from './joueur'
import { jouer } from './lecteur'
import { pendantLaParole } from './musique'

const FICHIERS = import.meta.glob<string>('../assets/voix/*.mp3', { eager: true, query: '?url', import: 'default' })
const simple = (texte: string) => texte.replaceAll('\u00a0', ' ')
/** Scheitert eine Aufnahme, fehlt meist das Netz: dann bis zum Neuladen keine weitere versuchen */
let sansFichiers = false
/** Adresse der Aufnahme. Wurde der Text seither geändert, passt sie nicht mehr und wird übergangen. */
const aufnahme = (id: string, texte: string) =>
  !sansFichiers && (textes as Record<string, string>)[id] === simple(texte) ? FICHIERS[`../assets/voix/${id}.mp3`] : undefined

const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis
const FEMMES = /am[ée]lie|audrey|aur[ée]lie|marie|virginie|denise|hortense|julie|caroline/i
/** Künstlich klingende Apple-Stimmen: nur, wenn es nichts anderes gibt */
const ROBOTS = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i

const note = (v: SpeechSynthesisVoice) =>
  (/^fr[-_]fr/i.test(v.lang) ? 4 : 0) + (FEMMES.test(v.name) ? 2 : 0) + (/premium|enhanced|natural/i.test(v.name) ? 1 : 0) - (ROBOTS.test(v.name) ? 8 : 0)

let echec = false
const trouver = () =>
  echec ? null : ((synth?.getVoices() ?? []).filter((v) => v.localService && /^fr/i.test(v.lang)).sort((a, b) => note(b) - note(a))[0] ?? null)

// Manche Browser liefern die Stimmen erst nach einer Weile
let voix = trouver()
const abonnes = new Set<() => void>()
const actualiser = () => {
  voix = trouver()
  for (const f of abonnes) f()
}
synth?.addEventListener?.('voiceschanged', actualiser)
const abonner = (f: () => void) => {
  abonnes.add(f)
  actualiser()
  return () => void abonnes.delete(f)
}

/** Ist weder Aufnahme noch Stimme da oder fällt beides aus, ist `disponible` false. Dann zeigt das Spiel den Text. */
export function useVoix(id: string, texte: string) {
  const disponible = useSyncExternalStore(abonner, () => aufnahme(id, texte) !== undefined || voix !== null)
  const [parle, setParle] = useState(false)
  /** Welcher Satz schon zu hören war */
  const [entendu, setEntendu] = useState<string | null>(null)
  // Die Referenz hält die Äußerung fest, sonst bricht Chrome mitunter mitten im Satz ab
  const actuelle = useRef<{ arreter: () => void; u?: SpeechSynthesisUtterance } | null>(null)
  const garde = useRef<ReturnType<typeof setTimeout>>(undefined)

  const arreter = useCallback(() => {
    clearTimeout(garde.current)
    const a = actuelle.current
    actuelle.current = null
    a?.arreter()
    setParle(false)
  }, [])
  useEffect(() => arreter, [arreter])
  useEffect(() => {
    if (!parle) return
    pendantLaParole('camille', true)
    return () => pendantLaParole('camille', false)
  }, [parle])

  const lire = (lent: boolean, auto: boolean) => {
    if (!synth || !voix) return
    const u = new SpeechSynthesisUtterance(simple(texte))
    u.voice = voix
    u.lang = voix.lang
    u.rate = lent ? 0.6 : 0.9
    const rater = () => {
      if (actuelle.current?.u !== u) return
      // Von selbst gestartet darf es scheitern: Manche Browser verlangen dafür einen Klick
      if (!auto) echec = true
      arreter()
      actualiser()
    }
    u.onstart = () => {
      clearTimeout(garde.current)
      setEntendu(id)
    }
    u.onend = () => actuelle.current?.u === u && arreter()
    u.onerror = rater
    actuelle.current = { u, arreter: () => synth.cancel() }
    garde.current = setTimeout(rater, 5000)
    setParle(true)
    synth.speak(u)
  }

  /** `auto`: von selbst gestartet. Lehnt der Browser das ab, bleibt der Hörknopf. */
  const dire = (lent = false, auto = false) => {
    taireJoueur()
    arreter()
    const url = aufnahme(id, texte)
    if (!url) return lire(lent, auto)
    setParle(true)
    actuelle.current = {
      arreter: jouer(url, lent ? 0.75 : 1, (issue) => {
        arreter()
        if (issue === 'fini' || (issue === 'refuse' && auto)) return
        if (issue === 'panne') sansFichiers = true
        actualiser()
        lire(lent, auto)
      }, () => setEntendu(id)),
    }
  }
  return { disponible, parle, dejaEntendu: entendu === id, dire, arreter }
}

/** Camille spricht von selbst, sobald ihr Satz erscheint, aber erst nach der Spielfigur. `tour` ändert sich mit jedem Satz; `dire` ist null, wenn sie nichts sagt. */
export function useSpontane(tour: unknown, dire: ((lent: boolean, auto: boolean) => void) | null, lent = false) {
  const actuel = useRef({ dire, lent })
  useEffect(() => {
    actuel.current = { dire, lent }
  })
  useEffect(() => apresJoueur(() => actuel.current.dire?.(actuel.current.lent, true)), [tour])
}
