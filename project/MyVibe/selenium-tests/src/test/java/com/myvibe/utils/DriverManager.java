package com.myvibe.utils;

import org.openqa.selenium.Dimension;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeDriverService;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.edge.EdgeOptions;
import org.openqa.selenium.firefox.FirefoxDriver;
import org.openqa.selenium.firefox.FirefoxOptions;

import java.io.File;
import java.time.Duration;
import java.util.logging.Logger;

/**
 * WebDriver manager: creates one browser per thread and closes it again.
 * Selenium Manager (built into Selenium 4.6+) downloads the right driver automatically.
 */
public final class DriverManager {
    private static final Logger LOG = Logger.getLogger(DriverManager.class.getName());
    private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>();

    private DriverManager() { }

    public static WebDriver getDriver() {
        if (DRIVER.get() == null) initDriver();
        return DRIVER.get();
    }

    public static void initDriver() {
        String browser = ConfigReader.get("browser").toLowerCase();
        boolean headless = ConfigReader.getBool("headless");
        WebDriver driver;
        switch (browser) {
            case "firefox": {
                FirefoxOptions o = new FirefoxOptions();
                if (headless) o.addArguments("-headless");
                driver = new FirefoxDriver(o);
                break;
            }
            case "edge": {
                EdgeOptions o = new EdgeOptions();
                if (headless) o.addArguments("--headless=new");
                o.addArguments("--autoplay-policy=no-user-gesture-required");
                driver = new EdgeDriver(o);
                break;
            }
            default: {
                ChromeOptions o = new ChromeOptions();
                if (headless) o.addArguments("--headless=new");
                o.addArguments("--no-sandbox", "--disable-dev-shm-usage",
                        "--autoplay-policy=no-user-gesture-required", "--mute-audio");
                String bin = ConfigReader.get("chromeBinary");
                if (!bin.isEmpty()) o.setBinary(bin);
                String driverPath = ConfigReader.get("chromeDriverPath");
                if (!driverPath.isEmpty()) {
                    ChromeDriverService svc = new ChromeDriverService.Builder()
                            .usingDriverExecutable(new File(driverPath))
                            .withBuildCheckDisabled(ConfigReader.getBool("disableBuildCheck"))
                            .build();
                    driver = new ChromeDriver(svc, o);
                } else {
                    driver = new ChromeDriver(o);
                }
            }
        }
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(ConfigReader.getInt("implicitWaitSeconds", 2)));
        driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(30));
        driver.manage().window().setSize(new Dimension(
                ConfigReader.getInt("windowWidth", 1440), ConfigReader.getInt("windowHeight", 900)));
        LOG.info("Started " + browser + (headless ? " (headless)" : ""));
        DRIVER.set(driver);
    }

    /** Returns the driver only if one is already running (used for failure screenshots). */
    public static WebDriver getDriverIfStarted() {
        return DRIVER.get();
    }

    public static void quitDriver() {
        WebDriver d = DRIVER.get();
        if (d != null) {
            try { d.quit(); } finally { DRIVER.remove(); }
        }
    }
}
