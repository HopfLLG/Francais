import autocollant from '../../assets/c2-autocollant.webp'
import classe from '../../assets/c2-classe.webp'
import coffreTrousse from '../../assets/c2-coffre-trousse.webp'
import coffre from '../../assets/c2-coffre.webp'
import photo from '../../assets/c2-photo.webp'
import trousseInes from '../../assets/c2-trousse-ines.webp'
import voiture from '../../assets/c2-voiture.webp'
import gymnase from '../../assets/lieu-gymnase.webp'
import type { ImageC2 } from '../../content/chapitre2'

/** Fertige Bilder. Alle anderen erscheinen als beschriftete Platzhalter, bis sie hier eingetragen sind. */
export const IMAGES: Partial<Record<ImageC2, string>> = {
  classe, gymnase, voiture, coffre, autocollant,
  'trousse-ines': trousseInes,
  'photo-recto': photo,
  'coffre-trousse': coffreTrousse,
}

/** Lädt alle Bilder vorab, damit beim Öffnen von Mäppchen und Kofferraum keine Lücke entsteht */
export function chargerImages() {
  for (const src of Object.values(IMAGES)) new Image().src = src
}
