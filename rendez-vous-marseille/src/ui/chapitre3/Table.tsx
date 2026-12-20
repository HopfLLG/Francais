import { useState } from 'react'
import { c3, type ImageC3 } from '../../content/chapitre3'
import { commun } from '../../content/commun'
import { Aide } from '../Cadre'
import { useEssais } from '../commun/essais'
import { Retour } from '../commun/Ordre'
import { Replique, type Lecture } from '../commun/Replique'
import { Scene } from '../commun/Scene'
import { Consigne } from '../Consigne'
import { IMAGES } from './images'
import { Vue } from './Vue'

/** Hörauftrag: Wie viele Personen, welche Gegenstände? */
export function Table({ lecture, onFini }: { lecture: Lecture; onFini: () => void }) {
  const t = c3.table
  const [nombre, setNombre] = useState<number | null>(null)
  const [choix, setChoix] = useState<string[]>([])
  const essais = useEssais()
  const verifier = () => {
    if (nombre === null || !choix.length) return essais.signaler('incomplet')
    if (nombre === t.nombre && t.objets.every((o) => o.juste === choix.includes(o.id))) return onFini()
    essais.signaler('faux')
  }
  return (
    <Scene titre={t.titre} image={<Vue id="cuisine" />}>
      <Consigne>{t.consigne}</Consigne>
      <Replique parole={t.camille} {...lecture} />
      <div role="group" aria-labelledby="c3-combien" className="couvert">
        <h3 id="c3-combien">{t.combien}</h3>
        <ul className="morceaux">
          {t.nombres.map((n) => (
            <li key={n}><button type="button" aria-pressed={nombre === n} onClick={() => { essais.effacer(); setNombre(n) }}>{n}</button></li>
          ))}
        </ul>
      </div>
      <div role="group" aria-labelledby="c3-quoi" className="couvert">
        <h3 id="c3-quoi">{t.quoi}</h3>
        <ul className="morceaux">
          {t.objets.map((o) => {
            const src = IMAGES[o.id as ImageC3]
            return (
              <li key={o.id}>
                <button type="button" aria-pressed={choix.includes(o.id)} onClick={() => { essais.effacer(); setChoix((c) => (c.includes(o.id) ? c.filter((x) => x !== o.id) : [...c, o.id])) }}>
                  {src && <img className="couvert__objet" src={src} alt="" />}{o.nom}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <Retour t={t} essais={essais}><p>{t.camille.texte}</p></Retour>
      <div className="actions"><button type="button" className="principal" onClick={verifier}>{commun.ui.verifier}</button></div>
      <Aide>{t.aide}</Aide>
    </Scene>
  )
}
