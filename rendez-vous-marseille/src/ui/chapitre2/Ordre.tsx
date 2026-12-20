import { useState } from 'react'
import { c2, texteDe } from '../../content/chapitre2'
import { Aide } from '../Cadre'
import { Astuce, Consigne, Erreur } from '../Consigne'
import { Scene } from './Scene'

const { trier, ordonner } = c2
type Categorie = keyof typeof trier.categories
const CATEGORIES = Object.keys(trier.categories) as Categorie[]

type Probleme = { type: 'faux' | 'incomplet'; n: number } | null
/** Erster Fehler: Verweis. Zweiter: genauer Tipp. Ab dem dritten: Musterlösung zum Nachbauen. */
function Retour({ t, probleme, faux, children }: { t: typeof trier | typeof ordonner; probleme: Probleme; faux: number; children: React.ReactNode }) {
  return (
    <div role="alert">
      {probleme && (
        <div key={probleme.n}>
          {probleme.type === 'incomplet'
            ? <Astuce><p>{t.incomplet}</p><p lang="de">{t.incompletAide}</p></Astuce>
            : <>
              <Erreur>{t.faux}</Erreur>
              <Astuce>{faux < 3 ? <p lang="de">{faux < 2 ? t.indice : t.astuce}</p> : <><p lang="de"><strong>{t.modele}</strong></p>{children}</>}</Astuce>
            </>}
        </div>
      )}
    </div>
  )
}

export function Trier({ onFini }: { onFini: () => void }) {
  const [choix, setChoix] = useState<Record<string, Categorie>>({})
  const [faux, setFaux] = useState(0)
  const [probleme, setProbleme] = useState<Probleme>(null)
  const verifier = () => {
    const complet = trier.phrases.every((p) => choix[p.id])
    if (complet && trier.phrases.every((p) => choix[p.id] === p.categorie)) return onFini()
    if (complet) setFaux(faux + 1)
    setProbleme((p) => ({ type: complet ? 'faux' : 'incomplet', n: (p?.n ?? 0) + 1 }))
  }
  return (
    <Scene titre={trier.titre} image="cour" className="scene--large">
      <Consigne>{trier.consigne}</Consigne>
      <ul className="tri">
        {trier.phrases.map((p) => (
          <li key={p.id} role="group" aria-label={p.texte}>
            <p>{p.texte}</p>
            <div className="tri__choix">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" aria-pressed={choix[p.id] === c} onClick={() => { setProbleme(null); setChoix({ ...choix, [p.id]: c }) }}>{trier.categories[c]}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <Retour t={trier} probleme={probleme} faux={faux}>
        {CATEGORIES.map((c) => (
          <div key={c}>
            <p>{trier.categories[c]}</p>
            <ul className="modele">{trier.phrases.filter((p) => p.categorie === c).map((p) => <li key={p.id}>{p.texte}</li>)}</ul>
          </div>
        ))}
      </Retour>
      <div className="actions"><button type="button" className="principal" onClick={verifier}>{c2.ui.verifier}</button></div>
      <Aide>{trier.aide}</Aide>
    </Scene>
  )
}

export function Ordonner({ onFini }: { onFini: () => void }) {
  const [choix, setChoix] = useState<string[]>([])
  const [faux, setFaux] = useState(0)
  const [probleme, setProbleme] = useState<Probleme>(null)
  const verifier = () => {
    const complet = choix.length === ordonner.solution.length
    if (complet && choix.every((id, i) => id === ordonner.solution[i])) return onFini()
    if (complet) setFaux(faux + 1)
    setProbleme((p) => ({ type: complet ? 'faux' : 'incomplet', n: (p?.n ?? 0) + 1 }))
  }
  return (
    <Scene titre={ordonner.titre} image="cour">
      <Consigne>{ordonner.consigne}</Consigne>
      <ul className="morceaux morceaux--lignes">
        {ordonner.affichage.map((id) => {
          const rang = choix.indexOf(id)
          return (
            <li key={id}>
              <button type="button" aria-pressed={rang >= 0} onClick={() => { setProbleme(null); setChoix(rang >= 0 ? choix.filter((x) => x !== id) : [...choix, id]) }}>
                {rang >= 0 && <span className="rang">{rang + 1}</span>}{texteDe(id)}
              </button>
            </li>
          )
        })}
      </ul>
      <Retour t={ordonner} probleme={probleme} faux={faux}>
        <ol className="modele">{ordonner.solution.map((id) => <li key={id}>{texteDe(id)}</li>)}</ol>
      </Retour>
      <div className="actions"><button type="button" className="principal" onClick={verifier}>{c2.ui.verifier}</button></div>
      <Aide>{ordonner.aide}</Aide>
    </Scene>
  )
}
