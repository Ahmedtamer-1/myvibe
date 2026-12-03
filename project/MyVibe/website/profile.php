<?php
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_check()) {
        $errors[] = 'Session expired, please try again.';
    } elseif (($_POST['action'] ?? '') === 'profile') {
        $name = trim((string)($_POST['name'] ?? ''));
        $bio  = trim((string)($_POST['bio'] ?? ''));
        $email = trim((string)($_POST['email'] ?? $me['email']));
        if ($name === '') $errors[] = 'Name is required.';
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Please enter a valid email.';
        if (!$errors && strcasecmp($email, $me['email']) !== 0) {
            $chk = db()->prepare('SELECT 1 FROM users WHERE email = ? AND id <> ?');
            $chk->execute([$email, $uid]);
            if ($chk->fetch()) $errors[] = 'That email is already used by another account.';
        }
        if (mb_strlen($bio) > 500) $errors[] = 'Bio is too long.';
        $avatar = $me['avatar'];
        $hero   = $me['hero_image'];
        try {
            if (!$errors && !empty($_FILES['avatar']['name'])) $avatar = save_upload($_FILES['avatar'], 'image', MAX_IMAGE_MB);
            if (!$errors && !empty($_FILES['hero']['name']))   $hero   = save_upload($_FILES['hero'], 'image', MAX_IMAGE_MB);
        } catch (RuntimeException $ex) {
            $errors[] = $ex->getMessage();
        }
        if (!$errors) {
            db()->prepare('UPDATE users SET name = ?, email = ?, bio = ?, avatar = ?, hero_image = ? WHERE id = ?')
                ->execute([$name, $email, $bio ?: null, $avatar, $hero, $uid]);
            flash('Profile updated.');
            redirect('profile.php');
        }
    } elseif (($_POST['action'] ?? '') === 'password') {
        $st = db()->prepare('SELECT password_hash FROM users WHERE id = ?');
        $st->execute([$uid]);
        $hash = $st->fetchColumn();
        $new = (string)($_POST['new'] ?? '');
        if (!password_verify((string)($_POST['current'] ?? ''), $hash)) $errors[] = 'Current password is wrong.';
        elseif (strlen($new) < 8) $errors[] = 'New password must be at least 8 characters.';
        elseif ($new !== ($_POST['confirm'] ?? '')) $errors[] = 'New passwords do not match.';
        else {
            db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $uid]);
            flash('Password changed.');
            redirect('profile.php');
        }
    }
    http_response_code(422);
}

$pageTitle = 'Profile';
$active = 'profile';
require __DIR__ . '/includes/layout_top.php';
?>
<header class="page-head"><div><span class="eyebrow">Account</span><h1 class="display">Profile</h1></div></header>
<?php if ($errors): ?><div class="flash flash-error" role="alert"><?php foreach ($errors as $er) echo '<div>' . e($er) . '</div>'; ?></div><?php endif; ?>

<div class="upload-grid">
  <form class="panel" method="post" enctype="multipart/form-data" id="profile-form">
    <h2>Your page</h2>
    <?= csrf_field() ?><input type="hidden" name="action" value="profile">
    <div class="profile-preview" style="--hero:url('<?= e(media_url($me['hero_image'], 'assets/img/demo-hero.jpg')) ?>')">
      <img src="<?= e(media_url($me['avatar'], 'assets/img/default-cover.svg')) ?>" alt="">
    </div>
    <label>Name<input type="text" name="name" id="profile-name" value="<?= e($me['name']) ?>" required></label>
    <label>Email (used to log in)<input type="email" name="email" id="profile-email" value="<?= e($me['email']) ?>" required></label>
    <label>Bio<textarea name="bio" rows="3" maxlength="500"><?= e($me['bio'] ?? '') ?></textarea></label>
    <div class="row2">
      <label class="drop small"><input type="file" name="avatar" accept="image/*"><img class="drop-preview" alt=""><span class="drop-text"><b>Profile photo</b><small>Square looks best</small></span></label>
      <label class="drop small"><input type="file" name="hero" accept="image/*"><img class="drop-preview" alt=""><span class="drop-text"><b>Banner image</b><small>Wide, e.g. 1600×900</small></span></label>
    </div>
    <button class="btn full" type="submit">Save profile</button>
  </form>

  <form class="panel" method="post" id="password-form">
    <h2>Password</h2>
    <?= csrf_field() ?><input type="hidden" name="action" value="password">
    <label>Current password<input type="password" name="current" autocomplete="current-password" required></label>
    <label>New password<input type="password" name="new" minlength="8" autocomplete="new-password" required></label>
    <label>Confirm new password<input type="password" name="confirm" minlength="8" autocomplete="new-password" required></label>
    <button class="btn full" type="submit">Change password</button>
    <p class="muted small">Signed in as <?= e($me['email']) ?> · member since <?= e(date('M Y', strtotime($me['created_at']))) ?></p>
  </form>
</div>
<?php require __DIR__ . '/includes/layout_bottom.php';
