<?php
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'delete' && csrf_check()) {
    $st = db()->prepare('SELECT file_path FROM videos WHERE id = ? AND user_id = ?');
    $st->execute([(int)$_POST['id'], $uid]);
    if ($v = $st->fetch()) {
        db()->prepare('DELETE FROM videos WHERE id = ? AND user_id = ?')->execute([(int)$_POST['id'], $uid]);
        if (strpos($v['file_path'], 'uploads/') === 0) @unlink(__DIR__ . '/' . $v['file_path']);
        flash('Video deleted.');
    }
    redirect('videos.php');
}

$st = db()->prepare('SELECT * FROM videos WHERE user_id = ? ORDER BY created_at DESC, id DESC');
$st->execute([$uid]);
$videos = $st->fetchAll();

$pageTitle = 'Videos';
$active = 'videos';
require __DIR__ . '/includes/layout_top.php';
?>
<header class="page-head">
  <div><span class="eyebrow">Moments</span><h1 class="display">Videos</h1></div>
  <a class="btn" href="<?= e(url('upload.php#video')) ?>">+ Upload video</a>
</header>
<?php if (!$videos): ?>
  <div class="empty"><p>No videos yet.</p></div>
<?php else: ?>
<div class="video-grid" id="video-grid">
  <?php foreach ($videos as $v): ?>
    <article class="video-card reveal">
      <video src="<?= e(url('stream.php?video=' . (int)$v['id'])) ?>" controls playsinline preload="metadata"></video>
      <div class="video-meta">
        <div><strong><?= e($v['title']) ?></strong><?php if ($v['description']): ?><p class="muted small"><?= e($v['description']) ?></p><?php endif; ?></div>
        <form method="post" class="inline" onsubmit="return confirm('Delete this video?')">
          <?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int)$v['id'] ?>">
          <button class="link-btn danger" type="submit">Delete</button>
        </form>
      </div>
    </article>
  <?php endforeach; ?>
</div>
<?php endif; ?>
<?php require __DIR__ . '/includes/layout_bottom.php';
