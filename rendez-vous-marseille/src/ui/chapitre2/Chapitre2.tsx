import { c2, dialogues, ETAPES, mystere, texteDe, type Etape, type ImageC2 } from '../../content/chapitre2'
import type { NumeroChapitre } from '../../content/commun'
import { Chapitre } from '../commun/Chapitre'
import { Gespraech } from '../commun/Gespraech'
import { Ordonner, Trier } from '../commun/Ordre'
import { IMAGES } from './images'
import { Fin, Mot } from './Mot'
import { Mystere } from './Mystere'
import { Image } from './Scene'
import { Classe, Coffre, Description, MontrerPhoto } from './Trousse'

type Props = { etape: Etape; onEtape: (etape: Etape) => void; mot: string; onMot: (texte: string) => void; onChapitre: (n: NumeroChapitre) => void }
const connu = (e: Etape) => mystere(e).filter((l) => l.reponse).length + mystere(e).filter((l) => l.piste).length
const images = Object.values(IMAGES)
const vue = (id: string) => <Image id={id as ImageC2} />
const evenements = c2.ordonner.affichage.map((id) => ({ id, texte: texteDe(id) }))

export function Chapitre2({ etape, onEtape, mot, onMot, onChapitre }: Props) {
  return (
    <Chapitre numero={2} contenu={c2} etapes={ETAPES} etape={etape} onEtape={onEtape} connu={connu} Carnet={Mystere} images={images} onRejouer={() => onMot('')} onChapitre={onChapitre}>
      {({ lecture, suite, rejouer }) => {
        switch (etape) {
          case 'intro': return null
          case 'classe': return <Classe onFini={suite} />
          case 'description': return <Description onFini={suite} />
          case 'photo': return <MontrerPhoto onFini={suite} />
          case 'trier': return <Trier t={c2.trier} image={vue('cour')} onFini={suite} />
          case 'ordonner': return <Ordonner t={c2.ordonner} phrases={evenements} image={vue('cour')} onFini={suite} />
          case 'coffre': return <Coffre onFini={suite} />
          case 'mot': return <Mot texte={mot} onTexte={onMot} onFini={suite} />
          case 'fin': return <Fin texte={mot} onRejouer={rejouer} onChapitre3={() => onChapitre(3)} />
          default: return <Gespraech id={etape} dialogue={dialogues[etape]} vue={vue} {...lecture} onFini={suite} />
        }
      }}
    </Chapitre>
  )
}
