# FEF Termine App

## Übersicht
Webanwendung zur Anzeige von Events aus der Tabelle `ff_termine_week` mit bidirektionalem Infinite Scroll (Vergangenheit / Zukunft), responsive für Desktop, Tablet, Handy.

## Projektstruktur
```
fef-termine-app
├── index.php             # Einstieg (lädt CSS/JS aus /public)
├── bootstrap.php         # Gemeinsame DB-/Locale-Initialisierung
├── api
│   └── get-termine.php   # JSON-Endpoint (10 future / 10 past)
├── public
│   ├── css
│   │   └── styles.css    # Styles (Farben, Responsive, Logo)
│   ├── js
│   │   └── infinite-scroll.js # Scroll-Logik, Logo-Fallback
│   └── images/.gitkeep
└── README.md
```

## Kernfunktionen
- Initial lädt 10 zukünftige und puffert 10 vergangene Events.
- Scroll unten: weitere zukünftige Events.
- Scroll oben: vergangene Events.
- Gruppierung: Kalenderwoche > Tag > Event.
- Logo: Versuch .jpg, dann .png, Fallback Buchstabe (FEF-Farben).
- Leere Felder werden als "-" ausgegeben (API).

## Anforderungen umgesetzt
- Responsive: 100/80/60px Logos; Schriftgrößen per CSS.
- Farben: FEF-Grün #65DA58, FEF-Blau #0071C1, Hellgrau #EEEEEE.
- DB-Verbindung zentral in bootstrap.php.
- Sicherheit: einfaches HTML-Escaping (h()).
- Nicht genutzte JS-Konstanten entfernt.

## Hinweise
- Legacy mysql_* (später Umstieg auf mysqli/PDO empfohlen).
- Clientzeitbasis: timestamp via Date.now()/1000.

## Installation & Einrichtung

Voraussetzungen:
- Webserver (z. B. Apache) und PHP mit Support für mysql_* (z. B. PHP 5.6 Legacy-Umgebung).
- MySQL/MariaDB mit Tabelle `ff_termine_week`.
- Vorhandene Systemdateien außerhalb des Projekts:
  - `files/ff_config.php`
  - `portal/oeffne_db.php`
  - `include/funktion_linker.php`

Ordnerpositionen:
- Dieses Projekt muss so liegen, dass folgende relativen Pfade aus `bootstrap.php` auflösbar sind:
  - `../../../files/ff_config.php`
  - `../../portal/oeffne_db.php`
  - `../../include/funktion_linker.php`

- Beispielstruktur:
  ```
  <web-root>/
  ├─ files/
  ├─ portal/
  ├─ include/
  └─ fef-termine-app/
  ```

Konfiguration:
- In `files/ff_config.php` müssen die DB-Zugangsdaten korrekt gesetzt sein.
- Optional (Server): PHP-Zeitzone auf Europe/Berlin konfigurieren.

## Start (lokal, Windows)

Mit PHP-Entwicklungsserver:
- Terminal in VS Code öffnen.
- In das Projektverzeichnis wechseln:
  ```
  cd C:\Users\Medion\Documents\FEFApp\KI_optimiert\GitHub_2.Entwurf\fef-termine-app
  ```
- Server starten:
  ```
  php -S localhost:8000 -t .
  ```
- Browser: http://localhost:8000/ aufrufen.

Mit XAMPP/Apache:
- Ordner `fef-termine-app` nach `C:\xampp\htdocs\` kopieren.
- Apache starten, dann http://localhost/fef-termine-app/ öffnen.

## API testen

- Zukünftige Events:
  ```
  http://localhost:8000/api/get-termine.php?direction=future&timestamp=<<UNIX_TIMESTAMP>>
  ```
- Vergangene Events:
  ```
  http://localhost:8000/api/get-termine.php?direction=past&timestamp=<<UNIX_TIMESTAMP>>
  ```

## Troubleshooting

- Weißer Bildschirm/Fehler 500:
  - Pfade in `bootstrap.php` prüfen (relative Includes).
  - PHP-Version: mysql_* muss verfügbar sein (Legacy).
- Leere Liste:
  - Tabelle `ff_termine_week` prüfen.
  - Parameter `timestamp` sinnvoll setzen (Sekunden seit 1970, Clientzeit).
- Assets fehlen:
  - `index.php` lädt Dateien aus `public/css/styles.css` und `public/js/infinite-scroll.js`. Pfade prüfen.