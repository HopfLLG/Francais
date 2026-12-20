import data from './chapitre3.fr.json'
import type { Dialogue } from './commun'
import { soigner } from './jeu'

export const c3 = soigner(data)
export type ImageC3 = keyof typeof data.images
export const dialogues = c3.dialogues as unknown as Record<keyof typeof data.dialogues, Dialogue>

/** Ablauf des Kapitels. Aus dem Schritt ergibt sich auch, welche Missverständnisse im Notizbuch stehen. */
export const ETAPES = ['intro', 'message', 'eplucher', 'peser', 'balance', 'gant', 'four', 'pause', 'couvert', 'table', 'merci', 'pouces', 'trier', 'blog', 'fin'] as const
export type Etape = (typeof ETAPES)[number]

export type SujetId = 'couvert' | 'merci' | 'pouces'
/** Ab welchem Schritt ein Missverständnis geklärt ist */
const DEPUIS: Record<SujetId, Etape> = { couvert: 'table', merci: 'pouces', pouces: 'trier' }
export type Malentendu = { id: SujetId; malentendu: string; compris: string; etiquette?: string; veutDire: string; phrase: string }
export const MALENTENDUS = c3.carte.lignes as Malentendu[]
export const resolus = (etape: Etape) => MALENTENDUS.filter((m) => ETAPES.indexOf(etape) >= ETAPES.indexOf(DEPUIS[m.id]))

export const sujetDe = (id: SujetId) => c3.blog.sujets.find((s) => s.id === id)!
/** Der Text für den Blog, nur für diese Sitzung: wird nirgends gespeichert */
export type Article = { sujet: SujetId | null; texte: string }
