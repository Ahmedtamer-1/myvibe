<?php
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];

$q     = trim((string)($_GET['q'] ?? ''));
$genre = (string)($_GET['genre'] ?? '');
$sort  = (string)($_GET['sort'] ?? 'recent');
$sorts = [
    'recent' => 'created_at DESC, id DESC',
    'title'  => 'title ASC',
    'artist' => 'artist ASC, title ASC',
    'plays'  => 'plays DESC, id ASC',
];
if (!isset($sorts[$sort])) $sort = 'recent';
if ($genre !== '' && !in_array($genre, GENRES, true)) $genre = '';

$sql = 'SELECT * FROM songs WHERE user_id = ?';
$args = [$uid];
if ($q !== '') {
    $sql .= ' AND (title LIKE ? OR artist LIKE ? OR album LIKE ?)';
    $like = '%' . addcslashes($q, '%_\\') . '%';
    array_push($args, $like, $like, $like);
}
if ($genre !== '') {
    $sql .= ' AND genre = ?';
    $args[] = $genre;
}
$sql .= ' ORDER BY ' . $sorts[$sort];
$st = db()->prepare($sql);
$st->execute($args);
$songs = $st->fetchAll();

$playlists = user_playlists($uid);
$liked = liked_ids($uid);

$pageTitle = 'Library';
$active = 'library';
require __DIR__ . '/includes/layout_top.php';
?>
<header class="page-head">
  <div>
    <span class="eyebrow">Your collection</span>
    <h1 class="display">Library</h1>
  </div>
  <a class="btn" href="<?= e(url('upload.php')) ?>">+ Upload song</a>
</header>

<form class="filters" method="get" action="<?= e(url('library.php')) ?>" id="search-form" data-nav-form>
  <div class="search-box">
    <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
    <input type="search" name="q" id="search-input" value="<?= e($q) ?>" placeholder="Search title, artist or album" autocomplete="off">
  </div>
  <select name="genre" id="genre-filter" aria-label="Genre">
    <option value="">All genres</option>
    <?php foreach (GENRES as $g): ?><option value="<?= e($g) ?>" <?= $g === $genre ? 'selected' : '' ?>><?= e($g) ?></option><?php endforeach; ?>
  </select>
  <select name="sort" id="sort-select" aria-label="Sort">
    <option value="recent" <?= $sort === 'recent' ? 'selected' : '' ?>>Recently added</option>
    <option value="title"  <?= $sort === 'title' ? 'selected' : '' ?>>Title A–Z</option>
    <option value="artist" <?= $sort === 'artist' ? 'selected' : '' ?>>Artist A–Z</option>
    <option value="plays"  <?= $sort === 'plays' ? 'selected' : '' ?>>Most played</option>
  </select>
  <button class="btn" type="submit" id="search-submit">Search</button>
  <?php if ($q !== '' || $genre !== ''): ?><a class="btn-ghost" href="<?= e(url('library.php')) ?>" id="clear-filters">Clear</a><?php endif; ?>
</form>

<p class="muted" id="result-count"><span id="result-number"><?= count($songs) ?></span> <?= count($songs) === 1 ? 'song' : 'songs' ?><?= $q !== '' ? ' matching “' . e($q) . '”' : '' ?><?= $genre !== '' ? ' in ' . e($genre) : '' ?></p>

<?php if (!$songs): ?>
  <div class="empty" id="no-results">
    <p>No songs found.</p>
    <a class="btn-ghost" href="<?= e(url('upload.php')) ?>">Upload a song</a>
  </div>
<?php else: ?>
  <div class="list-head"><span>#</span><span></span><span>Title</span><span>Album</span><span>Genre</span><span></span><span>Time</span><span></span></div>
  <ol class="song-list" id="song-list" data-queue>
    <?php foreach ($songs as $i => $s) echo render_song_row($s, ['playlists' => $playlists, 'liked' => $liked, 'index' => $i + 1]); ?>
  </ol>
<?php endif; ?>
<?php require __DIR__ . '/includes/layout_bottom.php';
