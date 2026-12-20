import gymnase from '../assets/lieu-gymnase.svg'
import place from '../assets/lieu-place.svg'
import { jeu, type Indice } from '../content/jeu'
import { Aide, Cadre } from './Cadre'

type Props = { lieu: 'gymnase' | 'place'; hints: Indice[]; onBack: () => void; onCarnet: () => void; onWrite: () => void }

export function Lieu({ lieu, hints, onBack, onCarnet, onWrite }: Props) {
  const t = jeu.lieux[lieu]
  const p = jeu.lieux.place
  const ready = lieu === 'place' && hints.includes('lieu') && hints.includes('heure')
  const suite = lieu === 'gymnase' ? jeu.lieux.gymnase.conseil : !hints.includes('lieu') ? p.sansLieu : !hints.includes('heure') ? p.sansHeure : p.trouve
  return (
    <Cadre titre={t.titre} className="lieu">
      <img className="lieu__image" src={lieu === 'gymnase' ? gymnase : place} alt={t.image} width="640" height="400" />
      <div className="lieu__texte">
        <p>{t.texte}</p>
        <p><strong>{suite}</strong></p>
        <Aide>{t.aide}</Aide>
      </div>
      <div className="actions">
        {ready && <button type="button" className="principal" onClick={onWrite}>{p.ecrire}</button>}
        <button type="button" className={ready ? 'secondaire' : 'principal'} onClick={onBack}>{jeu.ui.retourCour}</button>
        <button type="button" className="secondaire" onClick={onCarnet}>{jeu.ui.ouvrirCarnet}</button>
      </div>
    </Cadre>
  )
}
