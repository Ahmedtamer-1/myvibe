<?php
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'delete') {
    if (csrf_check()) {
        db()->prepare('DELETE FROM playlists WHERE id = ? AND user_id = ?')->execute([(int)$_POST['id'], $uid]);
        flash('Playlist deleted.');
    }
    redirect('playlists.php');
}

$playlists = user_playlists($uid);
$pageTitle = 'Playlists';
$active = 'playlists';
require __DIR__ . '/includes/layout_top.php';
?>
<header class="page-head">
  <div><span class="eyebrow">Curated by you</span><h1 class="display">Playlists</h1></div>
  <a class="btn" href="<?= e(url('playlist_new.php')) ?>" id="new-playlist-btn">+ New playlist</a>
</header>

<?php if (!$playlists): ?>
  <div class="empty" id="no-playlists"><p>No playlists yet.</p><a class="btn" href="<?= e(url('playlist_new.php')) ?>">Create your first playlist</a></div>
<?php else: ?>
<div class="pl-grid big" id="playlist-grid">
  <?php foreach ($playlists as $p): ?>
    <article class="pl-card reveal" data-playlist-id="<?= (int)$p['id'] ?>">
      <a class="pl-tile" href="<?= e(url('playlist.php?id=' . (int)$p['id'])) ?>" style="--g:<?= e(mood_gradient($p['mood'])) ?>">
        <strong class="pl-name"><?= e($p['name']) ?></strong>
        <span><span class="pl-count"><?= (int)$p['song_count'] ?></span> songs</span>
      </a>
      <div class="pl-card-foot">
        <span class="muted small"><?= e($p['reference']) ?></span>
        <form method="post" class="inline" onsubmit="return confirm('Delete this playlist?')">
          <?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int)$p['id'] ?>">
          <button class="link-btn danger" type="submit">Delete</button>
        </form>
      </div>
    </article>
  <?php endforeach; ?>
</div>
<?php endif; ?>
<?php require __DIR__ . '/includes/layout_bottom.php';
