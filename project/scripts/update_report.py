"""Builds 0-Report/MyVibe_VV_Final_Report.docx from the original report:
adds Selenium report screenshots (§8.3), JMeter local-vs-Hostinger load (§9.3), stress (§9.4),
Demo Web Shop (§9.5) and how-to-run (§9.6), refreshes the summary tables and renumbers captions.
Run from D:\\Work\\v&v:  python project/scripts/update_report.py
"""
import copy
import re
from pathlib import Path

import docx
from docx.oxml.ns import qn
from docx.shared import Inches
from PIL import Image

ROOT = Path(".")
SRC = ROOT / "_archive/MyVibe_VV_Final_Report_original.docx"
DST = ROOT / "0-Report/MyVibe_VV_Final_Report.docx"
SHOTS = ROOT / "0-Report/screenshots"
CROPS = SHOTS / "_crops"
CROPS.mkdir(exist_ok=True)

d = docx.Document(SRC)
P = list(d.paragraphs)


def find(prefix, style=None):
    for p in d.paragraphs:
        if p.text.strip().startswith(prefix) and (style is None or p.style.name == style):
            return p
    raise KeyError(prefix)


# ---------- templates taken from the original document ----------
T_BODY = copy.deepcopy(find("With 50 concurrent users")._p)
T_H2 = copy.deepcopy(find("9.3  Stress", "Heading 2")._p)
T_BULLET = copy.deepcopy(find("Everything else stays near")._p)
T_IMG = copy.deepcopy(find("Figure 11 —")._p.getprevious())
T_FIGCAP = copy.deepcopy(find("Figure 11 —")._p)
T_TABCAP = copy.deepcopy(find("Table 14 —")._p)
T_CODE = copy.deepcopy(find("@BeforeMethod")._p)
T_TOC = copy.deepcopy(find("9.3  Stress test status")._p)
T_TABLE = copy.deepcopy(d.tables[13]._tbl)
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
bookmark_id = [900]


def _clear_runs(p):
    for child in list(p):
        if child.tag != qn("w:pPr"):
            p.remove(child)


def _run(text, bold=False, code=False, italic=False):
    r = docx.oxml.OxmlElement("w:r")
    rpr = docx.oxml.OxmlElement("w:rPr")
    if code:
        f = docx.oxml.OxmlElement("w:rFonts")
        for a in ("ascii", "eastAsia", "hAnsi", "cs"):
            f.set(qn(f"w:{a}"), "Consolas")
        rpr.append(f)
    if bold:
        rpr.append(docx.oxml.OxmlElement("w:b"))
    if italic:
        rpr.append(docx.oxml.OxmlElement("w:i"))
    if code:
        for tag in ("w:sz", "w:szCs"):
            s = docx.oxml.OxmlElement(tag)
            s.set(qn("w:val"), "20")
            rpr.append(s)
    r.append(rpr)
    t = docx.oxml.OxmlElement("w:t")
    t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
    t.text = text
    r.append(t)
    return r


def rich(p, text):
    """**bold** and `code` markup -> runs."""
    for part in re.split(r"(\*\*[^*]+\*\*|`[^`]+`)", text):
        if not part:
            continue
        if part.startswith("**"):
            p.append(_run(part[2:-2], bold=True))
        elif part.startswith("`"):
            p.append(_run(part[1:-1], code=True))
        else:
            p.append(_run(part))


class Cursor:
    """Inserts elements one after another, starting after `anchor`."""

    def __init__(self, anchor):
        self.at = anchor

    def put(self, el):
        self.at.addnext(el)
        self.at = el
        return el

    def body(self, text):
        p = copy.deepcopy(T_BODY)
        _clear_runs(p)
        rich(p, text)
        return self.put(p)

    def bullet(self, text):
        p = copy.deepcopy(T_BULLET)
        _clear_runs(p)
        rich(p, text)
        return self.put(p)

    def h2(self, text, anchor):
        p = copy.deepcopy(T_H2)
        _clear_runs(p)
        bookmark_id[0] += 1
        bs = docx.oxml.OxmlElement("w:bookmarkStart")
        bs.set(qn("w:id"), str(bookmark_id[0]))
        bs.set(qn("w:name"), anchor)
        be = docx.oxml.OxmlElement("w:bookmarkEnd")
        be.set(qn("w:id"), str(bookmark_id[0]))
        p.append(bs)
        p.append(_run(text))
        p.append(be)
        # Heading run has no rPr in the template; drop the empty one we add
        for r in p.findall(qn("w:r")):
            rpr = r.find(qn("w:rPr"))
            if rpr is not None and len(rpr) == 0:
                r.remove(rpr)
        return self.put(p)

    def code(self, lines):
        for line in lines:
            p = copy.deepcopy(T_CODE)
            _clear_runs(p)
            r = copy.deepcopy(find("@BeforeMethod")._p.find(qn("w:r")))
            r.find(qn("w:t")).text = line
            r.find(qn("w:t")).set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
            p.append(r)
            self.put(p)
        # space after the listing
        self.put(_spacer())

    def caption(self, template, label, text):
        p = copy.deepcopy(template)
        runs = p.findall(qn("w:r"))
        runs[0].find(qn("w:t")).text = f"{label} — "
        runs[1].find(qn("w:t")).text = text
        for extra in runs[2:]:
            p.remove(extra)
        return self.put(p)

    def figure(self, img, width_in, label, text):
        holder = d.add_paragraph()
        holder.add_run().add_picture(str(img), width=Inches(width_in))
        p = copy.deepcopy(T_IMG)
        _clear_runs(p)
        drawing_run = holder._p.find(qn("w:r"))
        p.append(drawing_run)
        holder._p.getparent().remove(holder._p)
        docpr = p.find(".//" + qn("wp:docPr"))
        docpr.set("descr", text)
        docpr.set("title", text)
        self.put(p)
        self.caption(T_FIGCAP, label, text)

    def table(self, label, title, headers, rows, widths, numeric=()):
        self.caption(T_TABCAP, label, title)
        self.put(make_table(headers, rows, widths, numeric))


def _spacer():
    p = copy.deepcopy(T_BODY)
    _clear_runs(p)
    return p


def make_table(headers, rows, widths, numeric=()):
    tbl = copy.deepcopy(T_TABLE)
    trs = tbl.findall(qn("w:tr"))
    head_tr, data_tr = trs[0], trs[1]
    head_tc = copy.deepcopy(head_tr.findall(qn("w:tc"))[0])
    data_tc = copy.deepcopy(data_tr.findall(qn("w:tc"))[0])
    for tr in trs:
        tbl.remove(tr)
    grid = tbl.find(qn("w:tblGrid"))
    for g in list(grid):
        grid.remove(g)
    for w in widths:
        g = docx.oxml.OxmlElement("w:gridCol")
        g.set(qn("w:w"), str(w))
        grid.append(g)

    def build(tr_tmpl, tc_tmpl, values, header):
        tr = copy.deepcopy(tr_tmpl)
        for tc in tr.findall(qn("w:tc")):
            tr.remove(tc)
        for i, (val, w) in enumerate(zip(values, widths)):
            tc = copy.deepcopy(tc_tmpl)
            tc.find(qn("w:tcPr")).find(qn("w:tcW")).set(qn("w:w"), str(w))
            p = tc.find(qn("w:p"))
            ppr = p.find(qn("w:pPr"))
            jc = ppr.find(qn("w:jc"))
            if jc is not None:
                ppr.remove(jc)
            if i in numeric:
                jc = docx.oxml.OxmlElement("w:jc")
                jc.set(qn("w:val"), "right")
                ppr.append(jc)
            r = copy.deepcopy(p.find(qn("w:r")))
            _clear_runs(p)
            t = r.find(qn("w:t"))
            t.text = str(val)
            t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
            if not header and str(val).startswith("**"):
                t.text = str(val)[2:-2]
                rpr = r.find(qn("w:rPr"))
                rpr.insert(0, docx.oxml.OxmlElement("w:b"))
            p.append(r)
            tr.append(tc)
        return tr

    tbl.append(build(head_tr, head_tc, headers, True))
    for row in rows:
        tbl.append(build(data_tr, data_tc, row, False))
    return tbl


def crop(src, box, name):
    out = CROPS / name
    Image.open(SHOTS / src).crop(box).save(out)
    return out


def set_cell(table, r, c, text):
    cell = table.rows[r].cells[c]
    p = cell.paragraphs[0]
    runs = p.runs
    runs[0].text = text
    for x in runs[1:]:
        x._r.getparent().remove(x._r)


def add_row(table, values):
    tr = copy.deepcopy(table.rows[-1]._tr)
    table._tbl.append(tr)
    for i, v in enumerate(values):
        set_cell(table, len(table.rows) - 1, i, v)


def set_par(p, text):
    _clear_runs(p._p)
    rich(p._p, text)


# Temporary caption numbers (renumbered at the end). New figures 901.., new tables 951..
fig_n = iter(range(901, 999))
tab_n = iter(range(951, 999))
F = lambda: f"Figure {next(fig_n)}"
T = lambda: f"Table {next(tab_n)}"

# ======================= §8.3 Selenium report screenshots =======================
c = Cursor(find("Reports are produced in two formats")._p)
c.h2("8.3  Selenium reports — hosted and local runs", "h2_8_3")
c.body("After the fixes, the full suite was run with `mvn test` against **both** targets on 2–3 December 2026: "
       "the live site on Hostinger and the local copy (`http://localhost:8080`). Both runs passed 25 / 25. "
       "The screenshots below are taken directly from the generated reports.")
c.table(T(), "Selenium runs against the two targets",
        ["Target", "Base URL", "Passed", "Failed", "Wall-clock"],
        [["Hostinger (live)", "resolute-mediumblue-opossum-04.hostingersite.com", "25", "0", "281 s"],
         ["Local copy", "http://localhost:8080", "25", "0", "177 s"]],
        [1700, 3926, 1000, 1000, 1400], numeric=(2, 3, 4))
c.body("")
c.figure(crop("selenium-hosted.png", (0, 0, 1950, 1330), "selenium-hosted-top.png"), 6.2, F(),
         "Selenium HTML report, hosted run (Hostinger) — summary cards and scenarios 1–2. Full report: 1-Selenium-Hosted/MyVibe-Test-Report.html.")
c.figure(crop("selenium-local.png", (0, 0, 1950, 1330), "selenium-local-top.png"), 6.2, F(),
         "Selenium HTML report, local run — 25 / 25 passed. Full report: 2-Selenium-Local/MyVibe-Test-Report.html.")
c.figure(crop("selenium-testng.png", (0, 85, 600, 790), "selenium-testng-crop.png"), 2.6, F(),
         "TestNG's own report for the local run: 5 tests, 25 methods, 25 passed (2-Selenium-Local/testng-html/index.html).")

# ======================= §9.3 Load test: local vs Hostinger =======================
h93 = find("9.3  Stress", "Heading 2")
h93.runs[0].text = "9.3  Load test — local copy vs Hostinger (100 users)"
for r in h93.runs[1:]:
    r._r.getparent().remove(r._r)
p93 = find("The stepped stress profile")
set_par(p93, "The same plan, `MyVibe_Load_Stress.jmx`, was then run with real Apache JMeter 5.6.3 using the planned "
        "**load profile: 5 scenarios × 20 users = 100 concurrent users for 5 minutes**, 60 s ramp-up and 1–3 s think "
        "time. It was pointed at the local copy and at the live Hostinger site only by switching the target file "
        "(`target-local.properties` / `target-hostinger.properties`). Pass criteria: 0 % errors and every test case's "
        "95th percentile under 2 s.")
c = Cursor(p93._p)
c.table(T(), "100-user load test — local copy vs Hostinger (test-case samplers)",
        ["Target", "Requests", "Throughput", "Errors", "p95", "Max", "Result"],
        [["Local copy", "13,400", "44.6 /s", "0.00 %", "87 ms", "217 ms", "**PASS**"],
         ["Hostinger (live)", "12,362", "40.9 /s", "74.00 %", "288 ms", "20,005 ms", "**FAIL**"]],
        [1826, 1200, 1200, 1100, 1100, 1300, 1300], numeric=(1, 2, 3, 4, 5))
c.body("")
c.figure(SHOTS / "chart_load_local_vs_hostinger.png", 6.2, F(),
         "100-user load test: error rate, 95th percentile and throughput on the local copy (blue) and on Hostinger (orange).")
c.body("**Local copy: passed.** 0 errors in 13,400 requests; every test case stayed under 220 ms and the "
       "95th percentile was 87 ms. APDEX was 1.000 for every sampler.")
c.figure(SHOTS / "jmeter-load-local_dashboard.png", 6.2, F(),
         "JMeter dashboard, local load test — APDEX 1.000 and 100 % passed requests (4-JMeter-Load-Local/html-report).")
c.figure(SHOTS / "jmeter-load-local_response-times-over-time.png", 6.2, F(),
         "JMeter dashboard, local load test — response times over time per test case stay flat under 100 users.")
c.body("**Hostinger: failed.** The first error (HTTP 500 on TC1.3 valid login) came 21 s into the ramp-up. "
       "From 30 s to 210 s about half of all requests failed with HTTP 500 \"Database connection failed\", refused "
       "TLS connections and follow-on 401/403/419 errors when logins failed. From 210 s Hostinger's CDN firewall "
       "blocked the test PC completely and every request was refused.")
c.figure(SHOTS / "chart_load_errors_over_time.png", 6.2, F(),
         "Error rate over time (10 s buckets): the local copy stays at 0 %; Hostinger climbs to ~50 % and hits 100 % once its firewall blocks the test PC.")
c.figure(SHOTS / "jmeter-load-hosted_response-codes-per-second.png", 6.2, F(),
         "JMeter dashboard, Hostinger load test — response codes per second: HTTP 500 and 401/403 grow during the test, then only SSL connection errors remain.")
c.body("Errors by type on Hostinger: 3,895 TLS connections refused · 2,609 HTTP 500 · 779 HTTP 403 · 452 HTTP 401 · "
       "90 HTTP 419. Afterwards Hostinger kept showing a \"Checking your browser\" bot check (HTTP 403) to the test PC.")

# ======================= §9.4 Stress test =======================
c.h2("9.4  Stress test — local copy", "h2_9_4")
c.body("Because Hostinger blocks sustained load, the stress profile was run against the local copy only: "
       "**125, 250, 500, 750 and 1,000 concurrent users, 3 minutes per step**, 60 s ramp-up and 0.1–0.4 s think "
       "time. Breaking point = the first step with more than ~1 % errors or p95 above 5 s.")
c.table(T(), "Stress test steps (local copy, test-case samplers)",
        ["Users", "Requests", "Throughput", "Errors", "Avg", "p95", "Main errors"],
        [["125", "36,270", "200.8 /s", "23.43 %", "270 ms", "588 ms", "HTTP 500 \"Database connection failed\""],
         ["250", "35,960", "198.2 /s", "31.01 %", "798 ms", "1,725 ms", "HTTP 500, then 401/419"],
         ["500", "36,956", "203.3 /s", "27.81 %", "1,784 ms", "3,774 ms", "HTTP 500, 401"],
         ["750", "61,555", "334.4 /s", "77.12 %", "1,593 ms", "5,926 ms", "HTTP 500, 502, socket errors"],
         ["1,000", "153,684", "819.1 /s", "93.05 %", "734 ms", "4,738 ms", "Connections refused, 500, 502"]],
        [800, 1100, 1100, 1050, 1000, 1050, 2926], numeric=(0, 1, 2, 3, 4, 5))
c.body("")
c.figure(SHOTS / "chart_stress_steps.png", 6.2, F(),
         "Stress test: throughput is flat at ~200 requests/s from 125 to 500 users while errors and p95 rise — the system is saturated. "
         "Higher throughput at 750–1,000 users is fast failures, not useful work.")
c.figure(SHOTS / "jmeter-stress-1000_active-threads.png", 6.2, F(),
         "JMeter dashboard, 1,000-user step — active threads per scenario (200 users in each of 5 scenarios).")
c.figure(SHOTS / "jmeter-stress-1000_response-codes-per-second.png", 6.2, F(),
         "JMeter dashboard, 1,000-user step — response codes per second: connection-refused errors dominate.")
c.figure(SHOTS / "jmeter-stress-500_response-time-percentiles.png", 6.2, F(),
         "JMeter dashboard, 500-user step — response time percentiles.")
c.bullet("**Breaking point: below 125 concurrent users** on this setup (23 % errors at the first step).")
c.bullet("**Root cause of the HTTP 500s:** every saved 500 body is the site's own \"Database connection failed\" page "
         "(`includes/bootstrap.php`). MariaDB was never the limit (9 of 500 connections used); Windows ran out of local "
         "ports because each request opens and closes a new MySQL connection (~49,800 sockets in TIME_WAIT).")
c.bullet("**Same pattern on Hostinger:** the hosted site returned the same error under 100 users, most likely hitting the "
         "shared plan's connection / process limit.")
c.bullet("**Threat to validity:** JMeter, nginx, PHP and MariaDB shared one PC, so these figures are a lower bound, "
         "not a production capacity.")

# ======================= §9.5 Demo Web Shop =======================
c.h2("9.5  Demo Web Shop — public demo site (e-commerce baseline)", "h2_9_5")
c.body("To show the JMeter approach on the course brief's own kind of site, a separate light load test was run "
       "against the public practice shop **demowebshop.tricentis.com** (`DemoWebShop_Load.jmx`). It follows a "
       "shopper through 6 test cases — home page, Books category, search, product page, add to cart (AJAX, JSON "
       "check) and cart — with a cookie manager per user, text and status assertions and a 3,000 ms SLA. Load was "
       "kept light on purpose because the site is shared: **10 users, 30 s ramp-up, 2 minutes, 2–4 s think time**.")
s_rows = [["TC01", "Home page", "56", "584", "650", "0 %"],
          ["TC02", "Books category", "56", "376", "399", "0 %"],
          ["TC03", "Search for computer", "53", "547", "586", "0 %"],
          ["TC04", "Product page", "52", "396", "406", "0 %"],
          ["TC05", "Add product to cart (AJAX)", "48", "220", "250", "0 %"],
          ["TC06", "Shopping cart shows product", "47", "409", "434", "0 %"],
          ["**Total**", "", "**312**", "**427**", "**577**", "**0 %**"]]
c.table(T(), "Demo Web Shop light load test (10 users, 2 min) — times in ms",
        ["TC", "Test case", "Requests", "Avg", "p90", "Errors"], s_rows,
        [900, 3526, 1150, 1150, 1150, 1150], numeric=(2, 3, 4, 5))
c.body("")
c.figure(SHOTS / "chart_demowebshop.png", 6.2, F(),
         "Demo Web Shop: average and 90th-percentile response time per test case — all far below the 3,000 ms SLA, 0 errors.")
c.figure(SHOTS / "jmeter-demowebshop_dashboard.png", 6.2, F(),
         "JMeter dashboard, Demo Web Shop — APDEX and 100 % passed requests (6-JMeter-DemoWebShop/html-report).")
c.figure(SHOTS / "jmeter-demowebshop_response-times-over-time.png", 6.2, F(),
         "JMeter dashboard, Demo Web Shop — response times over time per test case.")
c.body("A repeat run gave the same result (311 requests, 0 errors, p90 582 ms), so the baseline is stable.")

# ======================= §9.6 How to run =======================
c.h2("9.6  Running the JMeter tests (local, Hostinger, Demo Web Shop)", "h2_9_6")
c.body("`run-jmeter.ps1` runs any profile against either target. It calls JMeter's jar directly, so it also works "
       "from folders whose path contains \"&\" (where `jmeter.bat` fails). Each run writes "
       "`results\\<target>-<test>-<time>\\html-report\\index.html`.")
c.code(["cd project\\MyVibe\\jmeter",
        ".\\run-jmeter.ps1 -Target local     -Test load     # 100 users, 5 min",
        ".\\run-jmeter.ps1 -Target hostinger -Test light    # 25 users, 3 min (allowlist your IP first)",
        ".\\run-jmeter.ps1 -Target local     -Test stress   # 125 → 1,000 users, one report per step",
        ".\\run-jmeter.ps1 -Target local     -Test smoke    # 5 users, 30 s quick check",
        "",
        "cd project\\DemoWebShop-jmeter",
        ".\\run-light-load.ps1 -Threads 10 -Duration 120   # Demo Web Shop light load"])

# ======================= TOC lines =======================
def toc_line(after_text, text, anchor, level_template_text):
    tmpl = find(level_template_text)._p
    p = copy.deepcopy(tmpl)
    p.find(qn("w:hyperlink")).set(qn("w:anchor"), anchor)
    hl = p.find(qn("w:hyperlink"))
    runs = hl.findall(qn("w:r"))
    runs[0].find(qn("w:t")).text = text
    for r in runs[1:]:
        hl.remove(r)
    for pe in hl.findall(qn("w:proofErr")):
        hl.remove(pe)
    find(after_text)._p.addnext(p)
    return p


toc_93 = find("9.3  Stress test status")
hl = toc_93._p.find(qn("w:hyperlink"))
rs = hl.findall(qn("w:r"))
rs[0].find(qn("w:t")).text = "9.3  Load test — local copy vs Hostinger (100 users)"
for r in rs[1:]:
    hl.remove(r)
toc_line("8.2  Execution timing summary", "8.3  Selenium reports — hosted and local runs", "h2_8_3", "8.2  Execution timing summary")
toc_line("9.3  Load test — local copy vs Hostinger", "9.6  Running the JMeter tests (local, Hostinger, Demo Web Shop)", "h2_9_6", "9.2  Load test results")
toc_line("9.3  Load test — local copy vs Hostinger", "9.5  Demo Web Shop — public demo site (e-commerce baseline)", "h2_9_5", "9.2  Load test results")
toc_line("9.3  Load test — local copy vs Hostinger", "9.4  Stress test — local copy", "h2_9_4", "9.2  Load test results")

# ======================= refresh summary text and tables =======================
tbls = d.tables
# Table 2 test environment
env = next(t for t in tbls if t.rows[0].cells[0].text == "Component")
add_row(env, ["Final runs (2–3 Dec 2026)", "Windows 11 PC · Java 25 · Maven 3.9.16 · Selenium 4.27 + TestNG 7.10 (headless Chrome) · Apache JMeter 5.6.3"])
add_row(env, ["Local target", "http://localhost:8080 — nginx 1.26 + 8 PHP 8.3 FastCGI workers + MariaDB 10.6"])
add_row(env, ["Hosted target", "https://resolute-mediumblue-opossum-04.hostingersite.com — Hostinger shared hosting, PHP 8.3, behind Hostinger CDN"])
add_row(env, ["Demo e-commerce site", "https://demowebshop.tricentis.com — public practice shop (light load only)"])
# Table 4 JMeter design
des = next(t for t in tbls if t.rows[0].cells[0].text == "Element")
set_cell(des, len(des.rows) - 1, 1,
         "Load: 100 users × 5 min, think time 1–3 s — executed on local and Hostinger (§9.3). "
         "Stress: 125 → 1,000 users in 5 steps — executed on the local copy (§9.4). "
         "Demo Web Shop: 10 users × 2 min (§9.5).")
# Table 5 key results
kr = next(t for t in tbls if t.rows[0].cells[0].text == "Measure")
add_row(kr, ["Selenium on Hostinger and local", "25 / 25 on both", "Final runs 2–3 Dec 2026 (§8.3)"])
add_row(kr, ["100-user load, local", "0.00 % errors", "p95 87 ms — PASS (§9.3)"])
add_row(kr, ["100-user load, Hostinger", "74 % errors", "DB connection errors, then firewall block — FAIL (§9.3)"])
add_row(kr, ["Stress breaking point (local)", "< 125 users", "Throughput capped at ~200 req/s (§9.4)"])
add_row(kr, ["Demo Web Shop, 10 users", "0 errors / 312", "p90 577 ms, SLA 3,000 ms (§9.5)"])
# Limitations
lim = next(t for t in tbls if t.rows[0].cells[0].text == "Limitation")
for r in range(1, len(lim.rows)):
    k = lim.rows[r].cells[0].text
    if k.startswith("Stand-in TestNG"):
        set_cell(lim, r, 2, "Resolved: real mvn test runs on 2–3 Dec produced TestNG/Surefire reports (2-Selenium-Local)")
    elif k.startswith("JMeter replayed"):
        set_cell(lim, r, 2, "Resolved: JMeter 5.6.3 HTML dashboards for load, stress and Demo Web Shop (§9.3–9.5)")
    elif k.startswith("Local environment"):
        set_cell(lim, r, 2, "Done: load test repeated on Hostinger (§9.3); it failed under 100 users")
    elif k.startswith("Short load window"):
        set_cell(lim, r, 2, "Done: 5-minute, 100-user load profile run (§9.3)")
add_row(lim, ["Single-PC stress test", "JMeter and the whole web stack shared one Windows PC and its 16,384 ports",
              "Treat stress figures as a lower bound; repeat on separate machines"])
# Artifact inventory
art = next(t for t in tbls if t.rows[0].cells[0].text == "Artifact")
add_row(art, ["1-Selenium-Hosted/, 2-Selenium-Local/", "Selenium HTML reports, TestNG HTML and XML of the final runs"])
add_row(art, ["3-…, 4-JMeter-Load-*/, 5-JMeter-Stress-Local/", "JMeter HTML dashboards: load (hosted, local) and 5 stress steps"])
add_row(art, ["6-JMeter-DemoWebShop/", "Demo Web Shop JMeter plan and HTML dashboard"])
add_row(art, ["0-Report/screenshots/", "All graphs and report screenshots used in this report"])
add_row(art, ["SUMMARY.html", "One-page summary of every run"])

# Residual risk, conclusion, recommendation
set_par(find("Capacity on Hostinger is unknown"),
        "**Capacity on Hostinger is below 100 concurrent users:** the load test hit HTTP 500 \"Database connection failed\" "
        "after 21 s and the CDN firewall blocked the test PC after ~210 s (§9.3).")
set_par(find("All 50 test cases pass"),
        "All 50 functional and request-level test cases pass: the 25 Selenium cases pass on both the live Hostinger "
        "site and the local copy, and the 25 JMeter cases show 0 errors for 50 and 100 concurrent users on the local copy. "
        "Testing found three real website defects — two in logout and one layout defect that hid the Log out button on "
        "short screens — all fixed and re-verified. The open item is **capacity**: Hostinger fails under the 100-user "
        "load profile and the local stress test breaks below 125 users, both because every request opens a new database "
        "connection (§9.3–9.4). A light test of the public Demo Web Shop passed with 0 errors (§9.5).")
set_par(find("Run mvn test and the JMeter load/stress scripts"),
        "Open one persistent database connection per PHP worker (`PDO::ATTR_PERSISTENT => true`) and return HTTP 503 + "
        "Retry-After (JSON for `/api/*`) when the database is unavailable; then re-run the Hostinger load test with the "
        "tester's IP allowlisted.")

# ======================= renumber captions & references =======================
cap_re = re.compile(r"^(Table|Figure) (\d+) — ")
mapping = {"Table": {}, "Figure": {}}
counters = {"Table": 0, "Figure": 0}
body = d.element.body
for p in body.iter(qn("w:p")):
    ptext = "".join(t.text or "" for t in p.iter(qn("w:t"))).lstrip()
    m = cap_re.match(ptext)
    if m:
        kind, num = m.group(1), int(m.group(2))
        counters[kind] += 1
        mapping[kind][num] = counters[kind]

ref_re = re.compile(r"\b(Table|Figure|Figures|Tables) (\d+)(?:(–| and | to )(\d+))?")


def renum(match):
    kind = "Table" if match.group(1).startswith("Table") else "Figure"
    a = mapping[kind].get(int(match.group(2)), int(match.group(2)))
    out = f"{match.group(1)} {a}"
    if match.group(4):
        b = mapping[kind].get(int(match.group(4)), int(match.group(4)))
        out += f"{match.group(3)}{b}"
    return out


for t in body.iter(qn("w:t")):
    if t.text and ("Table" in t.text or "Figure" in t.text):
        t.text = ref_re.sub(renum, t.text)

DST.parent.mkdir(exist_ok=True)
d.save(DST)
print("figures:", counters["Figure"], "tables:", counters["Table"])
print("saved", DST)
