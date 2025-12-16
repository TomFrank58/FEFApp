<?php
/**
 * Gemeinsames Bootstrap für FEF Termine App
 * Stellt DB-Verbindung, Locale und Hilfsfunktion bereit.
 * Pfade unverändert gemäß Vorgaben.
 * muss im Programmverzeichnis /fef-termine-app liegen
 */

// Deprecated-Warnungen für mysql_* unterdrücken (Legacy-Support)
error_reporting(E_ALL & ~E_DEPRECATED & ~E_STRICT);
// Keine HTML-Fehlerausgabe (verhindert JSON-Brüche in der API)
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');

// Content-Type nur setzen, wenn noch kein Header gesendet wurde
if (!headers_sent()) {
    header('Content-Type: text/html; charset=UTF-8');
}

// alte version
// /* Pflicht-Includes */
// require_once "../../../files/ff_config.php";
// require_once '../../portal/oeffne_db.php';
// require_once "../../include/funktion_linker.php";
// alte Version Ende

// Absolute Pfade anhand des Server-Dokumentenstamms
$DOCROOT = rtrim($_SERVER['DOCUMENT_ROOT'], '/');      // z. B. /home/k011955/public_html
$HOME    = dirname($DOCROOT);                          // z. B. /home/k011955

if (!is_readable($HOME . '/files/ff_config.php')) {
    exit('Fehler: ff_config.php fehlt oder ist nicht lesbar!');
}
require_once $HOME . '/files/ff_config.php';

if (!is_readable($DOCROOT . '/portal/oeffne_db.php')) {
    exit('Fehler: oeffne_db.php fehlt oder ist nicht lesbar!');
}
require_once $DOCROOT . '/portal/oeffne_db.php';

if (!is_readable($DOCROOT . '/include/funktion_linker.php')) {
    exit('Fehler: funktion_linker.php fehlt oder ist nicht lesbar!');
}
require_once $DOCROOT . '/include/funktion_linker.php';

/* Locale für Datumsnamen */
// mysql_query("SET lc_time_names = 'de_DE'");

$pdo->exec("SET lc_time_names = 'de_DE'");

/* Einfaches HTML-Escaping */
function h($v) { return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8'); }