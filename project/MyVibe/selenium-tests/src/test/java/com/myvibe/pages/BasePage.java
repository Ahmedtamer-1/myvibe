package com.myvibe.pages;

import com.myvibe.utils.ConfigReader;
import com.myvibe.utils.WaitUtils;
import org.openqa.selenium.By;
import org.openqa.selenium.ElementClickInterceptedException;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.util.List;

/** Shared actions for every page object. */
public abstract class BasePage {
    protected final WebDriver driver;
    protected final WebDriverWait wait;

    protected static final By TOAST = By.id("toast");
    protected static final By FLASH = By.cssSelector(".flash");

    protected BasePage(WebDriver driver) {
        this.driver = driver;
        this.wait = WaitUtils.wait(driver);
    }

    protected void open(String path) {
        driver.get(ConfigReader.baseUrl() + "/" + path);
    }

    protected WebElement visible(By by) { return WaitUtils.visible(driver, by); }

    /** Scrolls the element to the middle of the screen (away from the fixed player bar) and clicks it. */
    protected void click(By by) {
        WebElement el = WaitUtils.clickable(driver, by);
        scrollToCenter(el);
        try {
            el.click();
        } catch (ElementClickInterceptedException e) {
            jsClick(el);
        }
    }

    protected void scrollToCenter(WebElement el) {
        ((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView({block:'center', inline:'nearest'});", el);
    }

    protected void type(By by, String text) {
        WebElement el = visible(by);
        el.clear();
        if (text != null) el.sendKeys(text);
    }

    protected String text(By by) { return visible(by).getText().trim(); }

    protected boolean isDisplayed(By by) {
        List<WebElement> els = driver.findElements(by);
        return !els.isEmpty() && els.get(0).isDisplayed();
    }

    protected void jsClick(WebElement el) {
        ((JavascriptExecutor) driver).executeScript("arguments[0].click();", el);
    }

    public String currentUrl() { return driver.getCurrentUrl(); }

    public String title() { return driver.getTitle(); }

    /** Waits for the toast notification to contain the text and returns the full message. */
    public String waitForToast(String contains) {
        wait.until(ExpectedConditions.attributeContains(TOAST, "class", "show"));
        WaitUtils.textIn(driver, TOAST, contains);
        return driver.findElement(TOAST).getText().trim();
    }

    public String flashText() { return text(FLASH); }

    public PlayerBar player() { return new PlayerBar(driver); }

    /** Sidebar navigation (works on any logged-in page). */
    public void goTo(String navKey) {
        click(By.id("nav-" + navKey));
    }
}
