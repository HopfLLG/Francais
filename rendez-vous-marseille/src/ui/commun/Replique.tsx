import { useEffect, useRef, type ReactNode } from 'react'
import { useVoix } from '../../audio/voix'
import type { Parole } from '../../content/commun'
import { jeu } from '../../content/jeu'
import { Ecoute } from '../Ecoute'
import { Personne } from './Personne'

/** Ob Camilles Text zu sehen ist: gilt für das ganze Kapitel */
export type Lecture = { actif: boolean; texteVisible: boolean; onTexteVisible: (visible: boolean) => void }
type Props = Lecture & { parole: Parole; auto?: boolean; children?: ReactNode }

/** Camille sagt einen Satz außerhalb eines Gesprächs. `auto`: gleich nach einem Klick, ohne eigenen Knopfdruck. */
export function Replique({ parole, actif, texteVisible, onTexteVisible, auto = false, children }: Props) {
  const voix = useVoix(parole.id, parole.voix ?? parole.texte)
  const { arreter } = voix
  const visible = texteVisible || !voix.disponible
  const debut = useRef(auto ? voix.dire : null)
  useEffect(() => debut.current?.(false, true), [])
  useEffect(() => {
    if (!actif) arreter()
  }, [actif, arreter])
  return (
    <div className="replique">
      <Personne qui="camille" />
      <p className={`dialogue__phrase${visible ? '' : ' dialogue__phrase--cachee'}`}>
        {visible ? parole.texte : <><span aria-hidden="true">…</span><span className="lecteur">{jeu.dialogue.ecoute}</span></>}
      </p>
      <Ecoute voix={voix}>
        <button type="button" className="lien" onClick={() => onTexteVisible(!texteVisible)}>{visible ? jeu.ui.cacherTexte : jeu.ui.afficherTexte}</button>
      </Ecoute>
      {children}
    </div>
  )
}
