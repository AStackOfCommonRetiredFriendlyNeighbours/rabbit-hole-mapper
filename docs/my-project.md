# Rabbit Hole Mapper – Projektplanung

Stand: 09.12.2026. Konzept und Gerüst für Modul 294, Frontend mit React.
Die folgenden Funktionen und Akzeptanzkriterien sind geplant, sofern nicht ausdrücklich als umgesetzt bezeichnet. Die Freigabe der API-Grundlage und eines öffentlichen Repositorys durch die Lehrperson ist noch offen.

## 1. Projektidee

Bei einer Recherche entstehen weitere Fragen und Themen. Browser-Tabs und lose Notizen machen es schwierig, den Weg später nachzuvollziehen. Rabbit Hole Mapper soll diese Recherchepfade als Baum zeigen und Quellen und persönliche Notizen beim passenden Thema speichern.

Zielgruppe: Lernende, Studierende und andere Personen, die ihre Recherche strukturieren möchten. Das Projekt soll langfristig auch als öffentliches Open-Source-Werkzeug nützlich sein.

Geplant sind eine öffentliche Startseite, ein vereinfachter Login, ein Editor mit CRUD und eine rekursive Baumansicht. Aktuell vorhanden sind nur Projektkonfiguration, Beispielknoten, Navigation, Platzhalter und grundlegende CSS-Stile. Es gibt noch keine Datenabfrage oder Zugriffskontrolle im Frontend.

## 2. User Stories

| ID | Als Benutzerin oder Benutzer möchte ich … | Geplantes Akzeptanzkriterium |
| --- | --- | --- |
| US01 | den Zweck ohne Login verstehen. | `/` erklärt das Projekt öffentlich. |
| US02 | mich an- und abmelden. | Ohne Login führen Editor-Routen zum Login; Logout entzieht den Zugang. |
| US03 | neue Themen erfassen. | POST speichert gültige Eingaben; Neuladen erhält den Knoten. |
| US04 | Themen einem Elternknoten zuordnen. | Vorhandene Eltern oder null; keine Selbstbezüge oder Zyklen. |
| US05 | Notizen und Quellen bearbeiten. | PATCH speichert Titel, Beschreibung, Notizen und URLs dauerhaft. |
| US06 | Themen kontrolliert löschen. | Rückfrage vor DELETE; Abbrechen erhält Daten; keine verwaisten Kinder. |
| US07 | Zusammenhänge und Details sehen. | Mehrere Wurzeln und tiefe Verzweigungen; Auswahl zeigt passende Details. |
| US08 | Lade- und Verbindungsprobleme verstehen. | Ladezustand und verständlicher Fehler bei nicht erreichbarem Server. |

## 3. Storyboard oder Mockup

Geplanter Ablauf: Startseite → Login → Editor → Knoten auswählen → Details anzeigen → Knoten erfassen oder unter `/nodes/:id` bearbeiten → speichern und Anzeige aktualisieren.

Die ursprüngliche Skizze ist im bestehenden Word-Dokument eingebettet. Eine unveränderte lokale Kopie und die extrahierte Skizze liegen in `docs/private/` und werden von Git ignoriert. Das Original in `../RHM_NoRepo/` bleibt erhalten. Vor einer Veröffentlichung sind persönliche Angaben, Metadaten und Rechte zu prüfen. In `m294-quiz/docs/` wurde kein Planungsdokument gefunden.

Gestaltungsrichtung: Industrial Monochrome, etwa 95 % Schwarz/Weiss/Grau und 5 % gedämpftes Burnt Orange. Einfarbiger Schriftzug, dünne Rahmen, kleine Radien, klare Systemschriften, viel Abstand. Orange kennzeichnet Interaktion, Fokus und Auswahl. Keine Verläufe, Neon-Effekte oder grossen orangefarbenen Markenflächen. Das dezente Editor-Raster folgt erst mit der Baumansicht.

Name: Rabbit Hole Mapper. Tagline: Follow your curiosity. Map your discoveries.

## 4. Komponentendiagramm

Aktuelles Gerüst:

```text
App → Layout → Navbar + Outlet
                 ├─ HomePage (/)
                 ├─ LoginPage (/login)
                 └─ ProtectedRoute (aktuell nur Outlet, kein Schutz)
                    ├─ EditorPage (/editor)
                    │  ├─ NodeTree (Platzhalter)
                    │  ├─ NodeDetails (Platzhalter)
                    │  └─ NodeForm (Platzhalter)
                    └─ EditNodePage (/nodes/:id) → NodeForm
```

`NodeCard` ist als eigenständiger Platzhalter vorbereitet und wird später durch `NodeTree` eingebunden. Geplant: `NodeTree` rendert Kinder rekursiv. `EditorPage` verwaltet Daten, Auswahl, Lade- und Fehlerzustand. Daten gelangen über Props nach unten, Aktionen über Callbacks nach oben. Die Abstimmung mit `EditNodePage` wird bei der Umsetzung festgelegt; zusätzliche State-Bibliotheken sind nicht vorgesehen.

### Datenmodell

`db.json` enthält eine flache Sammlung `nodes`. IDs und Elternreferenzen sind Strings. `parentId: null` kennzeichnet eine Wurzel. Das Modell erlaubt mehrere Wurzeln und beliebige Tiefe. Der Mock-Server validiert Beziehungen nicht.

| Feld | Typ | Herkunft und Bedeutung |
| --- | --- | --- |
| id | string | Eigene Knoten-ID; die REST-API kennt numerische Seiten-IDs, diese sind nicht identisch. |
| parentId | string oder null | Eigene Baumbeziehung, kein entsprechendes REST-Seitenfeld. |
| title | string | Vom API-Feld `title` inspiriert; im Projekt selbst erfasst und editierbar. |
| description | string | Vom Suchresultatfeld `description` inspiriert; dort auch null möglich. Lokal eigener Text. |
| notes | string | Eigene persönliche Notizen. |
| links | string[] | Eigene URL-Sammlung; keine direkte Entsprechung im Standard-Seitenobjekt. |
| createdAt | string (YYYY-MM-DD) | Eigenes Erstellungsdatum; nicht der Zeitpunkt der letzten Wikipedia-Revision. |

### Vorgeschlagene API-Quelle

Wikipedia über die MediaWiki REST API, **noch nicht durch die Lehrperson genehmigt**. Die Feldverfügbarkeit wurde anhand der [offiziellen REST-Referenz](https://www.mediawiki.org/wiki/API:REST_API/Reference) geprüft (09.12.2026).

Beispiel-Endpunkte: `https://en.wikipedia.org/w/rest.php/v1/page/Linux` und `https://en.wikipedia.org/w/rest.php/v1/search/page?q=Linux&limit=3`.

Das Standard-Seitenobjekt dokumentiert `id`, `key`, `title`, `latest` mit Revisions-ID und `timestamp`, `content_model` und `license`. GET einer Seite liefert zudem `html_url`, eine Adresse für HTML-Inhalt und keine Liste persönlicher Quellen. Das Suchresultat enthält unter anderem `id`, `key`, `title`, `excerpt` und `description`; `description` kann null sein. Nicht jeder Endpunkt liefert dieselben Felder. Der Revisionszeitpunkt ist kein Erstellungsdatum des Rechercheknotens.

Die Beispielknoten sind selbst formulierte Beispieldaten und kein API-Import. Die tatsächliche Live-Antwort und Browser-CORS wurden in dieser Phase nicht geprüft. Es ist noch mit der Lehrperson zu klären, ob die dokumentierte Modellinspiration die Vorgabe «auf einer realen API basierend» erfüllt. Bei späterem Import sind Lizenz und Attribution der Inhalte zu berücksichtigen; Wikipedia-Inhalte werden nicht automatisch MIT-lizenziert.

### Routen und Datenfluss

| Route | Komponente | Geplanter Zugang |
| --- | --- | --- |
| `/` | HomePage | Öffentlich |
| `/login` | LoginPage | Öffentlich |
| `/editor` | EditorPage | Nach Login, derzeit ungeschützt |
| `/nodes/:id` | EditNodePage | Nach Login, derzeit ungeschützt |

Geplant: React → native Fetch API → json-server auf Port 3000 → `db.json`.
GET `/nodes` lädt die Sammlung, POST erstellt, PATCH `/nodes/:id` ändert und DELETE `/nodes/:id` löscht. Nach erfolgreichen Änderungen werden die Daten erneut geladen. Der Login folgt dem M294-Kurs als Frontend-Simulation und bietet keine serverseitige Sicherheit.

## 5. Testplan

Diese Funktionstests sind **noch nicht durchgeführt**. Erwartung und tatsächliches Ergebnis werden getrennt geführt. Für jeden späteren Lauf Datum, Browser/Version, Betriebssystem, testende Person und Commit notieren. Tatsächliches Ergebnis und Status bleiben bis dahin offen.

| Test | Vorgehen | Erwartet | Ergebnis/Status |
| --- | --- | --- | --- |
| T01 | Frischen Clone gemäss README installieren und beide Server starten. | Frontend und GET `/nodes` erreichbar. | Offen |
| T02 | `/`, `/login`, `/editor`, `/nodes/1` direkt öffnen. | Richtige Seiten; später Umleitung ohne Login für Editor-Routen. | Offen |
| T03 | GET verzögern, dann Server stoppen. | Ladeanzeige; verständlicher Fehler; erneutes Laden nach Neustart möglich. | Offen |
| T04 | Knoten erstellen und neu laden. | POST gespeichert; Daten synchron. | Offen |
| T05 | Titel, Beschreibung, Notizen und Links ändern, neu laden. | PATCH gespeichert; richtige Details sichtbar. | Offen |
| T06 | Löschen abbrechen, dann bestätigen. | Abbrechen unverändert; bestätigtes DELETE dauerhaft entfernt. | Offen |
| T07 | Elternknoten mit Kindern löschen. | Löschen wird bis zum Entfernen der Kinder verhindert. | Offen |
| T08 | Mehrere Wurzeln, Enkel und leere Sammlung anzeigen. | Richtiger Baum bzw. verständlicher Leerzustand. | Offen |
| T09 | Nicht vorhandenen Elternknoten, Selbstbezug und Zyklus versuchen. | Ungültige Beziehungen werden verhindert. | Offen |
| T10 | Login, Logout und direkte geschützte URLs prüfen. | Kursgemässer Zugang und Weiterleitung; Zustand korrekt. | Offen |
| T11 | Ungültige Knoten-ID, Tastaturnavigation und kleine Ansicht prüfen. | Verständliche Zustände und bedienbare Oberfläche. | Offen |

Die tatsächlich durchgeführten Gerüstprüfungen werden separat in `verification.md` dokumentiert und belegen diese zukünftigen Funktionen nicht.

## MVP und Umsetzungsschritte

Pflichtumfang: stabiler Start, CRUD mit Löschbestätigung, Fetch in useEffect, Lade-/Fehlerzustände, synchronisierte Anzeige, getrennte Routen, vereinfachter Login und Auth-Bereich, einfache Baumdarstellung sowie vollständige Dokumentation.

1. Gerüst, json-server und Platzhalter einrichten.
2. In `EditorPage` mit Fetch in useEffect laden, Lade-/Fehlerzustände behandeln und zuerst eine Liste anzeigen.
3. POST-Erstellung mit `NodeForm` umsetzen.
4. PATCH-Bearbeitung unter `/nodes/:id` umsetzen.
5. DELETE mit Bestätigung; Knoten mit Kindern bis zum Entfernen der Kinder sperren.
6. Daten nach Mutationen synchronisieren; ungültige Eltern und Zyklen verhindern.
7. Kursgemässen Login/Logout und Weiterleitung in `ProtectedRoute` ergänzen.
8. Liste in rekursiven Baum umwandeln; Wurzeln mit `parentId === null`, Kinder über Eltern-ID finden.
9. Auswahl, Details und Erstellung von Kindknoten ergänzen; Notizen und URLs verwalten.
10. Design mit Raster, orangefarbener Auswahl, Fokus und Leerzuständen vervollständigen.
11. Alle Funktionstests durchführen und tatsächliche Ergebnisse eintragen.
12. Dokumentation abschliessen, frischen Clone prüfen und finalen Commit zur Abgabe festlegen.

Optional erst danach: Drag-and-drop, Pan/Zoom, Suche, eigene Knotenfarben und Export.

## Abgabe und offene Entscheidungen

Sechs Bewertungskriterien à zwei Punkte: Git mit mindestens acht sinnvollen Commits und `.gitignore`; Start mit json-server gemäss README; CRUD mit Löschbestätigung; Fetch in useEffect mit Zuständen und synchronisierten Daten; Routing mit Auth-Bereich; `docs/documentation.pdf`. Eine nicht startende App führt bei CRUD, Serverdaten und Routing zu null Punkten. Abgabe: Link auf einen bestimmten GitHub-Commit, kein ZIP.

Commits entstehen während der tatsächlichen Entwicklung. Keine künstlichen oder rückdatierten Commits. Das Gerüst erhält höchstens einen initialen Commit.

Die endgültige Dokumentation wird in Word/Writer gepflegt. Eine bearbeitbare Kopie liegt lokal in `docs/private/Rabbit_Hole_Mapper_Dokumentation.docx`. Sie benötigt später Titelblatt, Inhaltsverzeichnis, Seitenzahlen und Kapitel 1–5 gemäss dieser Planung. Erst nach Fertigstellung als `docs/documentation.pdf` exportieren. Es wurde kein leeres oder vorgetäuschtes PDF erzeugt.

Vor Veröffentlichung: Freigabe der Lehrperson für öffentlich statt privat klären und ausdrückliche Veröffentlichungserlaubnis einholen. Private Recherche, Geheimnisse, Angaben zu Mitschülerinnen/Mitschülern sowie ungeprüfte Schulunterlagen gehören nicht ins öffentliche Repository. Neu verfasster Projektcode und diese Planung stehen unter MIT; private Originalunterlagen und fremde Inhalte sind davon nicht erfasst.
