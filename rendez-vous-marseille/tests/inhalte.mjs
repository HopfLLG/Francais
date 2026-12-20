// Prüft jeu.fr.json nach jeder Textänderung: Dialogwege, Hinweise, Satzbausteine, Rückmeldungen.
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { ecrire, terminer, verifier } from '../src/content/message.ts'
import { conseils, conseilsMot, suite } from '../src/content/phrase.ts'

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

// Terminkarte passt zu Aushang und Notizbuch; die deutsche Hilfe nennt die Lösung nicht
const { rendezvous: rdv } = jeu
assert.equal(rdv.heure.nouveau, jeu.panneau.nouvelleHeure)
assert.equal(rdv.heure.ancien, jeu.panneau.ancienneHeure)
assert(jeu.indices.lieu.texte.includes(rdv.lieu.nouveau), 'Terminkarte und Notizbuch nennen verschiedene Orte')
for (const aide of [t.aide, t.aidePasEncore, jeu.carnet.aide, jeu.panneau.aide, noeuds.lieu.aide]) assert(!/15 h|quinze|librairie|Buchhandlung|on se retrouve/i.test(aide), `Hilfe verrät die Lösung: ${aide}`)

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
if (textes.intro !== [...jeu.intro.texte, ...jeu.intro.missions].join(' ')) veraltet.push('intro')
if (veraltet.length) console.warn(`Hinweis: ohne passende Aufnahme, hier spricht die Gerätestimme: ${veraltet.join(', ')}`)

// Spielfigur: Jede Antwort hat eine Aufnahme, sonst bleibt sie stumm
const joueur = new URL('joueur/', voix)
const repliques = JSON.parse(readFileSync(new URL('textes.json', joueur), 'utf8'))
for (const id of Object.keys(repliques)) assert(existsSync(new URL(`${id}.mp3`, joueur)), `Aufnahme „joueur/${id}.mp3“ fehlt`)
const muettes = [...new Set(Object.values(noeuds).flatMap((n) => n.reponses.map((r) => r.texte)))].filter((x) => !Object.values(repliques).includes(x))
if (muettes.length) console.warn(`Hinweis: Antworten ohne Aufnahme, hier bleibt die Spielfigur stumm: ${muettes.join(' | ')}`)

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
tips('Je préfère prendre une glace. Il fait chaud !')
tips("On peut prendre une glace, j'adore ça.")
tips('Je préfère me promener au port, il fait beau.')
tips('Je préfère la glace au chocolat.', 'raison')
tips('On peut mange une glace, il fait chaud.', 'infinitif')
tips('Je voudrais me promène parce que le port est beau.', 'infinitif')

// Inès geht nur auf Glace oder Promenade ein, wenn die Antwort eindeutig ist
const repond = (texte, expected) => assert.equal(suite(texte), expected, texte)
repond("Je voudrais manger une glace parce qu'il fait chaud.", 'glace')
repond("J'adore les glaces !", 'glace')
repond('On peut faire une promenade, il fait beau.', 'promenade')
repond("Je préfère me promener parce que j'adore la mer.", 'promenade')
repond('On se promène !', 'promenade')
repond("Je n'aime pas les glaces.", 'autre')
repond('Je n’ai pas envie de me promener.', 'autre')
repond('Je déteste les glaces.', 'autre')
repond(libre.exemple, 'autre')
repond('Je voudrais regarder les bateaux parce que la mer est belle.', 'autre')
repond('', 'autre')
for (const key of ['glace', 'promenade', 'autre']) assert(libre.suites[key], `Antwort „${key}“ von Inès fehlt`)
for (const key of ['court', 'raison', 'infinitif', 'apostrophe']) assert(libre.retours[key]?.texte && libre.retours[key].aide, `Rückmeldung „${key}“ fehlt`)
console.log(`Inhalte in Ordnung: ${Object.keys(noeuds).length} Dialogknoten, ${ids.length} Satzbausteine`)

// ---------- Kapitel 2 ----------
const c2 = JSON.parse(readFileSync(new URL('../src/content/chapitre2.fr.json', import.meta.url), 'utf8'))
let n2 = 0
const camille = {}, repliques2 = []
for (const [nom, d] of Object.entries(c2.dialogues)) {
  const suivants = (n) => (n.reponses ? n.reponses.map((r) => r.vers) : [n.suite])
  const ab = (start) => { const vus = new Set([start]); for (const id of vus) { assert(d.noeuds[id], `Kapitel 2, „${nom}“: Abschnitt „${id}“ fehlt`); for (const v of suivants(d.noeuds[id])) if (v !== null) vus.add(v) } return vus }
  const alle = ab(d.debut)
  assert(c2.images[d.image], `Kapitel 2, „${nom}“: Bildbeschreibung fehlt`)
  for (const [id, n] of Object.entries(d.noeuds)) {
    n2++
    assert(alle.has(id), `Kapitel 2: „${id}“ ist nie erreichbar`)
    assert(n.texte && n.aide && n.qui in c2.personnages, `Kapitel 2: „${id}“ ist unvollständig`)
    assert((n.reponses?.length > 0) !== (n.suite !== undefined), `Kapitel 2: „${id}“ braucht entweder „reponses“ oder „suite“`)
    assert([...ab(id)].some((x) => suivants(d.noeuds[x]).includes(null)), `Kapitel 2: Ab „${id}“ endet das Gespräch nie`)
    if (n.qui === 'camille') camille[id] = n.voix ?? n.texte
    repliques2.push(...(n.reponses ?? []).map((r) => r.texte))
  }
}
for (const [ou, objet] of Object.entries(c2)) for (const [cle, texte] of Object.entries(objet)) {
  if (typeof texte !== 'string' || !(ou === 'consignes' || /^consigne(Jeu|Trouve|Fini)?$/.test(cle)) || (ou === 'mot' && cle === 'consigne')) continue
  const mots = texte.match(/[\p{L}\d-]+/gu).length
  assert(mots <= 8, `Kapitel 2, Bedienhinweis „${ou}.${cle}“ hat ${mots} Wörter, höchstens 8 sind erlaubt`)
}
const actions = c2.trier.phrases.filter((x) => x.categorie === 'action').map((x) => x.id).sort()
assert.deepEqual([...c2.ordonner.solution].sort(), actions, 'Kapitel 2: „ordonner.solution“ passt nicht zu den Ereignissen')
assert.deepEqual([...c2.ordonner.affichage].sort(), actions, 'Kapitel 2: „ordonner.affichage“ passt nicht zu den Ereignissen')
assert.notDeepEqual(c2.ordonner.affichage, c2.ordonner.solution, 'Kapitel 2: Die Ereignisse stehen schon in der richtigen Reihenfolge da')
assert.equal(c2.description.phrases.filter((x) => !x.indice).length, c2.description.nombre, 'Kapitel 2: Zahl der richtigen Beschreibungen stimmt nicht')
const tipsMot = (texte, ...expected) => assert.deepEqual(conseilsMot(texte, c2.mot.minimum), expected, texte)
tipsMot(c2.mot.exemple)
tipsMot('Bonjour Monsieur, Inès est en retard.', 'court')
tipsMot("Salut Monsieur, hier la mère de Camille a freiné et des affaires sont tombées dans le coffre de la voiture.", 'salut')
tipsMot("Bonjour Monsieur, hier il y avait beaucoup de monde sur la route et les sacs étaient ouverts dans le coffre.", 'passe')
tipsMot("Bonjour Monsieur, j'ai trouvé la trousse d'Inès dans mon sac ce matin et elle cherchait partout sa trousse.")
tipsMot("Bonjour Monsieur, Inès n'a pas vu sa trousse ce matin, alors elle était en retard pour le contrôle.")
tipsMot("Bonjour Monsieur, hier la voiture freine et les affaires tombent, alors Inès cherche sa trousse partout ce matin.", 'passe')
for (const k of ['court', 'salut', 'passe']) assert(c2.mot.retours[k]?.texte && c2.mot.retours[k].aide, `Kapitel 2: Rückmeldung „${k}“ fehlt`)
camille['c2-intro'] = [...c2.intro.texte, ...c2.intro.missions].join(' ')
const veraltet2 = Object.keys(camille).filter((id) => textes[id] !== camille[id])
if (veraltet2.length) console.warn(`Hinweis, Kapitel 2: ohne passende Aufnahme, hier spricht die Gerätestimme: ${veraltet2.join(', ')}`)
repliques2.push(...c2.classe.objets.filter((o) => o.voix).map((o) => o.texte), c2.coffre.trouve)
const muettes2 = [...new Set(repliques2)].filter((x) => !Object.values(repliques).includes(x))
if (muettes2.length) console.warn(`Hinweis, Kapitel 2: Spielfigur ohne Aufnahme: ${muettes2.join(' | ')}`)
console.log(`Kapitel 2 in Ordnung: ${n2} Gesprächsabschnitte`)
