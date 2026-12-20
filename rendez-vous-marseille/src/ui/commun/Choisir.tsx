import { useState, type ReactNode } from 'react'
import { commun } from '../../content/commun'
import { Aide } from '../Cadre'
import { Astuce, Consigne, Erreur } from '../Consigne'
import { useEssais } from './essais'
import { Scene } from './Scene'

export type PhraseAChoisir = { texte: string; indice?: string; aide?: string }
type Props<P extends PhraseAChoisir> = {
  t: { titre: string; consigne: string; nombre: number; phrases: P[]; incomplet: string; incompletAide: string; faux: string; aide: string }
  image: ReactNode
  /** Eigene Antwort auf falsche Sätze, sonst rote Meldung mit Tipps */
  erreur?: (fausses: P[]) => ReactNode
  avant?: ReactNode
  /** Weitere Knöpfe neben „Vérifier“ */
  actions?: ReactNode
  onFini: () => void
  children?: ReactNode
}

/** Alle passenden Sätze finden. Ein Satz mit `indice` passt nicht. */
export function Choisir<P extends PhraseAChoisir>({ t, image, erreur, avant, actions, onFini, children }: Props<P>) {
  const [choix, setChoix] = useState<string[]>([])
  const { faux, probleme, retour, signaler, effacer } = useEssais()
  const basculer = (texte: string) => {
    effacer()
    setChoix((c) => (c.includes(texte) ? c.filter((x) => x !== texte) : [...c, texte]))
  }
  const fausses = t.phrases.filter((p) => p.indice && choix.includes(p.texte))
  const verifier = () => {
    if (!fausses.length && choix.length === t.nombre) return onFini()
    signaler(fausses.length ? 'faux' : 'incomplet')
  }
  return (
    <Scene titre={t.titre} image={image}>
      {avant}
      <Consigne>{t.consigne}</Consigne>
      <ul className="morceaux morceaux--lignes">
        {t.phrases.map((p) => (
          <li key={p.texte}><button type="button" aria-pressed={choix.includes(p.texte)} onClick={() => basculer(p.texte)}>{p.texte}</button></li>
        ))}
      </ul>
      <div role="alert" ref={retour} className="retour">
        {probleme?.type === 'incomplet' && <Astuce key={probleme.n}><p>{t.incomplet}</p><p lang="de">{t.incompletAide}</p></Astuce>}
        {probleme?.type === 'faux' && (
          <div key={probleme.n}>
            {erreur ? erreur(fausses) : (
              <>
                <Erreur>{t.faux}</Erreur>
                <Astuce>{fausses.map((p) => <p lang="de" key={p.texte}>{faux > 1 ? (p.aide ?? p.indice) : p.indice}</p>)}</Astuce>
              </>
            )}
          </div>
        )}
      </div>
      <div className="actions">
        <button type="button" className="principal" onClick={verifier}>{commun.ui.verifier}</button>
        {actions}
      </div>
      {children}
      <Aide>{t.aide}</Aide>
    </Scene>
  )
}
