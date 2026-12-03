package com.myvibe.tests;

import com.myvibe.pages.HomePage;
import com.myvibe.pages.LoginPage;
import com.myvibe.pages.NewPlaylistPage;
import com.myvibe.pages.PlaylistPage;
import com.myvibe.utils.DriverManager;
import com.myvibe.utils.TestData;
import org.openqa.selenium.WebDriver;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;

/** Setup and teardown shared by every test class: a fresh browser per test. */
public abstract class BaseTest {
    protected WebDriver driver;

    @BeforeMethod(alwaysRun = true)
    public void setUp() {
        DriverManager.initDriver();
        driver = DriverManager.getDriver();
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown() {
        DriverManager.quitDriver();
    }

    protected HomePage loginAsDemoUser() {
        return new LoginPage(driver).open().loginAs(TestData.email(), TestData.password());
    }

    /** Creates a playlist through the UI and returns its page. */
    protected PlaylistPage createPlaylist(String name, String... songs) {
        NewPlaylistPage step1 = new NewPlaylistPage(driver).open().enterName(name);
        for (String s : songs) step1.selectSong(s);
        return step1.continueToReview().confirmAndSave().openPlaylist();
    }
}
