package com.myvibe.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

import java.util.List;
import java.util.stream.Collectors;

public class PlaylistsPage extends BasePage {
    private final By newBtn = By.id("new-playlist-btn");
    private final By names = By.cssSelector(".pl-card .pl-name");

    public PlaylistsPage(WebDriver driver) { super(driver); }

    public PlaylistsPage open() {
        open("playlists.php");
        return waitUntilLoaded();
    }

    public PlaylistsPage waitUntilLoaded() {
        visible(newBtn);
        return this;
    }

    public List<String> playlistNames() {
        return driver.findElements(names).stream().map(e -> e.getText().trim()).collect(Collectors.toList());
    }

    public NewPlaylistPage clickNewPlaylist() {
        click(newBtn);
        return new NewPlaylistPage(driver).waitUntilLoaded();
    }
}
