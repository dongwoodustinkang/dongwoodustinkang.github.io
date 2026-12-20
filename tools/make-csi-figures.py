#!/usr/bin/env python3
"""Paper-style vector figures for the CSI project page (no packages needed).

    python3 tools/make-csi-figures.py

writes
    assets/images/csi-project-2025/csi25-time-sync-arch.svg   4-stage time-synchronisation pipeline
    assets/images/csi-project-2025/csi25-timelocked.svg       TimeLocked process, (a) before / (b) after

Both are 1200 px wide and shown at up to 980 px, so the smallest text here (16) stays about 13 px on screen.
Each also gets a -mobile.svg twin (600 px wide, stacked vertically) that phones show instead.
Receiver colours are the Okabe–Ito colour-blind-safe palette.
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "images" / "csi-project-2025"
C = ["#D55E00", "#0072B2", "#009E73", "#E69F00"]          # ESP 0..3
L = ["#F7D9C6", "#C7E1F2", "#C6EADF", "#FBE8C4"]          # light fills
INK, SUB, GRID, ERR = "#1a1a1a", "#5b636d", "#cfd4db", "#B3261E"
FONT = 'font-family="Helvetica Neue, Helvetica, Arial, sans-serif"'


class Svg:
    def __init__(self, w, h):
        self.w, self.h, self.parts = w, h, []
        self.add(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">')
        self.add('<defs>'
                 f'<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="{INK}"/></marker>'
                 '<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
                 '<rect width="8" height="8" fill="#eef0f3"/><line x1="0" y1="0" x2="0" y2="8" stroke="#c3c8d0" stroke-width="2.5"/></pattern>'
                 '</defs>')
        self.add(f'<rect width="{w}" height="{h}" fill="#fff"/>')

    def add(self, s):
        self.parts.append(s)

    def text(self, x, y, t, size=16, weight=400, fill=INK, anchor="start", extra=""):
        self.add(f'<text x="{x:.1f}" y="{y:.1f}" {FONT} font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" {extra}>{t}</text>')

    def arrow(self, x1, y1, x2, y2, width=1.8, color=INK):
        self.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{width}" marker-end="url(#ah)"/>')

    def packet(self, x, y, d, kind="ok", w=20, h=28):
        if kind == "interp":
            self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="#fff" stroke="{C[d]}" stroke-width="1.6" stroke-dasharray="4 3"/>')
            return
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="{"#fff" if kind == "error" else L[d]}" stroke="{C[d]}" stroke-width="1.4"/>')
        if kind == "error":
            self.add(f'<path d="M{x+4} {y+5} {x+w-4} {y+h-5}M{x+w-4} {y+5} {x+4} {y+h-5}" stroke="{ERR}" stroke-width="2.2" stroke-linecap="round"/>')

    def box(self, x, y, w, h, title, sub="", fill="#fff", stroke=INK, size=18):
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{stroke}" stroke-width="1.5"/>')
        if sub:
            self.text(x + w / 2, y + h / 2 - 3, title, size, 700, INK, "middle")
            self.text(x + w / 2, y + h / 2 + 19, sub, 16, 400, SUB, "middle")
        else:
            self.text(x + w / 2, y + h / 2 + 6, title, size, 700, INK, "middle")

    def save(self, name):
        self.add("</svg>")
        (OUT / name).write_text("\n".join(self.parts), encoding="utf-8")


def time_sync_pipeline():
    s = Svg(1200, 560)
    PW, PT, PH = 270, 16, 528
    xs = [14, 318, 622, 926]
    steps = [("STEP 1", "MQTT Ingest &amp; Cleaning"), ("STEP 2", "Time Alignment"),
             ("STEP 3", "Aligned CSI Processing"), ("STEP 4", "On-device Inference")]
    for x, (step, title) in zip(xs, steps):
        s.add(f'<rect x="{x}" y="{PT}" width="{PW}" height="{PH}" rx="14" fill="#f8f9fb" stroke="#a3abb5" stroke-width="1.3" stroke-dasharray="6 5"/>')
        s.text(x + 20, PT + 34, step, 15, 700, SUB, extra='letter-spacing="1.5"')
        s.text(x + 20, PT + 64, title, 21, 700)
    for i in range(3):
        s.arrow(xs[i] + PW + 6, 280, xs[i + 1] - 6, 280, 2.2)

    rows = [150, 222, 294, 366]

    # STEP 1 — packets arrive staggered per receiver; corrupted ones are dropped.
    x0 = xs[0]
    starts = [0, 34, 10, 56]
    for d, y in enumerate(rows):
        s.text(x0 + 20, y + 20, f"ESP {d}", 18, 700, C[d])
        for k in range(6):
            px = x0 + 92 + starts[d] + k * 27
            if px + 20 > x0 + PW - 12:
                break
            s.packet(px, y, d, "error" if (d, k) in {(1, 2), (3, 1)} else "ok")
    s.add(f'<path d="M{x0+22} 437 l14 14M{x0+36} 437 l-14 14" stroke="{ERR}" stroke-width="2.4" stroke-linecap="round"/>')
    s.text(x0 + 46, 450, "error packet dropped", 17, 400, SUB)
    s.text(x0 + 20, 498, "unsynchronized arrivals", 17, 400, SUB)

    # STEP 2 — packets snapped into 0.1 s bins; gaps filled by linear interpolation.
    x0 = xs[1]
    gx = [x0 + 88 + k * 29 for k in range(7)]
    for g in gx:
        s.add(f'<line x1="{g}" y1="136" x2="{g}" y2="408" stroke="{GRID}" stroke-width="1.2"/>')
    s.add(f'<path d="M{gx[2]} 126 v-7 h29 v7" fill="none" stroke="{SUB}" stroke-width="1.5"/>')
    s.text(gx[2] + 14.5, 108, "0.1 s", 16, 700, SUB, "middle")
    for d, y in enumerate(rows):
        s.text(x0 + 20, y + 20, f"ESP {d}", 18, 700, C[d])
        for k in range(6):
            s.packet(gx[k] + 4.5, y, d, "interp" if (d, k) in {(1, 2), (3, 1)} else "ok")
    s.add(f'<rect x="{x0+22}" y="434" width="16" height="20" rx="2" fill="#fff" stroke="{SUB}" stroke-width="1.6" stroke-dasharray="4 3"/>')
    s.text(x0 + 46, 450, "linear interpolation", 17, 400, SUB)
    s.text(x0 + 20, 498, "9 packets per 0.1 s", 17, 400, SUB)

    # STEP 3 — fused tensor, then filtering.
    x0 = xs[2]
    fx, fy, fw, fh = x0 + 70, 132, 132, 84
    for k in range(3, -1, -1):
        s.add(f'<rect x="{fx + k*9}" y="{fy - k*7}" width="{fw}" height="{fh}" rx="2" fill="{L[k]}" stroke="{C[k]}" stroke-width="1.4"/>')
    for r in range(1, 5):
        s.add(f'<line x1="{fx}" y1="{fy + r*fh/5:.1f}" x2="{fx+fw}" y2="{fy + r*fh/5:.1f}" stroke="{C[0]}" stroke-opacity=".35"/>')
    s.text(fx + fw / 2, fy + fh + 24, "180 (2 s)", 16, 400, SUB, "middle")
    s.text(fx - 10, fy + fh / 2 + 6, "114", 16, 400, SUB, "end")
    s.text(fx + fw + 36, fy - 8, "× N", 17, 700)
    s.arrow(x0 + PW / 2, 252, x0 + PW / 2, 280)
    s.box(x0 + 22, 284, PW - 44, 64, "Butterworth LPF", "high-frequency noise")
    s.arrow(x0 + PW / 2, 350, x0 + PW / 2, 376)
    s.box(x0 + 22, 380, PW - 44, 64, "Background Removal", "static reflection (SVD)")
    s.text(x0 + PW / 2, 498, "180 × 114 × N block", 18, 700, INK, "middle")

    # STEP 4 — model choice and the three outputs.
    x0 = xs[3]
    s.box(x0 + 22, 100, PW - 44, 64, "TinyCNN", "runs on Android CPU", "#eaf2fb", "#0072B2")
    s.add(f'<rect x="{x0+22}" y="176" width="{PW-44}" height="40" rx="10" fill="#fff" stroke="#a3abb5" stroke-width="1.3" stroke-dasharray="5 4"/>')
    s.text(x0 + PW / 2, 202, "baselines: Transformer · SVM", 16, 400, SUB, "middle")
    s.arrow(x0 + PW / 2, 222, x0 + PW / 2, 252)
    for k, (t1, t2) in enumerate([("Activity", "4 classes"), ("Count", "3 classes"), ("Location", "Z0–Z3")]):
        y = 260 + k * 60
        s.add(f'<rect x="{x0+22}" y="{y}" width="{PW-44}" height="48" rx="24" fill="#fff" stroke="{INK}" stroke-width="1.4"/>')
        s.text(x0 + 44, y + 30, t1, 18, 700)
        s.text(x0 + PW - 44, y + 30, t2, 16, 400, SUB, "end")
    s.text(x0 + PW / 2, 498, "on-device, no cloud", 17, 400, SUB, "middle")
    s.save("csi25-time-sync-arch.svg")


def timelocked():
    s = Svg(1200, 520)
    rows = [128, 196, 264, 332]
    starts = [0, 120, 230, 52]          # ESP2 arrives last
    names = [f"ESP {d}" for d in range(4)]

    def panel(x0, label, title):
        s.text(x0, 40, label, 22, 700)
        s.text(x0 + 34, 40, title, 22, 700)

    def axis(x0, x1, lock_x):
        y = 392
        s.arrow(x0, y, x1 + 14, y, 1.6)
        s.text(x1 + 10, y + 30, "time", 16, 400, SUB, "end")
        s.add(f'<line x1="{lock_x}" y1="{y-6}" x2="{lock_x}" y2="{y+6}" stroke="{INK}" stroke-width="1.6"/>')

    def stream(x0, y, d, start, end, faded_until=None):
        # A receiver stream drawn as a run of packets; packets before `faded_until` are dropped.
        x = x0 + start
        while x + 10 <= end:
            gone = faded_until is not None and x + 10 <= faded_until
            fill, stroke, op = (("#fff", "#b9bfc8", ".9") if gone else (L[d], C[d], "1"))
            s.add(f'<rect x="{x:.1f}" y="{y}" width="10" height="34" rx="2" fill="{fill}" stroke="{stroke}" stroke-width="1.2" opacity="{op}"/>')
            x += 15

    def lock_marker(x, label=True):
        s.add(f'<line x1="{x}" y1="92" x2="{x}" y2="380" stroke="{ERR}" stroke-width="2.4" stroke-dasharray="7 5"/>')
        # padlock
        s.add(f'<path d="M{x-7} 76 v-6 a7 7 0 0 1 14 0 v6" fill="none" stroke="{ERR}" stroke-width="2.2"/>')
        s.add(f'<rect x="{x-11}" y="75" width="22" height="16" rx="3" fill="{ERR}"/>')
        if label:
            s.text(x, 430, "lock = latest start time", 17, 700, ERR, "middle")

    # (a) asynchronous arrival
    ax, aend = 110, 520
    panel(20, "(a)", "Asynchronous arrival")
    for d, y in enumerate(rows):
        s.text(20, y + 23, names[d], 18, 700, C[d])
        stream(ax, y, d, starts[d], aend)
    lock = ax + max(starts)
    axis(ax, aend, lock)
    lock_marker(lock)

    # middle arrow
    s.arrow(552, 264, 622, 264, 3)
    s.text(587, 248, "Lock", 16, 700, INK, "middle")
    s.text(587, 296, "+ Pop", 16, 700, INK, "middle")

    # (b) after TimeLocked: drop everything before the lock, keep one aligned window
    bx, bend = 735, 1170
    panel(650, "(b)", "After TimeLocked alignment")
    lock_b = bx + max(starts)
    s.add(f'<rect x="{bx-6}" y="112" width="{lock_b - bx + 6}" height="270" rx="6" fill="url(#hatch)"/>')
    s.text((bx + lock_b) / 2, 104, "Pop (discarded)", 17, 700, SUB, "middle")
    for d, y in enumerate(rows):
        s.text(650, y + 23, names[d], 18, 700, C[d])
        stream(bx, y, d, starts[d], bend, faded_until=lock_b)
    win_end = lock_b + 180
    s.add(f'<rect x="{lock_b}" y="114" width="{win_end - lock_b}" height="266" rx="8" fill="none" stroke="{INK}" stroke-width="2.6"/>')
    s.add(f'<path d="M{lock_b} 452 v8 h{win_end - lock_b} v-8" fill="none" stroke="{INK}" stroke-width="1.6"/>')
    s.text(1188, 488, "2 s window → aligned 180 × 114 × 4 block", 17, 700, INK, "end")
    axis(bx, bend, lock_b)
    lock_marker(lock_b, label=False)
    s.save("csi25-timelocked.svg")


# ── Phone layouts ──────────────────────────────────────────────
# 600 px wide and shown at about 310–360 px, so text here is drawn at 22–30 px to land near 12–15 px.

def time_sync_pipeline_mobile():
    W, PH, GAP, TOP = 600, 176, 46, 8
    H = TOP * 2 + 4 * PH + 3 * GAP
    s = Svg(W, H)
    steps = [("STEP 1", "MQTT Ingest", ["Drop broken packets"]),
             ("STEP 2", "Time Alignment", ["9 packets per 0.1 s,", "gaps interpolated"]),
             ("STEP 3", "CSI Processing", ["Butterworth LPF +", "SVD background removal"]),
             ("STEP 4", "On-device Inference", ["TinyCNN on Android CPU"])]
    AX, AW = 372, 210                     # illustration box (x, width)
    for i, (step, title, lines) in enumerate(steps):
        y = TOP + i * (PH + GAP)
        s.add(f'<rect x="4" y="{y}" width="{W-8}" height="{PH}" rx="18" fill="#f8f9fb" stroke="#a3abb5" stroke-width="1.6" stroke-dasharray="7 6"/>')
        s.text(28, y + 44, step, 20, 700, SUB, extra='letter-spacing="1.5"')
        s.text(28, y + 82, title, 30, 700)
        for k, line in enumerate(lines):
            s.text(28, y + 120 + k * 30, line, 22, 400, SUB)
        if i < 3:
            s.arrow(W / 2, y + PH + 6, W / 2, y + PH + GAP - 6, 2.6)
        cy = y + 30
        if i in (0, 1):                   # four packet rows
            for d in range(4):
                ry = cy + d * 30
                if i == 1:
                    for k in range(6):
                        s.add(f'<line x1="{AX + k*34}" y1="{cy-4}" x2="{AX + k*34}" y2="{cy+118}" stroke="{GRID}" stroke-width="1.2"/>') if d == 0 else None
                for k in range(5):
                    if i == 0:
                        px = AX + [0, 26, 8, 44][d] + k * 30
                        kind = "error" if (d, k) in {(1, 2), (3, 1)} else "ok"
                    else:
                        px = AX + 9 + k * 34
                        kind = "interp" if (d, k) in {(1, 2), (3, 1)} else "ok"
                    if px + 18 <= AX + AW:
                        s.packet(px, ry, d, kind, w=18, h=22)
        elif i == 2:                      # stacked tensor slices
            fx, fy, fw, fh = AX + 40, cy + 22, 120, 84
            for k in range(3, -1, -1):
                s.add(f'<rect x="{fx + k*10}" y="{fy - k*8}" width="{fw}" height="{fh}" rx="3" fill="{L[k]}" stroke="{C[k]}" stroke-width="1.6"/>')
            s.text(fx + fw / 2, fy + fh + 26, "180 × 114 × N", 20, 700, INK, "middle")
        else:                             # three outputs
            for k, t in enumerate(["Activity", "Count", "Location"]):
                py = cy + k * 42
                s.add(f'<rect x="{AX}" y="{py}" width="{AW}" height="34" rx="17" fill="#fff" stroke="{INK}" stroke-width="1.6"/>')
                s.text(AX + AW / 2, py + 24, t, 20, 700, INK, "middle")
    s.save("csi25-time-sync-arch-mobile.svg")


def timelocked_mobile():
    W = 600
    s = Svg(W, 900)
    starts = [0, 90, 168, 40]
    X0, XEND, ROWS = 108, 580, 56

    def stream(y, d, start, faded_until=None):
        x = X0 + start
        while x + 9 <= XEND:
            gone = faded_until is not None and x + 9 <= faded_until
            fill, stroke = ("#fff", "#b9bfc8") if gone else (L[d], C[d])
            s.add(f'<rect x="{x:.1f}" y="{y}" width="9" height="34" rx="2" fill="{fill}" stroke="{stroke}" stroke-width="1.3"/>')
            x += 14

    def panel(top, label, title, after):
        s.text(12, top + 30, f"{label}  {title}", 28, 700)
        lock = X0 + max(starts)
        rows = [top + 104 + d * ROWS for d in range(4)]
        if after:
            s.add(f'<rect x="{X0-6}" y="{rows[0]-12}" width="{lock - X0 + 6}" height="{ROWS*3 + 58}" rx="6" fill="url(#hatch)"/>')
            s.text((X0 + lock) / 2, rows[0] - 22, "Pop", 22, 700, SUB, "middle")
        for d, y in enumerate(rows):
            s.text(12, y + 26, f"ESP {d}", 24, 700, C[d])
            stream(y, d, starts[d], faded_until=lock if after else None)
        bottom = rows[-1] + 50
        if after:
            win = lock + 190
            s.add(f'<rect x="{lock}" y="{rows[0]-10}" width="{win - lock}" height="{ROWS*3 + 54}" rx="8" fill="none" stroke="{INK}" stroke-width="3"/>')
        s.add(f'<line x1="{lock}" y1="{rows[0]-16}" x2="{lock}" y2="{bottom}" stroke="{ERR}" stroke-width="2.8" stroke-dasharray="8 6"/>')
        s.add(f'<path d="M{lock-8} {rows[0]-34} v-7 a8 8 0 0 1 16 0 v7" fill="none" stroke="{ERR}" stroke-width="2.6"/>')
        s.add(f'<rect x="{lock-13}" y="{rows[0]-35}" width="26" height="19" rx="3" fill="{ERR}"/>')
        s.arrow(X0, bottom, XEND + 10, bottom, 2)
        s.text(XEND + 10, bottom + 32, "time", 22, 400, SUB, "end")
        note = "aligned 2 s block → 180 × 114 × 4" if after else "lock = latest start"
        s.text(X0 if after else lock, bottom + 32, note, 22, 700, INK if after else ERR, "start" if after else "middle")
        return bottom + 44

    end_a = panel(6, "(a)", "Asynchronous arrival", False)
    s.arrow(W / 2, end_a + 6, W / 2, end_a + 58, 3)
    s.text(W / 2 + 22, end_a + 40, "Lock + Pop", 22, 700, INK, "start")
    end_b = panel(end_a + 70, "(b)", "After TimeLocked", True)
    s.parts[0] = s.parts[0].replace('viewBox="0 0 600 900"', f'viewBox="0 0 600 {end_b + 8}"').replace('height="900"', f'height="{end_b + 8}"')
    s.parts[2] = s.parts[2].replace('height="900"', f'height="{end_b + 8}"')
    s.save("csi25-timelocked-mobile.svg")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    time_sync_pipeline()
    timelocked()
    time_sync_pipeline_mobile()
    timelocked_mobile()
    print("wrote the desktop and -mobile versions of csi25-time-sync-arch.svg and csi25-timelocked.svg to", OUT)
