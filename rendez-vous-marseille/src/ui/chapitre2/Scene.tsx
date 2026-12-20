import type { ReactNode } from 'react'
import ciel from '../../assets/ciel.svg'
import facades from '../../assets/facades.svg'
import gymnase from '../../assets/lieu-gymnase.webp'
import platane from '../../assets/platane.svg'
import { c2, type ImageC2 } from '../../content/chapitre2'
import { Cadre } from '../Cadre'

/** Fertige Bilder. Alle anderen erscheinen als beschriftete Platzhalter, bis sie hier eingetragen sind. */
const IMAGES: Partial<Record<ImageC2, string>> = { gymnase }

export function Image({ id }: { id: ImageC2 }) {
  const texte = c2.images[id]
  if (id === 'cour')
    return (
      <div className="scene__cour" role="img" aria-label={texte}>
        <img src={ciel} alt="" /><img src={facades} alt="" /><img className="scene__platane" src={platane} alt="" />
      </div>
    )
  const src = IMAGES[id]
  if (src) return <img className="scene__photo" src={src} alt={texte} />
  return <p className="ebauche"><span>{c2.ui.image}</span> {texte}</p>
}

/** Bild des Ortes und daneben (auf kleinen Displays darunter) alles, was zu tun ist */
export function Scene({ titre, image, className = '', children }: { titre: string; image: ImageC2; className?: string; children: ReactNode }) {
  return (
    <Cadre titre={titre} className={`scene ${className}`}>
      <div className="scene__image"><Image id={image} /></div>
      <div className="scene__texte">{children}</div>
    </Cadre>
  )
}
