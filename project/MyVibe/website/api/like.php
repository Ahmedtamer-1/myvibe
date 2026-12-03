<?php
// POST song_id → toggles like
require __DIR__ . '/../includes/bootstrap.php';
$me = api_require_login();
api_require_post_csrf();
$uid = (int)$me['id'];
$sid = (int)($_POST['song_id'] ?? 0);
$own = db()->prepare('SELECT 1 FROM songs WHERE id = ? AND user_id = ?');
$own->execute([$sid, $uid]);
if (!$own->fetch()) json_out(['ok' => false, 'error' => 'Song not found'], 404);

$del = db()->prepare('DELETE FROM likes WHERE user_id = ? AND song_id = ?');
$del->execute([$uid, $sid]);
$liked = false;
if ($del->rowCount() === 0) {
    db()->prepare('INSERT IGNORE INTO likes (user_id, song_id) VALUES (?, ?)')->execute([$uid, $sid]);
    $liked = true;
}
json_out(['ok' => true, 'liked' => $liked, 'message' => $liked ? 'Added to Liked songs' : 'Removed from Liked songs']);
