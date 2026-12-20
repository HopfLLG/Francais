# Rendez-vous à Marseille

Kleines Point-and-Click-Adventure für Französisch, Klasse 9. Beim Schüleraustausch ändern sich Uhrzeit und Treffpunkt. Die Spielenden lesen den Aushang, fragen Camille nach dem Weg, wählen einen von zwei Ausgängen und schreiben Inès eine Nachricht. Camille kann man anhören, und am Ende antworten die Spielenden Inès mit eigenen Sätzen.

Technik: React, Vite, TypeScript, Phaser 3. Alle Bilder sind eigene SVG-Zeichnungen aus `grafik/zeichnen.mjs`.

## Starten

Voraussetzung: Node.js 22.18 oder neuer.

```bash
cd rendez-vous-marseille
npm install
npm run dev
```

Das Terminal zeigt danach die Adresse an, meist `http://localhost:5173`. Ohne weitere Einrichtung speichert das Spiel im Browser.

## Texte bearbeiten

Alle Texte stehen in `src/content/jeu.fr.json`:

| Abschnitt | Inhalt |
|---|---|
| `intro`, `panneau`, `lieux`, `fin` | Einführung, Aushang, Orte hinter den Ausgängen, Abschluss |
| `dialogue.noeuds` | Gespräch mit Camille. `vers` nennt den nächsten Abschnitt, `null` beendet das Gespräch, `indice` trägt einen Hinweis ins Notizbuch ein, `voix` ist ein abweichender Wortlaut zum Vorlesen |
| `indices` | Einträge im Notizbuch |
| `rendezvous` | Terminkarte in Notizbuch und Handy: alte Angabe mit „À vérifier“, bis der Hinweis gefunden ist |
| `telephone.blocs` | Satzbausteine. `role` ist die Aufgabe im Satz, `erreur` die Rückmeldung bei einem falschen Baustein |
| `telephone.libre` | freie Antwort an Inès: Frage, Ideen, Hinweise (`retours`), Beispiel zum Vergleichen. `minimum` ist die Mindestzahl an Wörtern |
| `telephone.ordre`, `obligatoire`, `solution` | erlaubte Reihenfolge, Pflichtteile, Musterlösung |
| `aide` (überall) | deutsche Hilfe zum Aufklappen |

Nach jeder Änderung `npm run check` ausführen. Die Prüfung findet fehlende Dialogabschnitte, unerreichbare Hinweise und Satzbausteine ohne Rückmeldung. Wer die Musterlösung selbst ändert, passt auch die Beispiele in `tests/inhalte.mjs` an.

## Kapitel 2: Le mystère des deux trousses

Jederzeit über „Chapitres“ oben erreichbar. In der Tasche liegt ein fremdes Mäppchen; die Spielenden finden heraus, wem es gehört, wo ihr eigenes ist und was passiert ist, und schreiben es einem Lehrer.

- **Texte:** `src/content/chapitre2.fr.json`. Gespräche stehen in `dialogues`; `qui` nennt die Figur, `reponses` die Antworten. Statt Antworten kann `suite` den nächsten Abschnitt nennen, dann erscheint „Continuer“. `lent` lässt den nächsten Satz langsamer laufen.
- **Ablauf:** `ETAPES` in `src/content/chapitre2.ts`. Aus dem Schritt ergibt sich auch die Ermittlungskarte im Notizbuch.
- **Bilder:** Sie entstehen wie alle anderen in `grafik/zeichnen.mjs` (Abschnitt „Kapitel 2“) und stehen in `IMAGES` in `src/ui/chapitre2/images.ts`, die Porträts in `src/ui/commun/Personne.tsx`. Wichtiges gehört in die Bildmitte, weil das Spiel je nach Display die Seiten oder oben und unten abschneidet. Die Bildbeschreibungen stehen unter `images` in den Texten. Fehlt ein Bild, erscheint dort ein beschrifteter Platzhalter, und der Browsertest meldet es.
- **Aufnahmen:** Camille unter der Kennung des Abschnitts (`c2-…`), der Einstieg als `c2-intro`, die Spielfigur wie in Kapitel 1. Inès, Camilles Mutter und M. Blanc erscheinen nur als Text. Die Schulklingel `sonnerie.mp3` ist selbst erzeugt.
- **Spielstand:** nur der erreichte Schritt, nur im Browser dieses Geräts, nie online. Der Text an M. Blanc wird nicht gespeichert.
- **Schreiben:** Das Spiel hält nur Texte unter `mot.minimum` Wörtern auf und weist auf „Salut“ als Anrede und ein fehlendes passé composé hin.

## Kapitel 3: Un dîner, trois malentendus

Die Spielenden sind bei Camille zum Abendessen eingeladen. Sie geben Wichtiges aus einer deutschen Nachricht weiter, umschreiben Küchengeräte, klären drei Missverständnisse und erzählen von einem davon.

- **Texte:** `src/content/chapitre3.fr.json`, Gespräche wie in Kapitel 2. Zusätzlich gibt es `message` (Handynachricht, die während des ganzen Gesprächs stehen bleibt), `pense` (Denkblase mit Bild und deutschem Wort), `objet` (Bild dessen, was jemand bringt), `image` (anderes Bild für einen Abschnitt) und `consigne` (eigener Bedienhinweis). `qui: "moi"` ist die Spielfigur. Ihr Geschlecht ist nicht festgelegt: In Sätzen von ihr und an sie keine angeglichenen Formen verwenden.
- **Ablauf:** `ETAPES` in `src/content/chapitre3.ts`. Aus dem Schritt ergibt sich auch die Karte „Mes malentendus“ im Notizbuch. Beim Schritt `pause` in der Mitte lässt sich unterbrechen.
- **Bilder:** `grafik/zeichnen.mjs`, Abschnitt „Kapitel 3“; eingetragen in `IMAGES` in `src/ui/chapitre3/images.ts`. Die Gegenstände haben einen durchsichtigen Grund und erscheinen auch klein in der Denkblase und beim Tischdecken auf den Knöpfen. In `c3-assiette-vide` muss noch Kuchen auf dem Tisch stehen, weil ein Hinweis darauf verweist. Die Streusel kantig lassen: Runde sehen wie Nüsse aus, und der Kuchen ist wegen der Allergie ohne.
- **Aufnahmen:** Camille unter `c3-…`, der Einstieg als `c3-intro`, die Spielfigur wie in Kapitel 1. Auch der aus Bausteinen gebaute Satz wird gesprochen. Inès, Camilles Mutter und Opa erscheinen nur als Text.
- **Spielstand:** nur der erreichte Schritt, nur im Browser dieses Geräts. Thema und Text für den Blog werden nicht gespeichert.
- **Schreiben:** Das Spiel hält nur Texte unter `blog.minimum` Wörtern auf und weist auf ein fehlendes passé composé und auf das fehlende Schlüsselwort des gewählten Missverständnisses hin.

## Gemeinsame Bausteine

Kapitel 2 und 3 nutzen dieselben Komponenten aus `src/ui/commun/`: Rahmen mit Kopfleiste (`Chapitre`), Kapitelauswahl (`Chapitres`), Gespräch (`Gespraech`), Zuordnen und Ordnen (`Ordre`), Sätze auswählen (`Choisir`) und Camilles Einzelsätze (`Replique`). Ihre Beschriftungen, die Namen der Figuren und die üblichen Bedienhinweise stehen in `src/content/commun.fr.json`. Wer dort etwas ändert, prüft beide Kapitel.

## Hören und Schreiben

**Hören:** Camilles Sätze sind zuerst verdeckt. Die Spielenden hören sie an, auf Wunsch langsamer, und können den Text einblenden. Es spielt fertige Aufnahmen aus `src/assets/voix/` ab, beim Spielen geht also kein Text an einen Sprachdienst. Fehlt eine Aufnahme, springt eine französische Stimme ein, die auf dem Gerät selbst läuft. Geht auch das nicht, steht der Text da.

**Aufnahmen:** Künstliche Stimme, erzeugt mit [Voxtral TTS](https://huggingface.co/mistralai/Voxtral-4B-TTS-2603) von Mistral AI, Stimme `fr_female`, Lizenz [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): nur nicht kommerziell und mit Namensnennung. Sie steht im Spiel auf der Startseite (`intro.credits`). `textes.json` hält fest, welcher Wortlaut aufgenommen ist. Wer einen Satz von Camille ändert, braucht eine neue Aufnahme; bis dahin spricht dort die Gerätestimme, und `npm run check` nennt den Satz.

**Einstieg:** Den Text der Startseite liest auf Knopfdruck eine Frauenstimme vor (`intro.mp3`, `fr_female`).

**Spielfigur:** Tippt man im Gespräch eine Antwort an, spricht sie eine Männerstimme (`fr_male`, ebenfalls Voxtral TTS). Aufnahmen und Wortlaut liegen in `src/assets/voix/joueur/`. Fehlt eine Aufnahme, bleibt die Spielfigur stumm, und `npm run check` nennt den Satz. Camille spricht von selbst, sobald ihr Satz erscheint, aber erst nach der Spielfigur (`useSpontane` in `src/audio/voix.ts`). Beide nutzen denselben Audiospieler (`src/audio/lecteur.ts`), weil Safari Ton ohne neuen Klick sonst ablehnt. Das erste Antippen schaltet ihn mit kurzer Stille frei. Direkt nach dem Neuladen bleibt Camille still, bis jemand den Hörknopf antippt.

**Musik:** `src/assets/musique.mp3` läuft leise in Schleife, erzeugt mit [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5). Sie beginnt nach dem ersten Klick, pausiert, solange jemand spricht, und lässt sich mit dem Notenknopf oben abschalten. Die Wahl merkt sich der Browser. Wer eine andere Datei einsetzt, muss sie schon leise abmischen: iPhones und iPads lassen die Lautstärke nicht vom Spiel regeln.

**Schreiben:** Das Spiel bewertet die freie Antwort nicht. Es weist nur auf sicher erkennbare Punkte hin: zu kurz, kein Grund genannt, kein Infinitiv nach „je voudrais“, „je préfère“ oder „on peut“, fehlender Apostroph. Nur zu kurze Antworten hält es auf. Inès antwortet passend auf Eis oder Spaziergang (`suites`); bei Verneinung, beidem oder anderen Ideen kommt eine Antwort, die immer passt. Die Regeln stehen in `src/content/phrase.ts`. Der Text wird nicht gespeichert und ist nach dem Neuladen weg.

## Hilfe und Bedienung

- **Bedienhinweise** stehen in `consignes`: deutsch, höchstens acht Wörter, `npm run check` zählt nach. Sie sagen, was zu tun ist, nie die Lösung.
- **Gestaffelte Hilfe:** Beim ersten Fehler kommt ein Verweis (`indice`), beim zweiten ein genauer Tipp (`aide`), beim dritten die Musterlösung zum Nachbauen. Der falsche Ausgang gibt ab dem zweiten Mal genauere Tipps (`lieux.gymnase.encore`). Gezählt wird nur bis zum Neuladen.
- **Farben:** Grün heißt weiter, Orange ist ein Tipp, Rot ein Fehler, jeweils mit eigenem Symbol.
- **Klickschutz:** Nach jedem Bildwechsel zählen Mausklicks 350 Millisekunden lang nicht (`src/ui/garde.ts`).

## Supabase einrichten (freiwillig)

Gespeichert werden nur gelesene Hinweise, letzte Position und Abschluss, dazu eine zufällige Sitzungskennung und der Zeitpunkt. Namen, E-Mail-Adressen und der Wortlaut der Nachricht werden nicht gespeichert.

**Stand 20.12.2026:** Migration angewendet, anonyme Anmeldungen eingeschaltet, mit der echten Datenbank getestet. Die Schritte gelten für eine neue Einrichtung.

1. Im vorhandenen Supabase-Projekt den SQL-Editor öffnen und `supabase/migrations/20261219220000_marseille_saves.sql` ausführen. Die Datei legt nur Neues an.
2. Unter *Authentication → Sign In / Providers* die Option *Allow anonymous sign-ins* einschalten. Sie gilt für das ganze Projekt. Anonyme Sitzungen haben die Datenbankrolle `authenticated`. Deshalb bei allen anderen Tabellen im Projekt prüfen, was diese Rolle darf. CAPTCHA ausgeschaltet lassen, das Spiel unterstützt es nicht.
3. Unter *Authentication → Rate Limits* die Grenze für anonyme Anmeldungen prüfen. Voreingestellt sind 30 je Stunde und Internetadresse. Das reicht für einen Kurs, bei mehreren Gruppen zugleich erhöhen: Im Schulnetz teilen sich meist alle eine Adresse. Ist die Grenze erreicht, spielen die übrigen Geräte normal weiter und speichern im Browser.
4. `.env.example` nach `.env.local` kopieren und Projekt-URL und Publishable Key eintragen. Niemals einen Secret- oder `service_role`-Schlüssel verwenden: Alle Werte landen lesbar im Browser.
5. `npm run dev` neu starten. Nach dem ersten Hinweis steht oben „Enregistré en ligne“ (nur auf breiten Displays).

Jede Sitzung kann nur ihren eigenen Spielstand lesen und ändern. Die Sitzung gehört zum Browser: Auf einem anderen Gerät beginnt das Spiel neu. Ist Supabase nicht erreichbar, läuft das Spiel mit dem Browserspeicher weiter.

**Gemeinsam genutzte Geräte:** „Nouvelle partie“ leert den Spielstand im Browser und online für die nächste Person.

## Produktionsbuild

```bash
npm run build
npm run preview
```

Der fertige Stand liegt in `dist/` und läuft in jedem Unterordner eines Webservers, aber nicht per Doppelklick auf `index.html`. Die Supabase-Werte müssen schon beim Bauen in `.env.local` stehen.

## Veröffentlichen

Adresse: https://hopfllg.github.io/Francais/rendez-vous-marseille/

GitHub Pages zeigt den Zweig `main` direkt an. Dort liegt im Ordner `rendez-vous-marseille/` nur der fertige Stand, also der Inhalt von `dist/`. Der Quelltext liegt auf dem Zweig `rendez-vous-marseille`. Für eine neue Fassung `npm run build` ausführen und den Ordner auf `main` durch den neuen Inhalt von `dist/` ersetzen.

Das Repository ist öffentlich, die Lösung ist also für Neugierige auffindbar.

## Prüfen

```bash
npm run check             # Texte, Dialogwege, Satzbausteine
npm run lint
npm run test:navigateur   # spielt das Spiel in Chrome durch (macOS, etwa 20 Minuten)
```

Der Browsertest deckt beide Ausgänge, Neuladen, Tastatur, Touch, schmale Bildschirme, Hören mit Aufnahme, mit Gerätestimme und ohne beides, die freie Antwort, den Start ohne Supabase sowie Kapitel 2 und 3 mit allen Fehlerwegen ab. Die Sprachausgabe ist nachgestellt, der Test bleibt stumm. Für das Online-Speichern nutzt er einen nachgestellten Server, nie das echte Projekt.

Bilder ändern: `grafik/zeichnen.mjs` bearbeiten, dann `npm run grafik`. Aus den Ortsbildern (`lieu-…`) und den Bildern von Kapitel 2 und 3 (`c2-…`, `c3-…`) entstehen dabei WebP-Dateien, weil ihre Effekte Tablets sonst ausbremsen. Neue Bilder dieser Art in `ORTE` in `grafik/orte.mjs` eintragen.
