package com.myvibe.utils;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

/** Explicit-wait helpers. */
public final class WaitUtils {
    private WaitUtils() { }

    public static WebDriverWait wait(WebDriver d) {
        return new WebDriverWait(d, Duration.ofSeconds(ConfigReader.getInt("explicitWaitSeconds", 12)));
    }

    public static WebElement visible(WebDriver d, By by) {
        return wait(d).until(ExpectedConditions.visibilityOfElementLocated(by));
    }

    public static WebElement clickable(WebDriver d, By by) {
        return wait(d).until(ExpectedConditions.elementToBeClickable(by));
    }

    public static void urlContains(WebDriver d, String part) {
        wait(d).until(ExpectedConditions.urlContains(part));
    }

    public static void textIn(WebDriver d, By by, String text) {
        wait(d).until(ExpectedConditions.textToBePresentInElementLocated(by, text));
    }
}
