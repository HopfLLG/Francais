import { useEffect, useRef, useState } from 'react'
import { jeu } from '../content/jeu'
import { ecrire, terminer, verifier } from '../content/message'
import type { Save } from '../save/save'
import { Aide, Cadre } from './Cadre'
import { IconeEnvoyer, IconeFait } from './icones'

type Props = { save: Save; chosen: string[]; onChoose: (ids: string[]) => void; onClose: () => void; onCarnet: () => void; onFinish: () => void; onRestart: () => void }
const t = jeu.telephone
const retours = t.retours as Record<string, { texte: string; aide: string }>

export function Telephone({ save, chosen, onChoose, onClose, onCarnet, onFinish, onRestart }: Props) {
  const [problem, setProblem] = useState<{ key: string; n: number } | null>(null)
  const end = useRef<HTMLHeadingElement>(null)
  const sentNow = useRef(false)
  const steps = { heure: save.hints.includes('heure'), lieu: save.hints.includes('lieu'), place: save.position === 'place' }
  const ready = steps.heure && steps.lieu && steps.place

  useEffect(() => {
    if (save.finished && sentNow.current) end.current?.focus()
  }, [save.finished])

  const toggle = (id: string) => {
    setProblem(null)
    onChoose(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])
  }
  const send = () => {
    const key = verifier(chosen, t)
    if (key) return setProblem((p) => ({ key, n: (p?.n ?? 0) + 1 }))
    sentNow.current = true
    onFinish()
  }
  // Der Wortlaut der Nachricht wird nicht gespeichert; nach dem Neuladen steht hier die Musterlösung.
  const sent = terminer(ecrire(chosen.length ? chosen : t.solution, t.blocs))

  return (
    <Cadre titre={t.contact} className="telephone" onClose={onClose}>
      <div className="fil">
        <p className="bulle bulle--recue">{t.messageInes}</p>
        {save.finished && (
          <>
            <p className="bulle bulle--envoyee">{sent}</p>
            <p className="fil__etat"><IconeFait /> {t.envoye}</p>
            <p className="bulle bulle--recue bulle--reponse">{t.reponse}</p>
          </>
        )}
      </div>

      {save.finished ? (
        <div className="bilan">
          <h3 ref={end} tabIndex={-1}>{jeu.fin.titre}</h3>
          <p>{jeu.fin.texte}</p>
          <Aide>{jeu.fin.aide}</Aide>
          <button type="button" className="principal" onClick={onRestart}>{jeu.ui.nouvellePartie}</button>
        </div>
      ) : !ready ? (
        <div className="etapes">
          <h3>{t.pasEncore}</h3>
          <ul>
            {(['heure', 'lieu', 'place'] as const).map((k) => (
              <li key={k} data-done={steps[k]}><span className="case">{steps[k] && <IconeFait />}</span>{t.etapes[k]}{steps[k] && <span className="lecteur"> ({t.fait})</span>}</li>
            ))}
          </ul>
          <Aide>{t.aide}</Aide>
        </div>
      ) : (
        <div className="atelier">
          <p className="atelier__consigne">{t.consigne}</p>
          <div className="brouillon">
            <h3>{t.brouillon}</h3>
            <p aria-live="polite">{chosen.length ? ecrire(chosen, t.blocs) : <em>{t.brouillonVide}</em>}</p>
          </div>
          <h3 className="atelier__titre">{t.morceaux}</h3>
          <ul className="morceaux">
            {t.blocs.map((b) => {
              const rank = chosen.indexOf(b.id)
              return (
                <li key={b.id}>
                  <button type="button" aria-pressed={rank >= 0} title={rank >= 0 ? t.enlever : undefined} onClick={() => toggle(b.id)}>
                    {rank >= 0 && <span className="rang" aria-hidden="true">{rank + 1}</span>}{b.texte}
                  </button>
                </li>
              )
            })}
          </ul>
          <div role="alert">
            {problem && (
              <div className="retour" key={problem.n}>
                <p>{retours[problem.key].texte}</p>
                <p lang="de">{retours[problem.key].aide}</p>
              </div>
            )}
          </div>
          <div className="actions">
            <button type="button" className="principal" aria-disabled={!chosen.length} onClick={() => chosen.length && send()}><IconeEnvoyer /> {t.envoyer}</button>
            <button type="button" className="secondaire" onClick={() => { onChoose([]); setProblem(null) }}>{t.effacer}</button>
            <button type="button" className="secondaire" onClick={onCarnet}>{jeu.ui.ouvrirCarnet}</button>
          </div>
          <Aide>{t.aide}</Aide>
        </div>
      )}
    </Cadre>
  )
}
