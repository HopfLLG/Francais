import { c3, dialogues, ETAPES, resolus, type Article, type Etape, type ImageC3 } from '../../content/chapitre3'
import type { NumeroChapitre } from '../../content/commun'
import { Chapitre } from '../commun/Chapitre'
import { Gespraech } from '../commun/Gespraech'
import { Ecrire, Fin, Poli } from './Blog'
import { Gant, Pause, Peser } from './Cuisine'
import { IMAGES } from './images'
import { Malentendus } from './Malentendus'
import { Table } from './Table'
import { Vue } from './Vue'

type Props = { etape: Etape; onEtape: (etape: Etape) => void; article: Article; onArticle: (a: Article) => void; onChapitre: (n: NumeroChapitre) => void }
const images = Object.values(IMAGES)
const vue = (id: string) => <Vue id={id as ImageC3} />

export function Chapitre3({ etape, onEtape, article, onArticle, onChapitre }: Props) {
  return (
    <Chapitre numero={3} contenu={c3} etapes={ETAPES} etape={etape} onEtape={onEtape} connu={(e) => resolus(e).length} Carnet={Malentendus} images={images} onRejouer={() => onArticle({ sujet: null, texte: '' })} onChapitre={onChapitre}>
      {({ lecture, suite, rejouer }) => {
        switch (etape) {
          case 'intro': return null
          case 'peser': return <Peser onFini={suite} />
          case 'gant': return <Gant lecture={lecture} onFini={suite} />
          case 'pause': return <Pause onFini={suite} />
          case 'table': return <Table lecture={lecture} onFini={suite} />
          case 'trier': return <Poli onFini={suite} />
          case 'blog': return <Ecrire article={article} onArticle={onArticle} onFini={suite} />
          case 'fin': return <Fin article={article} lecture={lecture} onRejouer={rejouer} />
          default: return <Gespraech id={etape} dialogue={dialogues[etape]} vue={vue} {...lecture} onFini={suite} />
        }
      }}
    </Chapitre>
  )
}
