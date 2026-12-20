import { useEffect, useId, useRef, type ReactNode } from 'react'
import { jeu } from '../content/jeu'
import { IconeFermer } from './icones'

type Props = { titre: ReactNode; className?: string; onClose?: () => void; children: ReactNode }

/** Gemeinsamer Rahmen: Überschrift bekommt beim Öffnen den Fokus, Escape schließt (siehe App). */
export function Cadre({ titre, className = '', onClose, children }: Props) {
  const id = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  return (
    <section className={`panneau-ui ${className}`} aria-labelledby={id}>
      <h2 id={id} ref={heading} tabIndex={-1}>{titre}</h2>
      {children}
      {onClose && (
        <button type="button" className="fermer" aria-label={jeu.ui.fermer} title={jeu.ui.fermer} onClick={onClose}><IconeFermer /></button>
      )}
    </section>
  )
}

/** Deutsche Hilfe zum Aufklappen */
export function Aide({ children }: { children: string }) {
  return (
    <details className="aide" lang="de">
      <summary>{jeu.ui.aide}</summary>
      <p>{children}</p>
    </details>
  )
}
