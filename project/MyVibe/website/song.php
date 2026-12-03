<?php
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];
$id  = (int)($_GET['id'] ?? 0);

$st = db()->prepare('SELECT * FROM songs WHERE id = ? AND user_id = ?');
$st->execute([$id, $uid]);
$song = $st->fetch();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $song && ($_POST['action'] ?? '') === 'delete') {
    if (!csrf_check()) { flash('Session expired, try again.', 'error'); redirect('song.php?id=' . $id); }
    db()->prepare('DELETE FROM songs WHERE id = ? AND user_id = ?')->execute([$id, $uid]);
    foreach (['file_path', 'cover_path'] as $col) {
        if (!empty($song[$col]) && strpos($song[$col], 'uploads/') === 0) @unlink(__DIR__ . '/' . $song[$col]);
    }
    flash('Song deleted.');
    redirect('library.php');
}

if (!$song) {
    http_response_code(404);
    $pageTitle = 'Not found'; $active = 'library';
    require __DIR__ . '/includes/layout_top.php';
    echo '<div class="empty"><h1>Song not found</h1><a class="btn" href="' . e(url('library.php')) . '">Back to library</a></div>';
    require __DIR__ . '/includes/layout_bottom.php';
    exit;
}

$playlists = user_playlists($uid);
$liked = liked_ids($uid);
$cover = media_url($song['cover_path']);
$more = db()->prepare('SELECT * FROM songs WHERE user_id = ? AND id <> ? AND (artist = ? OR genre = ?) ORDER BY plays DESC LIMIT 5');
$more->execute([$uid, $id, $song['artist'], $song['genre']]);
$more = $more->fetchAll();

$pageTitle = $song['title'];
$active = 'library';
require __DIR__ . '/includes/layout_top.php';
?>
<section class="song-hero" data-queue>
  <div class="song-row as-hero" data-song-id="<?= (int)$song['id'] ?>" data-src="<?= e(url('stream.php?id=' . (int)$song['id'])) ?>" data-title="<?= e($song['title']) ?>" data-artist="<?= e($song['artist']) ?>" data-cover="<?= e($cover) ?>">
    <div class="vinyl-stage small">
      <div class="vinyl" data-vinyl-for="<?= (int)$song['id'] ?>"><div class="vinyl-label" style="background-image:url('<?= e($cover) ?>')"></div></div>
      <img class="sleeve" src="<?= e($cover) ?>" alt="">
    </div>
    <div class="song-hero-meta">
      <span class="eyebrow"><?= e($song['genre']) ?><?= $song['album'] ? ' · ' . e($song['album']) : '' ?></span>
      <h1 class="display" id="song-title"><?= e($song['title']) ?></h1>
      <p class="lead" id="song-artist"><?= e($song['artist']) ?></p>
      <p class="muted"><?= fmt_duration((int)$song['duration']) ?> · <span id="song-plays"><?= (int)$song['plays'] ?></span> plays</p>
      <div class="cta-row">
        <button class="btn js-play" id="song-play">▶ Play</button>
        <button class="btn-ghost js-like <?= in_array((int)$song['id'], $liked, true) ? 'liked' : '' ?>" data-song-id="<?= (int)$song['id'] ?>" aria-pressed="<?= in_array((int)$song['id'], $liked, true) ? 'true' : 'false' ?>">♥ Like</button>
        <div class="add-wrap">
          <button class="btn-ghost js-add-menu" id="song-add">+ Add to playlist</button>
          <div class="add-menu" role="menu">
            <span class="add-menu-title">Add to playlist</span>
            <?php if (!$playlists): ?><a class="add-menu-empty" href="<?= e(url('playlist_new.php')) ?>">Create a playlist first</a><?php endif; ?>
            <?php foreach ($playlists as $p): ?>
              <button role="menuitem" class="js-add-to-playlist" data-playlist-id="<?= (int)$p['id'] ?>" data-song-id="<?= (int)$song['id'] ?>"><?= e($p['name']) ?></button>
            <?php endforeach; ?>
          </div>
        </div>
        <form method="post" onsubmit="return confirm('Delete this song?')" class="inline">
          <?= csrf_field() ?><input type="hidden" name="action" value="delete">
          <button class="btn-ghost danger" type="submit">Delete</button>
        </form>
      </div>
    </div>
  </div>
</section>

<?php if ($more): ?>
<section class="section">
  <div class="section-head"><h2>More like this</h2></div>
  <ol class="song-list compact" data-queue>
    <?php foreach ($more as $i => $s) echo render_song_row($s, ['playlists' => $playlists, 'liked' => $liked, 'index' => $i + 1]); ?>
  </ol>
</section>
<?php endif; ?>
<?php require __DIR__ . '/includes/layout_bottom.php';
