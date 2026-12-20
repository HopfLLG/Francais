import type { ReactNode } from 'react'
import { commun } from '../../content/commun'
import { Cadre } from '../Cadre'

/** Bild mit Beschreibung. Solange es noch fehlt, steht dort die Beschreibung als Platzhalter. */
export function Visuel({ src, texte }: { src?: string; texte: string }) {
  if (src) return <img className="scene__photo" src={src} alt={texte} />
  return <p className="ebauche"><span>{commun.ui.image}</span> {texte}</p>
}

/** Bild des Ortes und daneben (auf kleinen Displays darunter) alles, was zu tun ist */
export function Scene({ titre, image, className = '', children }: { titre: string; image: ReactNode; className?: string; children: ReactNode }) {
  return (
    <Cadre titre={titre} className={`scene ${className}`}>
      <div className="scene__image">{image}</div>
      <div className="scene__texte">{children}</div>
    </Cadre>
  )
}
