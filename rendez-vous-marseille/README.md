# Rendez-vous à Marseille

Kleines Point-and-Click-Adventure für Französisch, Klasse 9. Beim Schüleraustausch ändern sich Uhrzeit und Treffpunkt. Die Spielenden lesen den Aushang, fragen Camille nach dem Weg, wählen einen von zwei Ausgängen und schreiben Inès eine Nachricht.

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
| `dialogue.noeuds` | Gespräch mit Camille. `vers` nennt den nächsten Abschnitt, `null` beendet das Gespräch, `indice` trägt einen Hinweis ins Notizbuch ein |
| `indices` | Einträge im Notizbuch |
| `telephone.blocs` | Satzbausteine. `role` ist die Aufgabe im Satz, `erreur` die Rückmeldung bei einem falschen Baustein |
| `telephone.ordre`, `obligatoire`, `solution` | erlaubte Reihenfolge, Pflichtteile, Musterlösung |
| `aide` (überall) | deutsche Hilfe zum Aufklappen |

Nach jeder Änderung `npm run check` ausführen. Die Prüfung findet fehlende Dialogabschnitte, unerreichbare Hinweise und Satzbausteine ohne Rückmeldung. Wer die Musterlösung selbst ändert, passt auch die Beispiele in `tests/inhalte.mjs` an.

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
npm run test:navigateur   # spielt das Spiel in Chrome durch (macOS, etwa 5 Minuten)
```

Der Browsertest deckt beide Ausgänge, Neuladen, Tastatur, Touch, schmale Bildschirme und den Start ohne Supabase ab. Für das Online-Speichern nutzt er einen nachgestellten Server, nie das echte Projekt.

Bilder ändern: `grafik/zeichnen.mjs` bearbeiten, dann `npm run grafik`.
