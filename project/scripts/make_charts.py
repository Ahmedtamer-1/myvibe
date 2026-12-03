"""Summary charts for the report (PNG, 200 dpi). Run from D:\\Work\\v&v:  python project/scripts/make_charts.py"""
import csv
import json
import pathlib
from collections import defaultdict

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = pathlib.Path(".")
OUT = ROOT / "0-Report" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
BLUE, ORANGE, AQUA = "#257de0", "#f47230", "#00b894"
TXT, TXT2, GRID = "#191919", "#666666", "#e6e6e6"

plt.rcParams.update({
    "font.family": "Segoe UI", "font.size": 10, "axes.edgecolor": "#bbbbbb",
    "axes.labelcolor": TXT2, "xtick.color": TXT2, "ytick.color": TXT2,
    "axes.spines.top": False, "axes.spines.right": False, "axes.grid": True,
    "grid.color": GRID, "grid.linewidth": 0.8, "axes.axisbelow": True,
    "axes.titlesize": 11, "axes.titleweight": "bold", "axes.titlecolor": TXT,
})


def save(fig, name):
    fig.tight_layout()
    fig.savefig(OUT / name, dpi=200, facecolor="white")
    plt.close(fig)
    print("wrote", name)


def label_bars(ax, bars, fmt):
    for b in bars:
        ax.annotate(fmt(b.get_height()), (b.get_x() + b.get_width() / 2, b.get_height()),
                    xytext=(0, 3), textcoords="offset points", ha="center", color=TXT, fontsize=9)


# 1. Load test, 100 users: local vs Hostinger (test-case samplers, figures from SUMMARY.html)
sites = ["Local (localhost:8080)", "Hostinger (live)"]
fig, axes = plt.subplots(1, 3, figsize=(10, 3.4))
for ax, title, vals, fmt in [
    (axes[0], "Error rate (%)", [0.0, 74.0], lambda v: f"{v:.1f}%"),
    (axes[1], "95th percentile (ms)", [87, 288], lambda v: f"{v:.0f}"),
    (axes[2], "Throughput (req/s)", [44.6, 40.9], lambda v: f"{v:.1f}"),
]:
    bars = ax.bar(sites, vals, color=[BLUE, ORANGE], width=0.55, edgecolor="white", linewidth=2)
    label_bars(ax, bars, fmt)
    ax.set_title(title)
    ax.tick_params(axis="x", labelsize=8.5)
    ax.margins(y=0.15)
fig.suptitle("JMeter load test - 100 users, 5 min: local copy vs Hostinger", color=TXT, fontweight="bold")
save(fig, "chart_load_local_vs_hostinger.png")


# 2. Error rate over time, from the raw JTL files (10 s buckets, test-case samplers only)
def error_series(jtl):
    buckets = defaultdict(lambda: [0, 0])
    t0 = None
    with open(jtl, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if not r["label"].startswith("TC"):
                continue
            ts = int(r["timeStamp"])
            t0 = ts if t0 is None else min(t0, ts)
            b = buckets[ts // 10000]
            b[0] += 1
            b[1] += r["success"] != "true"
    keys = sorted(buckets)
    return [(k * 10 - keys[0] * 10) for k in keys], [100 * buckets[k][1] / buckets[k][0] for k in keys]


res = ROOT / "project/MyVibe/jmeter/results"
fig, ax = plt.subplots(figsize=(10, 3.6))
for path, colr, name in [(res / "local-load-20261203-000617/results.jtl", BLUE, "Local"),
                         (res / "load-20261202-232425/results.jtl", ORANGE, "Hostinger")]:
    if path.exists():
        x, y = error_series(path)
        ax.plot(x, y, color=colr, linewidth=2, label=name)
        ax.annotate(name, (x[-1], y[-1]), xytext=(6, 0), textcoords="offset points", color=TXT, va="center")
ax.axvline(210, color=TXT2, linestyle="--", linewidth=1)
ax.text(213, 50, "Hostinger firewall\nblocks the test PC", color=TXT2, fontsize=9)
ax.set_xlabel("Seconds into test")
ax.set_ylabel("Errors (%)")
ax.set_ylim(-3, 105)
ax.set_title("Error rate over time - 100-user load test")
ax.legend(frameon=False, loc="upper left")
save(fig, "chart_load_errors_over_time.png")

# 3. Stress test steps (local copy, test-case samplers, figures from SUMMARY.html)
users = [125, 250, 500, 750, 1000]
tput = [200.8, 198.2, 203.3, 334.4, 819.1]
errs = [23.43, 31.01, 27.81, 77.12, 93.05]
p95 = [588, 1725, 3774, 5926, 4738]
fig, axes = plt.subplots(1, 3, figsize=(10, 3.4))
for ax, title, vals, fmt in [(axes[0], "Throughput (req/s)", tput, "{:.0f}"),
                             (axes[1], "Error rate (%)", errs, "{:.0f}%"),
                             (axes[2], "95th percentile (ms)", p95, "{:,.0f}")]:
    ax.plot(users, vals, color=BLUE, linewidth=2, marker="o", markersize=7,
            markeredgecolor="white", markeredgewidth=2)
    for u, v in zip(users, vals):
        ax.annotate(fmt.format(v), (u, v), xytext=(0, 7), textcoords="offset points", ha="center",
                    fontsize=8.5, color=TXT)
    ax.set_title(title)
    ax.set_xlabel("Concurrent users")
    ax.set_xticks(users)
    ax.tick_params(axis="x", labelsize=8)
    ax.margins(y=0.18)
axes[2].axhline(5000, color=TXT2, linestyle="--", linewidth=1)
axes[2].text(130, 5150, "5 s limit", color=TXT2, fontsize=8.5)
fig.suptitle("JMeter stress test - local copy, 3 min per step", color=TXT, fontweight="bold")
save(fig, "chart_stress_steps.png")

# 4. DemoWebShop light load: average and p90 per test case
s = json.load(open(ROOT / "6-JMeter-DemoWebShop/html-report/statistics.json"))
rows = sorted([(k, v) for k, v in s.items() if k != "Total"], key=lambda kv: kv[0])
names = [k for k, _ in rows]
avg = [v["meanResTime"] for _, v in rows]
p90 = [v["pct1ResTime"] for _, v in rows]
fig, ax = plt.subplots(figsize=(10, 3.6))
y = range(len(names))
ax.barh([i + 0.2 for i in y], avg, height=0.36, color=BLUE, label="Average", edgecolor="white", linewidth=2)
ax.barh([i - 0.2 for i in y], p90, height=0.36, color=AQUA, label="90th percentile", edgecolor="white", linewidth=2)
for i, (a, p) in enumerate(zip(avg, p90)):
    ax.text(a + 8, i + 0.2, f"{a:.0f}", va="center", fontsize=8.5, color=TXT)
    ax.text(p + 8, i - 0.2, f"{p:.0f}", va="center", fontsize=8.5, color=TXT)
ax.set_yticks(list(y), names)
ax.invert_yaxis()
ax.axvline(3000, color=TXT2, linestyle="--", linewidth=1)
ax.set_xlim(0, 800)
ax.grid(axis="y", visible=False)
ax.set_xlabel("Response time (ms)  -  SLA 3,000 ms, 0 errors in 312 requests")
ax.set_title("Demo Web Shop (demowebshop.tricentis.com) - 10 users, 2 min")
ax.legend(frameon=False, loc="lower right")
save(fig, "chart_demowebshop.png")
