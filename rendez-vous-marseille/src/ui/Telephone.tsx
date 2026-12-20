import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/portrait-ines.svg'
import { nomChapitre } from '../content/commun'
import { jeu } from '../content/jeu'
import { ecrire, terminer, verifier } from '../content/message'
import { conseils, suite } from '../content/phrase'
import type { Save } from '../save/save'
import { Aide, Cadre } from './Cadre'
import { Astuce, Consigne, Erreur } from './Consigne'
import { useGarde } from './garde'
import { Libre } from './Libre'
import { Rendezvous } from './Rendezvous'
import { IconeEnvoyer, IconeFait } from './icones'

type Props = { save: Save; envoye: boolean; onSent: () => void; phrase: string; onPhrase: (texte: string) => void; essais: Record<string, number>; onEssai: (key: string) => void; chosen: string[]; onChoose: (ids: string[]) => void; onClose: () => void; onCarnet: () => void; onCour: () => void; onFinish: () => void; onRestart: () => void; onChapitre2: () => void }
const t = jeu.telephone
const retours = t.retours as Record<string, { texte: string; indice: string; aide: string }>
const bloc = (id: string) => t.blocs.find((b) => b.id === id)!

export function Telephone({ save, envoye, onSent, phrase, onPhrase, essais, onEssai, chosen, onChoose, onClose, onCarnet, onCour, onFinish, onRestart, onChapitre2 }: Props) {
  const [problem, setProblem] = useState<{ key: string; n: number } | null>(null)
  const end = useRef<HTMLHeadingElement>(null)
  const sentNow = useRef(false)
  const steps = { heure: save.hints.includes('heure'), lieu: save.hints.includes('lieu'), place: save.position === 'place' }
  const ready = steps.heure && steps.lieu && steps.place

  // Beim ersten Mal der Verweis aufs Notizbuch, beim zweiten ein genauer Tipp, beim dritten die Musterlösung.
  // Sie bleibt stehen, damit man sie selbst nachbauen kann; eingesetzt oder gesendet wird nichts von allein.
  const montrer = Object.values(essais).some((n) => n >= 3) || Object.values(essais).reduce((a, b) => a + b, 0) >= 6
  useGarde(`${envoye}${save.finished}`)

  useEffect(() => {
    if (save.finished && sentNow.current) end.current?.focus()
  }, [save.finished])

  const toggle = (id: string) => {
    setProblem(null)
    onChoose(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])
  }
  const send = () => {
    const key = verifier(chosen, t)
    if (key) {
      onEssai(key)
      return setProblem((p) => ({ key, n: (p?.n ?? 0) + 1 }))
    }
    onSent()
  }
  const answer = () => {
    sentNow.current = true
    onFinish()
  }
  // Der Wortlaut beider Nachrichten wird nicht gespeichert; nach dem Neuladen steht hier die Musterlösung.
  // Die freie Antwort hat keine, dort steht dann ein Vermerk.
  const choix = suite(phrase)
  const sent = terminer(ecrire(chosen.length ? chosen : t.solution, t.blocs))

  return (
    <Cadre titre={<><span className="telephone__portrait"><img src={portrait} alt="" /></span>{t.contact}</>} className="telephone" onClose={onClose}>
      <div className="fil">
        <p className="bulle bulle--recue">{t.messageInes}</p>
        {(save.finished || envoye) && (
          <>
            <p className="bulle bulle--envoyee">{sent}</p>
            <p className="fil__etat"><IconeFait /> {t.envoye}</p>
            <p className="bulle bulle--recue bulle--reponse">{t.reponse} {t.libre.question}</p>
          </>
        )}
        {save.finished && (
          <>
            <p className="bulle bulle--envoyee bulle--libre">{phrase.trim() || <em>{t.libre.perdu}</em>}</p>
            <p className="bulle bulle--recue bulle--reponse">{t.libre.suites[choix]}</p>
          </>
        )}
      </div>

      {save.finished ? (
        <div className="bilan">
          <Consigne>{jeu.consignes.fin}</Consigne>
          <h3 ref={end} tabIndex={-1}>{jeu.fin.titre}</h3>
          <p>{jeu.fin.texte}</p>
          <div className="exemple">
            <h4>{t.libre.exempleTitre}</h4>
            <p className="exemple__phrase">{t.libre.exemple}</p>
            <ul lang="de">{t.libre.comparer.map((x) => <li key={x}>{x}</li>)}</ul>
            <p lang="de">{t.libre.rappel}</p>
          </div>
          <Aide>{choix === 'glace' ? `${t.libre.aideGlacier} ${jeu.fin.aide}` : jeu.fin.aide}</Aide>
          <div className="actions">
            <button type="button" className="principal" onClick={onChapitre2}>{nomChapitre(2)}</button>
            <button type="button" className="secondaire" onClick={onRestart}>{jeu.ui.nouvellePartie}</button>
          </div>
        </div>
      ) : envoye ? (
        <Libre contenu={t.libre} consigne={jeu.consignes.libre} conseiller={conseils} texte={phrase} onTexte={onPhrase} onEnvoyer={answer} />
      ) : !ready ? (
        <div className="etapes">
          <Consigne>{jeu.consignes.pasEncore}</Consigne>
          <Rendezvous hints={save.hints} />
          <h3>{t.pasEncore}</h3>
          <ul>
            {(['heure', 'lieu', 'place'] as const).map((k) => (
              <li key={k} data-done={steps[k]}><span className="case">{steps[k] && <IconeFait />}</span>{t.etapes[k]}{steps[k] && <span className="lecteur"> ({t.fait})</span>}</li>
            ))}
          </ul>
          <div className="actions"><button type="button" className="principal" onClick={onCour}>{jeu.ui.allerCour}</button></div>
          <Aide>{t.aidePasEncore}</Aide>
        </div>
      ) : (
        <div className="atelier">
          <Consigne>{jeu.consignes.morceaux}</Consigne>
          <Rendezvous hints={save.hints} />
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
              <div key={problem.n}>
                <Erreur>{retours[problem.key].texte}</Erreur>
                <Astuce><p lang="de">{(essais[problem.key] ?? 0) > 1 ? retours[problem.key].aide : retours[problem.key].indice}</p></Astuce>
              </div>
            )}
            {montrer && (
              <Astuce>
                <p lang="de"><strong>{t.modele.titre}</strong></p>
                <ol className="modele">{t.solution.map((id) => <li key={id}>{bloc(id).texte}</li>)}</ol>
                <p lang="de">{t.modele.suite}</p>
              </Astuce>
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
