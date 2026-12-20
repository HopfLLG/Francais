// Hinweise zur frei geschriebenen Antwort. Keine Bewertung: Nur Fehler, die sich sicher erkennen lassen.
const mot = (liste: string) => new RegExp(`(?<![\\p{L}'’])(?:${liste})(?!\\p{L})`, 'iu')

const RAISON = mot("parce qu.*|car|comme|puisque|pour|à cause|il fait|j(?:e |['’ ]?)adore")
const APOSTROPHE = [
  /(?<![\p{L}'’-])(?:je|ne|que) [aeiouyàâéèêîôù]/iu, // je aime, parce que il
  /(?<![\p{L}'’-])(?:j|qu|l|d|c|n|m|s|t) \p{L}/iu, // j aime, parce qu il
  mot("jaime|jaimerais|jadore|jai|cest"),
]
const INFINITIF = /(?<!\p{L})(?:voudrais|aimerais|veux|préfère|peut|peux) (?:(?:me|se|te|nous) )?(?:\p{L}+é|mange|regarde|promène|visite|achète|joue|nage|fais|fait|prends|prend|vais|va|vois|voit|bois|boit)(?!\p{L})/iu

/** Schlüssel der Hinweise aus „telephone.libre.retours“. „court“ verhindert das Senden, alles andere nicht. */
export function conseils(texte: string, minimum: number): string[] {
  const t = texte.replace(/\s+/g, ' ').trim()
  if ((t.match(/\p{L}+/gu) ?? []).length < minimum) return ['court']
  return [
    ...(RAISON.test(t) ? [] : ['raison']),
    ...(INFINITIF.test(t) ? ['infinitif'] : []),
    ...(APOSTROPHE.some((r) => r.test(t)) ? ['apostrophe'] : []),
  ]
}

const GLACE = /(?<!\p{L})(?:glaces?|glacier|sorbets?)(?!\p{L})/iu
const PROMENADE = /(?<!\p{L})(?:prom[eè]n|balad|march(?:er|e|ons)(?!\p{L}))/iu
// Verneinung, Abneigung, Vergleich: Dann ist nicht sicher, was gemeint ist
const INCERTAIN = /(?<!\p{L})(?:ne|pas|jamais|non|sans|trop|déteste|horreur|plutôt que)(?!\p{L})|(?<!\p{L})n['’]/iu

/** Welche Antwort aus „telephone.libre.suites“ Inès schickt. Im Zweifel „autre“, das passt immer. */
export function suite(texte: string): 'glace' | 'promenade' | 'autre' {
  const t = texte.replace(/\s+/g, ' ')
  const glace = GLACE.test(t)
  if (INCERTAIN.test(t) || glace === PROMENADE.test(t)) return 'autre'
  return glace ? 'glace' : 'promenade'
}
