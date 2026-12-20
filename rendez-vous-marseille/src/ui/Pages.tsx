import { useEffect } from 'react'
import { useVoix } from '../audio/voix'
import { jeu, type Indice } from '../content/jeu'
import { Aide, Cadre } from './Cadre'
import { Consigne } from './Consigne'
import { Ecoute } from './Ecoute'

export function Introduction({ onClose }: { onClose: () => void }) {
  const t = jeu.intro
  const voix = useVoix('intro', [...t.texte, ...t.missions].join(' '))
  return (
    <Cadre titre={t.titre} className="carte">
      <Consigne>{jeu.consignes.intro}</Consigne>
      <Ecoute voix={voix} />
      {t.texte.map((p) => <p key={p}>{p}</p>)}
      <ol className="missions">{t.missions.map((m) => <li key={m}>{m}</li>)}</ol>
      <Aide>{t.aide}</Aide>
      <button type="button" className="principal" onClick={onClose}>{t.bouton}</button>
      <p className="credits">{t.credits}</p>
    </Cadre>
  )
}

/** Der Aushang aus der Nähe. Wer ihn öffnet, hat die Uhrzeit gefunden. */
export function Affiche({ onLearn, onClose }: { onLearn: (hint: Indice) => void; onClose: () => void }) {
  const t = jeu.panneau
  useEffect(() => onLearn(t.indice as Indice), [onLearn, t.indice])
  return (
    <Cadre titre={<><small>{t.surtitre}</small>{t.titre}</>} className="affiche" onClose={onClose}>
      <Consigne>{jeu.consignes.panneau}</Consigne>
      <p className="affiche__date">{t.date}</p>
      <p className="affiche__alerte">{t.alerte}</p>
      <p className="affiche__heure">
        <span>{t.etiquetteHeure}</span> <del>{t.ancienneHeure}</del> <ins>{t.nouvelleHeure}</ins>
      </p>
      <p className="affiche__note">{t.note}</p>
      <Aide>{t.aide}</Aide>
    </Cadre>
  )
}

export function Nouvelle({ onYes, onClose }: { onYes: () => void; onClose: () => void }) {
  const t = jeu.nouvelle
  return (
    <Cadre titre={t.titre} className="carte" onClose={onClose}>
      <Consigne>{jeu.consignes.nouvelle}</Consigne>
      <p>{t.texte}</p>
      <Aide>{t.aide}</Aide>
      <div className="actions">
        <button type="button" className="principal" onClick={onYes}>{t.oui}</button>
        <button type="button" className="secondaire" onClick={onClose}>{t.non}</button>
      </div>
    </Cadre>
  )
}
