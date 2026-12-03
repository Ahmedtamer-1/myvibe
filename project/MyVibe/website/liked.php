<?php
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];
$st = db()->prepare('SELECT s.* FROM likes l JOIN songs s ON s.id = l.song_id WHERE l.user_id = ? ORDER BY l.liked_at DESC');
$st->execute([$uid]);
$songs = $st->fetchAll();
$playlists = user_playlists($uid);
$liked = array_map(fn($s) => (int)$s['id'], $songs);

$pageTitle = 'Liked songs';
$active = 'liked';
require __DIR__ . '/includes/layout_top.php';
?>
<section class="pl-hero" style="--g:linear-gradient(135deg,#3a0a2a,#c2185b 55%,#ff8a65)">
  <div class="pl-hero-art heart"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg></div>
  <div>
    <span class="eyebrow">Collection</span>
    <h1 class="display">Liked songs</h1>
    <p class="muted"><span id="liked-count"><?= count($songs) ?></span> songs</p>
    <div class="cta-row"><button class="btn js-play-all" <?= $songs ? '' : 'disabled' ?>>▶ Play all</button></div>
  </div>
</section>
<?php if (!$songs): ?>
  <div class="empty"><p>Tap the ♥ on any song to save it here.</p></div>
<?php endif; ?>
<ol class="song-list" data-queue>
  <?php foreach ($songs as $i => $s) echo render_song_row($s, ['playlists' => $playlists, 'liked' => $liked, 'index' => $i + 1]); ?>
</ol>
<?php require __DIR__ . '/includes/layout_bottom.php';
