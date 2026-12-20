import data from './jeu.fr.json'

export type Indice = 'heure' | 'lieu' | 'chemin'
export type Endroit = 'gauche' | 'panneau' | 'camille' | 'droite'
export type Noeud = {
  texte: string
  aide: string
  /** Abweichender Wortlaut zum Vorlesen */
  voix?: string
  indice?: Indice
  reponses: { texte: string; vers: string | null }[]
}

/** Geschützte Leerzeichen nach französischer Regel, damit „?“ oder „h 30“ nie allein in der nächsten Zeile steht.
    In der JSON-Datei genügen normale Leerzeichen. */
export const soigner = <T,>(v: T): T => {
  if (typeof v === 'string') return v.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) h (\d)/g, '$1\u00a0h\u00a0$2') as T
  if (Array.isArray(v)) return v.map(soigner) as T
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, soigner(x)])) as T
  return v
}

export const jeu = soigner(data)
export const noeuds = jeu.dialogue.noeuds as Record<string, Noeud>
export const INDICES: Indice[] = ['heure', 'lieu', 'chemin']
/** Reihenfolge im Hof von links nach rechts, zugleich Tab-Reihenfolge */
export const ENDROITS: Endroit[] = ['gauche', 'panneau', 'camille', 'droite']
