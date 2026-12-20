import { c2, texteDe } from '../../content/chapitre2'
import { commun, nomChapitre } from '../../content/commun'
import { conseilsMot } from '../../content/phrase'
import { Aide } from '../Cadre'
import { Personne } from '../commun/Personne'
import { Consigne } from '../Consigne'
import { Libre } from '../Libre'
import { Scene } from './Scene'

const t = c2.mot

export function Mot({ texte, onTexte, onFini }: { texte: string; onTexte: (texte: string) => void; onFini: () => void }) {
  return (
    <Scene titre={t.titreScene} image="classe" className="scene--large">
      <Personne qui="ines" />
      <p className="bulle bulle--recue">{t.messageInes}</p>
      <Libre contenu={t} consigne={t.consigneJeu} conseiller={conseilsMot} texte={texte} onTexte={onTexte} onEnvoyer={onFini} lignes={7} max={1200}>
        <div className="exemple">
          <h4>{t.faits}</h4>
          <ol className="faits">{c2.ordonner.solution.map((id) => <li key={id}>{texteDe(id)}</li>)}</ol>
        </div>
      </Libre>
    </Scene>
  )
}

export function Fin({ texte, onRejouer, onChapitre3 }: { texte: string; onRejouer: () => void; onChapitre3: () => void }) {
  const f = c2.fin
  return (
    <Scene titre={f.titre} image="autocollant" className="scene--large">
      <Consigne>{f.consigne}</Consigne>
      <div className="fil">
        <p className="bulle bulle--envoyee bulle--libre">{texte.trim() || <em>{t.perdu}</em>}</p>
        <Personne qui="blanc" />
        <p className="bulle bulle--recue">{t.reponse}</p>
      </div>
      <div className="exemple">
        <h3>{t.exempleTitre}</h3>
        <p className="exemple__phrase bulle--libre">{t.exemple}</p>
        <ul lang="de">{t.comparer.map((x) => <li key={x}>{x}</li>)}</ul>
        <p lang="de">{t.rappel}</p>
      </div>
      <p className="scene__fin">{f.texte}</p>
      <Personne qui="ines" />
      <p className="bulle bulle--recue">{f.ines}</p>
      <div className="actions">
        <button type="button" className="principal" onClick={onChapitre3}>{nomChapitre(3)}</button>
        <button type="button" className="secondaire" onClick={onRejouer}>{commun.ui.rejouer}</button>
      </div>
      <Aide>{f.aide}</Aide>
    </Scene>
  )
}
