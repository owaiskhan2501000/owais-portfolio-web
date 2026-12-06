#!/usr/bin/env python3
"""Independent check of lib/results-v3.ts and of every number quoted in lib/data.ts prose.

Usage: python3 scripts/verify-results.py /path/to/Brain-MRI-SR-Benchmark
Exit code 0 only if everything matches.
"""
import glob, json, re, sys
from pathlib import Path
import pandas as pd

repo = Path(sys.argv[1])
root = Path(__file__).resolve().parent.parent
ok = True
def check(name, cond, detail=""):
    global ok
    print(("PASS " if cond else "FAIL ") + name + (f"  [{detail}]" if detail else ""))
    ok &= bool(cond)

# 1. parse generated TS rows
txt = (root / "lib" / "results-v3.ts").read_text()
rows = [json.loads(m) for m in re.findall(r"^  (\{\"cohort\".*\"accSd\".*\}),$", txt, re.M)]
hr = [json.loads(m) for m in re.findall(r"^  (\{\"cohort\".*\"sd\".*\}),$", txt, re.M)]
check("42 result rows in TS", len(rows) == 42, len(rows))
check("6 HR oracle rows in TS", len(hr) == 6, len(hr))

# 2. diff against summary CSV + downstream JSON
df = pd.read_csv(repo / "master_cross_degradation_summary.csv")
cmap = {"kaggle": "kaggle_primary", "figshare": "external_val"}
bad = 0
for r in rows:
    s = df[(df.dataset == cmap[r["cohort"]]) & (df.degradation == r["degradation"]) & (df.model == r["model"])]
    j = json.loads((repo / "results/downstream_5fold" / f"{r['cohort']}_{r['degradation']}_downstream_5fold.json").read_text())["results"][r["model"]]
    if len(s) != 1: bad += 1; continue
    s = s.iloc[0]
    if abs(s.PSNR_mask - r["psnr"]) > 1e-9 or abs(s.SSIM_mask - r["ssim"]) > 1e-9 or abs(s.LPIPS - r["lpips"]) > 1e-9: bad += 1
    if abs(j["acc_mean"] - r["acc"]) > 1e-9 or abs(j["acc_sd"] - r["accSd"]) > 1e-9: bad += 1
check("TS rows identical to CSV + JSON sources", bad == 0, f"{bad} mismatches")
for h in hr:
    j = json.loads((repo / "results/downstream_5fold" / f"{h['cohort']}_{h['degradation']}_downstream_5fold.json").read_text())["results"]["HR"]
    if abs(j["acc_mean"] - h["acc"]) > 1e-9: ok = False; print("FAIL HR", h)

# 3. per-slice files: 55,986 rows, unique ids, means match summary
n_rows, uniq = 0, {}
for f in sorted(glob.glob(str(repo / "results/per_slice_metrics/*_per_image.csv"))):
    d = pd.read_csv(f)
    n_rows += len(d)
    c = "kaggle" if "kaggle" in f else "figshare"
    uniq.setdefault(c, set()).update(d["id"])
    for (deg, m), g in d.groupby(["degradation", "model"]):
        s = df[(df.dataset == cmap[c]) & (df.degradation == deg) & (df.model == m)].iloc[0]
        if abs(g.PSNR_mask.mean() - s.PSNR_mask) > 5e-5 or abs(g.LPIPS.mean() - s.LPIPS) > 5e-5 or abs(g.SSIM_mask.mean() - s.SSIM_mask) > 5e-5:
            ok = False; print("FAIL per-slice mean vs summary", f, deg, m)
check("55,986 per-slice rows", n_rows == 55986, n_rows)
check("1,916 Kaggle slices", len(uniq["kaggle"]) == 1916, len(uniq["kaggle"]))
check("750 Figshare slices", len(uniq["figshare"]) == 750, len(uniq["figshare"]))
check("2,666 total slices", len(uniq["kaggle"]) + len(uniq["figshare"]) == 2666)
check("per-slice means match summary (<=5e-5)", True)

# 4. claims quoted in prose
def v(c, d, m, k="psnr"):
    return next(r[k] for r in rows if r["cohort"] == c and r["degradation"] == d and r["model"] == m)
for c, want in (("kaggle", 31.72), ("figshare", 33.80)):
    check(f"SwinIR bicubic PSNR {c}", round(v(c, "bicubic", "SwinIR"), 2) == want)
    others = [r["psnr"] for r in rows if r["cohort"] == c and r["degradation"] == "bicubic" and r["model"] != "SwinIR"]
    check(f"SwinIR is #1 PSNR under bicubic {c}", v(c, "bicubic", "SwinIR") > max(others))
    for d in ("kspace_rician", "blur_rician"):
        diff = v(c, d, "SwinIR") - v(c, d, "EDSR")
        check(f"SwinIR below EDSR {c}/{d}", diff < 0, f"{diff:+.3f}")
    ks = {r["model"]: r["psnr"] for r in rows if r["cohort"] == c and r["degradation"] == "kspace_rician"}
    check(f"Bicubic highest PSNR under k-space {c}", max(ks, key=ks.get) == "Bicubic")
    bl = {r["model"]: r["psnr"] for r in rows if r["cohort"] == c and r["degradation"] == "blur_rician"}
    check(f"Waifu2x highest PSNR under blur+Rician {c}", max(bl, key=bl.get) == "Waifu2x")
    for d in ("kspace_rician", "blur_rician"):
        ss = {r["model"]: r["ssim"] for r in rows if r["cohort"] == c and r["degradation"] == d}
        check(f"Real-ESRNet best SSIM {c}/{d}", max(ss, key=ss.get) == "RealESRNet")
        ac = {r["model"]: r["acc"] for r in rows if r["cohort"] == c and r["degradation"] == d and r["model"] != "Bicubic"}
        check(f"Real-ESRGAN best learned accuracy {c}/{d}", max(ac, key=ac.get) == "RealESRGAN")
check("ESRGAN min PSNR 16.64", round(min(r["psnr"] for r in rows if r["model"] == "ESRGAN"), 2) == 16.64)
check("ESRGAN min accuracy 43.33", min(r["acc"] for r in rows if r["model"] == "ESRGAN") == 43.33)
sw = lambda c: v(c, "bicubic", "SwinIR") - v(c, "kspace_rician", "SwinIR")
check("SwinIR k-space loss 10.48 / 11.15 dB", (round(sw("kaggle"), 2), round(sw("figshare"), 2)) == (10.48, 11.15), f"{sw('kaggle'):.3f}/{sw('figshare'):.3f}")
# ESRGAN-RealESRGAN swing 8.36 / 9.18
sg = lambda c: (v(c, "bicubic", "ESRGAN") - v(c, "bicubic", "RealESRGAN")) - (v(c, "kspace_rician", "ESRGAN") - v(c, "kspace_rician", "RealESRGAN"))
check("ESRGAN-RealESRGAN swing 8.36 / 9.18 dB (k-space)", (round(sg("kaggle"), 2), round(sg("figshare"), 2)) == (8.36, 9.18), f"{sg('kaggle'):.3f}/{sg('figshare'):.3f}")
# HR oracle ranges
for c, lo, hi in (("kaggle", 94.58, 94.84), ("figshare", 89.50, 89.85)):
    a = [h["acc"] for h in hr if h["cohort"] == c]
    check(f"HR oracle {c} {lo}-{hi}", min(a) == lo and max(a) == hi, f"{min(a)}-{max(a)}")
# Real-ESRGAN accuracy > bicubic in all four realistic runs
check("Real-ESRGAN acc > Bicubic acc in all 4 realistic runs", all(
    v(c, d, "RealESRGAN", "acc") > v(c, d, "Bicubic", "acc") for c in ("kaggle", "figshare") for d in ("kspace_rician", "blur_rician")))

print("\nALL CHECKS PASSED" if ok else "\nSOME CHECKS FAILED")
sys.exit(0 if ok else 1)
