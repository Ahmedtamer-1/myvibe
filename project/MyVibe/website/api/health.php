<?php
// GET → quick health check (used by JMeter and uptime monitors)
require __DIR__ . '/../includes/bootstrap.php';
session_write_close();
$t = microtime(true);
$ok = (int)db()->query('SELECT 1')->fetchColumn() === 1;
json_out(['ok' => $ok, 'db_ms' => round((microtime(true) - $t) * 1000, 2), 'time' => date('c')], $ok ? 200 : 503);
