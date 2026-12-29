# GOLDORIA

**The open world life simulator.** *Drive. Build. Explore. Live.*

3D-Spiel im Browser mit zwei Ländern, Goldanien und Silberland: arbeiten, bauen, fahren, fliegen, einen Verein oder ein Rennteam führen, Minister werden und zum Mond fliegen. Auf Deutsch, Englisch und Französisch, für iPad und Laptop.

**Spielen:** https://sstrachwitz-jpg.github.io/goldanien/ (mit Passwort). Der Spielstand bleibt im eigenen Browser.

## Aufbau

Das Spiel besteht aus vielen einzelnen Dateien, nach Themen geordnet. `index.html` fragt das Passwort ab, dann holt `start/lader.js` alle Teile und setzt sie im Browser zusammen.

| Ordner | Inhalt |
|---|---|
| `js/` | der Spielcode nach Themen: `stadt`, `strassen`, `bahn`, `luftfahrt`, `wasser`, `fussball`, `motorsport`, `weltraum`, `politik`, `geld`, `figuren`, `menue` und mehr |
| `js/laender/` | was die Länder verbindet: Silberland, Brücke, Grenzen, Kartenrand |
| `js/kern/` | Spielstand, Steuerung, Kamera, Ablauf |
| `css/` und `seite/` | Aussehen und Aufbau der Menüs und Anzeigen |
| `sprachen/` | alle Texte auf Deutsch, Englisch und Französisch |
| `bibliothek/`, `schriften/`, `bilder/` | 3D-Bibliothek, Schriften, Bilder |
| `js/entwickler/` | Testmodus und Shop-Werkstatt, nur mit dem Entwickler-Passwort zu öffnen |
| `shop/` | was Entwickler in den Shop gestellt haben |
| `tests/` | automatische Prüfungen |
| `werkzeug/` | Programme zum Weiterentwickeln, Anleitung in [`werkzeug/ANLEITUNG.md`](werkzeug/ANLEITUNG.md) |
| `aufbau.txt` | Liste aller Teile und ihre Reihenfolge |
| `plan.json` | daraus berechnet: Größe und Prüfsumme jedes Teils |

Dateien mit der Endung `.enc` sind mit dem Spielpasswort verschlossen. Dieses Projekt ist öffentlich, deshalb soll niemand den Code einfach mitnehmen können. Es gibt zwei Passwörter: eines für alle Spieler und eines für Entwickler, die zusätzlich die Testversion und die Shop-Werkstatt haben. Beide stehen nirgends im Projekt.

## Rechte

© 2026 GOLDORIA. **Alle Rechte vorbehalten.**

Wer das Passwort bekommen hat, darf kostenlos spielen. Kopieren, Verändern und Weiterveröffentlichen des Spiels oder von Teilen davon ist ohne Erlaubnis verboten. Dieses Projekt hat keine freie Lizenz.

*All rights reserved. If you were given the password, you may play the game for free. Copying, changing or republishing it, or parts of it, without permission is not allowed. This project has no open-source licence.*

Verwendete fremde Teile und ihre Lizenzen stehen in [LIZENZEN.md](LIZENZEN.md).
