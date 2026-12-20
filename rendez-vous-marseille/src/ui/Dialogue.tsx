import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/portrait-camille.svg'
import { jeu, noeuds, type Indice } from '../content/jeu'
import { Aide, Cadre } from './Cadre'

type Props = { hints: Indice[]; onLearn: (hint: Indice) => void; onClose: () => void }

export function Dialogue({ hints, onLearn, onClose }: Props) {
  const { nom, debut, reprise } = jeu.dialogue
  const [id, setId] = useState(hints.includes('lieu') ? reprise : debut)
  const line = useRef<HTMLParagraphElement>(null)
  const node = noeuds[id]
  const answer = (vers: string | null) => {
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
        <p className="dialogue__phrase" ref={line} tabIndex={-1} key={id}>{node.texte}</p>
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
