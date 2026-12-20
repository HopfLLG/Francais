import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { jeu } from '../content/jeu'
import { Aide } from './Cadre'
import { Astuce, Consigne } from './Consigne'
import { IconeEnvoyer } from './icones'

type Contenu = Pick<typeof jeu.telephone.libre, 'titre' | 'consigne' | 'debutsTitre' | 'debuts' | 'etiquette' | 'accentsTitre' | 'accents' | 'envoyerQuandMeme' | 'minimum' | 'aide'> & { retours: object; ideesTitre?: string; idees?: string[] }
type Props = {
  contenu: Contenu
  /** Deutscher Bedienhinweis */
  consigne: string
  /** Liefert Schlüssel aus `contenu.retours` */
  conseiller: (texte: string, minimum: number) => string[]
  texte: string
  onTexte: (texte: string) => void
  onEnvoyer: () => void
  lignes?: number
  max?: number
  children?: ReactNode
}

/** Freies Schreiben: Antwort an Inès, Nachricht an M. Blanc. Hinweise erscheinen einmal, danach entscheidet die Schülerin oder der Schüler selbst. */
export function Libre({ contenu: t, consigne, conseiller, texte, onTexte, onEnvoyer, lignes = 4, max = 400, children }: Props) {
  const retours = t.retours as Record<string, { texte: string; aide: string }>
  const id = useId()
  const champ = useRef<HTMLTextAreaElement>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const [problem, setProblem] = useState<{ keys: string[]; n: number } | null>(null)
  const malgre = problem !== null && !problem.keys.includes('court')
  useEffect(() => titre.current?.focus(), [])

  const change = (value: string) => {
    setProblem(null)
    onTexte(value)
  }
  const accent = (lettre: string) => {
    const el = champ.current!
    const { selectionStart: a, selectionEnd: b } = el
    const value = texte.slice(0, a) + lettre + texte.slice(b)
    if (value.length > el.maxLength) return
    change(value)
    requestAnimationFrame(() => {
      el.focus({ preventScroll: true })
      el.setSelectionRange(a + 1, a + 1)
    })
  }
  const send = () => {
    const keys = malgre ? [] : conseiller(texte, t.minimum)
    if (keys.length) return setProblem((p) => ({ keys, n: (p?.n ?? 0) + 1 }))
    onEnvoyer()
  }

  return (
    <div className="libre">
      <h3 ref={titre} tabIndex={-1}>{t.titre}</h3>
      <Consigne>{consigne}</Consigne>
      <p>{t.consigne}</p>
      {children}
      <div className="libre__idees">
        <p><strong>{t.debutsTitre}</strong> {t.debuts.join(' · ')}</p>
        {t.idees && <p><strong>{t.ideesTitre}</strong> {t.idees.join(' · ')}</p>}
      </div>
      <label htmlFor={id}>{t.etiquette}</label>
      {/* Ohne Autokorrektur: Auf deutschen Geräten würde sie französische Wörter verändern */}
      <textarea id={id} ref={champ} lang="fr" rows={lignes} maxLength={max} value={texte} spellCheck={false} autoCorrect="off" autoComplete="off" onChange={(e) => change(e.target.value)} />
      <div className="accents" role="group" aria-label={t.accentsTitre}>
        {t.accents.map((a) => (
          <button key={a} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => accent(a)}>{a}</button>
        ))}
      </div>
      <div role="alert">
        {problem && (
          <Astuce key={problem.n}>
            {problem.keys.map((k) => (
              <div className="astuce__point" key={k}>
                <p>{retours[k].texte}</p>
                <p lang="de">{retours[k].aide}</p>
              </div>
            ))}
          </Astuce>
        )}
      </div>
      <div className="actions">
        <button type="button" className="principal" onClick={send}><IconeEnvoyer /> {malgre ? t.envoyerQuandMeme : jeu.telephone.envoyer}</button>
      </div>
      <Aide>{t.aide}</Aide>
    </div>
  )
}
