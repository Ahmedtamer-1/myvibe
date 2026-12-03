<?php
// POST song_id → counts a play and stores it in history
require __DIR__ . '/../includes/bootstrap.php';
$me = api_require_login();
api_require_post_csrf();
$uid = (int)$me['id'];
$sid = (int)($_POST['song_id'] ?? 0);
$up = db()->prepare('UPDATE songs SET plays = plays + 1 WHERE id = ? AND user_id = ?');
$up->execute([$sid, $uid]);
if ($up->rowCount() === 0) json_out(['ok' => false, 'error' => 'Song not found'], 404);
db()->prepare('INSERT INTO play_history (user_id, song_id) VALUES (?, ?)')->execute([$uid, $sid]);
$p = db()->prepare('SELECT plays FROM songs WHERE id = ?');
$p->execute([$sid]);
json_out(['ok' => true, 'plays' => (int)$p->fetchColumn()]);
