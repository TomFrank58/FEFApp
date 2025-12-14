<?php
// get-termine.php  im gleichen Verzeichnis wie index.php
// Liefert JSON-Daten für Termine

$debug = isset($_GET['debug']);
if ($debug) {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
}

header('Content-Type: application/json; charset=utf-8');

try {
    require_once __DIR__ . '/bootstrap.php';        // DB Verbindung, im gleichen Verzeichnis wie index.php

    $mode = isset($_GET['mode']) ? $_GET['mode'] : 'initial';
    
    if ($mode === 'initial') {
        // Initial: Vormonat, Laufender Monat, alle zukünftigen Events
        // Lade ab 1. des Vormonats
        $now = new DateTime();
        $now->modify('first day of this month');
        $now->modify('-1 month');
        $prevMonthStartTs = (int)$now->getTimestamp();
        
        $sql = "SELECT * FROM ff_termine_week 
                WHERE Timestamp_datum >= {$prevMonthStartTs} 
                ORDER BY Timestamp_datum ASC";
        
        $res = mysql_query($sql);
        if (!$res) {
            throw new Exception('SQL Error (initial): ' . mysql_error());
        }
        
        $events = [];
        while ($row = mysql_fetch_assoc($res)) {
            if (isset($row['Überschrift']) && is_string($row['Überschrift'])) {
                $row['Überschrift'] = html_entity_decode($row['Überschrift'], ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }
            $events[] = $row;
        }
        
        echo json_encode([
            'events' => $events,
            'count' => count($events),
            'mode' => 'initial',
            'morePast' => true
        ], JSON_UNESCAPED_UNICODE);
        
    } elseif ($mode === 'month') {
        // Monatsweises Laden (Vergangenheit) - OHNE Cascade
        $year = isset($_GET['year']) ? (int)$_GET['year'] : date('Y');
        $month = isset($_GET['month']) ? (int)$_GET['month'] : date('m');
        
        // Grenzen: nicht vor März 2008
        $minYear = 2008;
        $minMonth = 3;
        
        // Wenn bereits UNTER der Grenze, abbrechen
        if ($year < $minYear || ($year === $minYear && $month < $minMonth)) {
            echo json_encode([
                'events' => [],
                'count' => 0,
                'mode' => 'month',
                'year' => $year,
                'month' => $month,
                'morePast' => false
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }
        
        // Aktuellen Monat laden - NUR dieser Monat
        $monthStart = strtotime("{$year}-{$month}-01 00:00:00");
        $monthEnd = strtotime('first day of next month', $monthStart);
        $monthStartTs = (int)$monthStart;
        $monthEndTs = (int)$monthEnd;
        
        $sql = "SELECT * FROM ff_termine_week 
                WHERE Timestamp_datum >= {$monthStartTs} AND Timestamp_datum < {$monthEndTs} 
                ORDER BY Timestamp_datum ASC";
        
        $res = mysql_query($sql);
        if (!$res) {
            throw new Exception('SQL Error (month): ' . mysql_error());
        }
        
        $events = [];
        while ($row = mysql_fetch_assoc($res)) {
            if (isset($row['Überschrift']) && is_string($row['Überschrift'])) {
                $row['Überschrift'] = html_entity_decode($row['Überschrift'], ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }
            $events[] = $row;
        }
        
        // Berechne NÄCHSTEN (älteren) Monat
        $nextMonth = $month - 1;
        $nextYear = $year;
        if ($nextMonth < 1) {
            $nextMonth = 12;
            $nextYear--;
        }
        
        // Prüfe ob NÄCHSTER Monat noch möglich ist
        $morePast = true;
        if ($nextYear < $minYear || ($nextYear === $minYear && $nextMonth < $minMonth)) {
            $morePast = false; // Nächster Monat wäre < März 2008 → stopp
        }
        
        echo json_encode([
            'events' => $events,
            'count' => count($events),
            'mode' => 'month',
            'year' => $year,
            'month' => $month,
            'morePast' => $morePast
        ], JSON_UNESCAPED_UNICODE);
        
    } else {
        throw new Exception('Invalid mode: ' . $mode);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => $e->getMessage(),
        'file' => $e->getFile(),
        'line' => $e->getLine(),
        'events' => []
    ], JSON_UNESCAPED_UNICODE);
}
error_log('get-termine.php aufgerufen (mode: ' . (isset($mode) ? $mode : 'initial') . ')');
?>