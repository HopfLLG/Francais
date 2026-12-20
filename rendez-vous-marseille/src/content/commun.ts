// Was sich Kapitel 2 und 3 teilen: Figuren, Beschriftungen und der Aufbau eines Gesprächs
import data from './commun.fr.json'
import { soigner } from './jeu'

export const commun = soigner(data)
export type Personnage = keyof typeof data.personnages
/** Bild neben dem Text. `allemand`: deutsches Wort oder Gedanke der Spielfigur */
export type Pensee = { image: string; allemand: string }
export type Noeud = {
  /** `moi`: die Spielfigur, `recit`: Erzähltext */
  qui: Personnage
  texte: string
  aide: string
  /** Abweichender Wortlaut zum Vorlesen */
  voix?: string
  /** Deutscher Tipp, sofort sichtbar */
  astuce?: string
  /** Bedienhinweis, wenn der übliche nicht passt */
  consigne?: string
  bruit?: string
  /** Anderes Bild als im übrigen Gespräch */
  image?: string
  /** Bild dessen, was gerade jemand bringt */
  objet?: string
  /** Denkblase der Spielfigur */
  pense?: Pensee
  /** `lent`: Der nächste Satz läuft langsamer */
  reponses?: { texte: string; vers: string | null; lent?: boolean }[]
  /** Statt Antworten: Knopf „Continuer“ zum nächsten Satz, `null` beendet das Gespräch */
  suite?: string | null
}
export type Dialogue = {
  titre: string
  image: string
  debut: string
  /** Handynachricht, die während des ganzen Gesprächs sichtbar bleibt */
  message?: { qui: Personnage; texte: string; photo?: string }
  /** Denkblase für alle Abschnitte ohne eigene */
  pense?: Pensee
  noeuds: Record<string, Noeud>
}

/** Ein Satz von Camille außerhalb eines Gesprächs. `id` ist der Name der Aufnahme. */
export type Parole = { id: string; texte: string; voix?: string }

export type NumeroChapitre = 1 | 2 | 3
export const nomChapitre = (n: NumeroChapitre) => `${commun.ui.chapitre} ${n}`
