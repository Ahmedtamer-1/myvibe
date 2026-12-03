<?php
// Step 2: review the draft and confirm (the "checkout" step).
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];
$draft = $_SESSION['pl_draft'] ?? null;
if (!$draft) {
    flash('Start by giving your playlist a name.', 'info');
    redirect('playlist_new.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_check()) { flash('Session expired, please confirm again.', 'error'); redirect('playlist_review.php'); }
    $pdo = db();
    $pdo->beginTransaction();
    try {
        $pdo->prepare('INSERT INTO playlists (user_id, name, description, mood, reference) VALUES (?, ?, ?, ?, ?)')
            ->execute([$uid, $draft['name'], $draft['description'] ?: null, $draft['mood'], 'PENDING']);
        $pid = (int)$pdo->lastInsertId();
        $ref = sprintf('PL-%06d', $pid);
        $pdo->prepare('UPDATE playlists SET reference = ? WHERE id = ?')->execute([$ref, $pid]);
        $ins = $pdo->prepare('INSERT IGNORE INTO playlist_songs (playlist_id, song_id, position) VALUES (?, ?, ?)');
        foreach ($draft['songs'] as $pos => $sid) $ins->execute([$pid, $sid, $pos + 1]);
        $pdo->commit();
    } catch (Throwable $t) {
        $pdo->rollBack();
        flash('Could not save the playlist. Please try again.', 'error');
        redirect('playlist_review.php');
    }
    unset($_SESSION['pl_draft']);
    redirect('playlist_saved.php?id=' . $pid);
}

$songs = [];
if ($draft['songs']) {
    $in = implode(',', array_fill(0, count($draft['songs']), '?'));
    $st = db()->prepare("SELECT id, title, artist, cover_path, duration FROM songs WHERE user_id = ? AND id IN ($in)");
    $st->execute(array_merge([$uid], $draft['songs']));
    $byId = [];
    foreach ($st->fetchAll() as $r) $byId[(int)$r['id']] = $r;
    foreach ($draft['songs'] as $sid) if (isset($byId[$sid])) $songs[] = $byId[$sid];
}
$total = array_sum(array_map(fn($s) => (int)$s['duration'], $songs));

$pageTitle = 'Review playlist';
$active = 'playlists';
require __DIR__ . '/includes/layout_top.php';
?>
<ol class="steps"><li class="done">Details</li><li class="on">Review</li><li>Done</li></ol>
<header class="page-head"><div><span class="eyebrow">Step 2 of 3</span><h1 class="display">Review &amp; save</h1></div></header>

<div class="review panel" id="review-summary">
  <div class="review-cover" style="--g:<?= e(mood_gradient($draft['mood'])) ?>"><strong id="review-name"><?= e($draft['name']) ?></strong></div>
  <div class="review-body">
    <dl>
      <dt>Name</dt><dd id="review-name-text"><?= e($draft['name']) ?></dd>
      <dt>Description</dt><dd id="review-description"><?= $draft['description'] !== '' ? e($draft['description']) : '<span class="muted">—</span>' ?></dd>
      <dt>Mood</dt><dd id="review-mood"><?= e(ucfirst($draft['mood'])) ?></dd>
      <dt>Songs</dt><dd><span id="review-count"><?= count($songs) ?></span> · <span id="review-duration"><?= fmt_duration($total) ?></span></dd>
    </dl>
    <ol class="review-songs" id="review-songs">
      <?php foreach ($songs as $s): ?>
        <li><img src="<?= e(media_url($s['cover_path'])) ?>" alt=""><span><?= e($s['title']) ?> <small>— <?= e($s['artist']) ?></small></span><em><?= fmt_duration((int)$s['duration']) ?></em></li>
      <?php endforeach; ?>
      <?php if (!$songs): ?><li class="muted">No songs selected (you can add them later).</li><?php endif; ?>
    </ol>
  </div>
  <form method="post" action="<?= e(url('playlist_review.php')) ?>" class="form-actions" id="confirm-form">
    <?= csrf_field() ?>
    <a class="btn-ghost" href="<?= e(url('playlist_new.php')) ?>" id="review-edit">← Edit</a>
    <a class="btn-ghost" href="<?= e(url('playlist_new.php?cancel=1')) ?>" id="review-cancel">Cancel</a>
    <button class="btn" type="submit" id="confirm-save">Confirm &amp; save</button>
  </form>
</div>
<?php require __DIR__ . '/includes/layout_bottom.php';
