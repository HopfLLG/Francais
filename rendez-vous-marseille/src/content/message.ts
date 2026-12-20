// Prüft und schreibt die Nachricht an Inès. Alle Texte und Regeln stehen in jeu.fr.json unter „telephone“.
export type Bloc = { id: string; role: string; texte: string; erreur?: string }
export type Regles = { blocs: Bloc[]; ordre: string[][]; obligatoire: string[] }

const choisis = (ids: string[], blocs: Bloc[]) => ids.flatMap((id) => blocs.find((b) => b.id === id) ?? [])

/** Fügt die Bausteine zu einem Text zusammen, mit Großschreibung am Satzanfang und Punkt am Satzende. */
export function ecrire(ids: string[], blocs: Bloc[]): string {
  let out = ''
  for (const { texte } of choisis(ids, blocs)) {
    const starts = /^\p{Lu}/u.test(texte)
    if (out && starts && !/[.!?:]$/.test(out)) out += '.'
    const begins = !out || /[.!?]$/.test(out)
    out += (out ? ' ' : '') + (begins ? texte[0].toUpperCase() + texte.slice(1) : texte)
  }
  return out
}

export const terminer = (texte: string) => (/[.!?]$/.test(texte) ? texte : `${texte}.`)

/** Schlüssel der passenden Rückmeldung oder null, wenn die Nachricht stimmt. */
export function verifier(ids: string[], { blocs, ordre, obligatoire }: Regles): string | null {
  const message = choisis(ids, blocs)
  const roles = message.map((b) => b.role)
  if (new Set(roles).size < roles.length) return 'double'
  const faux = message.find((b) => b.erreur)
  if (faux?.erreur) return faux.erreur
  const manque = obligatoire.find((role) => !roles.includes(role))
  if (manque) return `manque-${manque}`
  const rangs = roles.map((role) => ordre.findIndex((groupe) => groupe.includes(role)))
  return rangs.every((rang, i) => i === 0 || rang >= rangs[i - 1]) ? null : 'ordre'
}
