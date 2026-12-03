package com.myvibe.utils;

import org.testng.ISuite;
import org.testng.ISuiteListener;
import org.testng.ITestListener;
import org.testng.ITestResult;

import java.util.logging.Logger;

/**
 * TestNG listener: logs each test, takes a screenshot on failure and
 * writes the HTML report when the suite ends.
 */
public class TestListener implements ITestListener, ISuiteListener {
    private static final Logger LOG = Logger.getLogger("MyVibeTests");

    @Override
    public void onTestStart(ITestResult r) {
        LOG.info("▶ START  " + name(r));
    }

    @Override
    public void onTestSuccess(ITestResult r) {
        LOG.info("✔ PASS   " + name(r));
        record(r, "PASS", null, null);
    }

    @Override
    public void onTestFailure(ITestResult r) {
        String shot = ScreenshotUtil.capture(DriverManager.getDriverIfStarted(), r.getMethod().getMethodName());
        String msg = r.getThrowable() == null ? "" : r.getThrowable().toString();
        LOG.severe("✘ FAIL   " + name(r) + " → " + msg);
        record(r, "FAIL", msg, shot);
    }

    @Override
    public void onTestSkipped(ITestResult r) {
        LOG.warning("➜ SKIP   " + name(r));
        record(r, "SKIP", r.getThrowable() == null ? null : r.getThrowable().toString(), null);
    }

    @Override
    public void onFinish(ISuite suite) {
        LOG.info("HTML report written to " + HtmlReportWriter.write().toAbsolutePath());
    }

    private static String name(ITestResult r) {
        return r.getTestClass().getRealClass().getSimpleName() + "." + r.getMethod().getMethodName();
    }

    private static void record(ITestResult r, String status, String error, String shot) {
        String scenario = r.getTestContext() != null ? r.getTestContext().getName() : r.getTestClass().getName();
        String desc = r.getMethod().getDescription() == null ? "" : r.getMethod().getDescription();
        HtmlReportWriter.add(new HtmlReportWriter.Row(scenario, r.getMethod().getMethodName(), desc, status,
                r.getEndMillis() - r.getStartMillis(), error, shot));
    }
}
