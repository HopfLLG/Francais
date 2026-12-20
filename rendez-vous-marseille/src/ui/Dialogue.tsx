import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/portrait-camille.svg'
import { useVoix } from '../audio/voix'
import { jeu, noeuds, type Indice } from '../content/jeu'
import { Aide, Cadre } from './Cadre'
import { Consigne } from './Consigne'
import { useGarde } from './garde'
import { IconeEcouter } from './icones'

type Props = { hints: Indice[]; texteVisible: boolean; onTexteVisible: (visible: boolean) => void; onLearn: (hint: Indice) => void; onClose: () => void }

export function Dialogue({ hints, texteVisible, onTexteVisible, onLearn, onClose }: Props) {
  const { nom, debut, reprise } = jeu.dialogue
  const [id, setId] = useState(hints.includes('lieu') ? reprise : debut)
  useGarde(id)
  const line = useRef<HTMLParagraphElement>(null)
  const node = noeuds[id]
  const { disponible, parle, dire, arreter } = useVoix(id, node.voix ?? node.texte)
  // Zuerst hören; lässt sich nichts abspielen, steht der Text da
  const visible = texteVisible || !disponible
  const answer = (vers: string | null) => {
    arreter()
    if (vers === null) return onClose()
    setId(vers)
    const hint = noeuds[vers].indice
    if (hint) onLearn(hint)
    // Der neue Satz wird vorgelesen; von dort führt Tab zu den Antworten
    requestAnimationFrame(() => line.current?.focus({ preventScroll: true }))
  }
  useEffect(() => {
    line.current?.closest('.feuille')?.scrollTo(0, 0)
  }, [id])
  return (
    <Cadre titre={nom} className="dialogue" onClose={onClose}>
      <img className="dialogue__portrait" src={portrait} alt="" />
      <div className="dialogue__texte">
        <Consigne>{visible ? jeu.consignes.lire : jeu.consignes.ecouter}</Consigne>
        <p className={`dialogue__phrase${visible ? '' : ' dialogue__phrase--cachee'}`} ref={line} tabIndex={-1} key={id}>{visible ? node.texte : <><span aria-hidden="true">…</span><span className="lecteur">{jeu.dialogue.ecoute}</span></>}</p>
        {disponible && (
          <div className="ecoute">
            {parle
              ? <button type="button" className="ecouter" onClick={arreter}><IconeEcouter /> {jeu.ui.arreter}</button>
              : <button type="button" className="ecouter" onClick={() => dire()}><IconeEcouter /> {jeu.ui.ecouter}</button>}
            <button type="button" className="secondaire" onClick={() => dire(true)}>{jeu.ui.plusLentement}</button>
            <button type="button" className="lien" onClick={() => onTexteVisible(!texteVisible)}>{visible ? jeu.ui.cacherTexte : jeu.ui.afficherTexte}</button>
          </div>
        )}
        <Aide key={`aide-${id}`}>{node.aide}</Aide>
      </div>
      <ul className="reponses">
        {node.reponses.map((r) => (
          <li key={r.texte}><button type="button" onClick={() => answer(r.vers)}>{r.texte}</button></li>
        ))}
      </ul>
    </Cadre>
  )
}
