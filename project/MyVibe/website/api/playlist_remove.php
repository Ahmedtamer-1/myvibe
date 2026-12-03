<?php
// POST playlist_id, song_id  → removes a song from one of your playlists
require __DIR__ . '/../includes/bootstrap.php';
$me = api_require_login();
api_require_post_csrf();
$uid = (int)$me['id'];
$pid = (int)($_POST['playlist_id'] ?? 0);
$sid = (int)($_POST['song_id'] ?? 0);

$own = db()->prepare('SELECT name FROM playlists WHERE id = ? AND user_id = ?');
$own->execute([$pid, $uid]);
$name = $own->fetchColumn();
if (!$name) json_out(['ok' => false, 'error' => 'Playlist not found'], 404);

$del = db()->prepare('DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?');
$del->execute([$pid, $sid]);
$c = db()->prepare('SELECT COUNT(*) AS n, COALESCE(SUM(s.duration),0) AS total FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.playlist_id = ?');
$c->execute([$pid]);
$r = $c->fetch();
json_out(['ok' => true, 'removed' => $del->rowCount() > 0, 'message' => "Removed from $name", 'count' => (int)$r['n'], 'duration' => fmt_duration((int)$r['total'])]);
