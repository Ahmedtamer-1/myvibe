package com.myvibe.pages;

import com.myvibe.utils.WaitUtils;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;

import java.util.List;
import java.util.stream.Collectors;

public class LibraryPage extends BasePage {
    private final By searchInput = By.id("search-input");
    private final By searchBtn = By.id("search-submit");
    private final By genre = By.id("genre-filter");
    private final By sort = By.id("sort-select");
    private final By resultNumber = By.id("result-number");
    private final By noResults = By.id("no-results");
    private final By rows = By.cssSelector("#song-list .song-row");

    public LibraryPage(WebDriver driver) { super(driver); }

    public LibraryPage open() {
        open("library.php");
        visible(searchInput);
        return this;
    }

    public LibraryPage search(String q) {
        type(searchInput, q);
        click(searchBtn);
        WaitUtils.urlContains(driver, "q=");
        visible(resultNumber);
        return this;
    }

    /** Selecting a genre auto-submits the filter form. */
    public LibraryPage filterByGenre(String g) {
        String before = driver.getCurrentUrl();
        new Select(visible(genre)).selectByVisibleText(g);
        wait.until(ExpectedConditions.not(ExpectedConditions.urlToBe(before)));
        WaitUtils.urlContains(driver, "genre=");
        visible(resultNumber);
        return this;
    }

    public LibraryPage sortBy(String visibleText) {
        String before = driver.getCurrentUrl();
        new Select(visible(sort)).selectByVisibleText(visibleText);
        wait.until(ExpectedConditions.not(ExpectedConditions.urlToBe(before)));
        visible(resultNumber);
        return this;
    }

    public int resultCount()       { return Integer.parseInt(text(resultNumber)); }
    public boolean isNoResultsShown() { return isDisplayed(noResults); }

    public List<WebElement> songRows() { return driver.findElements(rows); }

    public List<String> titles() {
        return songRows().stream().map(r -> r.getAttribute("data-title")).collect(Collectors.toList());
    }

    public List<String> artists() {
        return songRows().stream().map(r -> r.getAttribute("data-artist")).collect(Collectors.toList());
    }

    public List<String> genres() {
        return songRows().stream().map(r -> r.getAttribute("data-genre")).collect(Collectors.toList());
    }

    private WebElement rowFor(String title) {
        // rows fade in while scrolling, so wait for presence (not visibility) and scroll to it
        WebElement row = wait.until(ExpectedConditions.presenceOfElementLocated(
                By.cssSelector("#song-list .song-row[data-title=\"" + title + "\"]")));
        scrollToCenter(row);
        return row;
    }

    /** Opens the "+" menu on a song and picks a playlist ("add to cart"). Returns the toast text. */
    public String addSongToPlaylist(String songTitle, String playlistName) {
        WebElement row = rowFor(songTitle);
        // reset the toast so we read the message for *this* click, not the previous one
        ((org.openqa.selenium.JavascriptExecutor) driver).executeScript(
                "var t=document.getElementById('toast'); t.textContent=''; t.classList.remove('show');");
        scrollToCenter(row);
        jsClick(row.findElement(By.cssSelector(".js-add-menu")));
        WebElement item = wait.until(ExpectedConditions.elementToBeClickable(
                row.findElement(By.xpath(".//button[contains(@class,'js-add-to-playlist') and normalize-space()=\"" + playlistName + "\"]"))));
        jsClick(item);
        return waitForToast(playlistName);
    }

    public void playSong(String title) {
        WebElement row = rowFor(title);
        jsClick(row.findElement(By.cssSelector(".js-play")));
    }
}
