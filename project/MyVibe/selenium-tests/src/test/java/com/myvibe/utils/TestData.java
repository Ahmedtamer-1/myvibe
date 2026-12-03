package com.myvibe.utils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

/** Test data: demo account + unique names so tests never clash. */
public final class TestData {
    private TestData() { }

    public static String email()    { return ConfigReader.get("userEmail"); }
    public static String password() { return ConfigReader.get("userPassword"); }
    public static String userName() { return ConfigReader.get("userName"); }

    public static String uniqueName(String prefix) {
        String stamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("HHmmss"));
        return prefix + " " + stamp + "-" + ThreadLocalRandom.current().nextInt(1000, 9999);
    }

    /* Songs that database.sql seeds into the demo library */
    public static final String SONG_VELVET   = "Velvet Smoke";
    public static final String SONG_MIDNIGHT = "Midnight Drive";
    public static final String SONG_NEON     = "Neon Heartbeat";
    public static final String SONG_RAINY    = "Rainy Window";
    public static final String ARTIST_NOVA   = "Nova Lane";
}
