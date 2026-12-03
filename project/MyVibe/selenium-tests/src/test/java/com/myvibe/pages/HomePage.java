package com.myvibe.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class HomePage extends BasePage {
    private final By welcome = By.id("welcome-heading");
    private final By logout = By.id("logout-btn");
    private final By userName = By.id("current-user-name");

    public HomePage(WebDriver driver) { super(driver); }

    public HomePage waitUntilLoaded() {
        visible(welcome);
        return this;
    }

    public String welcomeName()     { return text(welcome); }
    public String sidebarUserName() { return text(userName); }
    public boolean isLogoutVisible() { return isDisplayed(logout); }

    public LoginPage logout() {
        click(logout);
        LoginPage lp = new LoginPage(driver);
        visible(By.id("login-form"));
        return lp;
    }
}
