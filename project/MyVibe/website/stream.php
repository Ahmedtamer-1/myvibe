<?php
// Streams a song or video the logged-in user owns. Supports HTTP Range so seeking works.
require __DIR__ . '/includes/bootstrap.php';
$me = current_user();
if (!$me) { http_response_code(401); exit('Not logged in'); }

// ?id=N streams a song, ?video=N streams a video
if (isset($_GET['video'])) {
    $st = db()->prepare('SELECT file_path FROM videos WHERE id = ? AND user_id = ?');
    $st->execute([(int)$_GET['video'], (int)$me['id']]);
} else {
    $st = db()->prepare('SELECT file_path FROM songs WHERE id = ? AND user_id = ?');
    $st->execute([(int)($_GET['id'] ?? 0), (int)$me['id']]);
}
$row = $st->fetch();
session_write_close(); // don't block other requests while streaming

if (!$row) { http_response_code(404); exit('Not found'); }
$path = realpath(__DIR__ . '/' . $row['file_path']);
$root = realpath(__DIR__);
if (!$path || strpos($path, $root) !== 0 || !is_file($path)) { http_response_code(404); exit('File missing'); }

$types = ['mp4' => 'video/mp4', 'webm' => 'video/webm', 'mov' => 'video/quicktime', 'mp3' => 'audio/mpeg', 'wav' => 'audio/wav', 'ogg' => 'audio/ogg', 'm4a' => 'audio/mp4', 'aac' => 'audio/aac', 'flac' => 'audio/flac'];
$ext  = strtolower(pathinfo($path, PATHINFO_EXTENSION));
$size = filesize($path);
$start = 0;
$end = $size - 1;

header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
header('Accept-Ranges: bytes');
header('Cache-Control: private, max-age=3600');

if (isset($_SERVER['HTTP_RANGE']) && preg_match('/bytes=(\d*)-(\d*)/', $_SERVER['HTTP_RANGE'], $m)) {
    if ($m[1] === '' && $m[2] !== '') {          // suffix range: last N bytes
        $start = max(0, $size - (int)$m[2]);
    } else {
        $start = (int)$m[1];
        if ($m[2] !== '') $end = min((int)$m[2], $size - 1);
    }
    if ($start > $end || $start >= $size) {
        http_response_code(416);
        header("Content-Range: bytes */$size");
        exit;
    }
    http_response_code(206);
    header("Content-Range: bytes $start-$end/$size");
}

$length = $end - $start + 1;
header('Content-Length: ' . $length);
if ($_SERVER['REQUEST_METHOD'] === 'HEAD') exit;

$fp = fopen($path, 'rb');
fseek($fp, $start);
$left = $length;
while ($left > 0 && !feof($fp) && !connection_aborted()) {
    $chunk = fread($fp, min(65536, $left));
    echo $chunk;
    $left -= strlen($chunk);
    flush();
}
fclose($fp);
