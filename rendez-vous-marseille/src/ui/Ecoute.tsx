import type { ReactNode } from 'react'
import type { useVoix } from '../audio/voix'
import { jeu } from '../content/jeu'
import { IconeEcouter } from './icones'

/** Hörknöpfe. Lässt sich nichts abspielen, erscheinen sie nicht. */
export function Ecoute({ voix: { disponible, parle, dejaEntendu, dire, arreter }, children }: { voix: ReturnType<typeof useVoix>; children?: ReactNode }) {
  if (!disponible) return null
  return (
    <div className="ecoute">
      {parle
        ? <button type="button" className="ecouter" onClick={arreter}><IconeEcouter /> {jeu.ui.arreter}</button>
        : <button type="button" className="ecouter" onClick={() => dire()}><IconeEcouter /> {dejaEntendu ? jeu.ui.reecouter : jeu.ui.ecouter}</button>}
      <button type="button" className="secondaire" onClick={() => dire(true)}>{jeu.ui.plusLentement}</button>
      {children}
    </div>
  )
}
