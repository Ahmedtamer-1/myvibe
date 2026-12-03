<?php
// POST playlist_id, song_id  → adds a song to one of your playlists
require __DIR__ . '/../includes/bootstrap.php';
$me = api_require_login();
api_require_post_csrf();
$uid = (int)$me['id'];
$pid = (int)($_POST['playlist_id'] ?? 0);
$sid = (int)($_POST['song_id'] ?? 0);

$own = db()->prepare('SELECT (SELECT name FROM playlists WHERE id = ? AND user_id = ?) AS pl, (SELECT title FROM songs WHERE id = ? AND user_id = ?) AS song');
$own->execute([$pid, $uid, $sid, $uid]);
$row = $own->fetch();
if (!$row['pl'] || !$row['song']) json_out(['ok' => false, 'error' => 'Playlist or song not found'], 404);

$exists = db()->prepare('SELECT 1 FROM playlist_songs WHERE playlist_id = ? AND song_id = ?');
$exists->execute([$pid, $sid]);
if ($exists->fetch()) {
    json_out(['ok' => true, 'added' => false, 'message' => "“{$row['song']}” is already in {$row['pl']}", 'count' => playlist_count($pid)]);
}
db()->prepare('INSERT INTO playlist_songs (playlist_id, song_id, position) SELECT ?, ?, COALESCE(MAX(position),0)+1 FROM playlist_songs WHERE playlist_id = ?')
    ->execute([$pid, $sid, $pid]);
json_out(['ok' => true, 'added' => true, 'message' => "Added to {$row['pl']}", 'count' => playlist_count($pid)]);

function playlist_count(int $pid): int {
    $c = db()->prepare('SELECT COUNT(*) FROM playlist_songs WHERE playlist_id = ?');
    $c->execute([$pid]);
    return (int)$c->fetchColumn();
}
