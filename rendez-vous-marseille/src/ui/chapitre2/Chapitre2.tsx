import { useCallback, useEffect, useRef, useState } from 'react'
import { taireJoueur } from '../../audio/joueur'
import { basculerMusique, useMusique } from '../../audio/musique'
import { useVoix } from '../../audio/voix'
import { c2, ETAPES, mystere, rang, type Etape } from '../../content/chapitre2'
import { jeu } from '../../content/jeu'
import { Aide, Cadre } from '../Cadre'
import { Consigne } from '../Consigne'
import { Ecoute } from '../Ecoute'
import { useGarde } from '../garde'
import { IconeCarnet, IconeChapitre, IconeMusique, IconeNouvelle } from '../icones'
import { Gespraech } from './Gespraech'
import { chargerImages } from './images'
import { Fin, Mot } from './Mot'
import { Mystere } from './Mystere'
import { Ordonner, Trier } from './Ordre'
import { Classe, Coffre, Description, MontrerPhoto } from './Trousse'

type Props = { etape: Etape; onEtape: (etape: Etape) => void; mot: string; onMot: (texte: string) => void; onChapitre1: () => void }
type Panel = 'carnet' | 'nouvelle'
/** Wie viel die Ermittlungskarte schon verrät: Ändert es sich, erscheint „Noté dans le carnet !“ */
const connu = (e: Etape) => mystere(e).filter((l) => l.reponse).length + mystere(e).filter((l) => l.piste).length

export function Chapitre2({ etape, onEtape, mot, onMot, onChapitre1 }: Props) {
  const [panel, setPanel] = useState<Panel | null>(null)
  const [texteVisible, setTexteVisible] = useState(false)
  const [avis, setAvis] = useState(false)
  const musique = useMusique()
  const opener = useRef<HTMLElement | null>(null)
  useGarde(`${etape}${panel}`)
  useEffect(chargerImages, [])

  useEffect(() => {
    if (!avis) return
    const timer = setTimeout(() => setAvis(false), 3200)
    return () => clearTimeout(timer)
  }, [avis])
  const open = (next: Panel) => {
    if (!panel && document.activeElement instanceof HTMLElement) opener.current = document.activeElement
    setAvis(false)
    setPanel(next)
  }
  const close = useCallback(() => {
    setPanel(null)
    requestAnimationFrame(() => opener.current?.isConnected && opener.current.focus({ preventScroll: true }))
  }, [])
  useEffect(() => {
    if (!panel) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panel, close])

  const suite = () => {
    const next = ETAPES[Math.min(rang(etape) + 1, ETAPES.length - 1)]
    if (connu(next) > connu(etape)) setAvis(true)
    onEtape(next)
  }
  const rejouer = () => {
    taireJoueur()
    onMot('')
    setAvis(false)
    setPanel(null)
    onEtape('intro')
  }
  const partir = () => {
    taireJoueur()
    onChapitre1()
  }
  const outil = (id: Panel, label: string, icon: React.ReactNode) => (
    <button type="button" className="outil" aria-expanded={panel === id} onClick={() => (panel === id ? close() : open(id))}>{icon}<span className="outil__nom">{label}</span></button>
  )

  return (
    <div className="jeu jeu--c2" data-etape={etape}>
      <header className="barre">
        <h1>{c2.titre}</h1>
        <nav aria-label="Menu">
          {outil('carnet', jeu.ui.carnet, <IconeCarnet />)}
          <button type="button" className="outil outil--icone" aria-pressed={musique} title={musique ? jeu.ui.couperMusique : jeu.ui.mettreMusique} onClick={basculerMusique}><IconeMusique active={musique} /><span className="lecteur">{jeu.ui.musique}</span></button>
          <button type="button" className="outil" onClick={partir}><IconeChapitre /><span className="outil__nom">{c2.ui.chapitre1}</span></button>
          {outil('nouvelle', c2.ui.recommencer, <IconeNouvelle />)}
        </nav>
      </header>
      <main className="plateau">
        {/* Bleibt hinter dem Notizbuch bestehen, damit angefangene Aufgaben nicht verloren gehen */}
        <div className="feuille feuille--scene" hidden={panel !== null} inert={panel !== null} key={etape}>
          {etape === 'intro' && <Intro actif={!panel} onFini={suite} />}
          {etape === 'classe' && <Classe onFini={suite} />}
          {etape === 'description' && <Description onFini={suite} />}
          {etape === 'photo' && <MontrerPhoto onFini={suite} />}
          {etape === 'trier' && <Trier onFini={suite} />}
          {etape === 'ordonner' && <Ordonner onFini={suite} />}
          {etape === 'coffre' && <Coffre onFini={suite} />}
          {etape === 'mot' && <Mot texte={mot} onTexte={onMot} onFini={suite} />}
          {etape === 'fin' && <Fin texte={mot} onRejouer={rejouer} onChapitre1={partir} />}
          {(etape === 'camille' || etape === 'ines' || etape === 'pistou' || etape === 'recit' || etape === 'chercher' || etape === 'mere') && (
            <Gespraech id={etape} actif={!panel} texteVisible={texteVisible} onTexteVisible={setTexteVisible} onFini={suite} />
          )}
        </div>
        {panel === 'carnet' && <div className="feuille feuille--carnet"><Mystere etape={etape} onClose={close} /></div>}
        {panel === 'nouvelle' && <div className="feuille feuille--nouvelle"><Rejouer onYes={rejouer} onClose={close} /></div>}
        <p className="avis" role="status">{avis && <span><IconeCarnet /> {jeu.ui.indiceTrouve}</span>}</p>
      </main>
    </div>
  )
}

function Intro({ actif, onFini }: { actif: boolean; onFini: () => void }) {
  const t = c2.intro
  const voix = useVoix('c2-intro', [...t.texte, ...t.missions].join(' '))
  const { arreter } = voix
  useEffect(() => {
    if (!actif) arreter()
  }, [actif, arreter])
  return (
    <Cadre titre={c2.titre} className="carte">
      <Consigne>{t.consigne}</Consigne>
      <Ecoute voix={voix} />
      {t.texte.map((p) => <p key={p}>{p}</p>)}
      <ol className="missions">{t.missions.map((m) => <li key={m}>{m}</li>)}</ol>
      <Aide>{t.aide}</Aide>
      <button type="button" className="principal" onClick={onFini}>{t.bouton}</button>
    </Cadre>
  )
}

function Rejouer({ onYes, onClose }: { onYes: () => void; onClose: () => void }) {
  const t = c2.nouvelle
  return (
    <Cadre titre={t.titre} className="carte" onClose={onClose}>
      <Consigne>{t.consigne}</Consigne>
      <p>{t.texte}</p>
      <Aide>{t.aide}</Aide>
      <div className="actions">
        <button type="button" className="principal" onClick={onYes}>{t.oui}</button>
        <button type="button" className="secondaire" onClick={onClose}>{t.non}</button>
      </div>
    </Cadre>
  )
}
