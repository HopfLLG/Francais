// Maße der Spielwelt (1600 × 900 Einheiten; die Kulissen stehen ringsum über).
import type { Endroit } from '../content/jeu'
import type { Position } from '../save/save'

/** Anklickbare Flächen: x, y, Breite, Höhe. Beide Ausgänge sind absichtlich gleichwertig. */
export const ZONES: Record<Endroit, [number, number, number, number]> = {
  gauche: [108, 290, 446, 306],
  panneau: [556, 360, 240, 314],
  camille: [866, 406, 188, 384],
  droite: [1178, 290, 390, 292],
}

/** Standpunkte der Füße und Blickrichtung. Weiter hinten steht die Figur höher und kleiner. */
export const PLACES: Record<Exclude<Position, 'gymnase' | 'place'>, { x: number; y: number; flip: boolean }> = {
  depart: { x: 455, y: 822, flip: false },
  gauche: { x: 300, y: 640, flip: true },
  panneau: { x: 520, y: 760, flip: false },
  camille: { x: 770, y: 822, flip: false },
  droite: { x: 1200, y: 640, flip: false },
}

const LEFT = -200, TOP = -60, RIGHT = 1800, BOTTOM = 960
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export type View = { zoom: number; cx: number; cy: number }
/** Ausschnitt: Hof füllt das Feld, alle vier Orte bleiben im Bild. */
export function viewFor(w: number, h: number): View {
  const zoom = Math.max((w + 44) / (RIGHT - LEFT), (h + 10) / (BOTTOM - TOP), Math.min(w / 1600, h / 900))
  const halfW = w / zoom / 2, halfH = h / zoom / 2
  return { zoom, cx: clamp(838, LEFT + halfW, RIGHT - halfW), cy: clamp(465, TOP + halfH, BOTTOM - halfH) }
}

export function rectFor([x, y, w, h]: [number, number, number, number], view: View, fieldW: number, fieldH: number) {
  const left = (x - view.cx) * view.zoom + fieldW / 2, top = (y - view.cy) * view.zoom + fieldH / 2
  // Am Bildrand abschneiden, damit Fokusrahmen und Etikett sichtbar bleiben
  const l = Math.max(left, 4), t = Math.max(top, 4)
  return { left: l, top: t, width: Math.min(left + w * view.zoom, fieldW - 4) - l, height: Math.min(top + h * view.zoom, fieldH - 4) - t }
}
