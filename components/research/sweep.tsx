"use client";

import { useEffect, useRef, useState } from "react";
import { armOrder, cohortOrder, modelMeta, type ArmId, type CohortId, type ModelId } from "@/lib/data";
import { crossovers, crossoverSummary, sigmas, sweepCurves, type SweepCurve } from "@/lib/results-v4";
import { Reveal } from "@/components/ui/reveal";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";

const KERNEL: Record<ArmId, string> = { bicubic: "bicubic", kspace: "aligned k-space", blur: "Gaussian blur" };
const H = 300;
const PAD = { l: 44, r: 12, t: 20, b: 38 };
const SIGMA_MAX = sigmas[sigmas.length - 1];
const DENSE = Array.from({ length: SIGMA_MAX * 10 + 1 }, (_, i) => i / 10);
const Y_TICKS = [20, 30, 50, 75, 100, 150, 200, 300, 500, 800, 1200, 2000, 3000, 5000];
const METHODS = (Object.keys(modelMeta) as ModelId[]).filter((m) => m !== "Bicubic");

/** Observed means are interpolated linearly in σ², the rule the paper uses to locate crossovers. */
function observedAt(c: SweepCurve, s: number) {
  const s2 = s * s;
  let i = 0;
  while (i < sigmas.length - 2 && s2 > sigmas[i + 1] ** 2) i++;
  const a = sigmas[i] ** 2;
  const b = sigmas[i + 1] ** 2;
  return c.obs[i] + ((c.obs[i + 1] - c.obs[i]) * (s2 - a)) / (b - a);
}
/** The frozen model: MSE = B + G·σ². */
function predictedAt(c: SweepCurve, s: number) {
  const B = c.pred[0];
  const G = (c.pred[c.pred.length - 1] - B) / SIGMA_MAX ** 2;
  return B + G * s * s;
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

const OUTCOME = {
  true_positive: "Crossover predicted and observed",
  true_negative: "No crossover, correctly predicted",
  false_positive: "Crossover predicted but not observed",
  false_negative: "Crossover observed but not predicted",
} as const;

export function Sweep() {
  const [cohort, setCohort] = useState<CohortId>("figshare");
  const [arm, setArm] = useState<ArmId>("bicubic");
  const [model, setModel] = useState<ModelId>("EDSR");
  const [ref, W] = useWidth();

  const find = (m: ModelId) => sweepCurves.find((c) => c.cohort === cohort && c.arm === arm && c.model === m)!;
  const method = find(model);
  const interp = find("Bicubic");
  const x = crossovers.find((c) => c.cohort === cohort && c.arm === arm && c.model === model)!;

  const series = [
    { curve: interp, name: "Bicubic interpolation", color: "var(--ink)" },
    { curve: method, name: modelMeta[model].label, color: "var(--red)" },
  ];
  const all = series.flatMap((s) => [...s.curve.obs, ...s.curve.pred]);
  const lo = Math.log10(Math.min(...all) * 0.9);
  const hi = Math.log10(Math.max(...all) * 1.1);
  const sx = (s: number) => PAD.l + (s / SIGMA_MAX) * (W - PAD.l - PAD.r);
  const sy = (v: number) => PAD.t + ((hi - Math.log10(v)) / (hi - lo)) * (H - PAD.t - PAD.b);
  let yTicks = Y_TICKS.filter((t) => Math.log10(t) >= lo && Math.log10(t) <= hi);
  if (yTicks.length > 6) yTicks = yTicks.filter((_, i) => i % 2 === 0);
  const path = (f: (s: number) => number) => DENSE.map((s, i) => `${i ? "L" : "M"}${sx(s).toFixed(1)} ${sy(f(s)).toFixed(1)}`).join(" ");

  const predicted = x.predStatus === "in_range" ? x.predSigma! : null;
  const predictedText = predicted !== null ? `σ* = ${predicted.toFixed(2)}` : x.predStatus === "outside_0_12" ? "beyond σ = 12" : "none";
  const observedText = x.obsSigmas.length ? x.obsSigmas.map((s) => `σ = ${s.toFixed(2)}`).join(", ") : "none up to σ = 12";

  return (
    <div id="crossover">
      <Reveal>
        <div className="mt-14 border-t border-rule pt-8">
          <p className="label">Result 2 · Can the crossover be predicted?</p>
          <p className="mt-3 max-w-[40rem] text-[0.98rem] leading-relaxed text-ink-2">
            Each method is summarised by a zero-noise error <em>B</em> and a noise gain <em>G</em>, so that MSE = <em>B</em> + <em>G</em>σ². The two numbers were
            fitted on 60 patients and frozen before 152 other patients, and 150 IXI subjects, were scored.
          </p>
          <div className="mt-5 grid gap-5">
            <Segmented
              label="Scored on"
              value={cohort}
              onChange={setCohort}
              options={cohortOrder.map((c) => ({ id: c, text: c === "figshare" ? "Held-out Figshare · 152" : "IXI · 150, no recalibration" }))}
            />
            <Segmented label="Degradation kernel" value={arm} onChange={setArm} options={armOrder.map((a) => ({ id: a, text: a === "kspace" ? "k-space" : a === "blur" ? "Blur" : "Bicubic" }))} />
            <label className="block">
              <span className="label">Method compared with interpolation</span>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value as ModelId)}
                className="mt-2 block w-full max-w-xs border border-rule-strong bg-paper px-3 py-2 text-[0.8125rem] text-ink"
              >
                {METHODS.map((m) => (
                  <option key={m} value={m}>
                    {modelMeta[m].label} ({modelMeta[m].training})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </Reveal>

      <Reveal>
        <figure className="mt-8">
          <div ref={ref} className="min-w-0">
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="max-w-full" role="img" aria-label={`Mean squared error against noise level for ${modelMeta[model].label} and bicubic interpolation`}>
              {yTicks.map((t) => (
                <g key={t}>
                  <line x1={PAD.l} x2={W - PAD.r} y1={sy(t)} y2={sy(t)} stroke="var(--rule)" />
                  <text x={PAD.l - 7} y={sy(t) + 3} textAnchor="end" className="fill-ink-3 font-mono text-[10px]">
                    {t}
                  </text>
                </g>
              ))}
              {sigmas.filter((s) => s !== 1).map((s) => (
                <text key={s} x={sx(s)} y={H - PAD.b + 15} textAnchor="middle" className="fill-ink-3 font-mono text-[10px]">
                  {s}
                </text>
              ))}
              <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="var(--rule-strong)" />
              <text x={(W + PAD.l) / 2} y={H - 6} textAnchor="middle" className="fill-ink-2 font-mono text-[10px]">
                Rician noise level σ →
              </text>
              <text x={PAD.l - 34} y={11} className="fill-ink-2 font-mono text-[10px]">
                MSE (log scale, lower is better)
              </text>

              {predicted !== null && <line x1={sx(predicted)} x2={sx(predicted)} y1={PAD.t} y2={H - PAD.b} stroke="var(--red)" strokeDasharray="2 4" strokeWidth="1.5" />}
              {x.obsSigmas.map((s) => (
                <line key={s} x1={sx(s)} x2={sx(s)} y1={PAD.t} y2={H - PAD.b} stroke="var(--ink-3)" strokeWidth="1" />
              ))}

              {series.map(({ curve, name, color }) => (
                <g key={name}>
                  <path d={path((s) => observedAt(curve, s))} fill="none" stroke={color} strokeWidth="1.8" />
                  <path d={path((s) => predictedAt(curve, s))} fill="none" stroke={color} strokeWidth="1.4" strokeDasharray="6 4" opacity="0.75" />
                  {curve.obs.map((v, i) => (
                    <circle key={sigmas[i]} cx={sx(sigmas[i])} cy={sy(v)} r="3" fill={color}>
                      <title>{`${name}, σ = ${sigmas[i]}: observed MSE ${v.toFixed(1)}, predicted ${curve.pred[i].toFixed(1)}`}</title>
                    </circle>
                  ))}
                </g>
              ))}
            </svg>
          </div>

          <dl className="mt-3 grid grid-cols-1 border-t border-rule text-sm sm:grid-cols-3" aria-live="polite">
            {[
              ["Predicted crossover", predictedText],
              ["Observed crossover", observedText],
              ["Outcome", OUTCOME[x.event]],
            ].map(([k, v]) => (
              <div key={k} className="border-b border-rule py-3 pr-3">
                <dt className="label">{k}</dt>
                <dd className="mt-1 text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <figcaption className="mt-3 max-w-[40rem] text-sm leading-relaxed text-ink-2">
            <span className="font-mono text-xs text-red">Fig. 2. </span>
            <span className="text-red">{modelMeta[model].label}</span> against bicubic interpolation under the {KERNEL[arm]} kernel. Solid
            lines with dots: observed. Dashed lines: the frozen prediction. Vertical lines mark predicted (dotted red) and observed (grey) crossovers. Noise is added in all
            three kernels for this sweep.
          </figcaption>
        </figure>
      </Reveal>

      <Reveal>
        <figure className="mt-10">
          <figcaption className="mb-3 text-sm text-ink-2">
            <span className="font-mono text-xs text-red">Table 2. </span>
            Does a pair of methods cross within 0 &lt; σ ≤ 12? All 78 pairs per row.
          </figcaption>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[19rem] border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-y-[1.5px] border-rule-strong">
                  {["Scored on", "Kernel", "Accuracy", "Precision", "Recall"].map((h, i) => (
                    <th key={h} className={cn("py-2.5 font-mono text-[11px] font-normal tracking-wide text-ink-2 uppercase", i < 2 ? "text-left" : "text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cohortOrder.flatMap((c) =>
                  armOrder.map((a) => {
                    const r = crossoverSummary.find((s) => s.cohort === c && s.arm === a)!;
                    return (
                      <tr key={`${c}-${a}`} className={cn("border-b border-rule", c === cohort && a === arm && "bg-mark/40")}>
                        <td className="py-2 font-serif">{c === "figshare" ? "Figshare" : "IXI"}</td>
                        <td className="py-2 text-ink-3">{a === "kspace" ? "k-space" : a}</td>
                        <td className="py-2 text-right font-semibold">{(r.accuracy * 100).toFixed(0)}%</td>
                        <td className="py-2 text-right">{(r.precision * 100).toFixed(0)}%</td>
                        <td className="py-2 text-right">{(r.recall * 100).toFixed(0)}%</td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 max-w-[40rem] text-xs leading-relaxed text-ink-3">
            The prediction works within the calibration cohort and does not transfer to IXI without recalibration. Against the failure criteria fixed in advance, the
            error model itself fails in 61 of 78 method × cohort × kernel cells: all 39 on IXI and 22 of 39 on held-out Figshare. These are point values without
            bootstrap intervals.
          </p>
        </figure>
      </Reveal>
    </div>
  );
}
