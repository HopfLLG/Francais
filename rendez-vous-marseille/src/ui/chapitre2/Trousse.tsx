import { useState } from 'react'
import { direJoueur } from '../../audio/joueur'
import { c2 } from '../../content/chapitre2'
import { Aide } from '../Cadre'
import { Astuce, Consigne, Erreur } from '../Consigne'
import { Personne } from './Gespraech'
import { Image, Scene } from './Scene'

const t = c2.classe

/** Das Katzenfoto: Vorderseite, nach dem Umdrehen die Rückseite mit dem Namen */
function Photo({ verso, onVerso }: { verso: boolean; onVerso: (verso: boolean) => void }) {
  return (
    <div className="photo">
      <div className="photo__image" aria-live="polite">{verso ? <p className="photo__nom">{c2.photo.nom}</p> : <Image id="photo-recto" />}</div>
      <button type="button" className="secondaire" aria-pressed={verso} onClick={() => onVerso(!verso)}>{c2.photo.retourner}</button>
    </div>
  )
}

/** Alles im fremden Mäppchen zum Antippen */
function Objets({ onVu }: { onVu?: (id: string) => void }) {
  const [choix, setChoix] = useState<string | null>(null)
  const [vus, setVus] = useState<string[]>([])
  const [verso, setVerso] = useState(false)
  const objet = t.objets.find((o) => o.id === choix)
  const voir = (o: (typeof t.objets)[number]) => {
    setChoix(o.id)
    setVus((v) => (v.includes(o.id) ? v : [...v, o.id]))
    if (o.voix) direJoueur(o.texte)
    onVu?.(o.id)
  }
  return (
    <>
      <ul className="morceaux">
        {t.objets.map((o) => (
          <li key={o.id}><button type="button" aria-pressed={o.id === choix} data-vu={vus.includes(o.id)} onClick={() => voir(o)}>{o.nom}</button></li>
        ))}
      </ul>
      <div className="trouvaille" role="status">{objet && <p>{objet.texte}</p>}</div>
      {choix === 'photo' && <Photo verso={verso} onVerso={setVerso} />}
    </>
  )
}

export function Classe({ onFini }: { onFini: () => void }) {
  const [ouverte, setOuverte] = useState(false)
  const [vus, setVus] = useState<string[]>([])
  return (
    <Scene titre={t.titre} image={ouverte ? 'trousse-ines' : 'classe'}>
      <Consigne>{t.consigne}</Consigne>
      <p>{t.trousse}</p>
      {ouverte
        ? <Objets onVu={(id) => setVus((v) => (v.includes(id) ? v : [...v, id]))} />
        : <div className="actions"><button type="button" className="principal" onClick={() => setOuverte(true)}>{t.ouvrir}</button></div>}
      {vus.length === t.objets.length && <div className="actions"><button type="button" className="principal" onClick={onFini}>{c2.ui.continuer}</button></div>}
      <Aide>{t.aide}</Aide>
    </Scene>
  )
}

export function Description({ onFini }: { onFini: () => void }) {
  const d = c2.description
  const [choix, setChoix] = useState<string[]>([])
  const [revoir, setRevoir] = useState(false)
  const [faux, setFaux] = useState(0)
  const [probleme, setProbleme] = useState<{ type: 'faux' | 'incomplet'; n: number } | null>(null)
  const basculer = (texte: string) => {
    setProbleme(null)
    setChoix((c) => (c.includes(texte) ? c.filter((x) => x !== texte) : [...c, texte]))
  }
  const erreurs = d.phrases.filter((p) => p.indice && choix.includes(p.texte))
  const verifier = () => {
    if (!erreurs.length && choix.length === d.nombre) return onFini()
    if (erreurs.length) setFaux(faux + 1)
    setProbleme((p) => ({ type: erreurs.length ? 'faux' : 'incomplet', n: (p?.n ?? 0) + 1 }))
  }
  return (
    <Scene titre={d.titre} image="gymnase">
      <Consigne>{d.consigne}</Consigne>
      <ul className="morceaux morceaux--lignes">
        {d.phrases.map((p) => (
          <li key={p.texte}><button type="button" aria-pressed={choix.includes(p.texte)} onClick={() => basculer(p.texte)}>{p.texte}</button></li>
        ))}
      </ul>
      <div role="alert">
        {probleme?.type === 'incomplet' && <Astuce key={probleme.n}><p>{d.incomplet}</p><p lang="de">{d.incompletAide}</p></Astuce>}
        {probleme?.type === 'faux' && (
          <div key={probleme.n}>
            <Erreur>{d.faux}</Erreur>
            <Astuce>{erreurs.map((p) => <p lang="de" key={p.texte}>{faux > 1 ? p.aide : p.indice}</p>)}</Astuce>
          </div>
        )}
      </div>
      <div className="actions">
        <button type="button" className="principal" onClick={verifier}>{c2.ui.verifier}</button>
        <button type="button" className="secondaire" aria-expanded={revoir} onClick={() => setRevoir(!revoir)}>{revoir ? d.cacher : d.revoir}</button>
      </div>
      {revoir && <Objets />}
      <Aide>{d.aide}</Aide>
    </Scene>
  )
}

export function MontrerPhoto({ onFini }: { onFini: () => void }) {
  const p = c2.photo
  const [verso, setVerso] = useState(false)
  const [retournee, setRetournee] = useState(false)
  return (
    <Scene titre={p.titre} image="gymnase">
      <Personne qui="ines" />
      <p className="dialogue__phrase">{p.question}</p>
      <Consigne>{p.consigne}</Consigne>
      <Photo verso={verso} onVerso={(v) => { setVerso(v); setRetournee(true) }} />
      {retournee && <div className="actions"><button type="button" className="principal" onClick={onFini}>{p.montrer}</button></div>}
      <Aide>{p.aide}</Aide>
    </Scene>
  )
}

export function Coffre({ onFini }: { onFini: () => void }) {
  const d = c2.coffre
  const [choix, setChoix] = useState<string | null>(null)
  const [vus, setVus] = useState<string[]>([])
  const [ouverte, setOuverte] = useState(false)
  const trouvee = vus.includes('couverture')
  const objet = d.objets.find((o) => o.id === choix)
  return (
    <Scene titre={d.titre} image={trouvee ? 'coffre-trousse' : 'coffre'}>
      <Consigne>{ouverte ? d.consigneFini : trouvee ? d.consigneTrouve : d.consigne}</Consigne>
      {!trouvee && <p>{d.texte}</p>}
      {!ouverte && (
        <ul className="morceaux">
          {d.objets.map((o) => (
            <li key={o.id}><button type="button" aria-pressed={o.id === choix} onClick={() => { setChoix(o.id); setVus((v) => [...v, o.id]) }}>{o.nom}</button></li>
          ))}
        </ul>
      )}
      <div className="trouvaille" role="status"><p>{ouverte ? d.trouve : objet?.texte}</p></div>
      {!trouvee && new Set(vus).size === d.objets.length - 1 && <Astuce><p lang="de">{d.astuce}</p></Astuce>}
      <div className="actions">
        {ouverte
          ? <button type="button" className="principal" onClick={onFini}>{c2.ui.continuer}</button>
          : trouvee && <button type="button" className="principal" onClick={() => { setOuverte(true); direJoueur(d.trouve) }}>{d.ouvrir}</button>}
      </div>
      <Aide>{d.aide}</Aide>
    </Scene>
  )
}
