<?php
/** @var string $pageTitle  @var string $active */
$pageTitle = $pageTitle ?? SITE_NAME;
$active    = $active ?? '';
$me        = current_user();
$navItems  = [
    'home'      => ['index.php',     'Home',      '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
    'library'   => ['library.php',   'Library',   '<path d="M4 4h3v16H4zM10 4h3v16h-3zM16 5l3-1 3 15-3 1z"/>'],
    'playlists' => ['playlists.php', 'Playlists', '<path d="M3 6h13M3 11h13M3 16h8M18 14v6M15 17h6"/>'],
    'liked'     => ['liked.php',     'Liked',     '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>'],
    'videos'    => ['videos.php',    'Videos',    '<path d="M3 6h13v12H3zM16 10l5-3v10l-5-3"/>'],
    'upload'    => ['upload.php',    'Upload',    '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'],
    'profile'   => ['profile.php',   'Profile',   '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'],
];
?><!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<script>
  // Pick the theme before the page paints: saved choice, else the system setting.
  (function () {
    var t = 'light';
    try { t = localStorage.getItem('mv-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) {}
    document.documentElement.setAttribute('data-theme', t);
  })();
</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($pageTitle) ?> · <?= e(SITE_NAME) ?></title>
<meta name="csrf-token" content="<?= e(csrf_token()) ?>">
<meta name="base-path" content="<?= e(base_path()) ?>">
<link rel="icon" href="<?= e(url('assets/img/default-cover.svg')) ?>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="<?= e(url('assets/css/style.css')) ?>?v=2">
</head>
<body class="<?= $me ? 'has-app' : 'guest' ?>">
<div class="bg-blobs" aria-hidden="true"><span></span><span></span><span></span></div>

<?php if ($me): ?>
<div class="app-shell">
  <aside class="sidebar" id="sidebar">
    <a class="brand" href="<?= e(url('index.php')) ?>" data-nav>
      <span class="brand-mark"><i></i><i></i><i></i><i></i></span>
      <span class="brand-name"><?= e(SITE_NAME) ?></span>
    </a>
    <nav class="nav">
      <?php foreach ($navItems as $key => [$href, $label, $icon]): ?>
        <a href="<?= e(url($href)) ?>" data-nav="<?= e($key) ?>" id="nav-<?= e($key) ?>" class="<?= $active === $key ? 'active' : '' ?>">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><?= $icon ?></svg>
          <span><?= e($label) ?></span>
        </a>
      <?php endforeach; ?>
    </nav>
    <div class="sidebar-foot">
      <a class="me-chip" href="<?= e(url('profile.php')) ?>" data-nav>
        <img src="<?= e(media_url($me['avatar'], 'assets/img/default-cover.svg')) ?>" alt="">
        <span id="current-user-name"><?= e($me['name']) ?></span>
      </a>
      <div class="sidebar-row">
        <form method="post" action="<?= e(url('logout.php')) ?>" class="logout-form" data-full>
          <?= csrf_field() ?>
          <button type="submit" id="logout-btn" class="btn-ghost small">Log out</button>
        </form>
        <button type="button" class="theme-toggle js-theme-toggle" id="theme-toggle" aria-label="Switch light / dark mode" title="Switch light / dark mode">
        <svg class="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        <svg class="i-moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <span class="t-label">Theme</span>
      </button>
      </div>
    </div>
  </aside>
  <main id="main" class="main" data-page="<?= e($active) ?>" data-title="<?= e($pageTitle . ' · ' . SITE_NAME) ?>">
<?php else: ?>
  <button type="button" class="theme-toggle js-theme-toggle floating" id="theme-toggle" aria-label="Switch light / dark mode" title="Switch light / dark mode">
        <svg class="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        <svg class="i-moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <span class="t-label">Theme</span>
      </button>
  <main id="main" class="main guest-main" data-page="<?= e($active) ?>">
<?php endif; ?>
    <div class="flash-stack" id="flash-stack">
      <?php foreach (take_flashes() as $f): ?>
        <div class="flash flash-<?= e($f['type']) ?>" role="alert"><?= e($f['msg']) ?></div>
      <?php endforeach; ?>
    </div>
