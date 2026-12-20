import { useState, type ReactNode } from 'react'
import { commun } from '../../content/commun'
import { Aide } from '../Cadre'
import { Astuce, Consigne, Erreur } from '../Consigne'
import { useEssais, type Essais } from './essais'
import { Scene } from './Scene'

type Retours = { incomplet: string; incompletAide: string; faux: string; indice: string; astuce: string; modele: string }

/** Erster Fehler: Verweis. Zweiter: genauer Tipp. Ab dem dritten: Musterlösung zum Nachbauen. */
export function Retour({ t, essais: { probleme, faux, retour }, children }: { t: Retours; essais: Essais; children: ReactNode }) {
  return (
    <div role="alert" ref={retour} className="retour">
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

type Commun = { titre: string; consigne: string; aide: string }
type Tri = Retours & Commun & { categories: Record<string, string>; phrases: { id: string; texte: string; categorie: string }[] }

/** Sätze zwei Gruppen zuordnen. `children` steht über der Aufgabe. */
export function Trier({ t, image, onFini, children }: { t: Tri; image: ReactNode; onFini: () => void; children?: ReactNode }) {
  const [choix, setChoix] = useState<Record<string, string>>({})
  const essais = useEssais()
  const categories = Object.keys(t.categories)
  const verifier = () => {
    const complet = t.phrases.every((p) => choix[p.id])
    if (complet && t.phrases.every((p) => choix[p.id] === p.categorie)) return onFini()
    essais.signaler(complet ? 'faux' : 'incomplet')
  }
  return (
    <Scene titre={t.titre} image={image} className="scene--large">
      {children}
      <Consigne>{t.consigne}</Consigne>
      <ul className="tri">
        {t.phrases.map((p) => (
          <li key={p.id} role="group" aria-label={p.texte}>
            <p>{p.texte}</p>
            <div className="tri__choix">
              {categories.map((c) => (
                <button key={c} type="button" aria-pressed={choix[p.id] === c} onClick={() => { essais.effacer(); setChoix((avant) => ({ ...avant, [p.id]: c })) }}>{t.categories[c]}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <Retour t={t} essais={essais}>
        {categories.map((c) => (
          <div key={c}>
            <p>{t.categories[c]}</p>
            <ul className="modele">{t.phrases.filter((p) => p.categorie === c).map((p) => <li key={p.id}>{p.texte}</li>)}</ul>
          </div>
        ))}
      </Retour>
      <div className="actions"><button type="button" className="principal" onClick={verifier}>{commun.ui.verifier}</button></div>
      <Aide>{t.aide}</Aide>
    </Scene>
  )
}

type Ordre = Retours & Commun & { solution: string[] }
type OrdonnerProps = {
  t: Ordre
  image: ReactNode
  phrases: { id: string; texte: string }[]
  /** Bausteine ergeben einen Satz, der beim Antippen mitwächst. Einige bleiben übrig. */
  brouillon?: { titre: string; vide: string }
  onFini: () => void
  children?: ReactNode
}

/** Der Reihe nach antippen: ganze Sätze oder Bausteine eines Satzes */
export function Ordonner({ t, image, phrases, brouillon, onFini, children }: OrdonnerProps) {
  const [choix, setChoix] = useState<string[]>([])
  const essais = useEssais()
  const texteDe = (id: string) => phrases.find((p) => p.id === id)!.texte
  const verifier = () => {
    if (choix.join() === t.solution.join()) return onFini()
    essais.signaler(choix.length < t.solution.length ? 'incomplet' : 'faux')
  }
  return (
    <Scene titre={t.titre} image={image}>
      {children}
      <Consigne>{t.consigne}</Consigne>
      {brouillon && (
        <div className="brouillon">
          <h3>{brouillon.titre}</h3>
          <p aria-live="polite">{choix.length ? choix.map(texteDe).join(' ') : <em>{brouillon.vide}</em>}</p>
        </div>
      )}
      <ul className={`morceaux${brouillon ? '' : ' morceaux--lignes'}`}>
        {phrases.map(({ id, texte }) => {
          const rang = choix.indexOf(id)
          return (
            <li key={id}>
              <button type="button" aria-pressed={rang >= 0} onClick={() => { essais.effacer(); setChoix((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id])) }}>
                {rang >= 0 && <span className="rang">{rang + 1}</span>}{texte}
              </button>
            </li>
          )
        })}
      </ul>
      <Retour t={t} essais={essais}>
        <ol className="modele">{t.solution.map((id) => <li key={id}>{texteDe(id)}</li>)}</ol>
      </Retour>
      <div className="actions"><button type="button" className="principal" onClick={verifier}>{commun.ui.verifier}</button></div>
      <Aide>{t.aide}</Aide>
    </Scene>
  )
}
