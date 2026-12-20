// Spielstand von Kapitel 2: nur auf diesem Gerät, erst ab dem ersten Öffnen des Kapitels.
import { ETAPES, type Etape } from '../content/chapitre2'

/** `ouvert`: Nach dem Neuladen geht es in Kapitel 2 weiter */
export type SaveC2 = { etape: Etape; ouvert: boolean }
const KEY = 'rendez-vous-marseille:chapitre2'

export function readC2(): SaveC2 {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Record<string, unknown> | null
    return { etape: ETAPES.find((e) => e === v?.etape) ?? 'intro', ouvert: v?.ouvert === true }
  } catch {
    return { etape: 'intro', ouvert: false }
  }
}

export function writeC2(save: SaveC2) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    // Privater Modus oder voller Speicher: Das Spiel läuft ohne Speichern weiter.
  }
}
