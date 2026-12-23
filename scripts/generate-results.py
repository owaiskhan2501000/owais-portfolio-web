#!/usr/bin/env python3
"""Generate lib/results-v4.ts from the Brain-MRI-SR-Benchmark v4.0.0 tables.

Usage: python3 scripts/generate-results.py /path/to/Brain-MRI-SR-Benchmark

Sources (read-only, all under tables/):
  step2a/patient_level_model_summary.csv          Figshare, 13 methods x 3 arms (patient means, 95% CI)
  step2a/Table_2_extended_vs_Bicubic_13_methods.csv   paired difference vs bicubic interpolation
  step1/IXI_patient_means_CI.csv                  IXI, 7 methods x 3 arms
  step1/IXI_patient_paired_contrasts.csv          IXI paired differences
  step2b/condition_curves.csv                     noise sweep, observed and predicted MSE
  step2b/crossovers.csv, crossover_summary.csv    held-out crossover prediction
  step2c/Table5_paired_vs_Bicubic.csv             lesion-level PSNR differences
  step2c/Table6_segmentation_summary.csv          Dice in three training regimes
  step2c/classifier_accuracy_summary.csv          accuracy in three training regimes
Nothing is typed by hand; every number is copied from those files.
"""
import json
import sys
from pathlib import Path

import pandas as pd

repo = Path(sys.argv[1]) / "tables"
out = Path(__file__).resolve().parent.parent / "lib" / "results-v4.ts"

ARM = {"bicubic": "bicubic", "kspace_rician_ALIGNED": "kspace", "blur_rician": "blur"}
MODELS = [
    "Bicubic", "RRDB_PSNR", "SwinIR", "SwinIR_S", "EDSR", "Waifu2x", "BSRNet",
    "ESRGAN", "SwinIR_M_real_PSNR", "RealESRNet", "BSRGAN", "SwinIR_M_real_GAN", "RealESRGAN",
]  # order: clean-bicubic PSNR on Figshare, interpolation first


def r(x, n=4):
    return None if pd.isna(x) else round(float(x), n)


def fidelity(cohort, means, diffs):
    rows = []
    for arm_raw, arm in ARM.items():
        for m in MODELS:
            sel = means[(means.degradation == arm_raw) & (means.model == m)]
            if sel.empty:
                continue
            g = sel.set_index("metric")
            row = dict(
                cohort=cohort, arm=arm, model=m,
                psnr=r(g.loc["PSNR_mask", "mean"]), psnrLo=r(g.loc["PSNR_mask", "ci95_low"]), psnrHi=r(g.loc["PSNR_mask", "ci95_high"]),
                ssim=r(g.loc["SSIM_mask", "mean"]), lpips=r(g.loc["LPIPS", "mean"]),
                d=None, dLo=None, dHi=None,
            )
            if m != "Bicubic":
                d = diffs[(diffs.degradation == arm_raw) & (diffs.model == m) & (diffs.metric == "PSNR_mask")]
                assert len(d) == 1, (cohort, arm, m)
                d = d.iloc[0]
                row.update(d=r(d.mean_difference_vs_Bicubic), dLo=r(d.ci95_low), dHi=r(d.ci95_high))
            rows.append(row)
    return rows


fig = fidelity(
    "figshare",
    pd.read_csv(repo / "step2a/patient_level_model_summary.csv"),
    pd.read_csv(repo / "step2a/Table_2_extended_vs_Bicubic_13_methods.csv"),
)
ixi = fidelity(
    "ixi",
    pd.read_csv(repo / "step1/IXI_patient_means_CI.csv"),
    pd.read_csv(repo / "step1/IXI_patient_paired_contrasts.csv"),
)
assert len(fig) == 13 * 3 and len(ixi) == 7 * 3

cc = pd.read_csv(repo / "step2b/condition_curves.csv")
SIGMAS = sorted(int(s) for s in cc.sigma.unique())
curves = []
for cohort in ("figshare", "ixi"):
    for arm_raw, arm in ARM.items():
        for m in MODELS:
            g = cc[(cc.cohort == cohort) & (cc.degradation == arm_raw) & (cc.model == m)].sort_values("sigma")
            assert list(g.sigma) == SIGMAS, (cohort, arm, m)
            curves.append(dict(cohort=cohort, arm=arm, model=m, obs=[r(v, 3) for v in g.MSE_mask], pred=[r(v, 3) for v in g.predicted_MSE]))

xs = pd.read_csv(repo / "step2b/crossovers.csv")
cross = []
for _, row in xs[(xs.model_a == "Bicubic") | (xs.model_b == "Bicubic")].iterrows():
    other = row.model_b if row.model_a == "Bicubic" else row.model_a
    cross.append(dict(
        cohort=row.cohort, arm=ARM[row.degradation], model=other,
        predStatus=row.predicted_status, predSigma=r(row.predicted_sigma),
        obsSigmas=[round(float(v), 4) for v in json.loads(row.observed_positive_sigmas_json)],
        event=row.event_classification,
    ))
assert len(cross) == 12 * 3 * 2

summary = []
for _, row in pd.read_csv(repo / "step2b/crossover_summary.csv").iterrows():
    summary.append(dict(
        cohort=row.cohort, arm=ARM[row.degradation], tp=int(row.true_positive), fp=int(row.false_positive),
        fn=int(row.false_negative), tn=int(row.true_negative), accuracy=r(row.event_accuracy),
        precision=r(row.precision), recall=r(row.recall),
    ))

seg = pd.read_csv(repo / "step2c/Table6_segmentation_summary.csv")
seg = seg[(seg.stratum == "overall") & (seg.metric == "Dice")]
cls = pd.read_csv(repo / "step2c/classifier_accuracy_summary.csv")
cls = cls[cls.background == "noisy_background"]


def one(df, regime, condition):
    s = df[(df.regime == regime) & (df.condition == condition)]
    assert len(s) == 1, (regime, condition, len(s))
    return s.iloc[0]


def dice(regime, condition):
    s = one(seg, regime, condition)
    return dict(v=r(s["mean"]), lo=r(s.ci95_low), hi=r(s.ci95_high))


def acc(regime, condition):
    s = one(cls, regime, condition)
    return dict(v=r(s.pooled_slice_accuracy_mean_seeds, 2), lo=r(s.ci95_low, 2), hi=r(s.ci95_high, 2))


tasks = []
for arm_raw, arm in (("kspace_rician_ALIGNED", "kspace"), ("blur_rician", "blur")):
    for m in ("Bicubic", "RealESRNet", "RealESRGAN"):
        key = f"{m}__{arm_raw}"
        tasks.append(dict(
            arm=arm, input=m,
            diceHr=dice("HR", key), diceMatched=dice(key, key),
            accHr=acc("HR", key), accMatched=acc(key, key),
        ))
reference = dict(dice=dice("HR", "HR"), acc=acc("HR", "HR"))


REGION = {"tumor": "tumour", "boundary5": "boundary", "rest_head": "rest"}
les = pd.read_csv(repo / "step2c/Table5_paired_vs_Bicubic.csv")
lesion = []
for arm_raw, arm in ARM.items():
    for m in MODELS[1:]:
        row = dict(arm=arm, model=m)
        for reg_raw, reg in REGION.items():
            s = les[(les.degradation == arm_raw) & (les.model == m) & (les.region == reg_raw) & (les.metric == "PSNR")]
            assert len(s) == 1, (arm, m, reg, len(s))
            row[reg] = r(s.iloc[0]["mean"])
        lesion.append(row)


def block(name, typ, rows):
    return [f"export const {name}: {typ}[] = ["] + [f"  {json.dumps(x)}," for x in rows] + ["];", ""]


lines = [
    "/**",
    " * AUTO-GENERATED by scripts/generate-results.py - do not edit by hand.",
    " * Source: Brain-MRI-SR-Benchmark v4.0.0 (version DOI 10.5281/zenodo.25512778), tables/*.csv",
    " * Re-check with: python3 scripts/verify-results.py /path/to/Brain-MRI-SR-Benchmark",
    " */",
    "",
    'export type CohortId = "figshare" | "ixi";',
    'export type ArmId = "bicubic" | "kspace" | "blur";',
    "export type ModelId =",
    "  | " + "\n  | ".join(f'"{m}"' for m in MODELS) + ";",
    "",
    "/** Head-mask PSNR/SSIM and full-frame LPIPS per patient; d = PSNR minus bicubic interpolation (paired). */",
    "export type FidelityRow = {",
    "  cohort: CohortId; arm: ArmId; model: ModelId;",
    "  psnr: number; psnrLo: number; psnrHi: number; ssim: number; lpips: number;",
    "  d: number | null; dLo: number | null; dHi: number | null;",
    "};",
    "/** Head-mask MSE against noise level: observed on held-out persons, predicted by B + G*sigma^2. */",
    "export type SweepCurve = { cohort: CohortId; arm: ArmId; model: ModelId; obs: number[]; pred: number[] };",
    "/** Crossover of one method with bicubic interpolation. */",
    "export type Crossover = {",
    "  cohort: CohortId; arm: ArmId; model: ModelId;",
    '  predStatus: "in_range" | "no_positive_crossing" | "outside_0_12"; predSigma: number | null;',
    "  obsSigmas: number[];",
    '  event: "true_positive" | "true_negative" | "false_positive" | "false_negative";',
    "};",
    "export type CrossoverSummary = {",
    "  cohort: CohortId; arm: ArmId; tp: number; fp: number; fn: number; tn: number;",
    "  accuracy: number; precision: number; recall: number;",
    "};",
    "export type Est = { v: number; lo: number; hi: number };",
    "/** HR-trained model on the input vs model trained on that same input (sigma = 5). */",
    "export type TaskRow = {",
    '  arm: "kspace" | "blur"; input: "Bicubic" | "RealESRNet" | "RealESRGAN";',
    "  diceHr: Est; diceMatched: Est; accHr: Est; accMatched: Est;",
    "};",
    "/** Lesion-level PSNR minus bicubic interpolation (dB), Figshare tumour masks. */",
    "export type LesionRow = { arm: ArmId; model: ModelId; tumour: number; boundary: number; rest: number };",
    "",
    f"export const sigmas = {json.dumps(SIGMAS)};",
    "",
]
lines += block("fidelityRows", "FidelityRow", fig + ixi)
lines += block("sweepCurves", "SweepCurve", curves)
lines += block("crossovers", "Crossover", cross)
lines += block("crossoverSummary", "CrossoverSummary", summary)
lines += block("taskRows", "TaskRow", tasks)
lines += block("lesionRows", "LesionRow", lesion)
lines += [f"export const taskReference: {{ dice: Est; acc: Est }} = {json.dumps(reference)};", ""]
out.write_text("\n".join(lines))
print("wrote", out, len(fig + ixi), "fidelity,", len(curves), "curves,", len(cross), "crossovers,", len(tasks), "task rows")
