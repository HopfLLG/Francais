import type { ReactNode } from 'react'
import { IconeAstuce, IconeErreur, IconeMain } from './icones'

/** Was jetzt zu tun ist: kurz, auf Deutsch, höchstens acht Wörter (geprüft in tests/inhalte.mjs) */
export const Consigne = ({ children }: { children: string }) => <p className="consigne" lang="de"><IconeMain /> <span>{children}</span></p>

/** Orange: ein Tipp, kein Fehler */
export const Astuce = ({ children }: { children: ReactNode }) => <div className="astuce"><IconeAstuce /><div>{children}</div></div>

/** Rot: Das stimmt noch nicht */
export const Erreur = ({ children }: { children: string }) => <p className="erreur"><IconeErreur /> <span>{children}</span></p>
