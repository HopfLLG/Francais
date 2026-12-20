import { c3, type ImageC3 } from '../../content/chapitre3'
import { Visuel } from '../commun/Scene'
import { IMAGES } from './images'

export const Vue = ({ id }: { id: ImageC3 }) => <Visuel src={IMAGES[id]} texte={c3.images[id]} />
