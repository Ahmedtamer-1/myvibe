# MyVibe – Test Scenarios and Test Cases

Two test suites cover the same website:

| Suite | Tool | Purpose | Scenarios × cases |
|---|---|---|---|
| Functional | Selenium WebDriver + Java + TestNG | Does each feature work correctly? | 5 × 5 = 25 |
| Performance | Apache JMeter | How does the site behave under normal load and under stress? | 5 × 5 = 25 |

The website is a personal music space, so the e-commerce flow in the brief maps like this:

| Brief (e-commerce) | MyVibe equivalent |
|---|---|
| Product search and filter | Song search, genre filter, sort |
| Add to cart / remove from cart | Add song to playlist / remove song from playlist |
| Checkout flow | Create-playlist flow: Details → Review → Confirm |
| Order confirmation | "Playlist saved!" page with reference number `PL-000123` |

Demo account (created by `database.sql`): **test@myvibe.local / Test@1234**

---

## Part A – Selenium functional tests

### Scenario 1 – Login (valid and invalid) · `LoginTests`

| ID | Test case | Steps | Expected result |
|---|---|---|---|
| TC1.1 | Valid login | Open login page → enter demo email + password → Log in | Home page opens, heading shows "Ewan", Log out button visible |
| TC1.2 | Wrong password | Enter demo email + wrong password → Log in | Error "Invalid email or password.", form still shown |
| TC1.3 | Unknown email | Enter an unregistered email → Log in | Error "Invalid email or password." |
| TC1.4 | Empty fields | Leave both fields empty → Log in | Error "Email and password are required." |
| TC1.5 | Logout ends session | Log in → Log out → open `library.php` directly | "logged out" message; redirected to login page |

### Scenario 2 – Song search and filter · `SearchFilterTests`

| ID | Test case | Steps | Expected result |
|---|---|---|---|
| TC2.1 | Search by title | Library → search "Velvet" | 1 result: "Velvet Smoke" |
| TC2.2 | Search by artist | Search "Nova Lane" | 2 results, all by Nova Lane |
| TC2.3 | No results | Search "zzqx-no-such-song" | Count 0, "No songs found" shown |
| TC2.4 | Filter by genre | Choose genre "Jazz" | Every row is Jazz; counter matches rows |
| TC2.5 | Search + filter + sort | Search "Nova" + genre "Pop"; then sort "Title A–Z" | 1 result "Neon Heartbeat"; titles in alphabetical order |

### Scenario 3 – Add to / remove from playlist (cart) · `PlaylistCartTests`

Before each test a new, empty playlist with a unique name is created.

| ID | Test case | Steps | Expected result |
|---|---|---|---|
| TC3.1 | Add one song | Library → "+" on Velvet Smoke → pick playlist | Toast "Added to …"; playlist shows 1 song |
| TC3.2 | Add several songs | Add 3 different songs | Playlist count = 3 |
| TC3.3 | No duplicates | Add the same song twice | Second toast says "already in"; count stays 1 |
| TC3.4 | Remove a song | Add 2 songs → open playlist → "–" on one | Count drops to 1, song gone, still gone after reload |
| TC3.5 | Remove all | Add 1 song → remove it | Count 0, empty message shown, "Play all" disabled |

### Scenario 4 – Create-playlist flow (checkout) · `CheckoutFlowTests`

| ID | Test case | Steps | Expected result |
|---|---|---|---|
| TC4.1 | Name required | Playlists → New → leave name empty → Continue | Error "Playlist name is required.", still on step 1 |
| TC4.2 | Review shows details | Fill name, description, mood Ocean, 2 songs → Continue | Review shows same name, description, "Ocean", 2 songs |
| TC4.3 | Edit keeps draft | Fill name + 1 song → Continue → Edit | Name still filled, song still ticked, counter = 1 |
| TC4.4 | Cancel saves nothing | Fill details → Continue → Cancel | "cancelled" message; playlist not in the list |
| TC4.5 | Confirm saves | Fill details → Continue → Confirm & save | "Playlist saved!" page (`playlist_saved.php?id=…`) |

### Scenario 5 – Confirmation and playback · `ConfirmationTests`

Before each test the full flow is completed with 2 songs.

| ID | Test case | Steps | Expected result |
|---|---|---|---|
| TC5.1 | Name and count | Look at confirmation | Correct name, Songs = 2 |
| TC5.2 | Reference number | Read reference | Format `PL-000000`, number equals the saved id |
| TC5.3 | Open playlist | Click "Open playlist" | Same name, 2 songs, the chosen titles |
| TC5.4 | Listed in playlists | Click "All playlists" | New playlist appears in the grid |
| TC5.5 | Play now | Click "Play now" | Player shows "Midnight Drive" and is playing |

---

## Part B – JMeter load and stress tests

Every sampler named `TC…` is a test case. Samplers named `[setup]` / `[cleanup]` only prepare or tidy data.
Every test case also has an **SLA duration assertion** (default 3000 ms, `-Jsla_ms`).

### Scenario 1 – Authentication (new visitor every iteration)

| ID | Request | Assertions |
|---|---|---|
| TC1.1 | GET `/login.php` | 200, login form present, CSRF token extracted |
| TC1.2 | POST `/login.php` wrong password | 401, "Invalid email or password." |
| TC1.3 | POST `/login.php` valid | Home page reached (`welcome-heading`) |
| TC1.4 | GET `/index.php` | 200, "Recently added" and "Your playlists" |
| TC1.5 | POST `/logout.php` | "You have been logged out." |

### Scenario 2 – Browse, search & filter

| ID | Request | Assertions |
|---|---|---|
| TC2.1 | GET `/library.php` | 200, song list present |
| TC2.2 | GET `/library.php?q=Nova` | contains "Neon Heartbeat" |
| TC2.3 | GET `/library.php?genre=Jazz` | contains "Velvet Smoke", NOT "Neon Heartbeat" |
| TC2.4 | GET `/library.php?q=Nova&genre=Pop&sort=title` | exactly 1 result |
| TC2.5 | GET `/api/songs.php?q=a` | JSON `$.ok == true` |

### Scenario 3 – Streaming & playback

| ID | Request | Assertions |
|---|---|---|
| TC3.1 | GET `/song.php?id={random}` | 200, song title present |
| TC3.2 | GET `/stream.php?id={random}` | 200, `Content-Type: audio/*`, body > 50 KB |
| TC3.3 | GET `/stream.php` with `Range: bytes=65536-131071` | 206, correct `Content-Range` |
| TC3.4 | GET `/stream.php?video=1` with `Range: bytes=0-` | 206, `Content-Type: video/*` |
| TC3.5 | POST `/api/play.php` | JSON `$.ok == true` |

### Scenario 4 – Playlist add / remove (cart)

Each virtual user first creates its own playlist (setup), so users never collide.

| ID | Request | Assertions |
|---|---|---|
| TC4.1 | GET `/playlists.php` | 200, playlist grid present |
| TC4.2 | POST `/api/playlist_add.php` | JSON `$.ok == true` |
| TC4.3 | GET `/playlist.php?id={own}` | contains the added song |
| TC4.4 | POST `/api/playlist_remove.php` | `$.ok == true`, `$.removed == true` |
| TC4.5 | POST `/api/like.php` | JSON `$.ok == true` |

### Scenario 5 – Create-playlist flow (checkout)

| ID | Request | Assertions |
|---|---|---|
| TC5.1 | GET `/playlist_new.php` | 200, form present, CSRF extracted |
| TC5.2 | POST `/playlist_new.php` (name, description, mood, 2 songs) | 302 to `playlist_review.php` |
| TC5.3 | GET `/playlist_review.php` | review summary with the description |
| TC5.4 | POST `/playlist_review.php` | 302, new playlist id extracted from `Location` |
| TC5.5 | GET `/playlist_saved.php?id={new}` | "Playlist saved!" and a `PL-` reference |

### Load vs. stress profiles

| | Load test (`load.properties`) | Stress test (`stress.properties` + `run-stress`) |
|---|---|---|
| Goal | Normal expected traffic is fast and error-free | Find the point where the server slows down or fails |
| Users | 20 per scenario = 100 concurrent | 25 → 50 → 100 → 150 → 200 per scenario (125 → 1000) |
| Ramp-up | 60 s | 60 s per step |
| Duration | 5 min | 3 min per step |
| Think time | 1–3 s | 0.1–0.4 s |
| SLA | 2 s | 5 s |
| Pass criteria | 0 % errors, 95th percentile < 2 s | Note the step where errors > 1 % or 95th percentile > 5 s – that is the breaking point |
