<?php
// Small view helpers shared by several pages.

function user_playlists(int $uid): array
{
    $st = db()->prepare('SELECT p.id, p.name, p.mood, p.reference, COUNT(ps.song_id) AS song_count
                         FROM playlists p LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
                         WHERE p.user_id = ? GROUP BY p.id ORDER BY p.created_at DESC, p.id DESC');
    $st->execute([$uid]);
    return $st->fetchAll();
}

function liked_ids(int $uid): array
{
    $st = db()->prepare('SELECT song_id FROM likes WHERE user_id = ?');
    $st->execute([$uid]);
    return array_map('intval', array_column($st->fetchAll(), 'song_id'));
}

/**
 * One song row. $opts: playlists (array), liked (int[]), playlist_id (int|null), index (int)
 */
function render_song_row(array $s, array $opts = []): string
{
    $playlists  = $opts['playlists'] ?? [];
    $liked      = in_array((int)$s['id'], $opts['liked'] ?? [], true);
    $playlistId = $opts['playlist_id'] ?? null;
    $i          = $opts['index'] ?? 0;
    $cover      = media_url($s['cover_path'] ?? null);
    ob_start(); ?>
    <li class="song-row reveal" data-song-id="<?= (int)$s['id'] ?>"
        data-src="<?= e(url('stream.php?id=' . (int)$s['id'])) ?>"
        data-title="<?= e($s['title']) ?>" data-artist="<?= e($s['artist']) ?>"
        data-cover="<?= e($cover) ?>" data-genre="<?= e($s['genre']) ?>">
      <span class="song-idx"><span class="n"><?= $i ?></span>
        <button class="js-play mini-play" aria-label="Play <?= e($s['title']) ?>"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button>
      </span>
      <img class="song-cover" src="<?= e($cover) ?>" alt="" loading="lazy">
      <a class="song-main" href="<?= e(url('song.php?id=' . (int)$s['id'])) ?>">
        <strong class="song-title"><?= e($s['title']) ?></strong>
        <span class="song-artist"><?= e($s['artist']) ?></span>
      </a>
      <span class="song-album"><?= e($s['album'] ?? '') ?></span>
      <span class="chip song-genre"><?= e($s['genre']) ?></span>
      <button class="icon-btn js-like <?= $liked ? 'liked' : '' ?>" data-song-id="<?= (int)$s['id'] ?>" aria-pressed="<?= $liked ? 'true' : 'false' ?>" aria-label="Like">
        <svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg>
      </button>
      <span class="song-dur"><?= fmt_duration((int)$s['duration']) ?></span>
      <?php if ($playlistId): ?>
        <button class="icon-btn js-remove-from-playlist remove-btn" data-playlist-id="<?= (int)$playlistId ?>" data-song-id="<?= (int)$s['id'] ?>" aria-label="Remove from playlist" title="Remove from playlist">
          <svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>
        </button>
      <?php else: ?>
        <div class="add-wrap">
          <button class="icon-btn js-add-menu add-btn" aria-haspopup="true" aria-label="Add to playlist" title="Add to playlist"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
          <div class="add-menu" role="menu">
            <span class="add-menu-title">Add to playlist</span>
            <?php if (!$playlists): ?>
              <a class="add-menu-empty" href="<?= e(url('playlist_new.php')) ?>">Create a playlist first</a>
            <?php endif; ?>
            <?php foreach ($playlists as $p): ?>
              <button role="menuitem" class="js-add-to-playlist" data-playlist-id="<?= (int)$p['id'] ?>" data-song-id="<?= (int)$s['id'] ?>"><?= e($p['name']) ?></button>
            <?php endforeach; ?>
          </div>
        </div>
      <?php endif; ?>
    </li>
    <?php
    return ob_get_clean();
}

function mood_gradient(string $mood): string
{
    // Colours live in style.css (--mood-*) so each theme can tint them.
    return in_array($mood, MOODS, true) ? "var(--mood-$mood)" : 'var(--mood-crimson)';
}

const MOODS = ['crimson', 'ocean', 'forest', 'sunset', 'violet', 'mono'];
