import { jeu, type Indice } from '../content/jeu'
import { IconeFait } from './icones'

const t = jeu.rendezvous

/** Terminkarte: Was noch nicht herausgefunden ist, steht mit der alten Angabe und „À vérifier“ da. */
export function Rendezvous({ hints }: { hints: Indice[] }) {
  const ligne = (etiquette: string, texte: string, sur: boolean) => (
    <div data-sur={sur}>
      <dt>{etiquette}</dt>
      <dd>{texte} {sur ? <IconeFait /> : <span className="rdv__verifier">{t.aVerifier}</span>}</dd>
    </div>
  )
  const heure = hints.includes('heure')
  const lieu = hints.includes('lieu')
  return (
    <div className="rdv">
      <h3>{t.titre}</h3>
      <dl>
        {ligne(t.jour.etiquette, t.jour.texte, true)}
        {ligne(t.heure.etiquette, heure ? t.heure.nouveau : t.heure.ancien, heure)}
        {ligne(t.lieu.etiquette, lieu ? t.lieu.nouveau : t.lieu.ancien, lieu)}
      </dl>
    </div>
  )
}
