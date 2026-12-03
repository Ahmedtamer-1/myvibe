<?php
require __DIR__ . '/includes/bootstrap.php';
if (current_user()) redirect('index.php');
if (!ALLOW_REGISTRATION) {
    flash('Registration is closed. This is a private site.', 'info');
    redirect('login.php');
}

$errors = [];
$name = $email = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name    = trim((string)($_POST['name'] ?? ''));
    $email   = trim((string)($_POST['email'] ?? ''));
    $pass    = (string)($_POST['password'] ?? '');
    $confirm = (string)($_POST['confirm'] ?? '');

    if (!csrf_check()) $errors[] = 'Your session expired. Please try again.';
    if ($name === '' || mb_strlen($name) > 80) $errors[] = 'Please enter your name.';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Please enter a valid email.';
    if (strlen($pass) < 8) $errors[] = 'Password must be at least 8 characters.';
    if ($pass !== $confirm) $errors[] = 'Passwords do not match.';

    if (!$errors) {
        $st = db()->prepare('SELECT 1 FROM users WHERE email = ?');
        $st->execute([$email]);
        if ($st->fetch()) $errors[] = 'An account with that email already exists.';
    }
    if (!$errors) {
        $st = db()->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
        $st->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
        session_regenerate_id(true);
        $_SESSION['uid'] = (int)db()->lastInsertId();
        flash('Account created. Welcome to ' . SITE_NAME . '!');
        redirect('index.php');
    }
    http_response_code(422);
}

$pageTitle = 'Create account';
$active = 'register';
require __DIR__ . '/includes/layout_top.php';
?>
<section class="auth">
  <div class="auth-card fade-up">
    <a class="brand big" href="<?= e(url('index.php')) ?>"><span class="brand-mark"><i></i><i></i><i></i><i></i></span><span class="brand-name"><?= e(SITE_NAME) ?></span></a>
    <h1>Create account</h1>
    <?php if ($errors): ?>
      <div class="flash flash-error" id="register-error" role="alert"><?php foreach ($errors as $er) echo '<div>' . e($er) . '</div>'; ?></div>
    <?php endif; ?>
    <form method="post" action="<?= e(url('register.php')) ?>" id="register-form" novalidate>
      <?= csrf_field() ?>
      <label>Name<input type="text" name="name" id="name" value="<?= e($name) ?>" required></label>
      <label>Email<input type="email" name="email" id="email" value="<?= e($email) ?>" required></label>
      <label>Password<input type="password" name="password" id="password" minlength="8" required></label>
      <label>Confirm password<input type="password" name="confirm" id="confirm" minlength="8" required></label>
      <button class="btn full" type="submit" id="register-submit">Create account</button>
    </form>
    <p class="muted center">Already have an account? <a href="<?= e(url('login.php')) ?>">Log in</a></p>
  </div>
</section>
<?php require __DIR__ . '/includes/layout_bottom.php';
