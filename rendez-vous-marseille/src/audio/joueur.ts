// Stimme der Spielfigur: Die angetippte Antwort wird gesprochen. Fehlt die Aufnahme, bleibt es still, der Text steht ja da.
import textes from '../assets/voix/joueur/textes.json'
import { jouer } from './lecteur'
import { pendantLaParole } from './musique'

const FICHIERS = import.meta.glob<string>('../assets/voix/joueur/*.mp3', { eager: true, query: '?url', import: 'default' })
const URLS = new Map(Object.entries(textes).map(([id, texte]) => [texte, FICHIERS[`../assets/voix/joueur/${id}.mp3`]]))

let arreter: (() => void) | null = null
/** Was nach der Spielfigur drankommt; entfällt, wenn sie unterbrochen wird */
let ensuite: (() => void) | null = null

export function taireJoueur() {
  ensuite = null
  if (!arreter) return
  arreter()
  arreter = null
  pendantLaParole('joueur', false)
}

/** Läuft weiter, wenn sich das Gespräch dabei schließt („Merci !“). */
export function direJoueur(texte: string) {
  taireJoueur()
  const url = URLS.get(texte.replaceAll('\u00a0', ' '))
  if (!url) return
  pendantLaParole('joueur', true)
  arreter = jouer(url, 1, () => {
    arreter = null
    pendantLaParole('joueur', false)
    const f = ensuite
    ensuite = null
    f?.()
  })
}

/** Ruft `f` auf, sobald die Spielfigur fertig ist, sonst sofort. Die Rückgabe nimmt es zurück. */
export function apresJoueur(f: () => void): () => void {
  if (arreter) ensuite = f
  else f()
  return () => {
    if (ensuite === f) ensuite = null
  }
}
