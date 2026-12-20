import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { taireJoueur } from '../../audio/joueur'
import { basculerMusique, useMusique } from '../../audio/musique'
import { useVoix } from '../../audio/voix'
import { commun, type NumeroChapitre } from '../../content/commun'
import { jeu } from '../../content/jeu'
import { Aide, Cadre } from '../Cadre'
import { Consigne } from '../Consigne'
import { Ecoute } from '../Ecoute'
import { useGarde } from '../garde'
import { IconeCarnet, IconeChapitre, IconeMusique, IconeNouvelle } from '../icones'
import { Chapitres } from './Chapitres'
import type { Lecture } from './Replique'

type Intro = { consigne: string; texte: string[]; missions: string[]; bouton: string; aide: string }
type Nouvelle = { titre: string; consigne: string; texte: string; oui: string; non: string; aide: string }
type Panel = 'carnet' | 'chapitres' | 'nouvelle'
export type Outils = { lecture: Lecture; suite: () => void; rejouer: () => void }
type Props<E extends string> = {
  numero: NumeroChapitre
  contenu: { titre: string; intro: Intro; nouvelle: Nouvelle }
  etapes: readonly E[]
  etape: E
  onEtape: (etape: E) => void
  /** Wie viel im Notizbuch steht: Wird es mehr, erscheint „Noté dans le carnet !“ */
  connu: (etape: E) => number
  Carnet: (props: { etape: E; onClose: () => void }) => ReactNode
  /** Adressen der Bilder, die vorab geladen werden */
  images: string[]
  /** Leert, was nur für diese Sitzung gemerkt wird */
  onRejouer: () => void
  onChapitre: (n: NumeroChapitre) => void
  children: (outils: Outils) => ReactNode
}

/** Rahmen von Kapitel 2 und 3: Kopfleiste, Einstieg, Notizbuch, Kapitelwahl, Neubeginn. `children` zeigt den aktuellen Schritt. */
export function Chapitre<E extends string>({ numero, contenu, etapes, etape, onEtape, connu, Carnet, images, onRejouer, onChapitre, children }: Props<E>) {
  const [panel, setPanel] = useState<Panel | null>(null)
  const [texteVisible, onTexteVisible] = useState(false)
  const [avis, setAvis] = useState(false)
  const musique = useMusique()
  const opener = useRef<HTMLElement | null>(null)
  useGarde(`${etape}${panel}`)
  // Damit beim Wechsel der Bilder keine Lücke entsteht
  useEffect(() => {
    for (const src of images) new Image().src = src
  }, [images])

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
    const next = etapes[Math.min(etapes.indexOf(etape) + 1, etapes.length - 1)]
    if (connu(next) > connu(etape)) setAvis(true)
    onEtape(next)
  }
  const rejouer = () => {
    taireJoueur()
    onRejouer()
    setAvis(false)
    setPanel(null)
    onEtape(etapes[0])
  }
  const outil = (id: Panel, label: string, icon: ReactNode) => (
    <button type="button" className="outil" aria-expanded={panel === id} onClick={() => (panel === id ? close() : open(id))}>{icon}<span className="outil__nom">{label}</span></button>
  )
  const actif = !panel

  return (
    <div className={`jeu jeu--recit jeu--c${numero}`} data-etape={etape}>
      <header className="barre">
        <h1>{contenu.titre}</h1>
        <nav aria-label="Menu">
          {outil('carnet', jeu.ui.carnet, <IconeCarnet />)}
          <button type="button" className="outil outil--icone" aria-pressed={musique} title={musique ? jeu.ui.couperMusique : jeu.ui.mettreMusique} onClick={basculerMusique}><IconeMusique active={musique} /><span className="lecteur">{jeu.ui.musique}</span></button>
          {outil('chapitres', commun.ui.chapitres, <IconeChapitre />)}
          {outil('nouvelle', commun.ui.recommencer, <IconeNouvelle />)}
        </nav>
      </header>
      <main className="plateau">
        {/* Bleibt hinter dem Notizbuch bestehen, damit angefangene Aufgaben nicht verloren gehen */}
        <div className="feuille feuille--scene" hidden={!actif} inert={!actif} key={etape}>
          {etape === etapes[0]
            ? <Introduction id={`c${numero}-intro`} titre={contenu.titre} t={contenu.intro} actif={actif} onFini={suite} />
            : children({ lecture: { actif, texteVisible, onTexteVisible }, suite, rejouer })}
        </div>
        {panel === 'carnet' && <div className="feuille feuille--carnet"><Carnet etape={etape} onClose={close} /></div>}
        {panel === 'chapitres' && <div className="feuille feuille--nouvelle"><Chapitres actuel={numero} onAller={onChapitre} onClose={close} /></div>}
        {panel === 'nouvelle' && <div className="feuille feuille--nouvelle"><Rejouer t={contenu.nouvelle} onYes={rejouer} onClose={close} /></div>}
        <p className="avis" role="status">{avis && <span><IconeCarnet /> {jeu.ui.indiceTrouve}</span>}</p>
      </main>
    </div>
  )
}

function Introduction({ id, titre, t, actif, onFini }: { id: string; titre: string; t: Intro; actif: boolean; onFini: () => void }) {
  const voix = useVoix(id, [...t.texte, ...t.missions].join(' '))
  const { arreter } = voix
  useEffect(() => {
    if (!actif) arreter()
  }, [actif, arreter])
  return (
    <Cadre titre={titre} className="carte">
      <Consigne>{t.consigne}</Consigne>
      <Ecoute voix={voix} />
      {t.texte.map((p) => <p key={p}>{p}</p>)}
      <ol className="missions">{t.missions.map((m) => <li key={m}>{m}</li>)}</ol>
      <Aide>{t.aide}</Aide>
      <button type="button" className="principal" onClick={onFini}>{t.bouton}</button>
    </Cadre>
  )
}

function Rejouer({ t, onYes, onClose }: { t: Nouvelle; onYes: () => void; onClose: () => void }) {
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
