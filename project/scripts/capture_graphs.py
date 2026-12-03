"""Screenshot the graphs from every JMeter HTML dashboard and the Selenium reports.

Usage:  python project/scripts/capture_graphs.py  (run from D:\\Work\\v&v)
Uses the installed Microsoft Edge through Playwright (no browser download needed).
Output: 0-Report/screenshots/*.png
"""
import pathlib
import sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
OUT = ROOT / "0-Report" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)

JMETER = {
    "jmeter-load-hosted": "3-JMeter-Load-Hosted/html-report",
    "jmeter-load-local": "4-JMeter-Load-Local/html-report",
    "jmeter-stress-125": "5-JMeter-Stress-Local/125-users/html-report",
    "jmeter-stress-500": "5-JMeter-Stress-Local/500-users/html-report",
    "jmeter-stress-1000": "5-JMeter-Stress-Local/1000-users/html-report",
    "jmeter-demowebshop": "6-JMeter-DemoWebShop/html-report",
}
# (page, flot id, short name)
GRAPHS = [
    ("content/pages/OverTime.html", "flotResponseTimesOverTime", "response-times-over-time"),
    ("content/pages/OverTime.html", "flotActiveThreadsOverTime", "active-threads"),
    ("content/pages/Throughput.html", "flotTotalTPS", "transactions-per-second"),
    ("content/pages/Throughput.html", "flotCodesPerSecond", "response-codes-per-second"),
    ("content/pages/ResponseTimes.html", "flotResponseTimesPercentiles", "response-time-percentiles"),
]

HIDE_CHROME = """
  document.querySelectorAll('.navbar, .sidebar, nav').forEach(e => e.style.display='none');
  const pw = document.getElementById('page-wrapper'); if (pw) pw.style.margin = '0';
"""


def panel_shot(page, sel, path):
    el = page.locator(sel).first
    el.wait_for(state="visible", timeout=15000)
    panel = el.locator("xpath=ancestor::div[contains(concat(' ',@class,' '),' panel-default ')][1]")
    panel.scroll_into_view_if_needed()
    page.wait_for_timeout(400)
    panel.screenshot(path=str(path))


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge")
        page = browser.new_page(viewport={"width": 1300, "height": 900}, device_scale_factor=1.5)
        for key, rel in JMETER.items():
            base = ROOT / rel
            if not base.exists():
                print("skip", rel)
                continue
            # overview: info + APDEX + requests summary pie
            page.goto((base / "index.html").as_uri())
            page.wait_for_selector("#flot-requests-summary canvas", timeout=15000)
            page.evaluate(HIDE_CHROME)
            page.wait_for_timeout(500)
            box_top = page.locator("#generalInfos").bounding_box()
            box_pie = page.locator("#flot-requests-summary").bounding_box()
            page.screenshot(path=str(OUT / f"{key}_dashboard.png"), full_page=True,
                            clip={"x": 0, "y": max(0, box_top["y"] - 60), "width": 1300,
                                  "height": box_pie["y"] + box_pie["height"] - box_top["y"] + 90})
            for name in ("statisticsTable", "errorsTable"):
                page.locator(f"#{name}").screenshot(path=str(OUT / f"{key}_{name}.png"))
            for rel_page, flot, name in GRAPHS:
                page.goto((base / rel_page).as_uri())
                page.evaluate(HIDE_CHROME)
                page.wait_for_timeout(800)
                # most graphs sit in collapsed panels and only draw when opened
                page.evaluate("document.querySelectorAll('[id^=body]').forEach(b => { try { $(b).collapse('show'); } catch (e) {} })")
                page.wait_for_timeout(1500)
                try:
                    page.wait_for_selector(f"#{flot} canvas", timeout=15000)
                    panel_shot(page, f"#{flot}", OUT / f"{key}_{name}.png")
                    print("ok", key, name)
                except Exception as e:  # graph not present in this report
                    print("miss", key, name, type(e).__name__)

        # Selenium HTML reports
        for key, rel in {"selenium-hosted": "1-Selenium-Hosted/MyVibe-Test-Report.html",
                         "selenium-local": "2-Selenium-Local/MyVibe-Test-Report.html",
                         "selenium-testng": "2-Selenium-Local/testng-html/index.html",
                         "selenium-testng-emailable": "2-Selenium-Local/testng-html/emailable-report.html",
                         "summary": "SUMMARY.html"}.items():
            f = ROOT / rel
            if f.exists():
                page.goto(f.as_uri())
                page.wait_for_timeout(1200)
                page.screenshot(path=str(OUT / f"{key}.png"), full_page=True)
                print("ok", key)
        browser.close()


if __name__ == "__main__":
    main()
