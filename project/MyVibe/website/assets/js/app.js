/* ===========================================================
   MyVibe – front-end
   - persistent audio player (keeps playing while you browse)
   - smooth in-app navigation (fetch + swap <main>)
   - likes, add/remove playlist songs, uploads with progress
   - scroll / count-up animations
   =========================================================== */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const BASE = ($('meta[name="base-path"]') || {}).content || '';
  const csrf = () => ($('meta[name="csrf-token"]') || {}).content || '';
  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------------- toast ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------------- theme (light = beige & white, dark = monochrome black) ---------------- */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.js-theme-toggle')) return;
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.classList.add('theme-anim');
    html.setAttribute('data-theme', next);
    try { localStorage.setItem('mv-theme', next); } catch (err) { /* private mode */ }
    setTimeout(() => html.classList.remove('theme-anim'), 400);
  });

  /* ---------------- api ---------------- */
  async function api(path, data) {
    const body = new FormData();
    Object.entries(data || {}).forEach(([k, v]) => body.append(k, v));
    body.append('csrf', csrf());
    const res = await fetch(BASE + '/api/' + path, {
      method: 'POST', body, credentials: 'same-origin',
      headers: { 'X-CSRF-Token': csrf(), 'Accept': 'application/json' }
    });
    let json = {};
    try { json = await res.json(); } catch (e) { /* ignore */ }
    if (!res.ok || json.ok === false) throw new Error(json.error || ('Request failed (' + res.status + ')'));
    return json;
  }

  /* ---------------- player ---------------- */
  const audio = $('#audio');
  const playerEl = $('#player');
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem('mv:' + k)); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem('mv:' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  const Player = {
    queue: [], index: -1, shuffle: false, repeat: false, reported: null,

    get current() { return this.queue[this.index] || null; },

    playList(list, start) {
      if (!list.length) return;
      this.queue = list;
      this.index = Math.max(0, Math.min(start || 0, list.length - 1));
      this.load(true);
    },

    load(autoplay, startAt) {
      const s = this.current;
      if (!s || !audio) return;
      audio.src = s.src;
      if (startAt) audio.addEventListener('loadedmetadata', () => { audio.currentTime = startAt; }, { once: true });
      $('#player-title').textContent = s.title;
      $('#player-artist').textContent = s.artist;
      $('#player-cover').src = s.cover;
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist, artwork: [{ src: s.cover, sizes: '512x512' }] });
      }
      this.reported = null;
      if (autoplay) audio.play().catch(() => {});
      markPlaying();
      this.save();
    },

    toggle() {
      if (!this.current) {
        const first = $('#main [data-queue]');
        if (first) this.playList(collect(first), 0);
        return;
      }
      audio.paused ? audio.play().catch(() => {}) : audio.pause();
    },

    next(auto) {
      if (!this.queue.length) return;
      if (this.shuffle && this.queue.length > 1) {
        let n; do { n = Math.floor(Math.random() * this.queue.length); } while (n === this.index);
        this.index = n;
      } else if (this.index < this.queue.length - 1) {
        this.index++;
      } else if (this.repeat || !auto) {
        this.index = 0;
      } else {
        audio.pause();
        return;
      }
      this.load(true);
    },

    prev() {
      if (audio.currentTime > 3) { audio.currentTime = 0; return; }
      if (this.index > 0) { this.index--; this.load(true); }
      else { audio.currentTime = 0; }
    },

    save() {
      store.set('player', { queue: this.queue, index: this.index, time: audio ? audio.currentTime : 0, shuffle: this.shuffle, repeat: this.repeat });
    },

    restore() {
      const st = store.get('player');
      if (!st || !st.queue || !st.queue.length) return;
      this.queue = st.queue; this.index = st.index; this.shuffle = !!st.shuffle; this.repeat = !!st.repeat;
      $('#btn-shuffle').classList.toggle('on', this.shuffle);
      $('#btn-repeat').classList.toggle('on', this.repeat);
      this.load(false, st.time || 0);
    }
  };

  function collect(container) {
    return $$('[data-song-id][data-src]', container).map((el) => ({
      id: el.dataset.songId, src: el.dataset.src, title: el.dataset.title,
      artist: el.dataset.artist, cover: el.dataset.cover
    }));
  }

  function markPlaying() {
    const cur = Player.current;
    const playing = audio && !audio.paused;
    $$('[data-song-id].is-playing').forEach((el) => el.classList.remove('is-playing'));
    $$('.vinyl[data-vinyl-for]').forEach((v) => v.classList.toggle('spinning', !!(cur && playing && v.dataset.vinylFor === String(cur.id))));
    if (!cur) return;
    $$('.song-row[data-song-id="' + cur.id + '"], .song-card[data-song-id="' + cur.id + '"]').forEach((el) => el.classList.add('is-playing'));
  }

  function setFill(range) {
    const pct = ((range.value - range.min) / (range.max - range.min)) * 100;
    range.style.setProperty('--fill', pct + '%');
  }

  if (audio && playerEl) {
    const seek = $('#seek');
    const vol = $('#volume');
    let seeking = false;

    const savedVol = store.get('volume');
    vol.value = savedVol == null ? 80 : savedVol;
    audio.volume = vol.value / 100;
    setFill(vol);

    audio.addEventListener('play', () => { playerEl.dataset.state = 'playing'; markPlaying(); });
    audio.addEventListener('pause', () => { playerEl.dataset.state = 'paused'; markPlaying(); Player.save(); });
    audio.addEventListener('ended', () => Player.next(true));
    audio.addEventListener('loadedmetadata', () => { $('#time-total').textContent = fmt(audio.duration); });
    audio.addEventListener('timeupdate', () => {
      const d = audio.duration || 0;
      $('#time-current').textContent = fmt(audio.currentTime);
      if (!seeking && d) { seek.value = (audio.currentTime / d) * 1000; setFill(seek); }
      playerEl.style.setProperty('--progress', d ? (audio.currentTime / d * 100) + '%' : '0%');
      // count a play once 5 seconds have been listened
      const cur = Player.current;
      if (cur && audio.currentTime > 5 && Player.reported !== cur.id) {
        Player.reported = cur.id;
        api('play.php', { song_id: cur.id }).then((r) => {
          const el = $('#song-plays');
          if (el && $('.song-row.as-hero[data-song-id="' + cur.id + '"]')) el.textContent = r.plays;
        }).catch(() => {});
      }
    });
    setInterval(() => { if (!audio.paused) Player.save(); }, 4000);

    seek.addEventListener('input', () => { seeking = true; setFill(seek); $('#time-current').textContent = fmt((seek.value / 1000) * (audio.duration || 0)); });
    seek.addEventListener('change', () => { if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration; seeking = false; });
    vol.addEventListener('input', () => { audio.volume = vol.value / 100; setFill(vol); store.set('volume', +vol.value); });

    $('#btn-play').addEventListener('click', () => Player.toggle());
    $('#btn-next').addEventListener('click', () => Player.next(false));
    $('#btn-prev').addEventListener('click', () => Player.prev());
    $('#btn-shuffle').addEventListener('click', (e) => { Player.shuffle = !Player.shuffle; e.currentTarget.classList.toggle('on', Player.shuffle); toast(Player.shuffle ? 'Shuffle on' : 'Shuffle off'); Player.save(); });
    $('#btn-repeat').addEventListener('click', (e) => { Player.repeat = !Player.repeat; e.currentTarget.classList.toggle('on', Player.repeat); toast(Player.repeat ? 'Repeat on' : 'Repeat off'); Player.save(); });

    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('play', () => audio.play());
      navigator.mediaSession.setActionHandler('pause', () => audio.pause());
      navigator.mediaSession.setActionHandler('nexttrack', () => Player.next(false));
      navigator.mediaSession.setActionHandler('previoustrack', () => Player.prev());
    }

    document.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' || /input|textarea|select|button/i.test(e.target.tagName)) return;
      e.preventDefault();
      Player.toggle();
    });

    Player.restore();
  }

  /* ---------------- click actions ---------------- */
  document.addEventListener('click', async (e) => {
    const play = e.target.closest('.js-play');
    if (play) {
      e.preventDefault();
      const row = play.closest('[data-song-id]');
      const container = play.closest('[data-queue]') || row.parentElement;
      const list = collect(container);
      const idx = list.findIndex((s) => s.id === row.dataset.songId);
      if (Player.current && Player.current.id === row.dataset.songId) Player.toggle();
      else Player.playList(list, idx);
      return;
    }

    const playAll = e.target.closest('.js-play-all');
    if (playAll) {
      const container = playAll.closest('[data-queue]') || $('#main [data-queue]');
      Player.playList(collect(container), 0);
      return;
    }

    const like = e.target.closest('.js-like');
    if (like) {
      like.disabled = true;
      try {
        const r = await api('like.php', { song_id: like.dataset.songId });
        $$('.js-like[data-song-id="' + like.dataset.songId + '"]').forEach((b) => { b.classList.toggle('liked', r.liked); b.setAttribute('aria-pressed', r.liked); });
        toast(r.message);
      } catch (err) { toast(err.message); }
      like.disabled = false;
      return;
    }

    const menuBtn = e.target.closest('.js-add-menu');
    if (menuBtn) {
      const wrap = menuBtn.closest('.add-wrap');
      const wasOpen = wrap.classList.contains('open');
      $$('.add-wrap.open').forEach((w) => w.classList.remove('open'));
      if (!wasOpen) wrap.classList.add('open');
      return;
    }

    const addTo = e.target.closest('.js-add-to-playlist');
    if (addTo) {
      addTo.closest('.add-wrap').classList.remove('open');
      try {
        const r = await api('playlist_add.php', { playlist_id: addTo.dataset.playlistId, song_id: addTo.dataset.songId });
        toast(r.message);
      } catch (err) { toast(err.message); }
      return;
    }

    const remove = e.target.closest('.js-remove-from-playlist');
    if (remove) {
      remove.disabled = true;
      try {
        const r = await api('playlist_remove.php', { playlist_id: remove.dataset.playlistId, song_id: remove.dataset.songId });
        const row = remove.closest('.song-row');
        row.classList.add('removing');
        setTimeout(() => {
          row.remove();
          $$('#playlist-songs .song-row .n').forEach((n, i) => { n.textContent = i + 1; });
          if (!$('#playlist-songs .song-row')) {
            $('#playlist-empty') && $('#playlist-empty').classList.remove('hidden');
            $('#play-all') && ($('#play-all').disabled = true);
          }
        }, 340);
        $('#playlist-count') && ($('#playlist-count').textContent = r.count);
        $('#playlist-duration') && ($('#playlist-duration').textContent = r.duration);
        toast(r.message);
      } catch (err) { toast(err.message); remove.disabled = false; }
      return;
    }

    if (!e.target.closest('.add-wrap')) $$('.add-wrap.open').forEach((w) => w.classList.remove('open'));
  });

  /* ---------------- smooth navigation ---------------- */
  const appMode = !!playerEl;   // only when logged in (player present)

  function sameApp(url) {
    if (url.origin !== location.origin) return false;
    if (!url.pathname.startsWith(BASE + '/')) return false;
    if (/\/(stream\.php|api\/|uploads\/|assets\/)/.test(url.pathname)) return false;
    return /\.php$|\/$/.test(url.pathname);
  }

  async function swapTo(res, push) {
    const finalUrl = res.url;
    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const newMain = doc.querySelector('#main');
    // left the app (e.g. logged out) → do a full load
    if (!newMain || !doc.body.classList.contains('has-app')) { location.href = finalUrl; return; }
    const main = $('#main');
    main.innerHTML = newMain.innerHTML;
    main.dataset.page = newMain.dataset.page || '';
    document.title = doc.title;
    const meta = doc.querySelector('meta[name="csrf-token"]');
    if (meta) $('meta[name="csrf-token"]').content = meta.content;
    $$('.nav a[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === main.dataset.page));
    const userName = doc.querySelector('#current-user-name');
    if (userName && $('#current-user-name')) $('#current-user-name').textContent = userName.textContent;
    if (push) history.pushState({}, '', finalUrl);
    else history.replaceState({}, '', finalUrl);
    main.classList.remove('leaving');
    main.classList.remove('entering'); void main.offsetWidth; main.classList.add('entering');
    if (!location.hash) window.scrollTo({ top: 0 });
    initPage(main);
  }

  async function navigate(url, opts = {}) {
    const main = $('#main');
    main.classList.add('leaving');
    try {
      const res = await fetch(url, { credentials: 'same-origin', headers: { 'X-Requested-With': 'fetch' }, ...opts.fetch });
      await swapTo(res, opts.push !== false);
    } catch (err) {
      location.href = url;
    }
  }

  if (appMode) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target || a.hasAttribute('download') || a.dataset.full !== undefined) return;
      const url = new URL(a.href, location.href);
      if (!sameApp(url)) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      e.preventDefault();
      navigate(url.href);
    });

    document.addEventListener('submit', (e) => {
      const form = e.target;
      if (e.defaultPrevented || form.dataset.full !== undefined) return;
      const url = new URL(form.getAttribute('action') || location.href, location.href);
      if (!sameApp(url)) return;
      e.preventDefault();
      const method = (form.getAttribute('method') || 'get').toUpperCase();
      const data = new FormData(form);
      if (e.submitter && e.submitter.name) data.append(e.submitter.name, e.submitter.value);

      if (method === 'GET') {
        url.search = new URLSearchParams(data).toString();
        navigate(url.href);
        return;
      }
      if (form.enctype === 'multipart/form-data') { uploadWithProgress(form, url.href, data); return; }
      navigate(url.href, { fetch: { method: 'POST', body: data } });
    });

    window.addEventListener('popstate', () => navigate(location.href, { push: false }));
  }

  function uploadWithProgress(form, action, data) {
    const bar = $('.progress', form);
    const btn = $('button[type=submit]', form);
    if (bar) { bar.hidden = false; $('span', bar).style.width = '0%'; }
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Uploading…'; }
    const xhr = new XMLHttpRequest();
    xhr.open('POST', action);
    xhr.setRequestHeader('X-Requested-With', 'fetch');
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && bar) {
        const pct = Math.round(ev.loaded / ev.total * 100);
        $('span', bar).style.width = pct + '%';
        if (btn) btn.textContent = 'Uploading… ' + pct + '%';
      }
    };
    xhr.onload = () => {
      const res = { url: xhr.responseURL || location.href, text: async () => xhr.responseText };
      swapTo(res, true).catch(() => { location.href = res.url; });
    };
    xhr.onerror = () => { toast('Upload failed. Check your connection.'); if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; } };
    xhr.send(data);
  }
  /* ---------------- per-page setup ---------------- */
  let observer;
  function initPage(root) {
    root = root || document;

    // reveal on scroll
    if ('IntersectionObserver' in window) {
      observer = observer || new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); observer.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -40px 0px' });
      $$('.reveal:not(.in)', root).forEach((el, i) => { el.style.transitionDelay = Math.min(i * 40, 400) + 'ms'; observer.observe(el); });
    } else {
      $$('.reveal', root).forEach((el) => el.classList.add('in'));
    }

    // count-up numbers
    $$('.count[data-to]', root).forEach((el) => {
      const to = +el.dataset.to; const t0 = performance.now(); const dur = 900;
      const step = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });

    // file inputs: show name + preview, read audio duration, guess title
    $$('.drop input[type=file]', root).forEach((input) => {
      input.addEventListener('change', () => {
        const f = input.files[0];
        const drop = input.closest('.drop');
        if (!f) return;
        drop.classList.add('has-file');
        const b = $('.drop-text b', drop); if (b) b.textContent = f.name;
        const prev = $('.drop-preview', drop);
        if (prev && f.type.startsWith('image/')) prev.src = URL.createObjectURL(f);
        if (input.id === 'audio-file') {
          const a = new Audio(); a.preload = 'metadata'; a.src = URL.createObjectURL(f);
          a.addEventListener('loadedmetadata', () => { $('#duration').value = Math.round(a.duration || 0); });
          const t = $('#song-title-input');
          if (t && !t.value) t.value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        }
      });
      const drop = input.closest('.drop');
      ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.add('dragging')));
      ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('dragging')));
    });

    // playlist song picker counter
    const pick = $('#pick-list', root);
    if (pick) pick.addEventListener('change', () => { $('#picked-count').textContent = $$('.pick-song:checked', pick).length; });

    // auto-submit filters when the dropdowns change
    $$('#genre-filter, #sort-select', root).forEach((sel) => sel.addEventListener('change', () => sel.form.requestSubmit ? sel.form.requestSubmit() : sel.form.submit()));

    // only one inline video playing at a time
    $$('video', root).forEach((v) => v.addEventListener('play', () => { if (audio && !audio.paused) audio.pause(); }));

    markPlaying();
  }

  initPage(document);
  window.MyVibe = { Player, toast };
})();
