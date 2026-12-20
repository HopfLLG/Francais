// Spielstand von Kapitel 2 und 3: nur auf diesem Gerät, erst ab dem ersten Öffnen des Kapitels.
import { ETAPES as ETAPES_2, type Etape as Etape2 } from '../content/chapitre2'
import { ETAPES as ETAPES_3, type Etape as Etape3 } from '../content/chapitre3'

/** `ouvert`: Nach dem Neuladen geht es in diesem Kapitel weiter */
export type SaveChapitre<E extends string> = { etape: E; ouvert: boolean }
const cle = (n: 2 | 3) => `rendez-vous-marseille:chapitre${n}`

function lire<E extends string>(n: 2 | 3, etapes: readonly E[]): SaveChapitre<E> {
  try {
    const v = JSON.parse(localStorage.getItem(cle(n)) ?? 'null') as Record<string, unknown> | null
    return { etape: etapes.find((e) => e === v?.etape) ?? etapes[0], ouvert: v?.ouvert === true }
  } catch {
    return { etape: etapes[0], ouvert: false }
  }
}
export const readC2 = () => lire<Etape2>(2, ETAPES_2)
export const readC3 = () => lire<Etape3>(3, ETAPES_3)

export function writeChapitre(n: 2 | 3, save: SaveChapitre<string>) {
  try {
    localStorage.setItem(cle(n), JSON.stringify(save))
  } catch {
    // Privater Modus oder voller Speicher: Das Spiel läuft ohne Speichern weiter.
  }
}
