import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/portrait-camille.svg'
import { direJoueur } from '../audio/joueur'
import { useVoix } from '../audio/voix'
import { jeu, noeuds, type Indice } from '../content/jeu'
import { Aide, Cadre } from './Cadre'
import { Consigne } from './Consigne'
import { Ecoute } from './Ecoute'
import { useGarde } from './garde'

type Props = { hints: Indice[]; texteVisible: boolean; onTexteVisible: (visible: boolean) => void; onLearn: (hint: Indice) => void; onClose: () => void }

export function Dialogue({ hints, texteVisible, onTexteVisible, onLearn, onClose }: Props) {
  const { nom, debut, reprise } = jeu.dialogue
  const [id, setId] = useState(hints.includes('lieu') ? reprise : debut)
  useGarde(id)
  const line = useRef<HTMLParagraphElement>(null)
  const node = noeuds[id]
  const voix = useVoix(id, node.voix ?? node.texte)
  const { disponible, dire, arreter } = voix
  // Immer die Fassung für den aktuellen Satz; null, sobald das Gespräch zu ist
  const suite = useRef<typeof dire | null>(null)
  useEffect(() => {
    suite.current = dire
    return () => void (suite.current = null)
  })
  // Zuerst hören; lässt sich nichts abspielen, steht der Text da
  const visible = texteVisible || !disponible
  const answer = (texte: string, vers: string | null) => {
    arreter()
    // Erst die Spielfigur, dann von selbst Camille
    direJoueur(texte, vers === null ? undefined : () => suite.current?.(false, true))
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
        <Ecoute voix={voix}>
          <button type="button" className="lien" onClick={() => onTexteVisible(!texteVisible)}>{visible ? jeu.ui.cacherTexte : jeu.ui.afficherTexte}</button>
        </Ecoute>
        <Aide key={`aide-${id}`}>{node.aide}</Aide>
      </div>
      <ul className="reponses">
        {node.reponses.map((r) => (
          <li key={r.texte}><button type="button" onClick={() => answer(r.texte, r.vers)}>{r.texte}</button></li>
        ))}
      </ul>
    </Cadre>
  )
}
