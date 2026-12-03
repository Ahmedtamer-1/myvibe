<?php
// Step 3: confirmation page.
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];
$id  = (int)($_GET['id'] ?? 0);

$st = db()->prepare('SELECT p.*, COUNT(ps.song_id) AS song_count, COALESCE(SUM(s.duration),0) AS total
                     FROM playlists p
                     LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
                     LEFT JOIN songs s ON s.id = ps.song_id
                     WHERE p.id = ? AND p.user_id = ? GROUP BY p.id');
$st->execute([$id, $uid]);
$pl = $st->fetch();
if (!$pl) redirect('playlists.php');

$songs = db()->prepare('SELECT s.* FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.playlist_id = ? ORDER BY ps.position, ps.added_at');
$songs->execute([$id]);
$songs = $songs->fetchAll();

$pageTitle = 'Playlist saved';
$active = 'playlists';
require __DIR__ . '/includes/layout_top.php';
?>
<ol class="steps"><li class="done">Details</li><li class="done">Review</li><li class="on">Done</li></ol>
<section class="confirm panel" id="confirmation">
  <svg class="check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg>
  <h1 class="display" id="confirm-heading">Playlist saved!</h1>
  <p class="lead">Your playlist <strong id="confirm-name"><?= e($pl['name']) ?></strong> is ready.</p>
  <dl class="confirm-grid">
    <div><dt>Reference</dt><dd id="confirm-reference"><?= e($pl['reference']) ?></dd></div>
    <div><dt>Songs</dt><dd id="confirm-count"><?= (int)$pl['song_count'] ?></dd></div>
    <div><dt>Length</dt><dd id="confirm-duration"><?= fmt_duration((int)$pl['total']) ?></dd></div>
    <div><dt>Created</dt><dd><?= e(date('d M Y, H:i', strtotime($pl['created_at']))) ?></dd></div>
  </dl>
  <div class="cta-row center" data-queue>
    <?php foreach ($songs as $s): ?>
      <span hidden class="song-row" data-song-id="<?= (int)$s['id'] ?>" data-src="<?= e(url('stream.php?id=' . (int)$s['id'])) ?>" data-title="<?= e($s['title']) ?>" data-artist="<?= e($s['artist']) ?>" data-cover="<?= e(media_url($s['cover_path'])) ?>"></span>
    <?php endforeach; ?>
    <?php if ($songs): ?><button class="btn js-play-all" id="confirm-play">▶ Play now</button><?php endif; ?>
    <a class="btn-ghost" href="<?= e(url('playlist.php?id=' . (int)$pl['id'])) ?>" id="open-playlist">Open playlist</a>
    <a class="btn-ghost" href="<?= e(url('playlists.php')) ?>" id="all-playlists">All playlists</a>
  </div>
</section>
<?php require __DIR__ . '/includes/layout_bottom.php';
