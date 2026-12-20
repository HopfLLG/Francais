// Leise Hintergrundmusik. Sie beginnt erst nach einem Klick (vorher erlauben Browser keinen Ton),
// schweigt, solange jemand spricht oder die Seite im Hintergrund ist, und lässt sich abschalten.
// Die Lautstärke steckt in der Datei selbst: iPhones und iPads ignorieren „volume“.
import { useSyncExternalStore } from 'react'
import fichier from '../assets/musique.mp3'

const KEY = 'rendez-vous-marseille:musique'
const lireChoix = () => {
  try {
    return localStorage.getItem(KEY) !== 'non'
  } catch {
    return true
  }
}

let active = lireChoix()
let permise = false
const paroles = new Set<'camille' | 'joueur'>()
let piste: HTMLAudioElement | undefined
let reprise: ReturnType<typeof setTimeout> | undefined
const abonnes = new Set<() => void>()

function regler() {
  clearTimeout(reprise)
  if (!active || !permise || paroles.size || document.hidden) return piste?.pause()
  if (!piste) {
    // Erst jetzt laden: Wer die Musik abschaltet, lädt sie nicht
    piste = new Audio(fichier)
    piste.loop = true
  }
  // Scheitert es, bleibt das Spiel still; der nächste Klick versucht es erneut
  if (piste.paused) piste.play().catch(() => {})
}

window.addEventListener('click', () => {
  permise = true
  if (!paroles.size) regler()
})
document.addEventListener('visibilitychange', regler)

/** Schweigen, solange gesprochen wird; danach mit kurzer Pause weiter. */
export function pendantLaParole(qui: 'camille' | 'joueur', parle: boolean) {
  if (parle) paroles.add(qui)
  else paroles.delete(qui)
  if (paroles.size) return regler()
  clearTimeout(reprise)
  reprise = setTimeout(regler, 700)
}

export function basculerMusique() {
  active = !active
  try {
    localStorage.setItem(KEY, active ? 'oui' : 'non')
  } catch {
    // Ohne Speicher gilt die Wahl bis zum Neuladen
  }
  regler()
  for (const f of abonnes) f()
}

export const useMusique = () =>
  useSyncExternalStore((f) => {
    abonnes.add(f)
    return () => void abonnes.delete(f)
  }, () => active)
