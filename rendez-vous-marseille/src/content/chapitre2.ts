import data from './chapitre2.fr.json'
import { soigner } from './jeu'

export type Personnage = 'camille' | 'ines' | 'mere' | 'blanc' | 'recit'
export type NoeudC2 = {
  qui: Personnage
  texte: string
  aide: string
  /** Abweichender Wortlaut zum Vorlesen */
  voix?: string
  /** Deutscher Tipp, sofort sichtbar */
  astuce?: string
  bruit?: string
  /** `lent`: Der nächste Satz läuft langsamer */
  reponses?: { texte: string; vers: string | null; lent?: boolean }[]
  /** Statt Antworten: Knopf „Continuer“ zum nächsten Satz, `null` beendet das Gespräch */
  suite?: string | null
}
export type DialogueC2 = { titre: string; image: ImageC2; debut: string; noeuds: Record<string, NoeudC2> }

export const c2 = soigner(data)
export type ImageC2 = keyof typeof data.images
export type DialogueId = keyof typeof data.dialogues
export const dialogues = c2.dialogues as unknown as Record<DialogueId, DialogueC2>

/** Ablauf des Kapitels. Aus dem Schritt ergibt sich auch, was auf der Ermittlungskarte steht. */
export const ETAPES = ['intro', 'classe', 'camille', 'ines', 'description', 'photo', 'pistou', 'recit', 'trier', 'ordonner', 'chercher', 'mere', 'coffre', 'mot', 'fin'] as const
export type Etape = (typeof ETAPES)[number]
export const rang = (e: Etape) => ETAPES.indexOf(e)

type Ligne = { id: 'qui' | 'quoi' | 'ou'; question: string; reponse: string | null; piste: string | null }
export function mystere(etape: Etape): Ligne[] {
  const { qui, quoi, ou } = c2.carte
  const depuis = (e: Etape) => rang(etape) >= rang(e)
  return [
    { id: 'qui', question: qui.question, reponse: depuis('pistou') ? qui.reponse : null, piste: null },
    { id: 'quoi', question: quoi.question, reponse: depuis('chercher') ? quoi.reponse : null, piste: null },
    { id: 'ou', question: ou.question, reponse: depuis('mot') ? ou.reponse : null, piste: depuis('mere') ? ou.piste : null },
  ]
}

/** Satz aus der Zuordnungsaufgabe, auch zum Ordnen und als Schreibhilfe */
export const texteDe = (id: string) => c2.trier.phrases.find((p) => p.id === id)!.texte
