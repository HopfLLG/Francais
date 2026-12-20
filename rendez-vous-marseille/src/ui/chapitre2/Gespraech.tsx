import { useEffect, useRef, useState } from 'react'
import blanc from '../../assets/portrait-blanc.svg'
import camille from '../../assets/portrait-camille.svg'
import ines from '../../assets/portrait-ines.svg'
import mere from '../../assets/portrait-mere.svg'
import sonnerie from '../../assets/sonnerie.mp3'
import { direJoueur, taireJoueur } from '../../audio/joueur'
import { jouer } from '../../audio/lecteur'
import { pendantLaParole } from '../../audio/musique'
import { useVoix } from '../../audio/voix'
import { c2, dialogues, type DialogueId, type Personnage } from '../../content/chapitre2'
import { jeu } from '../../content/jeu'
import { Aide } from '../Cadre'
import { Astuce, Consigne } from '../Consigne'
import { Ecoute } from '../Ecoute'
import { useGarde } from '../garde'
import { Scene } from './Scene'

const PORTRAITS: Partial<Record<Personnage, string>> = { camille, ines, mere, blanc }

export function Personne({ qui }: { qui: Personnage }) {
  const nom = c2.personnages[qui]
  if (!nom) return null
  const src = PORTRAITS[qui]
  return (
    <p className="personne">
      {src ? <img src={src} alt="" /> : <span className="personne__initiale" aria-hidden="true">{nom.replace(/^(La|M\.)\s/, '')[0].toUpperCase()}</span>}
      <strong>{nom}</strong>
    </p>
  )
}

type Props = { id: DialogueId; actif: boolean; texteVisible: boolean; onTexteVisible: (visible: boolean) => void; onFini: () => void }

/** Gespräch mit einer oder mehreren Figuren. Nur Camille ist zu hören, ihr Text ist zuerst verdeckt. */
export function Gespraech({ id, actif, texteVisible, onTexteVisible, onFini }: Props) {
  const d = dialogues[id]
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
    line.current?.closest('.panneau-ui')?.scrollTo(0, 0)
  }, [tour])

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
  const k = c2.consignes
  const consigne = node.reponses ? (visible ? k.lire : k.ecouter) : visible ? k.lireSuite : k.ecouterSuite

  return (
    <Scene titre={d.titre} image={d.image}>
      <Personne qui={node.qui} />
      <Consigne>{consigne}</Consigne>
      <p className={`dialogue__phrase${visible ? '' : ' dialogue__phrase--cachee'}`} ref={line} tabIndex={-1} key={tour}>
        {visible ? node.texte : <><span aria-hidden="true">…</span><span className="lecteur">{jeu.dialogue.ecoute}</span></>}
      </p>
      {parCamille && (
        <Ecoute voix={voix}>
          <button type="button" className="lien" onClick={() => onTexteVisible(!texteVisible)}>{visible ? jeu.ui.cacherTexte : jeu.ui.afficherTexte}</button>
        </Ecoute>
      )}
      {node.astuce && <Astuce key={`astuce-${tour}`}><p lang="de">{node.astuce}</p></Astuce>}
      {node.reponses ? (
        <ul className="reponses">
          {node.reponses.map((r) => (
            <li key={r.texte}><button type="button" onClick={() => repondre(r.texte, r.vers, r.lent)}>{r.texte}</button></li>
          ))}
        </ul>
      ) : (
        <div className="actions"><button type="button" className="principal" onClick={continuer}>{c2.ui.continuer}</button></div>
      )}
      <Aide key={`aide-${tour}`}>{node.aide}</Aide>
    </Scene>
  )
}
