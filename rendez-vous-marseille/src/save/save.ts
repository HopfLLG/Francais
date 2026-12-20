import { INDICES, type Endroit, type Indice } from '../content/jeu'

export type Position = 'depart' | Endroit | 'gymnase' | 'place'
export type Save = { hints: Indice[]; position: Position; finished: boolean }
const POSITIONS: Position[] = ['depart', 'gauche', 'panneau', 'camille', 'droite', 'gymnase', 'place']
const KEY = 'rendez-vous-marseille:partie'

export const NEW_SAVE: Save = { hints: [], position: 'depart', finished: false }

/** Nimmt nur bekannte Werte an, egal was im Speicher steht. */
export function toSave(value: unknown): Save | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Record<string, unknown>
  return {
    hints: INDICES.filter((id) => Array.isArray(v.hints) && v.hints.includes(id)),
    position: POSITIONS.find((p) => p === v.position) ?? 'depart',
    finished: v.finished === true,
  }
}

export function readLocal(): Save | null {
  try {
    return toSave(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return null
  }
}

export function writeLocal(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    // Privater Modus oder voller Speicher: Das Spiel läuft ohne Speichern weiter.
  }
}
