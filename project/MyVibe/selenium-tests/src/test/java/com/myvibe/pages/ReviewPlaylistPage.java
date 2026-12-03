package com.myvibe.pages;

import com.myvibe.utils.WaitUtils;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

/** Step 2: review before saving ("checkout review"). */
public class ReviewPlaylistPage extends BasePage {
    private final By summary = By.id("review-summary");
    private final By name = By.id("review-name-text");
    private final By description = By.id("review-description");
    private final By mood = By.id("review-mood");
    private final By count = By.id("review-count");
    private final By confirm = By.id("confirm-save");
    private final By edit = By.id("review-edit");
    private final By cancel = By.id("review-cancel");

    public ReviewPlaylistPage(WebDriver driver) { super(driver); }

    public ReviewPlaylistPage waitUntilLoaded() {
        visible(summary);
        return this;
    }

    public String name()        { return text(name); }
    public String description() { return text(description); }
    public String mood()        { return text(mood); }
    public int songCount()      { return Integer.parseInt(text(count)); }

    public ConfirmationPage confirmAndSave() {
        click(confirm);
        WaitUtils.urlContains(driver, "playlist_saved.php");
        return new ConfirmationPage(driver).waitUntilLoaded();
    }

    public NewPlaylistPage edit() {
        click(edit);
        WaitUtils.urlContains(driver, "playlist_new.php");
        return new NewPlaylistPage(driver).waitUntilLoaded();
    }

    public PlaylistsPage cancel() {
        click(cancel);
        WaitUtils.urlContains(driver, "playlists.php");
        return new PlaylistsPage(driver).waitUntilLoaded();
    }
}
