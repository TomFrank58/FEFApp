<?php
/**
 * FEF Termine App - Haupteinstiegspunkt
 * Zeigt Events aus der Tabelle ff_termine_week mit Infinite Scroll
 * Responsive Design für Desktop, Tablet und Handy
 * 
 * WICHTIG: Diese Datei muss im Programmverzeichnis /fef-app liegen
 */

// Fehleranzeige für Entwicklungszwecke aktivieren
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL & ~E_DEPRECATED & ~E_STRICT);

// Fehler protokollieren (falls display_errors serverseitig unterdrückt ist)
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/php-error.log');

// Health-Check: https://www.freizeitevents-franken.de/test/fef-app/index.php?health=1
if (isset($_GET['health'])) {
    echo 'OK index.php erreicht';
    exit;
}

// Vor Include prüfen
$bootstrap = __DIR__ . '/bootstrap.php';	/* im gleichen verzeichnis wie index.php */

if (!is_readable($bootstrap)) {
    http_response_code(500);
    echo 'bootstrap.php fehlt oder ist nicht lesbar: ' . htmlspecialchars($bootstrap);
    exit;
}

require_once $bootstrap;		/* DB öffnen und einbinden */

?>
<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">                                                    <!-- korrekte Umlaute, Sonderzeichen, ... -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0">    <!-- responsive Design für mobile Geräte -->
    <meta name="theme-color" content="#fff">                                <!-- Farbe der URL bei Android -->
    <meta name="mobile-web-app-capable" content="yes">                        <!-- für iOS, Webseite als eigenständige App speichern -->
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <!-- 
        Werte für content (nur iOS):
        default → Standard (hellgrau/weiß, abhängig vom System)
        black → schwarze Statusbar
        black-translucent → transparente Statusbar, Seite läuft unter die Statusbar
        -->

    <title>FEF Events</title>  <!-- Seitentitel im BrowserTab -->
    <link rel="icon" type="image/jpg" href="logos/FEF_Logo_32_32.jpg"> <!-- Favicon im BrowserTab -->
    
    <!-- CSS Stylesheet -->
    <link rel="stylesheet" href="FEF_styles.css?v=<?php echo time(); ?>">    <!-- Stylesheet mit Cache-Buster -->

</head>


<body>
    <!-- SeitenHeader mit Lauftext -->
    <div id="header-container">
        <iframe src="FEF_Header_mit_Lauftext_V3.html?titel=Events"></iframe>
    </div>

    <!-- Hauptcontainer für die Event-Liste -->
    <div id="termine-container">
    </div>

    <!-- Status-Elemente (von JS verwendet während Termine aus der DB geladen werden) -->
    <div id="loading" style="display:none;text-align:center;padding:12px;color:#666">Laden…</div>

    <!-- JS laden (Cache-Buster) -->
    <script src="infinite-scroll.js?v=<?php echo time(); ?>"></script>
</body>
</html>