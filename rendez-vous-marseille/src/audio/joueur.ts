// Stimme der Spielfigur: Die angetippte Antwort wird gesprochen. Fehlt die Aufnahme, bleibt es still, der Text steht ja da.
import textes from '../assets/voix/joueur/textes.json'
import { jouer } from './lecteur'
import { pendantLaParole } from './musique'

const FICHIERS = import.meta.glob<string>('../assets/voix/joueur/*.mp3', { eager: true, query: '?url', import: 'default' })
const URLS = new Map(Object.entries(textes).map(([id, texte]) => [texte, FICHIERS[`../assets/voix/joueur/${id}.mp3`]]))

let arreter: (() => void) | null = null

export function taireJoueur() {
  if (!arreter) return
  arreter()
  arreter = null
  pendantLaParole('joueur', false)
}

/** Läuft weiter, wenn sich das Gespräch dabei schließt („Merci !“). `ensuite` folgt danach, auch ohne Aufnahme,
    aber nicht, wenn die Spielfigur unterbrochen wird. */
export function direJoueur(texte: string, ensuite?: () => void) {
  taireJoueur()
  const url = URLS.get(texte.replaceAll('\u00a0', ' '))
  if (!url) return ensuite?.()
  pendantLaParole('joueur', true)
  arreter = jouer(url, 1, () => {
    arreter = null
    pendantLaParole('joueur', false)
    ensuite?.()
  })
}
