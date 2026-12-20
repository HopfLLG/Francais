import { useEffect, useRef, useState, type ReactNode } from 'react'
import sonnerie from '../../assets/sonnerie.mp3'
import { direJoueur, taireJoueur } from '../../audio/joueur'
import { jouer } from '../../audio/lecteur'
import { pendantLaParole } from '../../audio/musique'
import { useVoix } from '../../audio/voix'
import { commun, type Dialogue } from '../../content/commun'
import { jeu } from '../../content/jeu'
import { Aide } from '../Cadre'
import { Astuce, Consigne } from '../Consigne'
import { Ecoute } from '../Ecoute'
import { useGarde } from '../garde'
import { Message, Pense, Personne } from './Personne'
import type { Lecture } from './Replique'
import { Scene } from './Scene'

/** Nach einer Antwort von vorn lesen. Steht auf schmalen Displays eine Handynachricht darüber,
    bleibt von ihr so viel stehen, wie neben dem neuen Satz und den Antworten Platz hat. */
function remonter(panneau: HTMLElement, message: boolean) {
  const titre = panneau.querySelector('h2')!
  // Handy im Querformat: Dort scrollt die ganze Seite
  if (getComputedStyle(panneau).overflowY === 'visible') return titre.scrollIntoView()
  const texte = panneau.querySelector<HTMLElement>('.scene__texte')!
  panneau.scrollTo(0, message ? Math.max(0, Math.min(titre.offsetTop, texte.offsetTop + texte.offsetHeight - panneau.clientHeight)) : 0)
}

type Props = Lecture & {
  id: string
  dialogue: Dialogue
  /** Zeichnet das Bild mit dieser Kennung */
  vue: (image: string) => ReactNode
  onFini: () => void
}

/** Gespräch mit einer oder mehreren Figuren. Nur Camille ist zu hören, ihr Text ist zuerst verdeckt. */
export function Gespraech({ id, dialogue: d, vue, actif, texteVisible, onTexteVisible, onFini }: Props) {
  // `tour` zählt jede Antwort: Camille kann denselben Satz zweimal sagen
  const [{ ou, tour }, setPlace] = useState({ ou: d.debut, tour: 0 })
  useGarde(`${id}${tour}`)
  const node = d.noeuds[ou]
  const parCamille = node.qui === 'camille'
  const line = useRef<HTMLParagraphElement>(null)
  const voix = useVoix(ou, node.voix ?? node.texte)
  const { disponible, dire, arreter } = voix
  // Immer die Fassung für den aktuellen Satz; null, sobald das Gespräch zu ist oder das Notizbuch davor liegt
  const suite = useRef<typeof dire | null>(null)
  useEffect(() => {
    suite.current = actif && parCamille ? dire : null
    return () => void (suite.current = null)
  })
  useEffect(() => {
    if (actif) return
    arreter()
    taireJoueur()
  }, [actif, arreter])
  useEffect(() => {
    if (!node.bruit || !actif) return
    taireJoueur()
    pendantLaParole('joueur', true)
    const fin = () => pendantLaParole('joueur', false)
    const arreterBruit = jouer(sonnerie, 1, fin)
    return () => {
      arreterBruit()
      fin()
    }
  }, [node.bruit, actif])
  useEffect(() => {
    if (!tour) return
    // Der neue Satz wird vorgelesen; von dort führt Tab zu den Antworten
    line.current?.focus({ preventScroll: true })
    const panneau = line.current?.closest<HTMLElement>('.panneau-ui')
    if (panneau) remonter(panneau, d.message !== undefined)
  }, [tour, d.message])

  const visible = !parCamille || texteVisible || !disponible
  const aller = (vers: string | null) => (vers === null ? onFini() : setPlace({ ou: vers, tour: tour + 1 }))
  const repondre = (texte: string, vers: string | null, lent = false) => {
    arreter()
    // Kurz warten: Ohne Aufnahme der Spielfigur käme Camille sonst dran, bevor ihr neuer Satz da ist
    direJoueur(texte, vers === null ? undefined : () => void setTimeout(() => suite.current?.(lent, true)))
    aller(vers)
  }
  const continuer = () => {
    arreter()
    taireJoueur()
    aller(node.suite ?? null)
  }
  const k = commun.consignes
  const consigne = node.consigne ?? (node.reponses ? (visible ? k.lire : k.ecouter) : visible ? k.lireSuite : k.ecouterSuite)

  const pensee = node.pense ?? d.pense
  const m = d.message
  const image = m ? <Message qui={m.qui} texte={m.texte} photo={m.photo && vue(m.photo)} /> : vue(node.image ?? d.image)

  return (
    <Scene titre={d.titre} image={image} className={m ? 'scene--message' : ''}>
      <Personne qui={node.qui} />
      <Consigne>{consigne}</Consigne>
      <p className={node.qui === 'moi' ? 'dialogue__phrase bulle bulle--envoyee' : `dialogue__phrase${visible ? '' : ' dialogue__phrase--cachee'}`} ref={line} tabIndex={-1} key={tour}>
        {visible ? node.texte : <><span aria-hidden="true">…</span><span className="lecteur">{jeu.dialogue.ecoute}</span></>}
      </p>
      {parCamille && (
        <Ecoute voix={voix}>
          <button type="button" className="lien" onClick={() => onTexteVisible(!texteVisible)}>{visible ? jeu.ui.cacherTexte : jeu.ui.afficherTexte}</button>
        </Ecoute>
      )}
      {node.objet && <div className="objet__image objet__image--grand" key={`objet-${tour}`}>{vue(node.objet)}</div>}
      {node.astuce && <Astuce key={`astuce-${tour}`}><p lang="de">{node.astuce}</p></Astuce>}
      {pensee && <Pense pensee={pensee} vue={vue} />}
      {node.reponses ? (
        <ul className="reponses">
          {node.reponses.map((r) => (
            <li key={r.texte}><button type="button" onClick={() => repondre(r.texte, r.vers, r.lent)}>{r.texte}</button></li>
          ))}
        </ul>
      ) : (
        <div className="actions"><button type="button" className="principal" onClick={continuer}>{commun.ui.continuer}</button></div>
      )}
      <Aide key={`aide-${tour}`}>{node.aide}</Aide>
    </Scene>
  )
}
