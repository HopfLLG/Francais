import { useEffect, useRef, useState } from 'react'

type Probleme = { type: 'faux' | 'incomplet'; n: number } | null
export type Essais = ReturnType<typeof useEssais>

/** Zählt die Versuche: Danach richtet sich, wie genau die Hilfe ist */
export function useEssais() {
  const [faux, setFaux] = useState(0)
  const [probleme, setProbleme] = useState<Probleme>(null)
  const signaler = (type: 'faux' | 'incomplet') => {
    if (type === 'faux') setFaux((n) => n + 1)
    setProbleme((p) => ({ type, n: (p?.n ?? 0) + 1 }))
  }
  // Die Rückmeldung erscheint unter der Aufgabe, oft am unteren Rand: ins Bild holen
  const retour = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (probleme) retour.current?.scrollIntoView({ block: 'nearest' })
  }, [probleme])
  return { faux, probleme, retour, signaler, effacer: () => setProbleme(null) }
}
