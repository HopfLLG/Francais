import { c3, MALENTENDUS, resolus, type Etape, type Malentendu } from '../../content/chapitre3'
import { jeu } from '../../content/jeu'
import { Aide, Cadre } from '../Cadre'
import { Consigne } from '../Consigne'

const t = c3.carte

/** Eine Zeile der Karte: im Notizbuch und beim Schreiben */
export function Fiche({ m }: { m: Malentendu }) {
  return (
    <div className="fiche">
      <h4>{m.malentendu}</h4>
      <dl>
        <div><dt>{t.compris}</dt><dd>{m.compris}</dd></div>
        <div><dt>{m.etiquette ?? t.veutDire}</dt><dd>{m.veutDire}</dd></div>
        <div><dt>{t.phrase}</dt><dd>{m.phrase}</dd></div>
      </dl>
    </div>
  )
}

/** Notizbuch: die drei Missverständnisse, nacheinander aufgedeckt */
export function Malentendus({ etape, onClose }: { etape: Etape; onClose: () => void }) {
  const connus = resolus(etape)
  return (
    <Cadre titre={jeu.ui.carnet} className="carnet" onClose={onClose}>
      <Consigne>{t.consigne}</Consigne>
      <div className="malentendus">
        <h3>{t.titre}</h3>
        <ol>
          {MALENTENDUS.map((m) => <li key={m.id}>{connus.includes(m) ? <Fiche m={m} /> : <span className="rdv__verifier">{t.aDecouvrir}</span>}</li>)}
        </ol>
      </div>
      <Aide>{t.aide}</Aide>
    </Cadre>
  )
}
