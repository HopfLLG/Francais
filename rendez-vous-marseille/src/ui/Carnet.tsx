import chemin from '../assets/croquis-chemin.svg'
import heure from '../assets/croquis-heure.svg'
import lieu from '../assets/croquis-lieu.svg'
import { INDICES, jeu, type Indice } from '../content/jeu'
import { Aide, Cadre } from './Cadre'
import { Consigne } from './Consigne'
import { Rendezvous } from './Rendezvous'

const croquis = { heure, lieu, chemin }

export function Carnet({ hints, onClose, onCour }: { hints: Indice[]; onClose: () => void; onCour: () => void }) {
  const t = jeu.carnet
  return (
    <Cadre titre={t.titre} className="carnet" onClose={onClose}>
      <Consigne>{hints.length ? jeu.consignes.carnet : jeu.consignes.carnetVide}</Consigne>
      <Rendezvous hints={hints} />
      <ul className="carnet__notes">
        {INDICES.filter((id) => hints.includes(id)).map((id) => (
          <li key={id}>
            <img src={croquis[id]} alt="" width="160" height="120" />
            <div>
              <h3>{jeu.indices[id].titre}</h3>
              <p>{jeu.indices[id].texte}</p>
              <p className="carnet__source">{t.source} {jeu.indices[id].source}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="carnet__reste">{hints.length === 0 ? t.vide : hints.length < INDICES.length ? t.reste : t.complet}</p>
      {!(hints.includes('heure') && hints.includes('lieu')) && <div className="actions"><button type="button" className="principal" onClick={onCour}>{jeu.ui.allerCour}</button></div>}
      <Aide>{t.aide}</Aide>
    </Cadre>
  )
}
