package com.myvibe.pages;

import com.myvibe.utils.WaitUtils;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

/** Step 1 of the create-playlist flow ("checkout details"). */
public class NewPlaylistPage extends BasePage {
    private final By name = By.id("pl-name");
    private final By description = By.id("pl-description");
    private final By continueBtn = By.id("pl-continue");
    private final By cancel = By.id("pl-cancel");
    private final By error = By.id("playlist-error");
    private final By pickedCount = By.id("picked-count");

    public NewPlaylistPage(WebDriver driver) { super(driver); }

    public NewPlaylistPage open() {
        open("playlist_new.php");
        return waitUntilLoaded();
    }

    public NewPlaylistPage waitUntilLoaded() {
        visible(name);
        return this;
    }

    public NewPlaylistPage enterName(String v)        { type(name, v); return this; }
    public NewPlaylistPage enterDescription(String v) { type(description, v); return this; }

    public NewPlaylistPage chooseMood(String mood) {
        WebElement radio = driver.findElement(By.cssSelector("input[name='mood'][value='" + mood.toLowerCase() + "']"));
        jsClick(radio);
        return this;
    }

    public NewPlaylistPage selectSong(String title) {
        WebElement box = driver.findElement(By.xpath("//label[contains(@class,'pick')][.//strong[normalize-space()=\"" + title + "\"]]//input"));
        if (!box.isSelected()) jsClick(box);
        return this;
    }

    public boolean isSongSelected(String title) {
        return driver.findElement(By.xpath("//label[contains(@class,'pick')][.//strong[normalize-space()=\"" + title + "\"]]//input")).isSelected();
    }

    public int pickedCount() { return Integer.parseInt(text(pickedCount)); }
    public String nameValue() { return visible(name).getAttribute("value"); }

    public ReviewPlaylistPage continueToReview() {
        click(continueBtn);
        WaitUtils.urlContains(driver, "playlist_review.php");
        return new ReviewPlaylistPage(driver).waitUntilLoaded();
    }

    public NewPlaylistPage continueExpectingError() {
        click(continueBtn);
        visible(error);
        return this;
    }

    public String errorMessage() { return text(error); }

    public PlaylistsPage cancel() {
        click(cancel);
        WaitUtils.urlContains(driver, "playlists.php");
        return new PlaylistsPage(driver).waitUntilLoaded();
    }
}
