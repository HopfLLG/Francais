import type { ImageC3 } from '../../content/chapitre3'
import assietteVide from '../../assets/c3-assiette-vide.webp'
import assiettes from '../../assets/c3-assiettes.webp'
import balance from '../../assets/c3-balance.webp'
import bols from '../../assets/c3-bols.webp'
import couteau from '../../assets/c3-couteau.webp'
import couteauPain from '../../assets/c3-couteau-pain.webp'
import couverture from '../../assets/c3-couverture.webp'
import cuillere from '../../assets/c3-cuillere.webp'
import cuisine from '../../assets/c3-cuisine.webp'
import enveloppe from '../../assets/c3-enveloppe.webp'
import epluche from '../../assets/c3-epluche.webp'
import fin from '../../assets/c3-fin.webp'
import fourchettes from '../../assets/c3-fourchettes.webp'
import gant from '../../assets/c3-gant.webp'
import gantSki from '../../assets/c3-gant-ski.webp'
import gateau from '../../assets/c3-gateau.webp'
import petitesCuilleres from '../../assets/c3-petites-cuilleres.webp'
import table from '../../assets/c3-table.webp'
import verres from '../../assets/c3-verres.webp'

/** Fertige Bilder. Alle anderen erscheinen als beschriftete Platzhalter, bis sie hier eingetragen sind. */
export const IMAGES: Partial<Record<ImageC3, string>> = {
  'assiette-vide': assietteVide,
  assiettes,
  balance,
  bols,
  couteau,
  'couteau-pain': couteauPain,
  couverture,
  cuillere,
  cuisine,
  enveloppe,
  epluche,
  fin,
  fourchettes,
  gant,
  'gant-ski': gantSki,
  gateau,
  'petites-cuilleres': petitesCuilleres,
  table,
  verres,
}
