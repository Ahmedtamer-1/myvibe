package com.myvibe.tests;

import com.myvibe.pages.HomePage;
import com.myvibe.pages.LoginPage;
import com.myvibe.utils.ConfigReader;
import com.myvibe.utils.TestData;
import com.myvibe.utils.WaitUtils;
import org.openqa.selenium.By;
import org.testng.Assert;
import org.testng.annotations.Test;

/** Scenario 1 – Valid and invalid login. */
public class LoginTests extends BaseTest {

    @Test(priority = 1, description = "TC1.1 Valid credentials log the user in and open the home page")
    public void validLoginOpensHomePage() {
        HomePage home = loginAsDemoUser();
        Assert.assertEquals(home.welcomeName(), TestData.userName(), "Welcome heading should show the user's name");
        Assert.assertTrue(home.isLogoutVisible(), "Log out button should be visible after login");
        Assert.assertTrue(home.currentUrl().contains("index.php"), "Should land on index.php");
    }

    @Test(priority = 2, description = "TC1.2 Wrong password shows an error and keeps the user on the login page")
    public void wrongPasswordShowsError() {
        LoginPage page = new LoginPage(driver).open()
                .enterEmail(TestData.email()).enterPassword("WrongPass!99")
                .submitExpectingError();
        Assert.assertEquals(page.errorMessage(), "Invalid email or password.");
        Assert.assertTrue(page.isFormShown(), "Login form should still be shown");
    }

    @Test(priority = 3, description = "TC1.3 An email that is not registered is rejected")
    public void unknownEmailShowsError() {
        LoginPage page = new LoginPage(driver).open()
                .enterEmail("nobody_" + System.currentTimeMillis() + "@example.com").enterPassword("Whatever123")
                .submitExpectingError();
        Assert.assertEquals(page.errorMessage(), "Invalid email or password.");
    }

    @Test(priority = 4, description = "TC1.4 Submitting empty fields shows a required-field message")
    public void emptyFieldsShowValidation() {
        LoginPage page = new LoginPage(driver).open().enterEmail("").enterPassword("").submitExpectingError();
        Assert.assertEquals(page.errorMessage(), "Email and password are required.");
    }

    @Test(priority = 5, description = "TC1.5 Logging out ends the session; protected pages redirect to login")
    public void logoutEndsSession() {
        LoginPage login = loginAsDemoUser().logout();
        Assert.assertTrue(login.flashText().contains("logged out"), "A logged-out message should be shown");
        driver.get(ConfigReader.baseUrl() + "/library.php");
        WaitUtils.urlContains(driver, "login.php");
        Assert.assertTrue(WaitUtils.visible(driver, By.id("login-form")).isDisplayed(), "Library must not open without a session");
        Assert.assertFalse(driver.getCurrentUrl().contains("library.php"), "Should have been redirected away from the library");
    }
}
