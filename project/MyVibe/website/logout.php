<?php
require __DIR__ . '/includes/bootstrap.php';
// Logout must be a POST with a valid token (prevents logout-by-link attacks).
if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_check()) {
    // wipe everything and move to a brand-new session id
    $_SESSION = [];
    session_regenerate_id(true);
    flash('You have been logged out.', 'info');
}
redirect('login.php');
