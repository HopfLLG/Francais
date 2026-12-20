import { useCallback, useEffect, useRef, useState } from 'react'
import gymnase from './assets/lieu-gymnase.webp'
import place from './assets/lieu-place.webp'
import { taireJoueur } from './audio/joueur'
import { basculerMusique, useMusique } from './audio/musique'
import type { Article } from './content/chapitre3'
import { commun, type NumeroChapitre } from './content/commun'
import { jeu, type Endroit, type Indice } from './content/jeu'
import type { Cour } from './game/cour'
import { readCloud, retryWhenOnline, writeCloud } from './save/cloud'
import { readC2, readC3, writeChapitre } from './save/chapitres'
import { NEW_SAVE, readLocal, writeLocal, type Save } from './save/save'
import { Chapitre2 } from './ui/chapitre2/Chapitre2'
import { Chapitre3 } from './ui/chapitre3/Chapitre3'
import { Chapitres } from './ui/commun/Chapitres'
import { Champ } from './ui/Champ'
import { Carnet } from './ui/Carnet'
import { Dialogue } from './ui/Dialogue'
import { Lieu } from './ui/Lieu'
import { Affiche, Introduction, Nouvelle } from './ui/Pages'
import { Telephone } from './ui/Telephone'
import { tropTot, useGarde } from './ui/garde'
import { IconeCarnet, IconeChapitre, IconeMusique, IconeNouvelle, IconeTelephone } from './ui/icones'

type Panel = 'intro' | 'panneau' | 'camille' | 'carnet' | 'telephone' | 'chapitres' | 'nouvelle'

export default function App() {
  const [save, setSave] = useState<Save | null>(readLocal)
  const [chapitre2, setChapitre2] = useState(readC2)
  const [chapitre3, setChapitre3] = useState(readC3)
  // Nur für diese Sitzung: Die Texte an M. Blanc und für den Blog werden nirgends gespeichert
  const [mot, setMot] = useState('')
  const [article, setArticle] = useState<Article>({ sujet: null, texte: '' })
  const changer2 = (next: typeof chapitre2) => {
    setChapitre2(next)
    writeChapitre(2, next)
  }
  const changer3 = (next: typeof chapitre3) => {
    setChapitre3(next)
    writeChapitre(3, next)
  }
  const aller = (n: NumeroChapitre) => {
    taireJoueur()
    if (chapitre2.ouvert !== (n === 2)) changer2({ ...chapitre2, ouvert: n === 2 })
    if (chapitre3.ouvert !== (n === 3)) changer3({ ...chapitre3, ouvert: n === 3 })
  }
  // Ohne lokalen Stand einmal nachsehen, ob die Sitzung online einen hat
  useEffect(() => {
    if (save) return
    let alive = true
    void readCloud().then((cloud) => alive && setSave(cloud ?? NEW_SAVE))
    return () => {
      alive = false
    }
  }, [save])
  if (chapitre3.ouvert)
    return <Chapitre3 etape={chapitre3.etape} onEtape={(etape) => changer3({ etape, ouvert: true })} article={article} onArticle={setArticle} onChapitre={aller} />
  if (chapitre2.ouvert)
    return <Chapitre2 etape={chapitre2.etape} onEtape={(etape) => changer2({ etape, ouvert: true })} mot={mot} onMot={setMot} onChapitre={aller} />
  return save ? <Jeu initial={save} onChapitre={(n, actuel) => { setSave(actuel); aller(n) }} /> : <p className="attente" role="status">{jeu.ui.chargement}</p>
}

const isNew = (s: Save) => s.position === 'depart' && s.hints.length === 0 && !s.finished

function Jeu({ initial, onChapitre }: { initial: Save; onChapitre: (n: NumeroChapitre, actuel: Save) => void }) {
  const [save, setSave] = useState(initial)
  const [panel, setPanel] = useState<Panel | null>(isNew(initial) ? 'intro' : null)
  const [online, setOnline] = useState(false)
  const [notice, setNotice] = useState<Indice | null>(null)
  const [brouillon, setBrouillon] = useState<string[]>([])
  // Nur für diese Sitzung: Der Wortlaut der Nachrichten wird nirgends gespeichert
  const [envoye, setEnvoye] = useState(false)
  const [phrase, setPhrase] = useState('')
  // Wie oft derselbe Fehler oder der falsche Ausgang vorkam: Danach richtet sich, wie genau die Hilfe ist
  const [essais, setEssais] = useState<Record<string, number>>({})
  const [detours, setDetours] = useState(initial.position === 'gymnase' ? 1 : 0)
  const [texteVisible, setTexteVisible] = useState(false)
  const [depuisTelephone, setDepuisTelephone] = useState(false)
  const musique = useMusique()
  const [partie, setPartie] = useState(0)
  const cour = useRef<Cour | null>(null)
  const errand = useRef(0)
  const opener = useRef<HTMLElement | null>(null)
  const first = useRef(true)

  useEffect(() => {
    // Den geladenen Stand nicht gleich zurückschreiben: Erst eine Änderung zählt.
    if (first.current && isNew(save)) return
    first.current = false
    writeLocal(save)
    void writeCloud(save, setOnline)
  }, [save])
  useEffect(() => retryWhenOnline(setOnline), [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 3200)
    return () => clearTimeout(timer)
  }, [notice])

  const away = save.position === 'gymnase' || save.position === 'place' ? save.position : null
  const view = panel ?? (away ? 'lieu' : null)
  useGarde(`${view}${partie}`)
  const sait = (id: Indice) => save.hints.includes(id)
  const c = jeu.consignes
  const consigne = save.finished ? c.courFin : sait('heure') && sait('lieu') ? c.courAller : sait('lieu') ? c.courHeure : sait('heure') ? c.courLieu : c.cour

  const open = useCallback((next: Panel) => {
    errand.current++ // Ein laufender Gang öffnet danach nichts mehr
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) opener.current = document.activeElement
    setDepuisTelephone(false)
    setPanel(next)
  }, [])
  const close = useCallback(() => {
    if (panel === 'carnet' && depuisTelephone) {
      setDepuisTelephone(false)
      return setPanel('telephone')
    }
    setPanel(null)
    // Fokus zurück an die Stelle, von der aus das Feld geöffnet wurde
    requestAnimationFrame(() => {
      if (document.querySelector('.panneau-ui')) return
      if (opener.current?.isConnected) opener.current.focus({ preventScroll: true })
    })
  }, [panel, depuisTelephone])

  const learn = useCallback((hint: Indice) => {
    if (save.hints.includes(hint)) return
    setNotice(hint)
    setSave((s) => (s.hints.includes(hint) ? s : { ...s, hints: [...s.hints, hint] }))
  }, [save.hints])

  const visit = useCallback((id: Endroit, clavier = false) => {
    if (!clavier && tropTot()) return
    opener.current = document.querySelector(`[data-endroit="${id}"]`)
    const mine = ++errand.current
    const arrive = () => {
      if (mine !== errand.current) return
      if (id === 'gauche') setDetours((n) => n + 1)
      setSave((s) => ({ ...s, position: id === 'gauche' ? 'gymnase' : id === 'droite' ? 'place' : id }))
      if (id === 'panneau' || id === 'camille') setPanel(id)
    }
    if (cour.current) cour.current.goTo(id, arrive)
    else arrive()
  }, [])

  const back = () => {
    const id: Endroit = away === 'gymnase' ? 'gauche' : 'droite'
    cour.current?.place(id)
    setPanel(null)
    setSave((s) => ({ ...s, position: id }))
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-endroit="${id}"]`)?.focus({ preventScroll: true }))
  }

  const restart = () => {
    errand.current++
    first.current = false
    setSave(NEW_SAVE)
    setNotice(null)
    setBrouillon([])
    setEnvoye(false)
    setPhrase('')
    setTexteVisible(false)
    setEssais({})
    setDetours(0)
    setPartie((n) => n + 1)
    cour.current?.place('depart')
    setPanel('intro')
  }

  useEffect(() => {
    if (!panel) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panel, close])

  const partir = (n: NumeroChapitre) => {
    errand.current++
    onChapitre(n, save)
  }

  const tool = (id: Panel, label: string, icon: React.ReactNode, extra?: React.ReactNode) => (
    <button type="button" className="outil" aria-expanded={panel === id} onClick={() => (panel === id ? close() : open(id))}>
      {icon}<span className="outil__nom">{label}</span>{extra}
    </button>
  )

  return (
    <div className="jeu" data-view={view ?? 'cour'}>
      <header className="barre">
        <h1>{jeu.ui.titre}</h1>
        <p className="statut">{online ? jeu.ui.enregistreEnLigne : jeu.ui.enregistreIci}</p>
        <nav aria-label="Menu">
          {tool('carnet', jeu.ui.carnet, <IconeCarnet />, save.hints.length > 0 && <span className="compte">{save.hints.length}</span>)}
          {tool('telephone', jeu.ui.telephone, <IconeTelephone />)}
          <button type="button" className="outil outil--icone" aria-pressed={musique} title={musique ? jeu.ui.couperMusique : jeu.ui.mettreMusique} onClick={basculerMusique}><IconeMusique active={musique} /><span className="lecteur">{jeu.ui.musique}</span></button>
          {tool('chapitres', commun.ui.chapitres, <IconeChapitre />)}
          {tool('nouvelle', jeu.ui.nouvellePartie, <IconeNouvelle />)}
        </nav>
      </header>
      <main className="plateau">
        <Champ cour={cour} start={away ? (away === 'gymnase' ? 'gauche' : 'droite') : (save.position as 'depart' | Endroit)} active={!view} consigne={consigne} onVisit={visit} decor={away && panel ? (away === 'gymnase' ? gymnase : place) : undefined} />
        {view && (
          <div className={`feuille feuille--${view}`} key={`${view}-${partie}`}>
            {view === 'intro' && <Introduction onClose={close} />}
            {view === 'panneau' && <Affiche onLearn={learn} onClose={close} />}
            {view === 'camille' && <Dialogue hints={save.hints} texteVisible={texteVisible} onTexteVisible={setTexteVisible} onLearn={learn} onClose={close} />}
            {view === 'carnet' && <Carnet hints={save.hints} onClose={close} onCour={away ? back : close} />}
            {view === 'telephone' && (
              <Telephone save={save} essais={essais} onEssai={(key) => setEssais((e) => ({ ...e, [key]: (e[key] ?? 0) + 1 }))} envoye={envoye} onSent={() => setEnvoye(true)} phrase={phrase} onPhrase={setPhrase} chosen={brouillon} onChoose={setBrouillon} onClose={close} onCarnet={() => { setDepuisTelephone(true); setPanel('carnet') }} onCour={away ? back : close} onFinish={() => setSave((s) => ({ ...s, finished: true }))} onRestart={restart} onChapitre2={() => partir(2)} />
            )}
            {view === 'chapitres' && <Chapitres actuel={1} onAller={partir} onClose={close} />}
            {view === 'nouvelle' && <Nouvelle onYes={restart} onClose={close} />}
            {view === 'lieu' && away && <Lieu lieu={away} detours={detours} hints={save.hints} onBack={back} onCarnet={() => open('carnet')} onWrite={() => open('telephone')} />}
          </div>
        )}
        <p className="avis" role="status">{notice && <span key={notice}><IconeCarnet /> {jeu.ui.indiceTrouve}</span>}</p>
      </main>
    </div>
  )
}
