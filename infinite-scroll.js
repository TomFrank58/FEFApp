/*  Infinite Scroll für FEF-App mit monatlichem Nachladen     */

/*     infinite-scroll.js - Struktur und Ablauf
        Monatliches Nachladen von Events mit Infinite Scroll


Struktur (siehe auch FEF_styles.css):
 
   #termine-container (Hauptcontainer)
   │
   ├─ .week-separator
   |     |
   |     ├─ .day-header
   |     │   |
   |     │   ├─ .event-item
                 ├─ .event-logo-container
                 |   └─ img oder fallback
                 |
                 └─ .event-text
                     ├─ line1 (Beginn)
                     ├─ line2 (Titel)
                     ├─ line3 (Ort)
                     └─ line4 (User + Plätze)    

┌─────────────────────────────────────────────────────────────────┐
│                    GLOBALE VARIABLEN                            │
├─────────────────────────────────────────────────────────────────┤
│ isLoading          - Flag für laufende Ladevorgänge             │
│ loadedFromYear     - Jahr des zuletzt geladenen Monats          │
│ loadedFromMonth    - Monat (0-11) des zuletzt geladenen Monats  │
│ loadingPast        - Flag für aktives Laden vergangener Events  │
│ pastEnded          - Flag: Keine älteren Events mehr verfügbar  │
│ scrollTimeout      - Timeout für Scroll-Event-Debouncing        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              DOMContentLoaded EVENT                             │
├─────────────────────────────────────────────────────────────────┤
│ 1. showLoading(true)                                            │
│ 2. fetchInitial()  ──→  API-Aufruf (Vormonat + aktuell +        │
│                         alle zukünftigen Events)                │
│ 3. State initialisieren (loadedFromYear, loadedFromMonth)       │
│ 4. renderEvents(events)                                         │
│ 5. scrollToFirstTodayEvent()                                    │
│ 6. showLoading(false)                                           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              fetchInitial()                                     │
├─────────────────────────────────────────────────────────────────┤
│ GET: get-termine.php?mode=initial                               │
│   ↓                                                             │
│ JSON-Response: { events: [...], count: n, morePast: true }      │
│   ↓                                                             │
│ return JSON-Objekt                                              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              fetchMonth(year, month)                            │
├─────────────────────────────────────────────────────────────────┤
│ GET: get-termine.php?mode=month&year=X&month=Y                  │
│   ↓                                                             │
│ JSON-Response: { events: [...], morePast: true/false }          │
│   ↓                                                             │
│ return JSON-Objekt                                              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              renderEvents(events)                               │
├─────────────────────────────────────────────────────────────────┤
│ Container leeren: container.innerHTML = ''                      │
│ Tracking-Variablen: currentWeekKey, currentDayKey               │
│ today initialisieren                                            │
│                                                                 │
│ Für jedes Event:                                                │
│   1. Datum verarbeiten (Wochentag entfernen)                    │
│   2. isPast = eventDate < today                                 │
│   3. Falls neue KW → createWeekSeparator(weekKey)               │
│      - appendChild zum Container                                │
│      - currentDayKey = null (Tag-Tracking zurücksetzen)         │
│   4. Falls neuer Tag → createDayHeader(dayKey)                  │
│      - appendChild zum Container                                │
│   5. createEventBlock(ev, isPast)                               │
│   6. Falls isPast → .classList.add('past')                      │
│   7. container.appendChild(eventDiv)                            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              prependEvents(events)                              │
├─────────────────────────────────────────────────────────────────┤
│ Fragment erstellen: document.createDocumentFragment()           │
│ Tracking-Variablen: currentWeekKey, currentDayKey               │
│                                                                 │
│ Für jedes Event (wie renderEvents):                             │
│   - Week/Day/Event-Elemente in Fragment einfügen                │
│                                                                 │
│ Scroll-Position sichern:                                        │
│   oldScrollY, oldScrollHeight                                   │
│                                                                 │
│ Fragment VOR erstes Element einfügen:                           │
│   container.insertBefore(fragment, firstElement)                │
│                                                                 │
│ Scroll korrigieren:                                             │
│   heightAdded = neue Höhe - alte Höhe                           │
│   scrollTo(0, oldScrollY + heightAdded)                         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              SCROLL EVENT LISTENER                              │
├─────────────────────────────────────────────────────────────────┤
│ if (loadingPast || pastEnded) → RETURN                          │
│ if (scrollTimeout exists) → RETURN                              │
│                                                                 │
│ if (window.scrollY < 500):                                      │
│   - scrollTimeout setzen (1500ms Debounce)                      │
│   - loadPastMonth() aufrufen                                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              loadPastMonth()                                    │
├─────────────────────────────────────────────────────────────────┤
│ loadingPast = true                                              │
│ showLoading(true)                                               │
│                                                                 │
│ fetchMonth(loadedFromYear, loadedFromMonth)                     │
│   ↓                                                             │
│ if (events.length > 0):                                         │
│   - prependEvents(events)                                       │
│                                                                 │
│ if (response.morePast === false):                               │
│   - pastEnded = true                                            │
│   - RETURN (STOP)                                               │
│                                                                 │
│ else:                                                           │
│   - loadedFromMonth--                                           │
│   - if (loadedFromMonth < 0):                                   │
│       loadedFromMonth = 11                                      │
│       loadedFromYear--                                          │
│                                                                 │
│ showLoading(false)                                              │
│ loadingPast = false                                             │
└─────────────────────────────────────────────────────────────────┘

        ↓                     ↓                     ↓
┌───────────────┐    ┌───────────────┐    ┌──────────────────────┐
│createWeek     │    │createDay      │    │createEventBlock      │
│Separator(kw)  │    │Header(day)    │    │(ev, isPast)          │
├───────────────┤    ├───────────────┤    ├──────────────────────┤
│ <div>         │    │ <div>         │    │ <div.event-item>     │
│  .week-       │    │  .day-header  │    │  (Flex Container)    │
│  separator    │    │  textContent  │    │   ├─ logo-container  │
│ </div>        │    │ </div>        │    │   │   └─ img oder    │
└───────────────┘    └───────────────┘    │   │      fallback    │
                                          │   └─ text-container  │
                                          │     ├─ line1 (Beginn)│
                                          │     ├─ line2 (Titel) │
                                          │     ├─ line3 (Ort)   │
                                          │     └─ line4 (User+  │
                                          │              Plätze) │
                                          │ data-event-id        │
                                          │ style.display=flex   │
                                          │ style.alignItems=    │
                                          │       stretch        │
                                          └──────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│            createLetterFallback(kategorie)                      │
├─────────────────────────────────────────────────────────────────┤
│ <div.event-logo-fallback>                                       │
│   textContent = erster Buchstabe (uppercase)                    │
│ </div>                                                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│            scrollToFirstTodayEvent()                            │
├─────────────────────────────────────────────────────────────────┤
│ 1. today initialisieren (00:00:00)                              │
│ 2. Alle .day-header durchsuchen                                 │
│ 3. Für jeden Header:                                            │
│    - Wochentag entfernen                                        │
│    - RegEx-Match: Tag, Monat (Name), Jahr                       │
│    - Monatsnamen-Array zum Konvertieren                         │
│    - headerDate erstellen und mit today vergleichen             │
│ 4. Erster headerDate >= today:                                  │
│    - scrollIntoView({ behavior: 'instant', block: 'center' })   │
│    - break                                                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│            showLoading(show)                                    │
├─────────────────────────────────────────────────────────────────┤
│ Element #loading suchen                                         │
│ style.display = show ? 'block' : 'none'                         │
└─────────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════      */


let isLoading = false;

// State für monatliches Laden (Vergangenheit)
let loadedFromYear = null;
let loadedFromMonth = null;
let loadingPast = false;
let pastEnded = false;

document.addEventListener('DOMContentLoaded', async () => {
    showLoading(true);
    try {
        const response = await fetchInitial();
        const events = response.events || [];
        
        // State für zukünftige Anfragen setzen
        const now = new Date();
        // Initial wird Vormonat + aktuell geladen
        // Also müssen wir mit dem Monat DAVOR starten
        loadedFromMonth = now.getMonth() - 2; // -2 statt -1!
        loadedFromYear = now.getFullYear();
        
        if (loadedFromMonth < 0) {
            loadedFromMonth += 12;
            loadedFromYear--;
        }
        
        console.log(`Initial geladen: Vormonat + aktuell + zukunft`);
        console.log(`Nächster Nachladeaufruf: fetchMonth(${loadedFromYear}, ${loadedFromMonth})`);
        
        renderEvents(events);
        scrollToFirstTodayEvent();
    } catch (e) {
        console.error('Fehler beim Laden der Termine:', e);
    } finally {
        showLoading(false);
    }
});

/**
 * Holt initial: Vormonat + Laufender Monat + Alle zukünftigen Events
 */
async function fetchInitial() {
    const res = await fetch('get-termine.php?mode=initial');
    if (!res.ok) throw new Error('API-Fehler bei fetchInitial');
    return await res.json();
}

/**
 * Holt Events für einen spezifischen Monat (mit Cascade-Logik im Backend)
 */
async function fetchMonth(year, month) {
    // month: 0 = Januar, 11 = Dezember
    const monthForApi = month + 1; // API erwartet 1-12
    const res = await fetch(`get-termine.php?mode=month&year=${year}&month=${monthForApi}`);
    if (!res.ok) throw new Error(`API-Fehler bei fetchMonth(${year}, ${month})`);
    return await res.json();
}

/**
 * Events oben einfügen - Cursor bleibt wo er ist
 */
function prependEvents(events) {
    const container = document.getElementById('termine-container');
    if (!container || events.length === 0) return;

    const fragment = document.createDocumentFragment();
    let currentWeekKey = null;
    let currentDayKey = null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    events.forEach(ev => {
        let rawDate = ev.Datum_sortierbar || ev.Datum;
        if (typeof rawDate === 'string') {
            rawDate = rawDate.replace(/^[A-Za-zäöüÄÖÜ]+,\s*/, '');
        }
        const eventDate = new Date(rawDate);
        const isPast = eventDate < today;

        const weekKey = `KW ${ev.Kalenderwoche}`;
        const dayKey = ev.Datum_lang || ev.Datum || 'Datum unbekannt';

        if (weekKey !== currentWeekKey) {
            const weekDiv = createWeekSeparator(weekKey);
            if (isPast) weekDiv.classList.add('past');
            fragment.appendChild(weekDiv);
            currentWeekKey = weekKey;
            currentDayKey = null;
        }

        if (dayKey !== currentDayKey) {
            const dayDiv = createDayHeader(dayKey);
            if (isPast) dayDiv.classList.add('past');
            fragment.appendChild(dayDiv);
            currentDayKey = dayKey;
        }

        const eventDiv = createEventBlock(ev, isPast);
        if (isPast) eventDiv.classList.add('past');
        fragment.appendChild(eventDiv);
    });

    // Speichere Scroll BEVOR einfügen
    const oldScrollY = window.scrollY;
    const oldScrollHeight = container.scrollHeight;

    // Einfügen
    const firstElement = container.firstChild;
    if (firstElement) {
        container.insertBefore(fragment, firstElement);
    } else {
        container.appendChild(fragment);
    }

    // Scroll korrigieren: neue Höhe - alte Höhe = wie viel wurde oben eingefügt
    const heightAdded = container.scrollHeight - oldScrollHeight;
    window.scrollTo(0, oldScrollY + heightAdded);
}

// Events rendern (Gruppierung nach Woche/Tag wie bisher)
function renderEvents(events) {
    const container = document.getElementById('termine-container');
    if (!container) return;
    container.innerHTML = '';

    let currentWeekKey = null;
    let currentDayKey  = null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    events.forEach(ev => {
        let rawDate = ev.Datum_sortierbar || ev.Datum;
        if (typeof rawDate === 'string') {
            rawDate = rawDate.replace(/^[A-Za-zäöüÄÖÜ]+,\s*/, '');
        }
        const eventDate = new Date(rawDate);
        const isPast = eventDate < today;

        const weekKey = `KW ${ev.Kalenderwoche}`;
        const dayKey  = ev.Datum_lang || ev.Datum || 'Datum unbekannt';

        if (weekKey !== currentWeekKey) {
            const weekDiv = createWeekSeparator(weekKey);
            if (isPast) weekDiv.classList.add('past');
            container.appendChild(weekDiv);
            currentWeekKey = weekKey;
            currentDayKey = null;
        }

        if (dayKey !== currentDayKey) {
            const dayDiv = createDayHeader(dayKey);
            if (isPast) dayDiv.classList.add('past');
            container.appendChild(dayDiv);
            currentDayKey = dayKey;
        }

        const eventDiv = createEventBlock(ev, isPast);
        if (isPast) eventDiv.classList.add('past');
        container.appendChild(eventDiv);
    });
}

/**
 * Scroll-Listener: Nachladen BEVOR der User ganz oben ankommt
 */
let scrollTimeout = null;

window.addEventListener('scroll', async () => {
    if (loadingPast || pastEnded) return;
    
    if (scrollTimeout) return;
    
    // Lade, wenn User oben < 500px ist (BEVOR er das älteste Event sieht)
    if (window.scrollY < 500) {
        scrollTimeout = setTimeout(() => { scrollTimeout = null; }, 1500);
        await loadPastMonth();
    }
});

/**
 * Lade einen älteren Monat und prepend ihn
 */
async function loadPastMonth() {
    if (loadingPast || pastEnded) return;
    
    loadingPast = true;
    try {
        showLoading(true);
        
        // Lade Monat
        const response = await fetchMonth(loadedFromYear, loadedFromMonth);
        
        if (response.events && response.events.length > 0) {
            prependEvents(response.events);
        }
        
        // State aktualisieren - ZUERST prüfen ob Schluss ist
        if (response.morePast === false) {
            pastEnded = true;
            return; // STOP - keine weitere Änderung
        }
        
        // NUR wenn morePast = true: Zu vorherigem Monat gehen
        loadedFromMonth--;
        if (loadedFromMonth < 0) {
            loadedFromMonth = 11;
            loadedFromYear--;
        }
        
    } catch (e) {
        console.error('Fehler beim Laden vergangener Events:', e);
    } finally {
        showLoading(false);
        loadingPast = false;
    }
}

/* Woche Separator */
function createWeekSeparator(kw) {
    const div = document.createElement('div');
    div.className = 'week-separator';
    div.textContent = kw;
    return div;
}

/* Tag Header */
function createDayHeader(day) {
    const div = document.createElement('div');
    div.className = 'day-header';
    div.textContent = day;
    return div;
}

/* Event Block */
function createEventBlock(ev, isPast) {
    const wrapper = document.createElement('div');
    wrapper.className = 'event-item';
    wrapper.dataset.eventId = ev.ID;
    
    // event-item ist jetzt direkt der Flex-Container (vorher war das event-content)
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'stretch';

    const logoContainer = document.createElement('div');
    logoContainer.className = 'event-logo-container';

    const img = document.createElement('img');
    img.alt = ev.Kategorie;
    img.loading = 'lazy';
    img.src = `logos/${ev.Kategorie}.png`;

    img.onerror = function() {
        img.remove();
        logoContainer.appendChild(createLetterFallback(ev.Kategorie));
    };

    logoContainer.appendChild(img);

    const textDiv = document.createElement('div');
    textDiv.className = 'event-text';

    // Zeile 1: Beginn
    const line1 = document.createElement('div');
    line1.className = 'event-line1';
    const beginnSpan = document.createElement('span');
    beginnSpan.className = 'event-beginn';
    beginnSpan.textContent = ev.Beginn;
    line1.appendChild(beginnSpan);

    // Zeile 2: Titel
    const line2 = document.createElement('div');
    line2.className = 'event-line2';
    
    const titleLink = document.createElement('a');
    if (isPast) {
        titleLink.href = `https://www.freizeitevents-franken.de/termine_archiv_detail.php?ID=${ev.ID}`;
    } else {
        titleLink.href = `https://www.freizeitevents-franken.de/termine_aktuell_detail.php?ID=${ev.ID}`;
    }
    titleLink.className = 'event-title';
    titleLink.target = '_blank';
    titleLink.rel = 'noopener noreferrer';
    titleLink.textContent = ev.Überschrift;
    
    line2.appendChild(titleLink);

    // Zeile 3: Ort
    const line3 = document.createElement('div');
    line3.className = 'event-line3';
    const ortSpan = document.createElement('span');
    ortSpan.className = 'event-ort';
    ortSpan.textContent = ev.Ort;
    line3.appendChild(ortSpan);
 
    // Zeile 4: User + Plätze
    const line4 = document.createElement('div');
    line4.className = 'event-line4';
    
    const userLink = document.createElement('a');
    userLink.href = `https://www.freizeitevents-franken.de/portal/useranzeige.php?ID=${ev.User_id}`;
    userLink.className = 'event-user';
    userLink.target = '_blank';
    userLink.rel = 'noopener noreferrer';
    userLink.textContent = ev.User;
    
    const plaetzeSpan = document.createElement('span');
    plaetzeSpan.className = 'event-plaetze';
    plaetzeSpan.textContent = ev.freiePlaetze;
    
    line4.appendChild(userLink);
    line4.appendChild(plaetzeSpan);

    // Alle Zeilen einfügen
    textDiv.appendChild(line1);
    textDiv.appendChild(line2);
    textDiv.appendChild(line3);
    textDiv.appendChild(line4);

    // Direkt in wrapper einfügen (keine content-Ebene mehr)
    wrapper.appendChild(logoContainer);
    wrapper.appendChild(textDiv);

    return wrapper;
}

/* Letter Fallback */
function createLetterFallback(kategorie) {
    const div = document.createElement('div');
    div.className = 'event-logo-fallback';
    div.textContent = (kategorie && kategorie.length > 0) ? kategorie.charAt(0).toUpperCase() : '?';
    return div;
}

/* Ladeanzeige */
function showLoading(show) {
    const el = document.getElementById('loading');
    if (el) el.style.display = show ? 'block' : 'none';
}

/**
 * Scrollt zum ersten Event des heutigen Tages
 */
function scrollToFirstTodayEvent() {
    const container = document.getElementById('termine-container');
    if (!container) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dayHeaders = container.querySelectorAll('.day-header');
    
    for (const hdr of dayHeaders) {
        let text = hdr.textContent.trim();
        // Entferne Wochentag: "Freitag, 20. März 2026" → "20. März 2026"
        text = text.replace(/^[A-Za-zäöüÄÖÜß]+,\s*/, '');

        const match = text.match(/^(\d{1,2})\.\s+([A-Za-zäöüÄÖÜß]+)\s+(\d{4})$/);
        if (match) {
            const day = parseInt(match[1], 10);
            const monthName = match[2].toLowerCase();
            const year = parseInt(match[3], 10);

            const monate = [
                'januar', 'februar', 'märz', 'april', 'mai', 'juni',
                'juli', 'august', 'september', 'oktober', 'november', 'dezember'
            ];
            const month = monate.indexOf(monthName);
            if (month !== -1) {
                const headerDate = new Date(year, month, day);
                headerDate.setHours(0, 0, 0, 0);
                if (headerDate.getTime() >= today.getTime()) {
                    hdr.scrollIntoView({ behavior: 'instant', block: 'center' });
                    break;
                }
            }
        }
    }
}