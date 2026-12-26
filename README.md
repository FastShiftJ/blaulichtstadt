# Blaulichtstadt

Ein Aufbauspiel um eine Rettungswache, direkt im Browser. Du nimmst Notrufe an, schickst Feuerwehr, Rettungsdienst und Polizei los und baust deine Wache aus.

![Startbild: Löschfahrzeuge vor einem brennenden Haus bei Nacht](bilder/start.jpg)

## Was drin ist

- 3D-Stadt mit Tag, Nacht, Regen und Verkehr. Jeder Stadtname ergibt einen eigenen Stadtplan.
- 38 Einsatzarten mit Entscheidungen vor Ort, dazu 13 weitere bei Großlagen
- 14 Fahrzeuge, vom Streifenwagen bis zum Rettungshubschrauber
- Großlagen: Sturm, Hochwasser und Stromausfall
- Personal mit Namen, Erfahrung, Müdigkeit, Lehrgängen und Dienstplan
- Bis zu drei Außenwachen

## Starten

Repository herunterladen und `index.html` im Browser öffnen. Es muss nichts installiert oder gebaut werden. Der Browser braucht WebGL. Der Spielstand liegt im Speicher des Browsers.

## Steuerung

| Eingabe | Wirkung |
| --- | --- |
| Ziehen, WASD oder Pfeiltasten | Karte verschieben |
| Mausrad oder zwei Finger | Zoomen |
| Rechte Maustaste, Q und E oder zwei Finger drehen | Karte drehen |
| Leertaste | Pause |
| 1, 2, 4 | Spieltempo |

## Dateien

| Datei | Inhalt |
| --- | --- |
| `data.js` | Fahrzeuge, Gebäude, Einsätze, Großlagen, Ziele |
| `city.js` | Stadtgenerator und Wegfindung |
| `sim.js` | Spielregeln, unabhängig von der Darstellung |
| `view.js` | 3D-Darstellung |
| `ui.js`, `style.css` | Oberfläche, Eingabe, Ton, Speichern |
| `three.min.js` | [three.js](https://threejs.org) r128, MIT-Lizenz, siehe `three.LICENSE.txt` |

Einen neuen Einsatz fügst du in `data.js` in der Liste `MIS` hinzu.

Alle Städte, Straßen und Personen sind erfunden.
