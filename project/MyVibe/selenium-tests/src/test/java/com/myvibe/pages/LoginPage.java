package com.myvibe.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class LoginPage extends BasePage {
    private final By email = By.id("email");
    private final By password = By.id("password");
    private final By submit = By.id("login-submit");
    private final By error = By.id("login-error");
    private final By form = By.id("login-form");

    public LoginPage(WebDriver driver) { super(driver); }

    public LoginPage open() {
        open("login.php");
        visible(form);
        return this;
    }

    public LoginPage enterEmail(String v)    { type(email, v); return this; }
    public LoginPage enterPassword(String v) { type(password, v); return this; }

    public HomePage loginAs(String user, String pass) {
        enterEmail(user).enterPassword(pass);
        click(submit);
        return new HomePage(driver).waitUntilLoaded();
    }

    /** Submits and expects to stay on the login page. */
    public LoginPage submitExpectingError() {
        click(submit);
        visible(error);
        return this;
    }

    public String errorMessage()  { return text(error); }
    public boolean isFormShown()  { return isDisplayed(form); }
}
