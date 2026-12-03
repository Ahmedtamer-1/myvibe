<?php
// GET ?q=&genre=&limit=  → JSON list of your songs
require __DIR__ . '/../includes/bootstrap.php';
$me = api_require_login();
session_write_close();
$q = trim((string)($_GET['q'] ?? ''));
$genre = (string)($_GET['genre'] ?? '');
$limit = max(1, min(100, (int)($_GET['limit'] ?? 50)));
$sql = 'SELECT id, title, artist, album, genre, duration, cover_path, plays FROM songs WHERE user_id = ?';
$args = [(int)$me['id']];
if ($q !== '') { $sql .= ' AND (title LIKE ? OR artist LIKE ? OR album LIKE ?)'; $l = '%' . addcslashes($q, '%_\\') . '%'; array_push($args, $l, $l, $l); }
if ($genre !== '') { $sql .= ' AND genre = ?'; $args[] = $genre; }
$sql .= " ORDER BY title LIMIT $limit";
$st = db()->prepare($sql);
$st->execute($args);
$rows = array_map(function ($r) {
    $r['id'] = (int)$r['id']; $r['duration'] = (int)$r['duration']; $r['plays'] = (int)$r['plays'];
    $r['cover_url'] = media_url($r['cover_path']); unset($r['cover_path']);
    $r['stream_url'] = url('stream.php?id=' . $r['id']);
    return $r;
}, $st->fetchAll());
json_out(['ok' => true, 'count' => count($rows), 'songs' => $rows]);
