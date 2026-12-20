// Prüft jeu.fr.json nach jeder Textänderung: Dialogwege, Hinweise, Satzbausteine, Rückmeldungen.
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { ecrire, terminer, verifier } from '../src/content/message.ts'
import { conseils, conseilsBlog, conseilsMot, suite } from '../src/content/phrase.ts'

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

// ---------- Kapitel 2 und 3: gemeinsame Prüfungen ----------
const lire = (name) => JSON.parse(readFileSync(new URL(`../src/content/${name}.fr.json`, import.meta.url), 'utf8'))
const commun = lire('commun'), c2 = lire('chapitre2'), c3 = lire('chapitre3')
/** Höchstens acht Wörter. Die Schreibaufträge „mot.consigne“ und „blog.consigne“ sind französische Texte, keine Bedienhinweise. */
const kurz = (ou, texte) => { const mots = texte.match(/[\p{L}\d-]+/gu).length; assert(mots <= 8, `Bedienhinweis „${ou}“ hat ${mots} Wörter, höchstens 8 sind erlaubt`) }
for (const [id, texte] of Object.entries(commun.consignes)) kurz(`commun.${id}`, texte)
kurz('commun.chapitres', commun.chapitres.consigne)
/** Prüft Gespräche, Bilder und Bedienhinweise. Liefert Camilles Sätze (nach Kennung) und die Antworten der Spielfigur. */
const chapitre = (nr, data) => {
  let n2 = 0
  const camille = { [`c${nr}-intro`]: [...data.intro.texte, ...data.intro.missions].join(' ') }, repliques = [], K = `Kapitel ${nr}`
  for (const [nom, d] of Object.entries(data.dialogues)) {
    const suivants = (n) => (n.reponses ? n.reponses.map((r) => r.vers) : [n.suite])
    const ab = (start) => { const vus = new Set([start]); for (const id of vus) { assert(d.noeuds[id], `${K}, „${nom}“: Abschnitt „${id}“ fehlt`); for (const v of suivants(d.noeuds[id])) if (v !== null) vus.add(v) } return vus }
    const alle = ab(d.debut)
    for (const [id, n] of Object.entries({ ...d.noeuds, '(Gespräch)': d }))
      for (const image of [n.image, n.objet, n.pense?.image, n.message?.photo]) assert(image === undefined || data.images[image], `${K}, „${nom}“, „${id}“: Bildbeschreibung „${image}“ fehlt`)
    assert(data.images[d.image], `${K}, „${nom}“: Bildbeschreibung fehlt`)
    for (const [id, n] of Object.entries(d.noeuds)) {
      n2++
      assert(alle.has(id), `${K}: „${id}“ ist nie erreichbar`)
      assert(n.texte && n.aide && n.qui in commun.personnages, `${K}: „${id}“ ist unvollständig`)
      assert((n.reponses?.length > 0) !== (n.suite !== undefined), `${K}: „${id}“ braucht entweder „reponses“ oder „suite“`)
      assert([...ab(id)].some((x) => suivants(d.noeuds[x]).includes(null)), `${K}: Ab „${id}“ endet das Gespräch nie`)
      if (n.consigne) kurz(`${id}`, n.consigne)
      if (n.qui === 'camille') { assert(id.startsWith(`c${nr}-`), `${K}: Aufnahme „${id}“ braucht die Vorsilbe „c${nr}-“`); camille[id] = n.voix ?? n.texte }
      repliques.push(...(n.reponses ?? []).map((r) => r.texte))
    }
  }
  for (const [ou, objet] of Object.entries(data)) for (const [cle, texte] of Object.entries(objet))
    if (typeof texte === 'string' && /^consigne(Jeu|Trouve|Fini)?$/.test(cle) && !(['mot', 'blog'].includes(ou) && cle === 'consigne')) kurz(`${K}, ${ou}.${cle}`, texte)
  return { n2, camille, repliques }
}
const manque = (nr, camille, paroles) => {
  const veraltet = Object.keys(camille).filter((id) => textes[id] !== camille[id]), muettes = [...new Set(paroles)].filter((x) => !Object.values(repliques).includes(x))
  if (veraltet.length) console.warn(`Hinweis, Kapitel ${nr}: ${veraltet.length} Sätze ohne passende Aufnahme, hier spricht die Gerätestimme: ${veraltet.join(', ')}`)
  if (muettes.length) console.warn(`Hinweis, Kapitel ${nr}: ${muettes.length} Sätze der Spielfigur ohne Aufnahme: ${muettes.join(' | ')}`)
}

// ---------- Kapitel 2 ----------
const { n2, camille, repliques: repliques2 } = chapitre(2, c2)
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
repliques2.push(...c2.classe.objets.filter((o) => o.voix).map((o) => o.texte), c2.coffre.trouve)
manque(2, camille, repliques2)
console.log(`Kapitel 2 in Ordnung: ${n2} Gesprächsabschnitte`)

// ---------- Kapitel 3 ----------
const k3 = chapitre(3, c3)
for (const t of [c3.peser, c3.gant]) assert(c3.images[t.pense.image], `Kapitel 3: Bildbeschreibung „${t.pense.image}“ fehlt`)
assert(c3.peser.solution.every((id) => c3.peser.phrases.some((x) => x.id === id)), 'Kapitel 3: „peser.solution“ nennt einen unbekannten Baustein')
assert.equal(new Set(c3.peser.phrases.map((x) => x.id)).size, c3.peser.phrases.length, 'Kapitel 3: Bausteine doppelt')
const satz = c3.peser.solution.map((id) => c3.peser.phrases.find((x) => x.id === id).texte).join(' ')
assert.equal(satz, "C'est un objet qu'on utilise pour savoir combien de grammes il y a.")
assert.equal(c3.gant.phrases.filter((x) => !x.indice).length, c3.gant.nombre, 'Kapitel 3: Zahl der passenden Sätze stimmt nicht')
for (const x of c3.gant.phrases.filter((x) => x.indice)) { assert(x.reaction?.texte && c3.images[x.objet], `Kapitel 3: „${x.texte}“ braucht Reaktion und Bild`); k3.camille[x.reaction.id] = x.reaction.texte }
assert.equal(c3.table.objets.filter((x) => x.juste).length, 5, 'Kapitel 3: Der zweite Tipp nennt fünf Dinge')
assert(c3.table.nombres.includes(c3.table.nombre), 'Kapitel 3: richtige Anzahl fehlt in der Auswahl')
for (const x of c3.table.objets) {
  const pluriel = x.nom.replace('les ', '')
  assert(c3.images[x.id], `Kapitel 3: Bildbeschreibung „${x.id}“ fehlt`)
  assert.equal([pluriel, pluriel.replace(/[sx]$/, '')].some((nom) => c3.table.camille.texte.includes(nom)), x.juste, `Kapitel 3: „${x.nom}“ passt nicht zu Camilles Text`)
}
for (const x of c3.trier.phrases) assert(x.categorie in c3.trier.categories, `Kapitel 3: „${x.id}“ hat keine Gruppe`)
k3.camille[c3.table.camille.id] = c3.table.camille.texte
k3.camille[c3.fin.camille.id] = c3.fin.camille.texte
assert.deepEqual(c3.blog.sujets.map((x) => x.id), c3.carte.lignes.map((x) => x.id), 'Kapitel 3: Themen und Karte passen nicht zusammen')
for (const k of ['court', 'passe', 'sujet']) assert(c3.blog.retours[k]?.texte && c3.blog.retours[k].aide, `Kapitel 3: Rückmeldung „${k}“ fehlt`)
const tipsBlog = (sujet, texte, ...expected) => assert.deepEqual(conseilsBlog(texte, c3.blog.minimum, sujet), expected, `${sujet}: ${texte}`)
for (const x of c3.blog.sujets) tipsBlog(x.id, x.exemple)
tipsBlog('couvert', 'Samedi soir, Camille a expliqué le couvert.', 'court')
tipsBlog('couvert', c3.blog.sujets[1].exemple, 'sujet')
tipsBlog('pouces', c3.blog.sujets[0].exemple, 'sujet')
tipsBlog('merci', "Samedi soir, j'étais chez Camille avec Inès. La mère de Camille propose du gâteau et je dis merci, mais mon assiette est là et je ne mange pas de gâteau.", 'passe')
tipsBlog('couvert', "Samedi soir, j'étais chez Camille. Je cherche une enveloppe et une couverture, mais ce n'est pas ça, et tout le monde est là autour de la table.", 'passe', 'sujet')
manque(3, k3.camille, [...k3.repliques, satz])
console.log(`Kapitel 3 in Ordnung: ${k3.n2} Gesprächsabschnitte, ${Object.keys(k3.camille).length} Aufnahmen für Camille vorgesehen`)
