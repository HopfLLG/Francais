import { c2 } from '../../content/chapitre2'
import { c3 } from '../../content/chapitre3'
import { commun, nomChapitre, type NumeroChapitre } from '../../content/commun'
import { jeu } from '../../content/jeu'
import { Aide, Cadre } from '../Cadre'
import { Consigne } from '../Consigne'

const TITRES: [NumeroChapitre, string][] = [[1, jeu.intro.titre], [2, c2.titre], [3, c3.titre]]

/** Kapitelauswahl: aus jedem Kapitel über die Kopfleiste erreichbar */
export function Chapitres({ actuel, onAller, onClose }: { actuel: NumeroChapitre; onAller: (n: NumeroChapitre) => void; onClose: () => void }) {
  const t = commun.chapitres
  return (
    <Cadre titre={t.titre} className="carte" onClose={onClose}>
      <Consigne>{t.consigne}</Consigne>
      <ul className="chapitres">
        {TITRES.map(([n, titre]) => (
          <li key={n}>
            <button type="button" aria-current={n === actuel || undefined} onClick={() => (n === actuel ? onClose() : onAller(n))}>
              <span className="rang" aria-hidden="true">{n}</span>
              <span><strong>{nomChapitre(n)}</strong> {titre}{n === actuel && <em>{t.ici}</em>}</span>
            </button>
          </li>
        ))}
      </ul>
      <Aide>{t.aide}</Aide>
    </Cadre>
  )
}
