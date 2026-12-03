<?php
require __DIR__ . '/includes/bootstrap.php';
$me  = require_login();
$uid = (int)$me['id'];
$errors = [];
$form = ['title' => '', 'artist' => '', 'album' => '', 'genre' => 'Other'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // When the upload exceeds post_max_size PHP drops the whole body.
    if (empty($_POST) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
        $errors[] = 'The file is larger than the server allows. Raise upload_max_filesize / post_max_size in hPanel.';
    } elseif (!csrf_check()) {
        $errors[] = 'Session expired, please try again.';
    } else {
        $action = $_POST['action'] ?? '';
        try {
            if ($action === 'song') {
                $form = [
                    'title'  => trim((string)($_POST['title'] ?? '')),
                    'artist' => trim((string)($_POST['artist'] ?? '')),
                    'album'  => trim((string)($_POST['album'] ?? '')),
                    'genre'  => in_array($_POST['genre'] ?? '', GENRES, true) ? $_POST['genre'] : 'Other',
                ];
                if ($form['title'] === '')  throw new RuntimeException('Title is required.');
                if ($form['artist'] === '') throw new RuntimeException('Artist is required.');
                if (empty($_FILES['audio']['name'])) throw new RuntimeException('Please choose an audio file.');
                $audio = save_upload($_FILES['audio'], 'audio', MAX_AUDIO_MB);
                $cover = null;
                if (!empty($_FILES['cover']['name'])) {
                    try { $cover = save_upload($_FILES['cover'], 'cover', MAX_IMAGE_MB); }
                    catch (RuntimeException $ex) { @unlink(__DIR__ . '/' . $audio); throw $ex; }
                }
                $dur = max(0, min(36000, (int)($_POST['duration'] ?? 0)));
                db()->prepare('INSERT INTO songs (user_id, title, artist, album, genre, duration, file_path, cover_path) VALUES (?,?,?,?,?,?,?,?)')
                    ->execute([$uid, $form['title'], $form['artist'], $form['album'] ?: null, $form['genre'], $dur, $audio, $cover]);
                $newId = (int)db()->lastInsertId();
                flash('“' . $form['title'] . '” was added to your library.');
                redirect('song.php?id=' . $newId);
            } elseif ($action === 'video') {
                $title = trim((string)($_POST['vtitle'] ?? ''));
                if ($title === '') throw new RuntimeException('Video title is required.');
                if (empty($_FILES['video']['name'])) throw new RuntimeException('Please choose a video file.');
                $path = save_upload($_FILES['video'], 'video', MAX_VIDEO_MB);
                db()->prepare('INSERT INTO videos (user_id, title, description, file_path) VALUES (?,?,?,?)')
                    ->execute([$uid, $title, trim((string)($_POST['vdescription'] ?? '')) ?: null, $path]);
                flash('Video uploaded.');
                redirect('videos.php');
            } else {
                throw new RuntimeException('Unknown action.');
            }
        } catch (RuntimeException $ex) {
            $errors[] = $ex->getMessage();
        }
    }
    http_response_code(422);
}

$pageTitle = 'Upload';
$active = 'upload';
require __DIR__ . '/includes/layout_top.php';
?>
<header class="page-head"><div><span class="eyebrow">Add to your space</span><h1 class="display">Upload</h1></div></header>
<?php if ($errors): ?><div class="flash flash-error" id="upload-error" role="alert"><?php foreach ($errors as $er) echo '<div>' . e($er) . '</div>'; ?></div><?php endif; ?>

<div class="upload-grid">
  <form class="panel" method="post" enctype="multipart/form-data" action="<?= e(url('upload.php')) ?>" id="song-upload-form">
    <h2>Song</h2>
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="song">
    <input type="hidden" name="duration" id="duration" value="0">
    <label class="drop" id="audio-drop">
      <input type="file" name="audio" id="audio-file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac" required>
      <span class="drop-text"><b>Choose an audio file</b><small>MP3, M4A, WAV, OGG, FLAC · up to <?= MAX_AUDIO_MB ?> MB</small></span>
    </label>
    <label>Title<input type="text" name="title" id="song-title-input" value="<?= e($form['title']) ?>" required></label>
    <label>Artist<input type="text" name="artist" id="song-artist-input" value="<?= e($form['artist']) ?>" required></label>
    <div class="row2">
      <label>Album<input type="text" name="album" value="<?= e($form['album']) ?>"></label>
      <label>Genre<select name="genre" id="song-genre-input"><?php foreach (GENRES as $g): ?><option <?= $g === $form['genre'] ? 'selected' : '' ?>><?= e($g) ?></option><?php endforeach; ?></select></label>
    </div>
    <label class="drop small" id="cover-drop">
      <input type="file" name="cover" id="cover-file" accept="image/jpeg,image/png,image/webp">
      <img class="drop-preview" alt="">
      <span class="drop-text"><b>Cover image (optional)</b><small>JPG, PNG, WEBP · up to <?= MAX_IMAGE_MB ?> MB</small></span>
    </label>
    <div class="progress" hidden><span></span></div>
    <button class="btn full" type="submit" id="song-upload-submit">Upload song</button>
  </form>

  <form class="panel" method="post" enctype="multipart/form-data" action="<?= e(url('upload.php')) ?>" id="video">
    <h2>Video</h2>
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="video">
    <label class="drop">
      <input type="file" name="video" id="video-file" accept="video/mp4,video/webm,video/quicktime" required>
      <span class="drop-text"><b>Choose a video</b><small>MP4, WEBM, MOV · up to <?= MAX_VIDEO_MB ?> MB</small></span>
    </label>
    <label>Title<input type="text" name="vtitle" id="video-title-input" required></label>
    <label>Description<textarea name="vdescription" rows="3"></textarea></label>
    <div class="progress" hidden><span></span></div>
    <button class="btn full" type="submit" id="video-upload-submit">Upload video</button>
  </form>
</div>
<?php require __DIR__ . '/includes/layout_bottom.php';
