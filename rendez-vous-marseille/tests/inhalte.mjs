// Prüft jeu.fr.json nach jeder Textänderung: Dialogwege, Hinweise, Satzbausteine, Rückmeldungen.
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { ecrire, terminer, verifier } from '../src/content/message.ts'
import { conseils } from '../src/content/phrase.ts'

const jeu = JSON.parse(readFileSync(new URL('../src/content/jeu.fr.json', import.meta.url), 'utf8'))
const { noeuds, debut, reprise } = jeu.dialogue

const reach = (start) => {
  const seen = new Set([start])
  for (const id of seen) {
    assert(noeuds[id], `Dialogknoten „${id}“ fehlt`)
    for (const r of noeuds[id].reponses) if (r.vers !== null) seen.add(r.vers)
  }
  return seen
}
for (const start of [debut, reprise]) {
  const seen = reach(start)
  for (const hint of ['lieu', 'chemin']) assert([...seen].some((id) => noeuds[id].indice === hint), `Ab „${start}“ ist der Hinweis „${hint}“ nicht erreichbar`)
}
const all = new Set([...reach(debut), ...reach(reprise)])
for (const [id, node] of Object.entries(noeuds)) {
  assert(all.has(id), `Dialogknoten „${id}“ ist nie erreichbar`)
  assert(node.texte && node.aide && node.reponses.length > 0, `Dialogknoten „${id}“ ist unvollständig`)
  assert(!node.indice || jeu.indices[node.indice], `Hinweis „${node.indice}“ fehlt`)
  // Von jedem Knoten kommt man wieder aus dem Gespräch heraus
  assert([...reach(id)].some((x) => noeuds[x].reponses.some((r) => r.vers === null)), `Ab „${id}“ endet das Gespräch nie`)
}

const t = jeu.telephone
const ids = t.blocs.map((b) => b.id)
assert.equal(new Set(ids).size, ids.length, 'Satzbaustein-Kennungen sind doppelt')
for (const b of t.blocs) {
  assert(t.ordre.flat().includes(b.role), `Rolle „${b.role}“ fehlt in „ordre“`)
  assert(!b.erreur || t.retours[b.erreur], `Rückmeldung „${b.erreur}“ fehlt`)
}
for (const role of t.obligatoire) assert(t.retours[`manque-${role}`], `Rückmeldung „manque-${role}“ fehlt`)
assert(t.solution.every((id) => ids.includes(id)), '„solution“ nennt einen unbekannten Baustein')
assert.equal(verifier(t.solution, t), null, 'Die Lösung wird nicht angenommen')

const is = (list, expected) => assert.equal(verifier(list, t), expected, list.join(' + '))
is(['salut', 'change', 'verbe', 'lieu-librairie', 'heure-nouvelle', 'fin'], null)
is(['salut', 'verbe', 'heure-nouvelle', 'lieu-librairie'], null)
is([], 'manque-salut')
is(['salut', 'verbe', 'heure-ancienne', 'lieu-librairie'], 'ancienneHeure')
is(['salut', 'verbe', 'heure-cinquante', 'lieu-librairie'], 'mauvaiseHeure')
is(['salut', 'verbe', 'heure-nouvelle', 'lieu-gymnase'], 'mauvaisLieu')
is(['salut', 'verbe', 'heure-nouvelle', 'heure-ancienne', 'lieu-librairie'], 'double')
is(['salut', 'verbe', 'lieu-librairie'], 'manque-heure')
is(['salut', 'heure-nouvelle', 'verbe', 'lieu-librairie'], 'ordre')
is(['verbe', 'heure-nouvelle', 'lieu-librairie', 'salut'], 'ordre')
// Je zwei vertauschte Bausteine: nur Uhrzeit und Ort dürfen tauschen
for (let i = 0; i < t.solution.length; i++)
  for (let j = i + 1; j < t.solution.length; j++) {
    const s = [...t.solution]
    ;[s[i], s[j]] = [s[j], s[i]]
    is(s, i === 3 && j === 4 ? null : 'ordre')
  }
assert.equal(ecrire(t.solution, t.blocs), "Salut Inès ! Le rendez-vous a changé : on se retrouve à quinze heures quinze devant la librairie. À tout à l'heure !")
assert.equal(terminer(ecrire(['salut', 'verbe', 'lieu-librairie', 'heure-nouvelle'], t.blocs)), 'Salut Inès ! On se retrouve devant la librairie à quinze heures quinze.')

// Bedienhinweise bleiben kurz; jede Rückmeldung hat erst einen Verweis, dann einen genauen Tipp
for (const [id, text] of Object.entries(jeu.consignes)) {
  const mots = text.match(/[\p{L}\d-]+/gu).length
  assert(mots <= 8, `Bedienhinweis „${id}“ hat ${mots} Wörter, höchstens 8 sind erlaubt`)
}
for (const [id, r] of Object.entries(t.retours)) assert(r.texte && r.indice && r.aide && r.indice !== r.aide, `Rückmeldung „${id}“ ist unvollständig`)

assert(existsSync(new URL('../src/assets/musique.mp3', import.meta.url)), 'Hintergrundmusik „musique.mp3“ fehlt')
// Aufnahmen: Nach einer Textänderung spielt das Spiel die alte Aufnahme nicht mehr ab, sondern nutzt die Gerätestimme
const voix = new URL('../src/assets/voix/', import.meta.url)
const textes = JSON.parse(readFileSync(new URL('textes.json', voix), 'utf8'))
for (const id of Object.keys(textes)) assert(existsSync(new URL(`${id}.mp3`, voix)), `Aufnahme „${id}.mp3“ fehlt`)
const veraltet = Object.entries(noeuds).filter(([id, n]) => textes[id] !== (n.voix ?? n.texte)).map(([id]) => id)
if (veraltet.length) console.warn(`Hinweis: ohne passende Aufnahme, hier spricht die Gerätestimme: ${veraltet.join(', ')}`)

// Freie Antwort: Hinweise nur bei sicheren Fehlern
const { libre } = t
const tips = (texte, ...expected) => assert.deepEqual(conseils(texte, libre.minimum), expected, texte)
tips(libre.exemple)
tips('', 'court')
tips('Je voudrais manger.', 'court')
tips('Je voudrais manger une glace.', 'raison')
tips("Je voudrais visiter le port car c'est beau.")
tips("J’aimerais aller au port pour regarder les bateaux.")
tips("Je veux un café parce qu'il y a du soleil.")
tips("Comme il fait beau, je voudrais nager avec toi.")
tips("Je voudrais bien y aller parce que le port est beau, et toi ?")
tips('Je voudrais mange une glace parce que je aime ça.', 'infinitif', 'apostrophe')
tips("Je voudrais mangé une glace parce que j'ai faim.", 'infinitif')
tips('Je voudrais faire des photos parce que il fait beau.', 'apostrophe')
tips('Je voudrais faire des photos parce qu il fait beau.', 'apostrophe')
tips('Jaimerais manger une glace parce que jadore ça.', 'apostrophe')
for (const key of ['court', 'raison', 'infinitif', 'apostrophe']) assert(libre.retours[key]?.texte && libre.retours[key].aide, `Rückmeldung „${key}“ fehlt`)
console.log(`Inhalte in Ordnung: ${Object.keys(noeuds).length} Dialogknoten, ${ids.length} Satzbausteine`)
