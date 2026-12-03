<?php
require __DIR__ . '/includes/bootstrap.php';
if (current_user()) redirect('index.php');

$error = '';
$email = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim((string)($_POST['email'] ?? ''));
    $pass  = (string)($_POST['password'] ?? '');
    if (!csrf_check()) {
        $error = 'Your session expired. Please try again.';
    } elseif ($email === '' || $pass === '') {
        $error = 'Email and password are required.';
    } else {
        $st = db()->prepare('SELECT id, password_hash FROM users WHERE email = ?');
        $st->execute([$email]);
        $u = $st->fetch();
        if ($u && password_verify($pass, $u['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['uid'] = (int)$u['id'];
            $next = $_SESSION['after_login'] ?? '';
            unset($_SESSION['after_login']);
            flash('Welcome back!');
            if ($next && strpos($next, '//') === false && strpos($next, base_path() . '/') === 0) {
                header('Location: ' . $next);
                exit;
            }
            redirect('index.php');
        }
        $error = 'Invalid email or password.';
    }
    if ($error) http_response_code(401);
}

$pageTitle = 'Log in';
$active = 'login';
require __DIR__ . '/includes/layout_top.php';
?>
<section class="auth">
  <div class="auth-card fade-up">
    <a class="brand big" href="<?= e(url('index.php')) ?>"><span class="brand-mark"><i></i><i></i><i></i><i></i></span><span class="brand-name"><?= e(SITE_NAME) ?></span></a>
    <h1>Log in</h1>
    <p class="muted">Welcome back to your space.</p>
    <?php if ($error): ?><div class="flash flash-error" id="login-error" role="alert"><?= e($error) ?></div><?php endif; ?>
    <form method="post" action="<?= e(url('login.php')) ?>" id="login-form" novalidate>
      <?= csrf_field() ?>
      <label>Email<input type="email" name="email" id="email" value="<?= e($email) ?>" autocomplete="email" required></label>
      <label>Password<input type="password" name="password" id="password" autocomplete="current-password" required></label>
      <button class="btn full" type="submit" id="login-submit">Log in</button>
    </form>
    <?php if (ALLOW_REGISTRATION): ?>
      <p class="muted center">New here? <a href="<?= e(url('register.php')) ?>" id="link-register">Create an account</a></p>
    <?php endif; ?>
  </div>
</section>
<?php require __DIR__ . '/includes/layout_bottom.php';
