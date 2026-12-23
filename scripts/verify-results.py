#!/usr/bin/env python3
"""Independent check of lib/results-v4.ts and of the numbers quoted in the site's prose.

The generator copies the repository's summary tables. This script instead recomputes the
values from the per-patient and per-slice files, so the two paths do not share their inputs
(crossover events are recounted from crossovers.csv, and crossover locations are re-derived
from the recomputed noise curves).

Usage: python3 scripts/verify-results.py /path/to/Brain-MRI-SR-Benchmark
Exit code 0 only if everything matches.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd

tables = Path(sys.argv[1]) / "tables"
root = Path(__file__).resolve().parent.parent
ok = True


def check(name, cond, detail=""):
    global ok
    print(("PASS " if cond else "FAIL ") + name + (f"  [{detail}]" if detail else ""))
    ok &= bool(cond)


ts = (root / "lib" / "results-v4.ts").read_text()


def block(name):
    body = ts.split(f"export const {name}: ", 1)[1].split("= [\n", 1)[1].split("\n];", 1)[0]
    return [json.loads(line.strip().rstrip(",")) for line in body.splitlines()]


fid, curves, cross = block("fidelityRows"), block("sweepCurves"), block("crossovers")
summ, tasks, lesion = block("crossoverSummary"), block("taskRows"), block("lesionRows")
ref = json.loads(re.search(r"export const taskReference: .*? = (\{.*\});", ts).group(1))
ARM = {"bicubic": "bicubic", "kspace_rician_ALIGNED": "kspace", "blur_rician": "blur"}
RAW = {v: k for k, v in ARM.items()}

# 1. fidelity: recompute means and paired differences from per-patient scores
patient = {
    "figshare": pd.read_csv(tables / "step2a/complete_grid_patient_means.csv"),
    "ixi": pd.read_csv(tables / "step1/ixi/ixi_patient_level.csv"),
}
check("212 Figshare patients", patient["figshare"].patient.nunique() == 212)
check("150 IXI subjects", patient["ixi"].patient.nunique() == 150)
worst, wins = 0.0, {}
for r in fid:
    d = patient[r["cohort"]]
    g = d[d.degradation == RAW[r["arm"]]]
    a = g[g.model == r["model"]].set_index("patient")
    b = g[g.model == "Bicubic"].set_index("patient")
    worst = max(worst, abs(a.PSNR_mask.mean() - r["psnr"]), abs(a.SSIM_mask.mean() - r["ssim"]), abs(a.LPIPS.mean() - r["lpips"]))
    if r["d"] is not None:
        diff = a.PSNR_mask - b.PSNR_mask
        worst = max(worst, abs(diff.mean() - r["d"]))
        wins[(r["cohort"], r["arm"], r["model"])] = float((diff > 0).mean())
check("60 fidelity rows equal the per-patient means", len(fid) == 60 and worst <= 6e-5, f"max error {worst:.1e}")

# 2. noise sweep: held-out means per noise level
pc = pd.read_csv(tables / "step2b/patient_condition_means.csv")
means = pc.groupby(["cohort", "degradation", "model", "sigma"])[["MSE_mask", "predicted_MSE"]].mean()
worst = 0.0
for c in curves:
    g = means.loc[(c["cohort"], RAW[c["arm"]], c["model"])].sort_index()
    worst = max(worst, np.abs(g.MSE_mask.values - c["obs"]).max(), np.abs(g.predicted_MSE.values - c["pred"]).max())
check("78 noise curves equal the per-patient means", len(curves) == 78 and worst <= 6e-4, f"max error {worst:.1e}")

# 3. observed crossovers: re-derive from the curves (linear in sigma^2)
S2 = np.array([0, 1, 2, 3, 5, 8, 12]) ** 2
cur = {(c["cohort"], c["arm"], c["model"]): np.array(c["obs"]) for c in curves}
bad = 0
for x in cross:
    diff = cur[(x["cohort"], x["arm"], x["model"])] - cur[(x["cohort"], x["arm"], "Bicubic")]
    roots = [np.sqrt(S2[i] - diff[i] * (S2[i + 1] - S2[i]) / (diff[i + 1] - diff[i])) for i in range(6) if diff[i] * diff[i + 1] < 0]
    if len(roots) != len(x["obsSigmas"]) or any(abs(a - b) > 2e-2 for a, b in zip(roots, x["obsSigmas"])):
        bad += 1
        print("   mismatch", x["cohort"], x["arm"], x["model"], [round(float(v), 4) for v in roots], x["obsSigmas"])
check("72 observed crossovers re-derived from the curves", len(cross) == 72 and bad == 0, f"{bad} mismatches")

# 4. pairwise event counts over all 78 pairs
xs = pd.read_csv(tables / "step2b/crossovers.csv")
bad = 0
for s in summ:
    g = xs[(xs.cohort == s["cohort"]) & (xs.degradation == RAW[s["arm"]])]
    n = g.event_classification.value_counts()
    got = [int(n.get(k, 0)) for k in ("true_positive", "false_positive", "false_negative", "true_negative")]
    bad += got != [s["tp"], s["fp"], s["fn"], s["tn"]] or sum(got) != 78 or abs((got[0] + got[3]) / 78 - s["accuracy"]) > 1e-4
check("6 crossover summaries equal the pair counts", len(summ) == 6 and bad == 0)

# 5. tasks: Dice from per-patient values, accuracy from per-slice predictions
seg = pd.read_csv(tables / "step2c/Table6_patient_means_long.csv")
seg = seg[(seg.stratum == "overall") & (seg.metric == "Dice")].groupby(["regime", "condition"]).value.mean()
cls = pd.read_csv(tables / "step2c/classifier_per_slice_probabilities_long.csv", usecols=["regime", "condition", "background", "seed", "truth", "pred"])
cls = cls[cls.background == "noisy_background"]
acc = cls.assign(hit=cls.truth == cls.pred).groupby(["regime", "condition", "seed"]).hit.mean().groupby(["regime", "condition"]).mean() * 100
worst_d, worst_a = 0.0, 0.0
for t in tasks:
    key = f"{t['input']}__{RAW[t['arm']]}"
    worst_d = max(worst_d, abs(seg[("HR", key)] - t["diceHr"]["v"]), abs(seg[(key, key)] - t["diceMatched"]["v"]))
    worst_a = max(worst_a, abs(acc[("HR", key)] - t["accHr"]["v"]), abs(acc[(key, key)] - t["accMatched"]["v"]))
worst_d = max(worst_d, abs(seg[("HR", "HR")] - ref["dice"]["v"]))
worst_a = max(worst_a, abs(acc[("HR", "HR")] - ref["acc"]["v"]))
check("Dice values equal the per-patient means", len(tasks) == 6 and worst_d <= 6e-5, f"max error {worst_d:.1e}")
check("accuracies equal the per-slice predictions", worst_a <= 6e-3, f"max error {worst_a:.1e}")

# 6. lesion level
les = pd.read_csv(tables / "step2c/Table5_patient_means_long.csv")
les = les[les.metric == "PSNR"].groupby(["degradation", "model", "region"]).value.mean()
worst = 0.0
for row in lesion:
    for key, region in (("tumour", "tumor"), ("boundary", "boundary5"), ("rest", "rest_head")):
        a = les[(RAW[row["arm"]], row["model"], region)]
        b = les[(RAW[row["arm"]], "Bicubic", region)]
        worst = max(worst, abs((a - b) - row[key]))
check("36 lesion rows equal the per-patient means", len(lesion) == 36 and worst <= 6e-5, f"max error {worst:.1e}")


# 7. claims quoted in prose (lib/data.ts and the components)
def f(cohort, arm, model, key="d"):
    return next(r[key] for r in fid if (r["cohort"], r["arm"], r["model"]) == (cohort, arm, model))


def two(x):
    return f"{x:.2f}"


nonblind = ["RRDB_PSNR", "SwinIR", "SwinIR_S", "EDSR", "Waifu2x"]
check("EDSR / SwinIR-M clean +2.99 / +3.16", (two(f("figshare", "bicubic", "EDSR")), two(f("figshare", "bicubic", "SwinIR"))) == ("2.99", "3.16"))
check("EDSR / SwinIR-M k-space -2.35 / -2.87", (two(f("figshare", "kspace", "EDSR")), two(f("figshare", "kspace", "SwinIR"))) == ("-2.35", "-2.87"))
check("IXI k-space -0.60 / -0.90", (two(f("ixi", "kspace", "EDSR")), two(f("ixi", "kspace", "SwinIR"))) == ("-0.60", "-0.90"))
check("H1: five non-blind checkpoints reverse", all(f("figshare", "bicubic", m) > 0 > f("figshare", "kspace", m) for m in nonblind))
pairs = [("RealESRNet", "RRDB_PSNR"), ("BSRNet", "RRDB_PSNR"), ("RealESRGAN", "ESRGAN"), ("BSRGAN", "ESRGAN"), ("SwinIR_M_real_PSNR", "SwinIR")]
loss = [("ESRGAN", "RRDB_PSNR"), ("RealESRGAN", "RealESRNet"), ("BSRGAN", "BSRNet"), ("SwinIR_M_real_GAN", "SwinIR_M_real_PSNR")]
P = lambda a, m: f("figshare", a, m, "psnr")
check("five pretraining contrasts change sign (k-space)", all(P("bicubic", a) - P("bicubic", b) < 0 < P("kspace", a) - P("kspace", b) for a, b in pairs))
check("four adversarial-loss contrasts negative in every arm", all(P(a, x) - P(a, y) < 0 for a in RAW for x, y in loss))
always = [m for m in dict.fromkeys(r["model"] for r in fid) if m != "Bicubic" and all(f("figshare", a, m) > 0 for a in RAW)]
check("BSRNet is the only learned method above interpolation in all arms", always == ["BSRNet"], str(always))
L = {(r["arm"], r["model"]): r for r in lesion}
check("tumour k-space EDSR -2.44, SwinIR-M -3.28", (two(L[("kspace", "EDSR")]["tumour"]), two(L[("kspace", "SwinIR")]["tumour"])) == ("-2.44", "-3.28"))
acc_fig = [s["accuracy"] * 100 for s in summ if s["cohort"] == "figshare"]
acc_ixi = [s["accuracy"] * 100 for s in summ if s["cohort"] == "ixi"]
check("H2: 87-92% held-out, 65-68% IXI", (round(min(acc_fig)), round(max(acc_fig)), round(min(acc_ixi)), round(max(acc_ixi))) == (87, 92, 65, 68))
T = {(t["arm"], t["input"]): t for t in tasks}
gap = [(T[(a, "Bicubic")]["diceMatched"]["v"] - T[(a, "Bicubic")]["diceHr"]["v"]) / (ref["dice"]["v"] - T[(a, "Bicubic")]["diceHr"]["v"]) for a in ("kspace", "blur")]
left = [ref["acc"]["v"] - T[(a, "Bicubic")]["accMatched"]["v"] for a in ("kspace", "blur")]
check("H3: 57-64% of the Dice gap recovered", (round(gap[0] * 100), round(gap[1] * 100)) == (57, 64))
check("H3: accuracy within 0.7-1.7 points", (round(min(left), 1), round(max(left), 1)) == (0.7, 1.7))
sr_gain = [T[(a, m)]["diceMatched"]["v"] - T[(a, "Bicubic")]["diceMatched"]["v"] for a in ("kspace", "blur") for m in ("RealESRNet", "RealESRGAN")]
check("SR-trained Dice 0.026-0.035 above interpolated-LR-trained", (round(min(sr_gain), 3), round(max(sr_gain), 3)) == (0.026, 0.035), f"{min(sr_gain):.4f}-{max(sr_gain):.4f}")
t4 = pd.read_csv(tables / "step2b/Table4.csv")
fails = t4.groupby("cohort").model_failure.sum()
check("error model fails 61 of 78 cells (39 IXI, 22 Figshare)", (int(fails["ixi"]), int(fails["figshare"]), len(t4)) == (39, 22, 78))
check("210 task models", len(pd.read_csv(tables / "step2c/final_models_manifest.csv")) == 210)

print("\nALL CHECKS PASSED" if ok else "\nSOME CHECKS FAILED")
sys.exit(0 if ok else 1)
