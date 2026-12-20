// Der Schulhof in Phaser: Kulissen in Ebenen, Figuren, anklickbare Orte, Konturen.
import Phaser from 'phaser'
import camille from '../assets/camille.svg'
import ciel from '../assets/ciel.svg'
import facades from '../assets/facades.svg'
import joueur1 from '../assets/joueur-1.svg'
import joueur2 from '../assets/joueur-2.svg'
import ombre from '../assets/ombre.svg'
import panneau from '../assets/panneau.svg'
import platane from '../assets/platane.svg'
import premierPlan from '../assets/premier-plan.svg'
import sortieDroite from '../assets/sortie-droite.svg'
import sortieGauche from '../assets/sortie-gauche.svg'
import { ENDROITS, type Endroit } from '../content/jeu'
import { PLACES, viewFor, ZONES } from './monde'

type Place = keyof typeof PLACES
export type Events = { onHover: (id: Endroit | null) => void; onSelect: (id: Endroit) => void; onReady: () => void }
export type Cour = {
  goTo: (id: Endroit, arrived: () => void) => void
  place: (id: Place) => void
  highlight: (id: Endroit | null) => void
  enable: (on: boolean) => void
  resize: () => void
  destroy: () => void
}

const FILES = { ciel, facades, 'sortie-gauche': sortieGauche, 'sortie-droite': sortieDroite, ombre, platane, panneau, camille, 'joueur-1': joueur1, 'joueur-2': joueur2, 'premier-plan': premierPlan }
const CREAM = 0xfffbe9
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

class Scene extends Phaser.Scene {
  player!: Phaser.GameObjects.Image
  outlines = {} as Record<Endroit, Phaser.GameObjects.Image[]>
  layers: { image: Phaser.GameObjects.Image; x: number; depth: number }[] = []
  walk?: Phaser.Tweens.Tween
  start: Place
  events_: Events
  /** Bildpunkte je Welteinheit, mit denen die SVGs in Texturen umgerechnet werden */
  detail: number

  constructor(start: Place, events: Events, detail: number) {
    super('cour')
    this.start = start
    this.events_ = events
    this.detail = detail
  }

  preload() {
    for (const [key, url] of Object.entries(FILES)) this.load.svg(key, url, { scale: this.detail })
  }

  put(key: string, x: number, y: number, depth: number, scale = 1) {
    return this.add.image(x, y, key).setOrigin(0).setScale(scale / this.detail).setDepth(depth)
  }

  create() {
    const far = this.put('ciel', -200, -60, 0)
    this.put('facades', -200, -60, 1)
    const spots = {
      gauche: this.put('sortie-gauche', 100, 286, 3),
      droite: this.put('sortie-droite', 1170, 286, 3),
      panneau: this.put('panneau', 552, 356, 668),
      camille: this.add.image(960, 777, 'camille').setOrigin(0.5, 378 / 392).setScale(1 / this.detail).setDepth(777),
    }
    this.put('ombre', 640, 600, 4).setAlpha(0.42)
    this.put('platane', 700, -24, 630, 0.85)
    const near = this.put('premier-plan', -200, -60, 2000)
    this.layers = [{ image: far, x: far.x, depth: -9 }, { image: near, x: near.x, depth: 10 }]

    for (const id of ENDROITS) {
      const image = spots[id]
      this.outlines[id] = Array.from({ length: 12 }, (_, k) => {
        const a = (k * Math.PI) / 6
        return this.add.image(image.x + Math.cos(a) * 6, image.y + Math.sin(a) * 6, image.texture.key)
          .setOrigin(image.originX, image.originY).setScale(image.scaleX, image.scaleY).setTintFill(CREAM).setDepth(image.depth - 0.5).setVisible(false)
      })
      const [x, y, w, h] = ZONES[id]
      this.add.zone(x, y, w, h).setOrigin(0).setDepth(3000).setInteractive({ useHandCursor: true })
        .on('pointerover', () => this.events_.onHover(id))
        .on('pointerout', () => this.events_.onHover(null))
        .on('pointerup', () => this.events_.onSelect(id))
    }

    this.player = this.add.image(0, 0, 'joueur-1').setOrigin(80 / 150, 352 / 366)
    this.standAt(this.start)
    this.frameCamera()

    if (!calm()) {
      this.tweens.add({ targets: spots.camille, scaleY: 1.008 / this.detail, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
      this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
        const shift = pointer.x / this.scale.width - 0.5
        for (const { image, x, depth } of this.layers) image.x = x + shift * depth
      })
    }
    this.events_.onReady()
  }

  frameCamera() {
    const { width, height } = this.scale
    const { zoom, cx, cy } = viewFor(width, height)
    this.cameras.main.setZoom(zoom).centerOn(cx, cy)
  }

  /** Größe und Überdeckung folgen aus der Tiefe im Hof. */
  setFeet(x: number, y: number) {
    this.player.setPosition(x, y).setDepth(y).setScale(Phaser.Math.Linear(0.72, 1, (y - 640) / 182) / this.detail)
  }

  standAt(place: Place) {
    this.walk?.remove()
    this.walk = undefined
    const { x, y, flip } = PLACES[place]
    this.player.setTexture('joueur-1').setFlipX(flip)
    this.setFeet(x, y)
  }

  walkTo(id: Endroit, arrived: () => void) {
    const { x, y } = PLACES[id]
    const from = { x: this.player.x, y: this.player.y }
    const distance = Math.hypot(x - from.x, y - from.y)
    if (calm() || distance < 8) {
      this.standAt(id)
      arrived()
      return
    }
    this.walk?.remove()
    this.player.setFlipX(x < from.x)
    const duration = Phaser.Math.Clamp(distance * 2.1, 350, 1500)
    this.walk = this.tweens.addCounter({
      from: 0, to: 1, duration, ease: 'Sine.easeInOut',
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1
        this.player.setTexture(Math.floor((t * duration) / 170) % 2 ? 'joueur-1' : 'joueur-2')
        this.setFeet(from.x + (x - from.x) * t, from.y + (y - from.y) * t)
      },
      onComplete: () => {
        this.standAt(id)
        arrived()
      },
    })
  }
}

export function createCour(parent: HTMLElement, start: Place, events: Events): Cour {
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    return { w: Math.max(1, Math.round(parent.clientWidth * dpr)), h: Math.max(1, Math.round(parent.clientHeight * dpr)) }
  }
  const { w, h } = size()
  const scene = new Scene(start, events, Phaser.Math.Clamp(viewFor(w, h).zoom, 0.6, 1.6))
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent, width: w, height: h, scene, transparent: true, banner: false,
    // Tastatur und Fokus gehören den HTML-Schaltflächen, Töne gibt es nicht
    audio: { noAudio: true }, input: { keyboard: false }, scale: { mode: Phaser.Scale.NONE },
  })
  let wanted = true
  const ready = () => scene.player !== undefined
  return {
    goTo: (id, arrived) => scene.walkTo(id, arrived),
    place: (id) => ready() && scene.standAt(id),
    highlight: (id) => {
      for (const [key, images] of Object.entries(scene.outlines)) for (const image of images) image.setVisible(key === id)
    },
    enable: (on) => {
      wanted = on
      if (ready()) scene.input.enabled = wanted
    },
    resize: () => {
      const next = size()
      if (!ready() || (next.w === game.scale.width && next.h === game.scale.height)) return
      game.scale.resize(next.w, next.h)
      game.scale.refresh()
      scene.frameCamera()
    },
    destroy: () => game.destroy(true),
  }
}
