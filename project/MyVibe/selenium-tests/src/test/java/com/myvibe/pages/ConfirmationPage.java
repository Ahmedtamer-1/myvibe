package com.myvibe.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

/** Step 3: "Playlist saved!" – the order-confirmation equivalent. */
public class ConfirmationPage extends BasePage {
    private final By heading = By.id("confirm-heading");
    private final By name = By.id("confirm-name");
    private final By reference = By.id("confirm-reference");
    private final By count = By.id("confirm-count");
    private final By openPlaylist = By.id("open-playlist");
    private final By allPlaylists = By.id("all-playlists");
    private final By playNow = By.id("confirm-play");

    public ConfirmationPage(WebDriver driver) { super(driver); }

    public ConfirmationPage waitUntilLoaded() {
        visible(heading);
        return this;
    }

    public String heading()   { return text(heading); }
    public String name()      { return text(name); }
    public String reference() { return text(reference); }
    public int songCount()    { return Integer.parseInt(text(count)); }

    public int playlistIdFromUrl() {
        String url = driver.getCurrentUrl();
        return Integer.parseInt(url.replaceAll(".*[?&]id=(\\d+).*", "$1"));
    }

    public PlaylistPage openPlaylist() {
        click(openPlaylist);
        return new PlaylistPage(driver).waitUntilLoaded();
    }

    public PlaylistsPage goToAllPlaylists() {
        click(allPlaylists);
        return new PlaylistsPage(driver).waitUntilLoaded();
    }

    public void playNow() { click(playNow); }
}
