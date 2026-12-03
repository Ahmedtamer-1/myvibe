package com.myvibe.utils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Writes a single self-contained HTML report: target/test-report/MyVibe-Test-Report.html */
public final class HtmlReportWriter {

    public static final class Row {
        public final String scenario, test, description, status, error, screenshot;
        public final long millis;
        public Row(String scenario, String test, String description, String status, long millis, String error, String screenshot) {
            this.scenario = scenario; this.test = test; this.description = description; this.status = status;
            this.millis = millis; this.error = error; this.screenshot = screenshot;
        }
    }

    private static final List<Row> ROWS = Collections.synchronizedList(new ArrayList<>());
    private static final LocalDateTime STARTED = LocalDateTime.now();

    private HtmlReportWriter() { }

    public static void add(Row r) { ROWS.add(r); }

    private static String esc(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    public static Path write() {
        Path out = Paths.get("target", "test-report", "MyVibe-Test-Report.html");
        long pass = ROWS.stream().filter(r -> r.status.equals("PASS")).count();
        long fail = ROWS.stream().filter(r -> r.status.equals("FAIL")).count();
        long skip = ROWS.stream().filter(r -> r.status.equals("SKIP")).count();
        long total = ROWS.size();
        long ms = ROWS.stream().mapToLong(r -> r.millis).sum();
        Map<String, List<Row>> byScenario = new LinkedHashMap<>();
        synchronized (ROWS) {
            for (Row r : ROWS) byScenario.computeIfAbsent(r.scenario, k -> new ArrayList<>()).add(r);
        }

        StringBuilder h = new StringBuilder();
        h.append("<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><title>MyVibe – Selenium Test Report</title>")
         .append("<meta name='viewport' content='width=device-width,initial-scale=1'><style>")
         .append("body{font-family:system-ui,Segoe UI,Roboto,sans-serif;margin:0;background:#0f0b0d;color:#f3ece8}")
         .append("header{padding:32px 40px 64px;background:linear-gradient(135deg,#5a0a19,#dc283c 60%,#ff8c3c)}h1{margin:0 0 6px;font-size:28px}")
         .append(".wrap{padding:24px 40px}.kpis{display:flex;gap:14px;flex-wrap:wrap;margin:-40px 40px 0}")
         .append(".kpi{background:#1b1316;border:1px solid #2c2024;border-radius:14px;padding:14px 20px;min-width:120px}.kpi b{font-size:26px;display:block}")
         .append(".bar{height:10px;border-radius:6px;overflow:hidden;display:flex;background:#2a2024;margin:18px 0}.bar i{display:block}")
         .append("h2{font-size:18px;margin:28px 0 10px}table{width:100%;border-collapse:collapse;background:#160f12;border-radius:12px;overflow:hidden}")
         .append("th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #2a2024;vertical-align:top;font-size:14px}th{background:#21171b;color:#c8b6b0;font-weight:600}")
         .append(".PASS{color:#3ccf8e;font-weight:700}.FAIL{color:#ff6b7d;font-weight:700}.SKIP{color:#ffb35a;font-weight:700}")
         .append("pre{white-space:pre-wrap;margin:6px 0 0;color:#ffb3bd;font-size:12px}a{color:#ff9a4a}small{color:#a89590}</style></head><body>");
        h.append("<header><h1>MyVibe – Automated Web Test Report</h1><div>Selenium WebDriver + Java + TestNG · Base URL: ")
         .append(esc(ConfigReader.baseUrl())).append(" · Browser: ").append(esc(ConfigReader.get("browser")))
         .append(" · Run: ").append(STARTED.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append("</div></header>");
        h.append("<div class='kpis'>")
         .append("<div class='kpi'><small>Total</small><b>").append(total).append("</b></div>")
         .append("<div class='kpi'><small>Passed</small><b class='PASS'>").append(pass).append("</b></div>")
         .append("<div class='kpi'><small>Failed</small><b class='FAIL'>").append(fail).append("</b></div>")
         .append("<div class='kpi'><small>Skipped</small><b class='SKIP'>").append(skip).append("</b></div>")
         .append("<div class='kpi'><small>Pass rate</small><b>").append(total == 0 ? 0 : Math.round(pass * 100.0 / total)).append("%</b></div>")
         .append("<div class='kpi'><small>Duration</small><b>").append(String.format("%.1fs", ms / 1000.0)).append("</b></div></div>");
        h.append("<div class='wrap'><div class='bar'>")
         .append("<i style='background:#3ccf8e;width:").append(total == 0 ? 0 : pass * 100.0 / total).append("%'></i>")
         .append("<i style='background:#ff6b7d;width:").append(total == 0 ? 0 : fail * 100.0 / total).append("%'></i>")
         .append("<i style='background:#ffb35a;width:").append(total == 0 ? 0 : skip * 100.0 / total).append("%'></i></div>");
        for (Map.Entry<String, List<Row>> e : byScenario.entrySet()) {
            h.append("<h2>").append(esc(e.getKey())).append("</h2><table><tr><th style='width:34%'>Test case</th><th>Description</th><th style='width:80px'>Result</th><th style='width:80px'>Time</th></tr>");
            for (Row r : e.getValue()) {
                h.append("<tr><td>").append(esc(r.test)).append("</td><td>").append(esc(r.description));
                if (r.error != null) h.append("<pre>").append(esc(r.error)).append("</pre>");
                if (r.screenshot != null) h.append("<a href='").append(esc(r.screenshot)).append("'>Screenshot</a>");
                h.append("</td><td class='").append(r.status).append("'>").append(r.status).append("</td><td>")
                 .append(String.format("%.2fs", r.millis / 1000.0)).append("</td></tr>");
            }
            h.append("</table>");
        }
        h.append("<p><small>XML results for CI tools: target/surefire-reports/testng-results.xml</small></p></div></body></html>");
        try {
            Files.createDirectories(out.getParent());
            Files.write(out, h.toString().getBytes(StandardCharsets.UTF_8));
        } catch (IOException ex) {
            throw new IllegalStateException(ex);
        }
        return out;
    }
}
