package com.myvibe.pages;

import com.myvibe.utils.WaitUtils;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;

/** The bottom audio player that is present on every logged-in page. */
public class PlayerBar {
    private final WebDriver driver;
    private final By title = By.id("player-title");
    private final By artist = By.id("player-artist");
    private final By player = By.id("player");

    public PlayerBar(WebDriver driver) { this.driver = driver; }

    public String title()  { return driver.findElement(title).getText().trim(); }
    public String artist() { return driver.findElement(artist).getText().trim(); }

    public PlayerBar waitForTitle(String expected) {
        WaitUtils.textIn(driver, title, expected);
        return this;
    }

    /** True once the &lt;audio&gt; element is actually playing. */
    public boolean waitUntilPlaying() {
        return WaitUtils.wait(driver).until(d -> "playing".equals(d.findElement(player).getAttribute("data-state")));
    }

    public double currentTime() {
        Object t = ((JavascriptExecutor) driver).executeScript("return document.getElementById('audio').currentTime;");
        return t == null ? 0 : ((Number) t).doubleValue();
    }
}
