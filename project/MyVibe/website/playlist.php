<?php
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];
$id  = (int)($_GET['id'] ?? 0);

$st = db()->prepare('SELECT * FROM playlists WHERE id = ? AND user_id = ?');
$st->execute([$id, $uid]);
$pl = $st->fetch();
if (!$pl) {
    flash('Playlist not found.', 'error');
    redirect('playlists.php');
}

$st = db()->prepare('SELECT s.* FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id
                     WHERE ps.playlist_id = ? ORDER BY ps.position, ps.added_at');
$st->execute([$id]);
$songs = $st->fetchAll();
$total = array_sum(array_map(fn($s) => (int)$s['duration'], $songs));
$liked = liked_ids($uid);

$pageTitle = $pl['name'];
$active = 'playlists';
require __DIR__ . '/includes/layout_top.php';
?>
<section class="pl-hero" style="--g:<?= e(mood_gradient($pl['mood'])) ?>" data-playlist-id="<?= (int)$pl['id'] ?>">
  <div class="pl-hero-art"><?php foreach (array_slice($songs, 0, 4) as $s): ?><img src="<?= e(media_url($s['cover_path'])) ?>" alt=""><?php endforeach; ?></div>
  <div>
    <span class="eyebrow">Playlist · <?= e($pl['reference']) ?></span>
    <h1 class="display" id="playlist-name"><?= e($pl['name']) ?></h1>
    <?php if ($pl['description']): ?><p class="lead"><?= e($pl['description']) ?></p><?php endif; ?>
    <p class="muted"><span id="playlist-count"><?= count($songs) ?></span> songs · <span id="playlist-duration"><?= fmt_duration($total) ?></span></p>
    <div class="cta-row">
      <button class="btn js-play-all" id="play-all" <?= $songs ? '' : 'disabled' ?>>▶ Play all</button>
      <a class="btn-ghost" href="<?= e(url('library.php')) ?>">+ Add songs</a>
    </div>
  </div>
</section>

<div class="empty <?= $songs ? 'hidden' : '' ?>" id="playlist-empty"><p>This playlist is empty.</p><a class="btn" href="<?= e(url('library.php')) ?>">Find songs in your library</a></div>
<ol class="song-list" id="playlist-songs" data-queue>
  <?php foreach ($songs as $i => $s) echo render_song_row($s, ['liked' => $liked, 'playlist_id' => (int)$pl['id'], 'index' => $i + 1]); ?>
</ol>
<?php require __DIR__ . '/includes/layout_bottom.php';
