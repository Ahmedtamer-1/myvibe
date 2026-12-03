<?php
// Step 1 of the "create playlist" flow: details + song selection.
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];

if (isset($_GET['cancel'])) {
    unset($_SESSION['pl_draft']);
    flash('Playlist creation cancelled.', 'info');
    redirect('playlists.php');
}

$draft = $_SESSION['pl_draft'] ?? ['name' => '', 'description' => '', 'mood' => 'crimson', 'songs' => []];
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $draft = [
        'name'        => trim((string)($_POST['name'] ?? '')),
        'description' => trim((string)($_POST['description'] ?? '')),
        'mood'        => in_array($_POST['mood'] ?? '', MOODS, true) ? $_POST['mood'] : 'crimson',
        'songs'       => array_values(array_unique(array_map('intval', (array)($_POST['songs'] ?? [])))),
    ];
    if (!csrf_check()) $errors[] = 'Session expired, please try again.';
    if ($draft['name'] === '') $errors[] = 'Playlist name is required.';
    if (mb_strlen($draft['name']) > 120) $errors[] = 'Playlist name is too long (max 120).';
    if (mb_strlen($draft['description']) > 500) $errors[] = 'Description is too long (max 500).';
    if (!$errors) {
        // keep only songs that belong to this user
        if ($draft['songs']) {
            $in = implode(',', array_fill(0, count($draft['songs']), '?'));
            $st = db()->prepare("SELECT id FROM songs WHERE user_id = ? AND id IN ($in)");
            $st->execute(array_merge([$uid], $draft['songs']));
            $valid = array_map('intval', array_column($st->fetchAll(), 'id'));
            $draft['songs'] = array_values(array_filter($draft['songs'], fn($id) => in_array($id, $valid, true)));
        }
        $_SESSION['pl_draft'] = $draft;
        redirect('playlist_review.php');
    }
    http_response_code(422);
}

$st = db()->prepare('SELECT id, title, artist, cover_path, duration FROM songs WHERE user_id = ? ORDER BY title');
$st->execute([$uid]);
$songs = $st->fetchAll();

$pageTitle = 'New playlist';
$active = 'playlists';
require __DIR__ . '/includes/layout_top.php';
?>
<ol class="steps"><li class="on">Details</li><li>Review</li><li>Done</li></ol>
<header class="page-head"><div><span class="eyebrow">Step 1 of 3</span><h1 class="display">New playlist</h1></div></header>

<?php if ($errors): ?>
  <div class="flash flash-error" id="playlist-error" role="alert"><?php foreach ($errors as $er) echo '<div>' . e($er) . '</div>'; ?></div>
<?php endif; ?>

<form method="post" action="<?= e(url('playlist_new.php')) ?>" class="panel form-grid" id="playlist-form" novalidate>
  <?= csrf_field() ?>
  <div class="form-col">
    <label>Name<input type="text" name="name" id="pl-name" maxlength="120" value="<?= e($draft['name']) ?>" placeholder="e.g. Sunday Morning" required></label>
    <label>Description<textarea name="description" id="pl-description" rows="3" maxlength="500" placeholder="What's the vibe?"><?= e($draft['description']) ?></textarea></label>
    <fieldset class="moods"><legend>Mood colour</legend>
      <?php foreach (MOODS as $m): ?>
        <label class="mood-swatch" style="--g:<?= e(mood_gradient($m)) ?>"><input type="radio" name="mood" value="<?= e($m) ?>" <?= $draft['mood'] === $m ? 'checked' : '' ?>><span><?= e(ucfirst($m)) ?></span></label>
      <?php endforeach; ?>
    </fieldset>
  </div>
  <div class="form-col">
    <div class="pick-head"><span>Pick songs</span><span class="muted"><b id="picked-count"><?= count($draft['songs']) ?></b> selected</span></div>
    <div class="pick-list" id="pick-list">
      <?php if (!$songs): ?><p class="muted">No songs yet — you can add songs later.</p><?php endif; ?>
      <?php foreach ($songs as $s): ?>
        <label class="pick">
          <input type="checkbox" name="songs[]" value="<?= (int)$s['id'] ?>" class="pick-song" <?= in_array((int)$s['id'], $draft['songs'], true) ? 'checked' : '' ?>>
          <img src="<?= e(media_url($s['cover_path'])) ?>" alt="">
          <span><strong><?= e($s['title']) ?></strong><small><?= e($s['artist']) ?></small></span>
          <em><?= fmt_duration((int)$s['duration']) ?></em>
        </label>
      <?php endforeach; ?>
    </div>
  </div>
  <div class="form-actions">
    <a class="btn-ghost" href="<?= e(url('playlist_new.php?cancel=1')) ?>" id="pl-cancel">Cancel</a>
    <button class="btn" type="submit" id="pl-continue">Continue to review →</button>
  </div>
</form>
<?php require __DIR__ . '/includes/layout_bottom.php';
