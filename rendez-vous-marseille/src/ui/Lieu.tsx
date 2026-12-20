import gymnase from '../assets/lieu-gymnase.webp'
import place from '../assets/lieu-place.webp'
import { jeu, type Indice } from '../content/jeu'
import { Aide, Cadre } from './Cadre'
import { Astuce, Consigne } from './Consigne'

type Props = { lieu: 'gymnase' | 'place'; hints: Indice[]; detours: number; onBack: () => void; onCarnet: () => void; onWrite: () => void }

export function Lieu({ lieu, hints, detours, onBack, onCarnet, onWrite }: Props) {
  const t = jeu.lieux[lieu]
  const p = jeu.lieux.place
  const ready = lieu === 'place' && hints.includes('lieu') && hints.includes('heure')
  const suite = lieu === 'gymnase' ? jeu.lieux.gymnase.conseil : !hints.includes('lieu') ? p.sansLieu : !hints.includes('heure') ? p.sansHeure : p.trouve
  // Wer mehrmals hier landet, bekommt jedes Mal einen genaueren Tipp
  const e = jeu.lieux.gymnase.encore
  const tip = lieu === 'gymnase' && detours > 1 ? (!hints.includes('chemin') ? e.sansChemin : detours > 2 ? e.montrer : e.chemin) : null
  return (
    <Cadre titre={t.titre} className="lieu">
      <div className="lieu__image"><img src={lieu === 'gymnase' ? gymnase : place} alt={t.image} width="640" height="400" /></div>
      <div className="lieu__texte">
        <Consigne>{ready ? jeu.consignes.ecrire : jeu.consignes.lieu}</Consigne>
        <p>{t.texte}</p>
        <p><strong>{suite}</strong></p>
        {tip && <Astuce><p lang="de">{tip}</p></Astuce>}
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
