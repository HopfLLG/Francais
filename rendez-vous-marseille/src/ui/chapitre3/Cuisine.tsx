import { useState } from 'react'
import { direJoueur } from '../../audio/joueur'
import { c3, type ImageC3 } from '../../content/chapitre3'
import { commun } from '../../content/commun'
import { Aide } from '../Cadre'
import { Choisir, type PhraseAChoisir } from '../commun/Choisir'
import { Ordonner } from '../commun/Ordre'
import { Pense } from '../commun/Personne'
import { Replique, type Lecture } from '../commun/Replique'
import { Scene } from '../commun/Scene'
import { Astuce, Consigne } from '../Consigne'
import { Vue } from './Vue'

const vue = (id: string) => <Vue id={id as ImageC3} />

/** Die Waage: Umschreibung aus Bausteinen */
export function Peser({ onFini }: { onFini: () => void }) {
  const t = c3.peser
  const fini = () => {
    direJoueur(t.solution.map((id) => t.phrases.find((p) => p.id === id)!.texte).join(' '))
    onFini()
  }
  return (
    <Ordonner t={t} phrases={t.phrases} brouillon={{ titre: t.brouillon, vide: t.vide }} image={<Vue id="cuisine" />} onFini={fini}>
      <Pense pensee={t.pense} vue={vue} />
    </Ordonner>
  )
}

type Phrase = PhraseAChoisir & { objet?: string; reaction?: { id: string; texte: string } }
/** Der Ofenhandschuh: Bei einem falschen Satz bringt Camille, was dazu passt */
export function Gant({ lecture, onFini }: { lecture: Lecture; onFini: () => void }) {
  const t = c3.gant
  const phrases: Phrase[] = t.phrases
  return (
    <Choisir
      t={{ ...t, phrases }}
      image={<Vue id="cuisine" />}
      avant={<Pense pensee={t.pense} vue={vue} />}
      erreur={([p]) => p?.reaction && (
        <Replique parole={p.reaction} auto {...lecture}>
          {p.objet && <div className="objet__image objet__image--grand">{vue(p.objet)}</div>}
          <Astuce><p lang="de">{p.indice}</p></Astuce>
        </Replique>
      )}
      onFini={onFini}
    />
  )
}

/** Haltepunkt in der Mitte. Der Stand ist hier schon gespeichert. */
export function Pause({ onFini }: { onFini: () => void }) {
  const t = c3.pause
  const [pause, setPause] = useState(false)
  return (
    <Scene titre={t.titre} image={<Vue id="cuisine" />}>
      <Consigne>{t.consigne}</Consigne>
      <p>{t.texte}</p>
      <div role="status">{pause && <Astuce><p><strong>{t.merci}</strong></p><p lang="de">{t.merciAide}</p></Astuce>}</div>
      <div className="actions">
        <button type="button" className="principal" onClick={onFini}>{commun.ui.continuer}</button>
        {!pause && <button type="button" className="secondaire" onClick={() => setPause(true)}>{t.pause}</button>}
      </div>
      <Aide>{t.aide}</Aide>
    </Scene>
  )
}
