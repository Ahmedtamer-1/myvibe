package com.myvibe.utils;

import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

public final class ScreenshotUtil {
    public static final Path DIR = Paths.get("target", "test-report", "screenshots");

    private ScreenshotUtil() { }

    /** Saves a PNG and returns its path relative to the report folder (or null). */
    public static String capture(WebDriver driver, String name) {
        if (driver == null) return null;
        try {
            Files.createDirectories(DIR);
            String file = name.replaceAll("[^A-Za-z0-9_-]", "_") + "_" + System.currentTimeMillis() + ".png";
            Path src = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE).toPath();
            Files.copy(src, DIR.resolve(file), StandardCopyOption.REPLACE_EXISTING);
            return "screenshots/" + file;
        } catch (IOException | RuntimeException e) {
            return null;
        }
    }
}
