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
│   ├── logos               # Eventlogos (Kategorie.jpg / Kategorie.png)
│   └── images/.gitkeep     # Platzhalter für Icons, hintergründe, ...
└── README.md
```

## Pfade / Serverlayout

Aktuelle reale Auflösung (geprüft mit Path_check.php in fef-termine-app):
- ../../../files/ff_config.php      -> /home/k011955/files/ff_config.php
- ../../portal/oeffne_db.php        -> /home/k011955/public_html/portal/oeffne_db.php
- ../../include/funktion_linker.php -> /home/k011955/public_html/include/funktion_linker.php

Daraus folgt folgende Beispielstruktur:

```
/home/k011955/
├── files/                      (außerhalb von public_html)
│   └── ff_config.php
└── public_html/
    ├── portal/
    │   └── oeffne_db.php
    ├── include/
    │   └── funktion_linker.php
    ├── fef-termine-app/
    │   ├── index.php
    │   ├── bootstrap.php
    │   ├── api/
    │   │   └── get-termine.php
    │   ├── public/
    │   │   ├── css/
    │   │   │   └── styles.css
    │   │   ├── js/
    │   │   │   └── infinite-scroll.js
    │   │   ├── logos/
    │   │   └── images/
    │   └── README.md
```

Ebenentiefe:
- Von fef-termine-app zu files: 3 Verzeichnisse hoch (../../../)
- Zu portal / include: 2 Verzeichnisse hoch (../../)

## Kernfunktionen
- Initial: 10 zukünftige + 10 vergangene (vergangene gepuffert).
- Scroll unten: lädt weitere zukünftige.
- Scroll oben: lädt vergangene.
- Struktur: Kalenderwoche > Tag > Event.
- Logo: .jpg → .png → Buchstabe (FEF-Farben).
- Leere Felder: "-" (API).

## Responsive
- Logo: 100px (>1024px), 80px (<1024px), 60px (<540px)
- Farben: Grün #65DA58, Blau #0071C1, Hellgrau #EEEEEE

## Setup (Kurz)
1. Ordner gemäß obiger Struktur platzieren.
2. DB-Zugang in /home/k011955/files/ff_config.php richtig.
3. Aufruf: https://<Domain>/fef-termine-app/

## Troubleshooting
- 500 Fehler: Pfade prüfen.
- Leere Liste: Tabelle ff_termine_week prüfen.
- Falsche Umlaute: Zeichensatz in DB sicherstellen (utf8mb4).

(Verwendet legacy mysql_*, später Umstieg empfohlen.)

## Logos
- Ablage: public/logos/
- Dateinamen: <Kategorie>.jpg (optional .png Fallback)
- Bei fehlenden Dateien: Buchstaben-Fallback (erstes Zeichen der Kategorie).