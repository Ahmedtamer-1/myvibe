# MyVibe – Personal Music Website + Automated Testing

A private, Spotify-style website for one person: upload your songs, photos and videos, build playlists and play them with a player that keeps going while you browse. It runs on **PHP + MySQL**, so it can be hosted on **Hostinger** shared hosting with no extra setup.

The project also contains two test suites:

* **Selenium WebDriver + Java + TestNG** – 5 scenarios × 5 test cases (login, search & filter, add/remove, checkout flow, confirmation), Page Object Model, HTML + XML reports.
* **Apache JMeter** – 5 scenarios × 5 test cases for **load** and **stress** testing, with HTML dashboards.

Every test case is listed in [`docs/TEST_CASES.md`](docs/TEST_CASES.md).

![Home](docs/screenshots/home.png)

---

## 1. What's in the folder

```
myvibe/
├── website/                 ← upload the CONTENTS of this folder to Hostinger (public_html)
│   ├── config.php           ← database login, site name, registration on/off
│   ├── database.sql         ← tables + demo data (import in phpMyAdmin)
│   ├── index.php            ← landing page (guests) / home dashboard (logged in)
│   ├── login.php  register.php  logout.php
│   ├── library.php          ← all songs, search, genre filter, sort
│   ├── song.php             ← song page with spinning vinyl
│   ├── playlists.php  playlist.php
│   ├── playlist_new.php → playlist_review.php → playlist_saved.php   (create flow)
│   ├── liked.php  videos.php  upload.php  profile.php
│   ├── stream.php           ← streams audio/video (login required, supports seeking)
│   ├── api/                 ← JSON endpoints (add/remove, like, play count, search, health)
│   ├── includes/            ← shared PHP (database, security, layout)
│   ├── assets/              ← CSS, JavaScript, images, demo songs
│   └── uploads/             ← your uploaded files go here
├── selenium-tests/          ← Maven project (Java 17, Selenium 4, TestNG)
│   ├── pom.xml  testng.xml
│   └── src/test/java/com/myvibe/
│       ├── pages/           ← Page Object Model classes
│       ├── tests/           ← 5 test classes = 5 scenarios
│       └── utils/           ← DriverManager (WebDriver manager), waits, config, reports
├── jmeter/
│   ├── MyVibe_Load_Stress.jmx   ← the JMeter test plan
│   ├── target.properties        ← which site to test
│   ├── load.properties  stress.properties
│   ├── run-load.(sh|bat)  run-stress.(sh|bat)
│   └── users.csv
└── docs/
    ├── TEST_CASES.md
    ├── evidence/            ← before/after screenshots of every bug (BUG-01 … BUG-07)
    ├── sample-selenium-report.html
    └── screenshots/
```

## 2. Website features

* **Accounts** – register, log in, log out, change name / email / password / photo / banner. Passwords are hashed; all forms have CSRF protection.
* **Private by design** – each account only sees its own media. Turn off sign-ups with `ALLOW_REGISTRATION = false` in `config.php`, and the site stays yours only. Audio and video can only be played while logged in.
* **Music** – upload MP3/M4A/WAV/OGG/FLAC with cover art; library with search, genre filter and sort; likes; play counts.
* **Player** – bottom player bar with play/pause, next/previous, shuffle, repeat, seek, volume, keyboard space bar and phone lock-screen controls. It **keeps playing while you move between pages**.
* **Playlists** – a 3-step create flow (details → review → saved with reference number), add/remove songs from any song row, play all.
* **Images & video** – profile photo, banner image on the home page, video gallery with uploads.
* **Animations** – spinning vinyl and tonearm, animated equaliser bars, floating background colours, slow zoom on images, rotating avatar ring, cards that rise on hover, rows that fade in as you scroll, count-up numbers, animated check mark on save, smooth page transitions. Animations turn off for people who choose reduced motion in their system settings.
* **Light and dark mode** – light mode is beige and white; dark mode is monochrome black (greys only, album art shown in black and white). The *Theme* button in the sidebar (or top-right corner when logged out) switches between them and remembers your choice; the first visit follows your device's setting.
* **Responsive** – works on phone, tablet and desktop, including short laptop screens.

## 3. Put it online on Hostinger

You need a Hostinger plan with a website (any Web/Cloud hosting plan works: PHP + MySQL are included).

1. **Create the database**
   hPanel → *Websites* → *Manage* → *Databases* → *MySQL Databases*. Enter a database name, user and password → *Create*.
   Write down the three values Hostinger shows, e.g. `u123456789_myvibe`, `u123456789_ewan`, and your password.
2. **Import the tables**
   On the same page click *Enter phpMyAdmin* next to the new database → *Import* → choose `website/database.sql` → *Import*.
3. **Upload the files**
   hPanel → *Files* → *File Manager* → open `public_html` (delete the default `default.php`/`index.html` if present).
   Zip the **contents** of the `website/` folder on your computer, upload the zip, right-click → *Extract*. `index.php` must sit directly inside `public_html`.
4. **Connect the database** – in File Manager edit `config.php`:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'u123456789_myvibe');
   define('DB_USER', 'u123456789_ewan');
   define('DB_PASS', 'your-database-password');
   ```
5. **PHP settings** – hPanel → *Advanced* → *PHP Configuration*: choose PHP **8.1 or newer**; under *PHP options* raise `upload_max_filesize` and `post_max_size` as high as your plan allows (the included `.user.ini` asks for 200 MB).
6. **HTTPS** – hPanel → *Security* → *SSL*: install the free certificate. `.htaccess` then forces https automatically.
7. **Make it yours**
   Open your domain → log in with **test@myvibe.local / Test@1234** → *Profile*: change name, email, password, photo and banner. Upload your own songs and videos and delete the demo ones whenever you like.
   Finally set `define('ALLOW_REGISTRATION', false);` in `config.php` so nobody else can sign up.

> Run the Selenium and JMeter tests **before** step 7 changes the demo login, or update the login in `selenium-tests/src/test/resources/config.properties` and `jmeter/users.csv`.

## 4. Run the site on your own computer (optional)

**Windows / macOS – XAMPP**
1. Install XAMPP, start *Apache* and *MySQL*.
2. Copy the `website` folder to `C:\xampp\htdocs\myvibe` (macOS: `/Applications/XAMPP/htdocs/myvibe`).
3. Open `http://localhost/phpmyadmin` → *New* → database `myvibe` → *Import* `database.sql`.
4. In `config.php` set `DB_USER` to `root` and `DB_PASS` to `''`.
5. Open `http://localhost/myvibe`.

**Any OS with PHP 8.1+ and MySQL/MariaDB**
```bash
mysql -u root -p -e "CREATE DATABASE myvibe CHARACTER SET utf8mb4"
mysql -u root -p myvibe < website/database.sql
PHP_CLI_SERVER_WORKERS=8 php -S localhost:8080 -t website
```
Then open `http://localhost:8080`.

## 5. Selenium + Java tests

**Requirements:** Java 17+, Maven 3.8+, Google Chrome (Firefox or Edge also work). No driver download is needed: Selenium Manager fetches the right driver automatically.

**Structure (Page Object Model)**

| Folder | Contents |
|---|---|
| `pages/` | `BasePage`, `LoginPage`, `HomePage`, `LibraryPage`, `PlaylistsPage`, `PlaylistPage`, `NewPlaylistPage`, `ReviewPlaylistPage`, `ConfirmationPage`, `PlayerBar` |
| `tests/` | `BaseTest` (setup/teardown), `LoginTests`, `SearchFilterTests`, `PlaylistCartTests`, `CheckoutFlowTests`, `ConfirmationTests` |
| `utils/` | `DriverManager` (WebDriver manager), `ConfigReader`, `WaitUtils` (explicit waits), `ScreenshotUtil`, `TestData`, `TestListener` (logging + screenshots), `HtmlReportWriter` |

* **Setup / teardown:** `BaseTest` opens a new browser before every test (`@BeforeMethod`) and closes it after (`@AfterMethod`).
* **Waits:** a short implicit wait is set in `DriverManager`; explicit `WebDriverWait`s are used for every page change, toast message and player state.
* **Assertions:** every test checks its result with TestNG `Assert` (most tests check several things).
* **Logging & reporting:** `TestListener` logs each test, takes a screenshot when one fails and writes the HTML report.

**Run**
```bash
cd selenium-tests
mvn test -DbaseUrl=http://localhost:8080                       # local, browser visible
mvn test -DbaseUrl=https://yourdomain.com -Dheadless=true       # live site, no window
mvn test -Dbrowser=firefox                                      # another browser
mvn test -Dtest=LoginTests                                      # a single scenario
```
Or in IntelliJ / Eclipse: right-click `testng.xml` → *Run*.

**Reports**
* HTML: `selenium-tests/target/test-report/MyVibe-Test-Report.html` (screenshots of failures in `screenshots/`)
* XML: `selenium-tests/target/surefire-reports/testng-results.xml` and `TEST-*.xml`
* TestNG's own HTML: `selenium-tests/target/surefire-reports/index.html`

`docs/sample-selenium-report.html` is a report from a run of all 25 tests against the site (25 passed).

## 6. JMeter load & stress tests

**Requirements:** Java 8+ and Apache JMeter 5.6 or newer (download the binary zip from jmeter.apache.org, unzip, use `bin/jmeter` or `bin\jmeter.bat`).

1. Edit `jmeter/target.properties` – for Hostinger:
   ```properties
   protocol=https
   host=yourdomain.com
   port=443
   base_path=
   ```
2. **Look at it in the GUI first** (optional): open `MyVibe_Load_Stress.jmx` in JMeter. You'll see a *Pre-check* group plus 5 thread groups (the scenarios), each with 5 `TC…` requests and their assertions. Enable *View Results Tree* and run with 1 user to watch requests.
3. **Load test** (normal traffic, 100 users for 5 minutes):
   ```bash
   cd jmeter
   ./run-load.sh            # Windows: run-load.bat
   ```
4. **Stress test** (125 → 1000 users in 5 steps, one report per step):
   ```bash
   ./run-stress.sh          # Windows: run-stress.bat
   STEPS="10 20 40" ./run-stress.sh   # custom steps
   ```
5. Open `jmeter/results/…/html-report/index.html`. The dashboard shows APDEX, response times over time, throughput, percentiles and errors per test case.

Any setting can be changed on the command line, e.g. `-Jthreads=30 -Jduration=600 -Jsla_ms=1500`.

**Reading the results**
* *Load test passes* when the error rate is 0 % and the 95th percentile of every `TC` is below the SLA (2 s).
* *Stress test:* find the first step where errors rise above ~1 % or the 95th percentile goes over 5 s. That user count is your site's breaking point. Typical failures on shared hosting are HTTP 503/508 (too many processes at once) and timeouts.

**Before stressing the live site**
* Shared hosting limits how many PHP processes run at once, so the stress test *will* make the site slow or briefly unavailable. That's the point, but run it at a quiet time, keep steps short, and stop with `Ctrl+C` if needed.
* Hostinger's firewall may block your IP during a large stress test. If that happens, run the stress test against a local copy (section 4) and keep only the load test for the live site.
* Only test a site you own.

**Clean up test data** afterwards (phpMyAdmin → SQL):
```sql
DELETE FROM playlists WHERE name LIKE 'JMeter%' OR name LIKE 'Cart %' OR name LIKE 'Review %'
   OR name LIKE 'Draft %' OR name LIKE 'Saved %' OR name LIKE 'Confirm %';
```

## 7. Screenshots

| | |
|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Library](docs/screenshots/library-playing.png) |
| ![Create playlist](docs/screenshots/create-playlist.png) | ![Confirmation](docs/screenshots/confirmation.png) |
| ![Playlist](docs/screenshots/playlist.png) | ![Song](docs/screenshots/song.png) |

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| "Database connection failed" | Check the four `DB_*` values in `config.php` (Hostinger names start with `u123…_`). |
| Upload says the file is too large | Raise `upload_max_filesize` and `post_max_size` in hPanel → PHP Configuration. |
| Links go to the wrong place when the site is in a sub-folder | Set `BASE_PATH_OVERRIDE` in `config.php`, e.g. `'/music'`. |
| Selenium can't start Chrome | Update Chrome; or set `-Dbrowser=firefox`. |
| JMeter `TC…` fail with 4xx right away | Check `target.properties`, and that the demo login in `users.csv` still works. |
| JMeter Scenario 3 fails | The demo songs (ids 1–8) or demo video (id 1) were deleted – set `min_song_id`, `max_song_id`, `video_id` in `target.properties` to ids that exist. |
