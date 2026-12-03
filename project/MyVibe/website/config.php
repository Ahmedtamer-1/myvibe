<?php
/*
 * ---------------------------------------------------------------
 *  MyVibe – personal music & video space
 *  Edit the values below after creating your MySQL database in
 *  Hostinger hPanel → Databases → MySQL Databases.
 * ---------------------------------------------------------------
 */

// Database (Hostinger shows these after you create the database)
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'myvibe');          // e.g. u123456789_myvibe
define('DB_USER', getenv('DB_USER') ?: 'myvibe');          // e.g. u123456789_ewan
define('DB_PASS', getenv('DB_PASS') ?: 'myvibe_pass');

// Branding
define('SITE_NAME', 'MyVibe');
define('SITE_TAGLINE', 'My music. My videos. My space.');

// Set to false once you have created your own account, so nobody
// else can sign up and the site stays yours only.
define('ALLOW_REGISTRATION', true);

// Upload limits (MB). Hostinger's PHP limits must be at least this
// high – see .user.ini in this folder.
define('MAX_AUDIO_MB', 50);
define('MAX_VIDEO_MB', 200);
define('MAX_IMAGE_MB', 8);

// Leave empty to auto-detect. Only set it if links break, e.g. '/music'
define('BASE_PATH_OVERRIDE', '');

// Show PHP errors while developing; set to false on the live site.
define('DEBUG', false);
