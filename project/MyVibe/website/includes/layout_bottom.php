<?php $me = current_user(); ?>
  </main>
<?php if ($me): ?>
</div>

<!-- Persistent player (keeps playing while you browse) -->
<footer class="player" id="player" data-state="idle">
  <div class="player-track">
    <img id="player-cover" src="<?= e(url('assets/img/default-cover.svg')) ?>" alt="">
    <div class="player-meta">
      <strong id="player-title">Nothing playing</strong>
      <span id="player-artist">Pick a song to start</span>
    </div>
    <div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  </div>
  <div class="player-center">
    <div class="player-controls">
      <button class="icon-btn" id="btn-shuffle" title="Shuffle" aria-label="Shuffle"><svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg></button>
      <button class="icon-btn" id="btn-prev" title="Previous" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M19 20 9 12l10-8zM5 4v16"/></svg></button>
      <button class="play-btn" id="btn-play" title="Play" aria-label="Play">
        <svg class="i-play" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>
        <svg class="i-pause" viewBox="0 0 24 24"><path d="M7 4h4v16H7zM14 4h4v16h-4z"/></svg>
      </button>
      <button class="icon-btn" id="btn-next" title="Next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M5 4l10 8-10 8zM19 4v16"/></svg></button>
      <button class="icon-btn" id="btn-repeat" title="Repeat" aria-label="Repeat"><svg viewBox="0 0 24 24"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></svg></button>
    </div>
    <div class="player-seek">
      <span id="time-current">0:00</span>
      <input type="range" id="seek" min="0" max="1000" value="0" aria-label="Seek">
      <span id="time-total">0:00</span>
    </div>
  </div>
  <div class="player-right">
    <svg viewBox="0 0 24 24" class="vol-icon"><path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>
    <input type="range" id="volume" min="0" max="100" value="80" aria-label="Volume">
  </div>
  <audio id="audio" preload="metadata"></audio>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<?php endif; ?>
<script src="<?= e(url('assets/js/app.js')) ?>?v=2"></script>
</body>
</html>
