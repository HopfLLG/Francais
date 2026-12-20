import type { ReactNode } from 'react'
import blanc from '../../assets/portrait-blanc.svg'
import camille from '../../assets/portrait-camille.svg'
import ines from '../../assets/portrait-ines.svg'
import mere from '../../assets/portrait-mere.svg'
import opa from '../../assets/portrait-opa.svg'
import { commun, type Pensee, type Personnage } from '../../content/commun'

const PORTRAITS: Partial<Record<Personnage, string>> = { camille, ines, mere, blanc, opa }

/** Porträt und Name. Fehlt das Porträt noch, steht dort der Anfangsbuchstabe. */
export function Personne({ qui }: { qui: Personnage }) {
  const nom = commun.personnages[qui]
  if (!nom) return null
  const src = PORTRAITS[qui]
  return (
    <p className="personne">
      {src ? <img src={src} alt="" /> : <span className="personne__initiale" aria-hidden="true">{nom.replace(/^(La|M\.)\s/, '')[0].toUpperCase()}</span>}
      <strong>{nom}</strong>
    </p>
  )
}

/** Handynachricht auf Deutsch. Sie steht anstelle des Bildes und bleibt beim Antworten sichtbar. */
export function Message({ qui, texte, photo }: { qui: Personnage; texte: string; photo?: ReactNode }) {
  return (
    <div className="message">
      <Personne qui={qui} />
      <div className="bulle bulle--recue">
        {photo && <div className="message__photo">{photo}</div>}
        <p lang="de">{texte}</p>
      </div>
    </div>
  )
}

/** Denkblase: Was die Spielfigur braucht oder versteht */
export function Pense({ pensee, vue }: { pensee: Pensee; vue: (image: string) => ReactNode }) {
  return (
    <div className="pense">
      <div className="objet__image" aria-hidden="true">{vue(pensee.image)}</div>
      <p lang="de">{pensee.allemand}</p>
    </div>
  )
}
