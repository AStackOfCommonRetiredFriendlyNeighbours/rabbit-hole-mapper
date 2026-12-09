# Prüfung des Projektgerüsts

Datum: 09.12.2026. Diese Ergebnisse betreffen ausschliesslich das Gerüst.

## Durchgeführt

- Abhängigkeiten mit npm installiert; Installation erfolgreich. npm meldete dabei keine bekannten Sicherheitslücken. Dies ist eine Momentaufnahme und keine Sicherheitsgarantie.
- `npm run lint`: Oxlint erfolgreich, keine gemeldeten Probleme.
- `npm run build`: Vite-Produktionsbuild erfolgreich.
- `npm run dev`: startet auf `http://localhost:5173`; Port 5173 ist fest und strikt konfiguriert.
- `npm run api`: startet unabhängig auf `http://localhost:3000`.
- GET `/nodes`: HTTP 200; alle drei Einträge stimmen mit `db.json` überein. GET `/nodes/1` liefert den erwarteten Wurzelknoten.
- HTTP-Aufruf von `/`, `/login`, `/editor` und `/nodes/1` erfolgreich.
- Echtes Chromium über ein temporäres Playwright-Werkzeug: alle vier Platzhalterseiten gerendert, direkte URLs und Neuladen geprüft; Navigation über Home, Login und Editor erfolgreich. Keine JavaScript-Seitenfehler während dieser Prüfung.
- Chromium bei 360 Pixel Breite: kein horizontaler Überlauf. Dies ersetzt keine vollständige Prüfung der Barrierefreiheit oder verschiedener Browser.
- Paketmetadaten und Lockfile auf übereinstimmende Abhängigkeiten und MIT-Angabe geprüft; LICENSE enthält 2026 und den ausdrücklich angegebenen Rechteinhaber.
- Word-Kopie per SHA-256 mit dem Original verglichen: unverändert. Das Original wurde nicht bearbeitet. Die extrahierte Skizze enthält keine erkennbaren persönlichen Angaben, bleibt jedoch zusammen mit dem Dokument lokal und von Git ignoriert.
- Git-Grenzen geprüft: eigenes Repository auf `main`, kein übergeordnetes Repository und kein verschachteltes Repository. Kein Remote eingerichtet, keine Veröffentlichung und kein Commit erstellt.
- `.gitignore` schliesst Abhängigkeiten, Build, private Dokumente, lokale Dateien und Umgebungsgeheimnisse aus; `.env.example` bleibt erlaubt.
- Für Git vorgesehene Textdateien auf private Dokumentinhalte, die konfigurierte persönliche Git-E-Mail und typische Geheimnismarker geprüft. Private Word-/Bilddateien, Abhängigkeiten und Build-Artefakte sind ausgeschlossen. Vor einer späteren Veröffentlichung bleibt eine erneute Prüfung notwendig.
- README-Adressen mit den tatsächlichen Startausgaben und HTTP-Abfragen abgeglichen. Keine endgültige PDF-Datei erzeugt.

## Umgebung und Grenzen

Node.js und npm waren im PATH dieser Arbeitsumgebung nicht vorhanden. Für die Prüfungen wurde Node.js 22.23.5 mit npm 10.9.9 von nodejs.org heruntergeladen und das Archiv anhand der dort veröffentlichten SHA-256-Prüfsumme überprüft. Die temporäre Installation liegt ausserhalb des Repositorys unter `/tmp/rhm-node/`. Sie ist keine dauerhafte Systeminstallation.

In dieser Sitzung können die README-Befehle nach folgendem Zusatz ausgeführt werden:

```sh
export PATH=/tmp/rhm-node/node-v22.23.5-linux-x64/bin:$PATH
```

Für eine dauerhafte Entwicklungsumgebung Node.js gemäss README installieren. Temporäre Dateien können beim Neustart verschwinden. Browser-Werkzeuge wurden ausserhalb des Projekts installiert und sind keine Projektabhängigkeiten. Die lokale Sandbox konnte wegen deaktivierter User-Namespaces nicht starten; die Prüfungen liefen deshalb mit der genehmigten Ausführung ausserhalb dieser Sandbox.

Nicht geprüft bzw. noch nicht umgesetzt: CRUD im Frontend, Fetch/useEffect, Lade- und Fehlerzustände, Authentifizierung, geschützte Routen, Beziehungen und rekursive Darstellung. Es wurden keine schreibenden API-Tests ausgeführt. Die API-Feldprüfung beruht auf der offiziellen Referenz, nicht auf einer Live-Abfrage bei Wikipedia.

Ein frischer Git-Clone wurde nicht geprüft: Es gibt noch keinen Commit oder Remote. Die Installation im neuen Projektverzeichnis war erfolgreich. Die vollständigen Funktionstests und eine spätere Prüfung eines frischen Clones bleiben Teil des Entwicklungsplans.

Der initiale Commit bleibt aus, da die vorhandene Git-Identität eine persönliche E-Mail verwendet und noch keine alternative Identität festgelegt wurde. Die Quelldateien sind uncommitted. Lehrerfreigaben für API-Modell und öffentliche Sichtbarkeit sowie ausdrückliche Veröffentlichungserlaubnis stehen aus.
