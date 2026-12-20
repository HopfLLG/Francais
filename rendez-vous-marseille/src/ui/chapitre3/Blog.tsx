import { useState } from 'react'
import { c3, MALENTENDUS, sujetDe, type Article, type SujetId } from '../../content/chapitre3'
import { commun } from '../../content/commun'
import { conseilsBlog } from '../../content/phrase'
import { Aide } from '../Cadre'
import { Trier } from '../commun/Ordre'
import { Personne } from '../commun/Personne'
import { Replique, type Lecture } from '../commun/Replique'
import { Scene } from '../commun/Scene'
import { Consigne } from '../Consigne'
import { Libre } from '../Libre'
import { Fiche } from './Malentendus'
import { Vue } from './Vue'

const t = c3.blog

/** Höflich oder nicht: Sätze, die nach einem Missverständnis helfen */
export const Poli = ({ onFini }: { onFini: () => void }) => (
  <Trier t={c3.trier} image={<Vue id="table" />} onFini={onFini}>
    <Personne qui="ines" />
    <p className="bulle bulle--recue">{c3.trier.ines}</p>
  </Trier>
)

const Sujets = ({ choisi, onChoisir }: { choisi: SujetId | null; onChoisir: (id: SujetId) => void }) => (
  <ul className="morceaux">
    {t.sujets.map((s) => (
      <li key={s.id}><button type="button" aria-pressed={s.id === choisi} onClick={() => onChoisir(s.id as SujetId)}>{s.nom}</button></li>
    ))}
  </ul>
)

/** Thema wählen, dann frei schreiben. Beim Wechsel des Themas bleibt der Text stehen. */
export function Ecrire({ article: { sujet, texte }, onArticle, onFini }: { article: Article; onArticle: (a: Article) => void; onFini: () => void }) {
  return (
    <Scene titre={t.titreScene} image={<Vue id="table" />} className="scene--large">
      {!sujet && <Consigne>{t.consigneJeu}</Consigne>}
      <h3 className="atelier__titre">{t.choisir}</h3>
      <Sujets choisi={sujet} onChoisir={(id) => onArticle({ sujet: id, texte })} />
      {sujet
        ? (
          <Libre key={sujet} contenu={{ ...t, debuts: sujetDe(sujet).debuts }} consigne={t.consigneJeu} conseiller={(x, minimum) => conseilsBlog(x, minimum, sujet)} texte={texte} onTexte={(x) => onArticle({ sujet, texte: x })} onEnvoyer={onFini} lignes={8} max={1500}>
            <Fiche m={MALENTENDUS.find((m) => m.id === sujet)!} />
          </Libre>
        )
        : <Aide>{t.aide}</Aide>}
    </Scene>
  )
}

export function Fin({ article: { sujet, texte }, lecture, onRejouer }: { article: Article; lecture: Lecture; onRejouer: () => void }) {
  const f = c3.fin
  // Nach dem Neuladen ist das Thema weg: Dann lassen sich alle drei Beispiele ansehen
  const [vu, setVu] = useState<SujetId>(sujet ?? 'couvert')
  return (
    <Scene titre={f.titre} image={<Vue id="fin" />} className="scene--large">
      <Consigne>{f.consigne}</Consigne>
      <div className="fil">
        <p className="bulle bulle--envoyee bulle--libre">{texte.trim() || <em>{t.perdu}</em>}</p>
        <Personne qui="ines" />
        <p className="bulle bulle--recue">{t.reponse}</p>
      </div>
      <div className="exemple">
        <h3>{t.exempleTitre}</h3>
        {!sujet && <Sujets choisi={vu} onChoisir={setVu} />}
        <p className="exemple__phrase">{sujetDe(vu).exemple}</p>
        <ul lang="de">{t.comparer.map((x) => <li key={x}>{x}</li>)}</ul>
        <p lang="de">{t.rappel}</p>
      </div>
      <Personne qui="mere" />
      <p className="bulle bulle--recue">{f.mere}</p>
      <Replique parole={f.camille} {...lecture} />
      <div className="actions"><button type="button" className="principal" onClick={onRejouer}>{commun.ui.rejouer}</button></div>
      <Aide>{f.aide}</Aide>
    </Scene>
  )
}
