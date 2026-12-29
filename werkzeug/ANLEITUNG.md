# GOLDORIA weiterentwickeln

Es gibt genau ein GOLDORIA-Projekt: dieses hier. Neue Funktionen kommen immer als eigene Datei oder in die passende vorhandene Datei, nie in ein zweites Projekt.

Gebraucht wird Node.js ab Version 20, für die Tests zusätzlich Playwright mit Chromium.

## Ablauf

```sh
export PW="…" PWE="…"                  # Passwort der Spieler und der Entwickler
node werkzeug/oeffnen.mjs             # 1. alle Teile lesbar nach quelle/ legen
#                                       2. in quelle/ ändern
node werkzeug/testseite.mjs           # 3. Testseite bauen (quelle/test.html, Fassung der Entwickler)
node werkzeug/testseite.mjs --nutzer  #    Fassung der Spieler (quelle/test_nutzer.html)
quelle/tests/lauf.sh                  # 4. alle Tests, Stand mit quelle/tests/stand.sh
node werkzeug/schliessen.mjs          # 5. prüfen, Geändertes verschließen, plan.json schreiben
node werkzeug/server.mjs              # 6. wie im Internet ansehen: http://localhost:8080/goldanien/
```

Danach committen und auf `main` pushen, GitHub Pages veröffentlicht von selbst. Auf `main` kommt nur, was alle Tests bestanden hat. Vorher `git fetch` und `main` hereinholen: Entwickler legen über das Spiel neue Shop-Listen an.

`quelle/` steht in `.gitignore` und darf nie ins Projekt. `schliessen.mjs` meldet, wenn etwas offen herumliegt, was verschlossen gehört.

## Eine neue Funktion einbauen

1. Datei anlegen, zum Beispiel `quelle/js/wasser/tauchschule.js`.
2. In `aufbau.txt` im Bereich `[spiel]` eintragen, neue Teile meistens vor `js/menue/was-ist-neu.js`.
3. Texte in alle drei Dateien in `sprachen/` schreiben, immer in dieselbe Zeile. `{}` steht für Zahlen und Namen.
4. Einen Test nach `quelle/tests/` legen und in `quelle/tests/liste.txt` eintragen.
5. `SVER` in `js/kern/spieltag-und-welten.js` erhöhen, sonst erkennt das Spiel die neue Version nicht. Neues für die Spieler steht in `js/menue/was-ist-neu.js`.

## Spieler und Entwickler

- Alles in `js/entwickler/` ist mit dem Entwickler-Passwort verschlossen und wird für Spieler gar nicht geladen. Anderer Code darf sich nicht darauf verlassen: vorher `ENTW` prüfen.
- `plan.json` enthält unter `schloss.e` den Spielschlüssel, eingepackt für Entwickler. So öffnet ihr Passwort alles, das der Spieler nur das Spiel.
- Shop: `js/shop/`. Festes Angebot in `js/shop/artikel.js`, Skins in `js/shop/skins.js` und den Dateien `skin-….js`. Skins stehen erst im Shop, wenn ein Entwickler sie in der Werkstatt mit Preis und Kategorie hineinstellt, auf Wunsch mit Countdown und „Danach nie wieder“. Die Hintergründe der Skins malt `js/shop/hintergrund.js`.
- Diamanten gibt es nur für echtes Geld: Pakete und Bezahl-Links trägt der Entwickler in der Werkstatt ein und schreibt dort nach der Zahlung einen Code für den Spieler.
- Was Entwickler veröffentlichen, liegt verschlossen in `shop/<Nummer>.txt`, siehe `shop/LIESMICH.md`.

## Regeln für den Code

- Alle Dateien in `[spiel]` teilen sich einen gemeinsamen Raum und laufen von oben nach unten. Funktionen mit `function name(){}` sind überall bekannt, `const` und `let` erst ab ihrer Zeile.
- Neue Namen bekommen ein kurzes eigenes Kürzel vorn, damit sich nichts überschneidet.
- `await GCF.s(Prozent)` zwischen langen Bauschritten hält den Ladebalken in Bewegung.
- Der Spielstand `S` darf nur wachsen: neue Werte brauchen einen Vorgabewert, alte Stände müssen weiter laufen. Die Namen im Browserspeicher (`gc-…`) bleiben, wie sie sind.

## Goldanien und Silberland

Beide Länder sind gleichwertig. Was in Goldanien steht, stellt `js/laender/silberland-stadt.js` von selbst um `X2` versetzt auch nach Silberland. Der Westen mit Flughafen und Militär kommt aus `js/laender/silberland-westen.js`. Eigene Funktionen für ein Land bekommen das Land als `'gol'` oder `'sil'` übergeben und müssen mit beiden laufen. `tests/laender.js` prüft, dass kein Land etwas hat, was dem anderen fehlt.
