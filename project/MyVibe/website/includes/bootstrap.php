<?php
// Shared bootstrap: config, session, database, security helpers.
require_once __DIR__ . '/../config.php';

if (DEBUG) {
    ini_set('display_errors', '1');
    error_reporting(E_ALL);
} else {
    ini_set('display_errors', '0');
}

date_default_timezone_set('Africa/Cairo');

if (session_status() === PHP_SESSION_NONE) {
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_name('MYVIBESESS');
    session_start();
}

/* ---------- paths & urls ---------- */
function base_path(): string
{
    static $base = null;
    if ($base !== null) return $base;
    if (BASE_PATH_OVERRIDE !== '') return $base = rtrim(BASE_PATH_OVERRIDE, '/');
    $appRoot = str_replace('\\', '/', realpath(__DIR__ . '/..'));
    $docRoot = str_replace('\\', '/', realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: '');
    if ($docRoot !== '' && strpos($appRoot, $docRoot) === 0) {
        $base = rtrim(substr($appRoot, strlen($docRoot)), '/');
    } else {
        $base = '';
    }
    return $base;
}

function url(string $path = ''): string
{
    return base_path() . '/' . ltrim($path, '/');
}

function redirect(string $path): void
{
    header('Location: ' . url($path));
    exit;
}

function e($value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

/* ---------- database ---------- */
function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $ex) {
            http_response_code(500);
            echo '<h1>Database connection failed</h1><p>Check the DB_* values in config.php.</p>';
            if (DEBUG) echo '<pre>' . e($ex->getMessage()) . '</pre>';
            exit;
        }
    }
    return $pdo;
}

/* ---------- csrf ---------- */
function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}

function csrf_check(): bool
{
    $sent = $_POST['csrf'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    return is_string($sent) && hash_equals(csrf_token(), $sent);
}

/* ---------- auth ---------- */
function current_user(): ?array
{
    static $user = false;
    if ($user !== false) return $user;
    if (empty($_SESSION['uid'])) return $user = null;
    $st = db()->prepare('SELECT id, name, email, bio, avatar, hero_image, created_at FROM users WHERE id = ?');
    $st->execute([$_SESSION['uid']]);
    return $user = ($st->fetch() ?: null);
}

function require_login(): array
{
    $u = current_user();
    if (!$u) {
        $_SESSION['after_login'] = $_SERVER['REQUEST_URI'] ?? '';
        flash('Please log in to continue.', 'info');
        redirect('login.php');
    }
    return $u;
}

/* ---------- flash messages ---------- */
function flash(string $msg, string $type = 'success'): void
{
    $_SESSION['flash'][] = ['msg' => $msg, 'type' => $type];
}

function take_flashes(): array
{
    $f = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $f;
}

/* ---------- json ---------- */
function json_out($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function api_require_login(): array
{
    $u = current_user();
    if (!$u) json_out(['ok' => false, 'error' => 'Not logged in'], 401);
    return $u;
}

function api_require_post_csrf(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(['ok' => false, 'error' => 'POST required'], 405);
    if (!csrf_check()) json_out(['ok' => false, 'error' => 'Invalid CSRF token'], 419);
}

/* ---------- misc helpers ---------- */
function fmt_duration(?int $sec): string
{
    $sec = (int)$sec;
    return sprintf('%d:%02d', intdiv($sec, 60), $sec % 60);
}

function media_url(?string $path, string $fallback = 'assets/img/default-cover.svg'): string
{
    return url($path ?: $fallback);
}

const GENRES = ['Pop', 'Rock', 'Hip-Hop', 'Jazz', 'Lo-Fi', 'Electronic', 'Arabic', 'Classical', 'R&B', 'Other'];

/**
 * Save an uploaded file safely. Returns relative path (uploads/...) or throws.
 */
function save_upload(array $file, string $kind, int $maxMb): string
{
    $map = [
        'audio' => ['dir' => 'uploads/audio',  'types' => ['audio/mpeg' => 'mp3', 'audio/mp3' => 'mp3', 'audio/wav' => 'wav', 'audio/x-wav' => 'wav', 'audio/ogg' => 'ogg', 'audio/mp4' => 'm4a', 'audio/x-m4a' => 'm4a', 'audio/aac' => 'aac', 'audio/flac' => 'flac', 'audio/x-flac' => 'flac']],
        'video' => ['dir' => 'uploads/videos', 'types' => ['video/mp4' => 'mp4', 'video/webm' => 'webm', 'video/quicktime' => 'mov']],
        'image' => ['dir' => 'uploads/images', 'types' => ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif']],
        'cover' => ['dir' => 'uploads/covers', 'types' => ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp']],
    ];
    if (!isset($map[$kind])) throw new RuntimeException('Unknown upload type.');
    if (!isset($file['error']) || is_array($file['error'])) throw new RuntimeException('Invalid upload.');
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) throw new RuntimeException('File is too large.');
    if ($file['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('Upload failed (code ' . $file['error'] . ').');
    if ($file['size'] > $maxMb * 1024 * 1024) throw new RuntimeException("File is larger than {$maxMb} MB.");

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime  = $finfo->file($file['tmp_name']) ?: '';
    // Some MP3s are detected as application/octet-stream; trust extension for audio in that case.
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $allowed = $map[$kind]['types'];
    if (isset($allowed[$mime])) {
        $ext = $allowed[$mime];
    } elseif ($kind === 'audio' && $mime === 'application/octet-stream' && in_array($ext, ['mp3', 'm4a', 'aac', 'flac', 'ogg', 'wav'], true)) {
        // accepted
    } else {
        throw new RuntimeException('That file type is not allowed.');
    }

    $name = bin2hex(random_bytes(12)) . '.' . $ext;
    $rel  = $map[$kind]['dir'] . '/' . $name;
    $abs  = __DIR__ . '/../' . $rel;
    if (!move_uploaded_file($file['tmp_name'], $abs)) throw new RuntimeException('Could not store the file.');
    @chmod($abs, 0644);
    return $rel;
}
require_once __DIR__ . '/ui.php';
