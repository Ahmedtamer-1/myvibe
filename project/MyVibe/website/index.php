<?php
require __DIR__ . '/includes/bootstrap.php';
$me = current_user();

if (!$me):
    $pageTitle = 'Welcome';
    $active = 'landing';
    require __DIR__ . '/includes/layout_top.php'; ?>
  <section class="landing">
    <div class="landing-bg" style="background-image:url('<?= e(url('assets/img/demo-hero.jpg')) ?>')"></div>
    <div class="landing-inner">
      <div class="landing-copy">
        <span class="eyebrow fade-up">Personal · Private · Yours</span>
        <h1 class="display fade-up d1"><?= e(SITE_NAME) ?></h1>
        <p class="lead fade-up d2"><?= e(SITE_TAGLINE) ?> Upload your songs, keep your videos and photos, build playlists and play them anywhere.</p>
        <div class="cta-row fade-up d3">
          <a class="btn" href="<?= e(url('login.php')) ?>" id="cta-login">Log in</a>
          <?php if (ALLOW_REGISTRATION): ?>
            <a class="btn-ghost" href="<?= e(url('register.php')) ?>" id="cta-register">Create account</a>
          <?php endif; ?>
        </div>
      </div>
      <div class="vinyl-stage fade-up d2" aria-hidden="true">
        <div class="vinyl spinning"><div class="vinyl-label" style="background-image:url('<?= e(url('assets/demo/cover-1.jpg')) ?>')"></div></div>
        <div class="tonearm"></div>
        <div class="big-eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </div>
    </div>
  </section>
<?php
    require __DIR__ . '/includes/layout_bottom.php';
    exit;
endif;

$uid = (int)$me['id'];
$pdo = db();
$stats = $pdo->prepare('SELECT
    (SELECT COUNT(*) FROM songs WHERE user_id = :u) AS songs,
    (SELECT COUNT(*) FROM playlists WHERE user_id = :u2) AS playlists,
    (SELECT COUNT(*) FROM likes WHERE user_id = :u3) AS liked,
    (SELECT COUNT(*) FROM videos WHERE user_id = :u4) AS videos');
$stats->execute([':u' => $uid, ':u2' => $uid, ':u3' => $uid, ':u4' => $uid]);
$stats = $stats->fetch();

$recent = $pdo->prepare('SELECT * FROM songs WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 6');
$recent->execute([$uid]);
$recent = $recent->fetchAll();

$top = $pdo->prepare('SELECT * FROM songs WHERE user_id = ? ORDER BY plays DESC, id ASC LIMIT 5');
$top->execute([$uid]);
$top = $top->fetchAll();

$video = $pdo->prepare('SELECT * FROM videos WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 1');
$video->execute([$uid]);
$video = $video->fetch();

$playlists = user_playlists($uid);
$liked = liked_ids($uid);

$hour = (int)date('G');
$greet = $hour < 12 ? 'Good morning' : ($hour < 18 ? 'Good afternoon' : 'Good evening');

$pageTitle = 'Home';
$active = 'home';
require __DIR__ . '/includes/layout_top.php';
?>
<section class="hero" style="--hero:url('<?= e(media_url($me['hero_image'], 'assets/img/demo-hero.jpg')) ?>')">
  <div class="hero-img"></div>
  <div class="hero-content">
    <div class="avatar-ring"><img src="<?= e(media_url($me['avatar'], 'assets/img/default-cover.svg')) ?>" alt="<?= e($me['name']) ?>"></div>
    <div>
      <span class="eyebrow"><?= e($greet) ?></span>
      <h1 class="display" id="welcome-heading"><?= e($me['name']) ?></h1>
      <?php if ($me['bio']): ?><p class="lead"><?= e($me['bio']) ?></p><?php endif; ?>
    </div>
  </div>
  <div class="stats">
    <div class="stat"><b class="count" data-to="<?= (int)$stats['songs'] ?>">0</b><span>Songs</span></div>
    <div class="stat"><b class="count" data-to="<?= (int)$stats['playlists'] ?>">0</b><span>Playlists</span></div>
    <div class="stat"><b class="count" data-to="<?= (int)$stats['liked'] ?>">0</b><span>Liked</span></div>
    <div class="stat"><b class="count" data-to="<?= (int)$stats['videos'] ?>">0</b><span>Videos</span></div>
  </div>
</section>

<section class="section">
  <div class="section-head"><h2>Recently added</h2><a href="<?= e(url('library.php')) ?>">See all</a></div>
  <?php if (!$recent): ?>
    <div class="empty"><p>Your library is empty.</p><a class="btn" href="<?= e(url('upload.php')) ?>">Upload your first song</a></div>
  <?php else: ?>
  <div class="card-grid" data-queue>
    <?php foreach ($recent as $s): $cover = media_url($s['cover_path']); ?>
      <article class="card reveal song-card" data-song-id="<?= (int)$s['id'] ?>" data-src="<?= e(url('stream.php?id=' . (int)$s['id'])) ?>" data-title="<?= e($s['title']) ?>" data-artist="<?= e($s['artist']) ?>" data-cover="<?= e($cover) ?>">
        <div class="card-art">
          <img src="<?= e($cover) ?>" alt="" loading="lazy">
          <button class="fab js-play" aria-label="Play <?= e($s['title']) ?>"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button>
        </div>
        <a href="<?= e(url('song.php?id=' . (int)$s['id'])) ?>"><strong><?= e($s['title']) ?></strong></a>
        <span><?= e($s['artist']) ?></span>
      </article>
    <?php endforeach; ?>
  </div>
  <?php endif; ?>
</section>

<div class="two-col">
  <section class="section">
    <div class="section-head"><h2>Most played</h2></div>
    <ol class="song-list compact" data-queue>
      <?php foreach ($top as $i => $s) echo render_song_row($s, ['playlists' => $playlists, 'liked' => $liked, 'index' => $i + 1]); ?>
    </ol>
  </section>
  <section class="section">
    <div class="section-head"><h2>Latest video</h2><a href="<?= e(url('videos.php')) ?>">All videos</a></div>
    <?php if ($video): ?>
      <div class="video-card reveal">
        <video src="<?= e(url('stream.php?video=' . (int)$video['id'])) ?>" controls playsinline preload="metadata" muted loop></video>
        <strong><?= e($video['title']) ?></strong>
      </div>
    <?php else: ?>
      <div class="empty"><p>No videos yet.</p><a class="btn-ghost" href="<?= e(url('upload.php#video')) ?>">Upload a video</a></div>
    <?php endif; ?>
  </section>
</div>

<section class="section">
  <div class="section-head"><h2>Your playlists</h2><a href="<?= e(url('playlist_new.php')) ?>">+ New playlist</a></div>
  <div class="pl-grid">
    <?php foreach ($playlists as $p): ?>
      <a class="pl-tile reveal" href="<?= e(url('playlist.php?id=' . (int)$p['id'])) ?>" style="--g:<?= e(mood_gradient($p['mood'])) ?>">
        <strong><?= e($p['name']) ?></strong><span><?= (int)$p['song_count'] ?> songs</span>
      </a>
    <?php endforeach; ?>
  </div>
</section>
<?php require __DIR__ . '/includes/layout_bottom.php';
