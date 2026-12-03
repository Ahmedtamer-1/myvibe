package com.myvibe.pages;

import com.myvibe.utils.ConfigReader;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;

import java.util.List;
import java.util.stream.Collectors;

/** A single playlist – behaves like the shopping cart. */
public class PlaylistPage extends BasePage {
    private final By name = By.id("playlist-name");
    private final By count = By.id("playlist-count");
    private final By rows = By.cssSelector("#playlist-songs .song-row");
    private final By empty = By.id("playlist-empty");
    private final By playAll = By.id("play-all");

    public PlaylistPage(WebDriver driver) { super(driver); }

    public PlaylistPage open(int id) {
        driver.get(ConfigReader.baseUrl() + "/playlist.php?id=" + id);
        return waitUntilLoaded();
    }

    public PlaylistPage waitUntilLoaded() {
        visible(name);
        return this;
    }

    public int id() {
        return Integer.parseInt(driver.findElement(By.cssSelector(".pl-hero")).getAttribute("data-playlist-id"));
    }

    public String name()   { return text(name); }
    public int songCount() { return Integer.parseInt(text(count)); }

    public List<String> titles() {
        return driver.findElements(rows).stream()
                .map(r -> r.getAttribute("data-title"))
                .collect(Collectors.toList());
    }

    public PlaylistPage removeSong(String title) {
        int before = songCount();
        WebElement row = wait.until(ExpectedConditions.presenceOfElementLocated(
                By.cssSelector("#playlist-songs .song-row[data-title=\"" + title + "\"]")));
        jsClick(row.findElement(By.cssSelector(".js-remove-from-playlist")));
        wait.until(ExpectedConditions.textToBe(count, String.valueOf(before - 1)));
        wait.until(ExpectedConditions.stalenessOf(row));
        return this;
    }

    public boolean isEmptyStateShown() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(empty)).isDisplayed();
    }

    public boolean isPlayAllEnabled() { return driver.findElement(playAll).isEnabled(); }

    public void playAll() { click(playAll); }
}
