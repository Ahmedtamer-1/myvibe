-- MyVibe database schema + demo data
-- Import in Hostinger: hPanel → Databases → phpMyAdmin → select your DB → Import → this file.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS play_history;
DROP TABLE IF EXISTS likes;
DROP TABLE IF EXISTS playlist_songs;
DROP TABLE IF EXISTS playlists;
DROP TABLE IF EXISTS videos;
DROP TABLE IF EXISTS songs;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  bio           VARCHAR(500) NULL,
  avatar        VARCHAR(255) NULL,
  hero_image    VARCHAR(255) NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE songs (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(150) NOT NULL,
  artist      VARCHAR(150) NOT NULL,
  album       VARCHAR(150) NULL,
  genre       VARCHAR(40)  NOT NULL DEFAULT 'Other',
  duration    INT UNSIGNED NOT NULL DEFAULT 0,
  file_path   VARCHAR(255) NOT NULL,
  cover_path  VARCHAR(255) NULL,
  plays       INT UNSIGNED NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_songs_user (user_id),
  INDEX idx_songs_genre (user_id, genre),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE playlists (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  name        VARCHAR(120) NOT NULL,
  description VARCHAR(500) NULL,
  mood        VARCHAR(30)  NOT NULL DEFAULT 'crimson',
  reference   VARCHAR(20)  NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pl_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE playlist_songs (
  playlist_id INT UNSIGNED NOT NULL,
  song_id     INT UNSIGNED NOT NULL,
  position    INT UNSIGNED NOT NULL DEFAULT 0,
  added_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (playlist_id, song_id),
  FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id)     REFERENCES songs(id)     ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE likes (
  user_id  INT UNSIGNED NOT NULL,
  song_id  INT UNSIGNED NOT NULL,
  liked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, song_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE videos (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(150) NOT NULL,
  description VARCHAR(500) NULL,
  file_path   VARCHAR(255) NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_videos_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE play_history (
  id        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id   INT UNSIGNED NOT NULL,
  song_id   INT UNSIGNED NOT NULL,
  played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_hist_user (user_id, played_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------
-- Demo account (used by the Selenium and JMeter tests)
--   email:    test@myvibe.local
--   password: Test@1234
-- Change or delete it after testing.
-- ---------------------------------------------------------------
INSERT INTO users (id, name, email, password_hash, bio, avatar, hero_image) VALUES
(1, 'Ewan', 'test@myvibe.local', '$2y$10$6GjYp.Zjvul.0Tp5fUhwj.pW7QnyFuNkHy4DlJKP3KRre/XzRC0z6',
 'Late-night playlists, old vinyl and new ideas.', 'assets/img/demo-avatar.jpg', 'assets/img/demo-hero.jpg');

INSERT INTO songs (id, user_id, title, artist, album, genre, duration, file_path, cover_path, plays) VALUES
(1, 1, 'Midnight Drive',     'Nova Lane',        'City Lights',   'Electronic', 24, 'assets/demo/midnight-drive.mp3',  'assets/demo/cover-1.jpg', 42),
(2, 1, 'Velvet Smoke',       'The Blue Room',    'After Hours',   'Jazz',       24, 'assets/demo/velvet-smoke.mp3',    'assets/demo/cover-2.jpg', 31),
(3, 1, 'Rainy Window',       'Lofi Sami',        'Study Tapes',   'Lo-Fi',      24, 'assets/demo/rainy-window.mp3',    'assets/demo/cover-3.jpg', 57),
(4, 1, 'Desert Echo',        'Nour El Layl',     'Sahara',        'Arabic',     24, 'assets/demo/desert-echo.mp3',     'assets/demo/cover-4.jpg', 18),
(5, 1, 'Neon Heartbeat',     'Nova Lane',        'City Lights',   'Pop',        24, 'assets/demo/neon-heartbeat.mp3',  'assets/demo/cover-5.jpg', 66),
(6, 1, 'Concrete Kings',     'MC Atlas',         'Block Party',   'Hip-Hop',    24, 'assets/demo/concrete-kings.mp3',  'assets/demo/cover-6.jpg', 25),
(7, 1, 'Moonlight Sonata Re','Clara Keys',       'Night Studies', 'Classical',  24, 'assets/demo/moonlight-re.mp3',    'assets/demo/cover-7.jpg', 12),
(8, 1, 'Electric Avenue 99', 'The Static',       'Overdrive',     'Rock',       24, 'assets/demo/electric-avenue.mp3', 'assets/demo/cover-8.jpg', 39);

INSERT INTO playlists (id, user_id, name, description, mood, reference) VALUES
(1, 1, 'Late Night Mix', 'For the drive home.', 'crimson', 'PL-000001');

INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(1, 1, 1), (1, 2, 2), (1, 3, 3);

INSERT INTO likes (user_id, song_id) VALUES (1, 3), (1, 5);

INSERT INTO videos (id, user_id, title, description, file_path) VALUES
(1, 1, 'Studio Session', 'A little visualizer loop.', 'assets/demo/demo-video.mp4');

ALTER TABLE users AUTO_INCREMENT = 2;
ALTER TABLE songs AUTO_INCREMENT = 9;
ALTER TABLE playlists AUTO_INCREMENT = 2;
ALTER TABLE videos AUTO_INCREMENT = 2;
