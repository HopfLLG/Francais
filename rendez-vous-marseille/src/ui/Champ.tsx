import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ENDROITS, jeu, type Endroit } from '../content/jeu'
import type { Cour } from '../game/cour'
import { Consigne } from '../ui/Consigne'
import { rectFor, viewFor, ZONES } from '../game/monde'

type Props = { cour: RefObject<Cour | null>; start: 'depart' | Endroit; active: boolean; consigne: string; onVisit: (id: Endroit, clavier?: boolean) => void; decor?: string }

/** Spielfeld: Phaser zeichnet, darüber liegen Schaltflächen für Tastatur und Vorlesegerät.
    Auf kleinen Displays stehen dieselben Schaltflächen beschriftet unter dem Feld. */
export function Champ({ cour, start, active, consigne, onVisit, decor }: Props) {
  const field = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [hovered, setHovered] = useState<Endroit | null>(null)
  const [focused, setFocused] = useState<Endroit | null>(null)
  const latest = useRef({ start, active, onVisit })
  useLayoutEffect(() => {
    latest.current = { start, active, onVisit }
  })

  useEffect(() => {
    const el = field.current!
    let alive = true
    let made: Cour | undefined
    import('../game/cour')
      .then(({ createCour }) => {
        if (!alive) return
        made = createCour(el.querySelector<HTMLElement>('.champ__toile')!, latest.current.start, {
          onHover: (id) => setHovered(latest.current.active ? id : null),
          onSelect: (id) => {
            setHovered(null)
            if (latest.current.active) latest.current.onVisit(id)
          },
          onReady: () => {
            if (!alive || !made) return
            cour.current = made
            made.enable(latest.current.active)
            made.place(latest.current.start)
            made.resize()
            setState('ready')
          },
        })
      })
      .catch(() => alive && setState('failed'))
    const observer = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight })
      made?.resize()
    })
    observer.observe(el)
    return () => {
      alive = false
      observer.disconnect()
      cour.current = null
      made?.destroy()
    }
  }, [cour])

  const marked = active ? (hovered ?? focused) : null
  useEffect(() => cour.current?.highlight(marked), [cour, marked, state])
  useLayoutEffect(() => cour.current?.enable(active), [cour, active, state])

  const view = viewFor(size.w || 1, size.h || 1)
  return (
    <>
      <div className="champ" ref={field} data-state={state}>
        <div className="champ__toile" aria-hidden="true" />
        {decor && <img className="champ__decor" src={decor} alt="" />}
        {state !== 'ready' && <p className="champ__etat" role="status">{state === 'loading' ? jeu.ui.chargement : jeu.ui.sansImage}</p>}
        {marked && state === 'ready' && <Etiquette id={marked} view={view} size={size} />}
      </div>
      <div className="endroits" role="group" aria-label={jeu.ui.lieuxDeLaCour} inert={!active} data-chips={state === 'failed'}>
        {active && <Consigne>{consigne}</Consigne>}
        <p className="endroits__titre" aria-hidden="true">{jeu.ui.lieuxDeLaCour}</p>
        {ENDROITS.map((id) => {
          const r = rectFor(ZONES[id], view, size.w, size.h)
          return (
            <button
              key={id} type="button" className="endroit" data-endroit={id} aria-label={jeu.endroits[id].description}
              style={{ '--x': `${r.left}px`, '--y': `${r.top}px`, '--w': `${r.width}px`, '--h': `${r.height}px` } as React.CSSProperties}
              onClick={() => onVisit(id, true)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && setFocused(id)} onBlur={() => setFocused(null)}
            >
              <span>{jeu.endroits[id].etiquette}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}

function Etiquette({ id, view, size }: { id: Endroit; view: ReturnType<typeof viewFor>; size: { w: number; h: number } }) {
  const r = rectFor(ZONES[id], view, size.w, size.h)
  const x = Math.min(Math.max(r.left + r.width / 2, 92), size.w - 92)
  return <span className="etiquette" aria-hidden="true" style={{ left: x, top: Math.max(r.top - 10, 40) }}>{jeu.endroits[id].etiquette}</span>
}
