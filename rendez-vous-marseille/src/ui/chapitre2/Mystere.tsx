import { useState } from 'react'
import { useVoix } from '../../audio/voix'
import { c2, dialogues, mystere, rang, texteDe, type Etape } from '../../content/chapitre2'
import { jeu } from '../../content/jeu'
import { Aide, Cadre } from '../Cadre'
import { Consigne } from '../Consigne'
import { Ecoute } from '../Ecoute'
import { IconeFait } from '../icones'

/** Camilles Bericht zum Nachhören, sobald man ihn im Gespräch gehört hat */
function Rapport() {
  const node = dialogues.recit.noeuds['c2-rapport']
  const voix = useVoix('c2-rapport', node.texte)
  const [montre, setMontre] = useState(false)
  const visible = montre || !voix.disponible
  return (
    <div className="exemple">
      <h3>{c2.carte.rapport}</h3>
      <Ecoute voix={voix}><button type="button" className="lien" onClick={() => setMontre(!montre)}>{visible ? jeu.ui.cacherTexte : jeu.ui.afficherTexte}</button></Ecoute>
      {visible && <p className="exemple__phrase">{node.texte}</p>}
    </div>
  )
}

/** Ermittlungskarte: offene Fragen, Vermutung, gesicherte Antworten */
export function Mystere({ etape, onClose }: { etape: Etape; onClose: () => void }) {
  const t = c2.carte
  return (
    <Cadre titre={jeu.ui.carnet} className="carnet" onClose={onClose}>
      <Consigne>{t.consigne}</Consigne>
      <div className="rdv mystere">
        <h3>{t.titre}</h3>
        <dl>
          {mystere(etape).map((l) => (
            <div key={l.id} data-sur={l.reponse !== null}>
              <dt>{l.question}</dt>
              <dd>{l.reponse ? <>{l.reponse} <IconeFait /></> : <>{l.piste} <span className="rdv__verifier">{t.aVerifier}</span></>}</dd>
            </div>
          ))}
        </dl>
      </div>
      {rang(etape) >= rang('trier') && <Rapport />}
      {rang(etape) >= rang('chercher') && (
        <div className="exemple">
          <h3>{c2.mot.faits}</h3>
          <ol className="faits">{c2.ordonner.solution.map((id) => <li key={id}>{texteDe(id)}</li>)}</ol>
        </div>
      )}
      <Aide>{t.aide}</Aide>
    </Cadre>
  )
}
