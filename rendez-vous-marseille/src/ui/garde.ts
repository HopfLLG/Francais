// Schutz vor Doppelklicks und gehaltener Enter-Taste: Kurz nach jedem Bildwechsel zählt kein Klick.
// Sonst träfe der zweite Klick den Knopf, der gerade erst an derselben Stelle erschienen ist.
import { useLayoutEffect } from 'react'

const PAUSE = 350
let jusqua = 0
export const tropTot = () => performance.now() < jusqua

/** Beginnt die Schutzpause neu, sobald sich `etape` ändert. */
export function useGarde(etape: unknown) {
  useLayoutEffect(() => {
    jusqua = performance.now() + PAUSE
  }, [etape])
}

const bouton = (e: Event) => e.target instanceof Element && e.target.closest('button')
window.addEventListener('click', (e) => {
  // detail 0: Tastatur oder Vorlesegerät. Dort verhindert die Abfrage unten die Wiederholung.
  if (e.detail === 0 || !tropTot() || !bouton(e)) return
  e.preventDefault()
  e.stopPropagation()
}, true)
window.addEventListener('keydown', (e) => {
  if (e.repeat && (e.key === 'Enter' || e.key === ' ') && bouton(e)) e.preventDefault()
}, true)
