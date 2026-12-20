import type { ReactNode } from 'react'
import ciel from '../../assets/ciel.svg'
import facades from '../../assets/facades.svg'
import platane from '../../assets/platane.svg'
import { c2, type ImageC2 } from '../../content/chapitre2'
import { Scene as Cadre, Visuel } from '../commun/Scene'
import { IMAGES } from './images'

export function Image({ id }: { id: ImageC2 }) {
  const texte = c2.images[id]
  if (id === 'cour')
    return (
      <div className="scene__cour" role="img" aria-label={texte}>
        <img src={ciel} alt="" /><img src={facades} alt="" /><img className="scene__platane" src={platane} alt="" />
      </div>
    )
  return <Visuel src={IMAGES[id]} texte={texte} />
}

export const Scene = ({ image, ...reste }: { titre: string; image: ImageC2; className?: string; children: ReactNode }) => <Cadre image={<Image id={image} />} {...reste} />
