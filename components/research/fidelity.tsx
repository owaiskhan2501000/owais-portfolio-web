"use client";

import { useState } from "react";
import { armMeta, armOrder, bestOf, cohortMeta, cohortOrder, getView, type ArmId, type CohortId, type ModelId } from "@/lib/data";
import { Reveal } from "@/components/ui/reveal";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";

/* Common axis for both cohorts, so switching views never rescales the plot. */
const DOMAIN = [-12, 4] as const;
const TICKS = [-12, -9, -6, -3, 0, 3];
const pos = (v: number) => ((v - DOMAIN[0]) / (DOMAIN[1] - DOMAIN[0])) * 100;
const signed = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`;
const ROW = "grid grid-cols-[7.25rem_minmax(0,1fr)_3.25rem] items-center gap-x-3 sm:grid-cols-[9.5rem_minmax(0,1fr)_3.75rem]";

export function Fidelity() {
  const [cohort, setCohort] = useState<CohortId>("figshare");
  const [arm, setArm] = useState<ArmId>("kspace");
  const [hover, setHover] = useState<ModelId | null>(null);

  const view = getView(cohort, arm);
  const best = bestOf(view);
  const ranked = [...view].sort((a, b) => b.psnr - a.psnr);
  // figure rows keep the clean-bicubic order, so that any reversal is visible as movement
  const clean = getView(cohort, "bicubic")
    .filter((r) => r.model !== "Bicubic")
    .sort((a, b) => b.d! - a.d!);
  const above = view.filter((r) => r.model !== "Bicubic" && r.d! > 0).length;
  const showTumour = cohort === "figshare";

  return (
    <div id="fidelity">
      <Reveal>
        <div className="mt-14 border-t border-rule pt-8">
          <p className="label">Result 1 · Does the ranking survive?</p>
          <div className="mt-4 grid gap-5">
            <Segmented label="Cohort" value={cohort} onChange={setCohort} options={cohortOrder.map((c) => ({ id: c, text: cohortMeta[c].short }))} />
            <Segmented label="Degradation" value={arm} onChange={setArm} options={armOrder.map((a) => ({ id: a, text: armMeta[a].short }))} />
          </div>
          <p className="mt-4 max-w-[40rem] text-sm leading-relaxed text-ink-2" aria-live="polite">
            {armMeta[arm].label}: <span className="font-semibold text-ink">{above}</span> of {view.length - 1} learned methods {above === 1 ? "scores" : "score"} above plain bicubic
            interpolation.
          </p>
        </div>
      </Reveal>

      {/* Fig. 1: paired differences from interpolation, clean vs selected degradation */}
      <Reveal>
        <figure className="mt-8">
          <div aria-hidden>
            {clean.map((c) => {
              const s = view.find((r) => r.model === c.model)!;
              const from = pos(c.d!);
              const to = pos(s.d!);
              const negative = s.d! < 0;
              return (
                <div
                  key={c.model}
                  className={cn(ROW, "h-7 transition-colors", hover === c.model && "bg-mark/40")}
                  onMouseEnter={() => setHover(c.model)}
                  onMouseLeave={() => setHover(null)}
                >
                  <span className="font-serif text-[0.8rem] leading-[1.05] sm:text-[0.9rem]">{c.method}</span>
                  <span className="relative h-full">
                    <span className="absolute inset-y-0 w-px bg-rule-strong" style={{ left: `${pos(0)}%` }} />
                    <span
                      className={cn("absolute top-1/2 h-px transition-all duration-700 motion-reduce:transition-none", negative ? "bg-red" : "bg-ink-3")}
                      style={{ left: `${Math.min(from, to)}%`, width: `${Math.abs(to - from)}%` }}
                    />
                    <span className="absolute top-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink bg-paper" style={{ left: `${from}%` }} />
                    <span
                      className={cn(
                        "absolute top-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700 motion-reduce:transition-none",
                        negative ? "bg-red" : "bg-ink",
                      )}
                      style={{ left: `${to}%` }}
                    />
                  </span>
                  <span className={cn("text-right font-mono text-[11px] tabular-nums", negative ? "text-red" : "text-ink-2")}>{signed(s.d!)}</span>
                </div>
              );
            })}
            <div className={ROW}>
              <span />
              <span className="relative h-5 border-t border-rule-strong">
                {TICKS.map((t) => (
                  <span key={t} className="absolute top-1 -translate-x-1/2 font-mono text-[10px] text-ink-3" style={{ left: `${pos(t)}%` }}>
                    {t > 0 ? `+${t}` : t < 0 ? `−${-t}` : 0}
                  </span>
                ))}
              </span>
              <span className="pt-1 text-right font-mono text-[10px] text-ink-3">dB</span>
            </div>
          </div>
          <figcaption className="mt-3 max-w-[40rem] text-sm leading-relaxed text-ink-2">
            <span className="font-mono text-xs text-red">Fig. 1. </span>
            Head-mask PSNR minus bicubic interpolation (vertical line), {cohortMeta[cohort].label}. ○ clean bicubic input, ● selected degradation ({armMeta[arm].short}).
            Rows keep their clean-input order. A filled dot left of the line means the network does worse than plain interpolation. Values are listed in Table 1.
          </figcaption>
        </figure>
      </Reveal>

      {/* Table 1 */}
      <Reveal>
        <figure className="mt-10">
          <figcaption className="mb-3 text-sm text-ink-2">
            <span className="font-mono text-xs text-red">Table 1. </span>
            {cohortMeta[cohort].detail}; {armMeta[arm].blurb}. Means per {cohortMeta[cohort].unit}, ordered by PSNR.{" "}
            <span className="font-semibold text-ink">Bold</span> marks the best in each column.
          </figcaption>
          <p className="mb-1 font-mono text-[10px] text-ink-3 sm:hidden" aria-hidden>
            swipe the table sideways for all columns →
          </p>
          <div className="-mx-1 overflow-x-auto px-1" tabIndex={0} role="region" aria-label="Table 1, scrollable">
            <table className="w-full min-w-[36rem] border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-y-[1.5px] border-rule-strong">
                  {["Method", "PSNR ↑", "SSIM ↑", "LPIPS ↓", "Δ PSNR (95% CI)", ...(showTumour ? ["Tumour Δ"] : [])].map((h, i) => (
                    <th key={h} className={cn("py-2.5 font-mono text-[11px] font-normal tracking-wide text-ink-2 uppercase", i === 0 ? "text-left" : "pl-3 text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ranked.map((r) => (
                  <tr
                    key={r.model}
                    onMouseEnter={() => setHover(r.model)}
                    onMouseLeave={() => setHover(null)}
                    className={cn("border-b border-rule transition-colors", hover === r.model && "bg-mark/40")}
                  >
                    <th scope="row" className="py-2 text-left font-normal">
                      <span className={cn("font-serif text-base", r.model === "Bicubic" && "underline decoration-red decoration-2 underline-offset-4")}>{r.method}</span>
                      <span className="ml-2 font-mono text-[10px] text-ink-3">{r.training}</span>
                    </th>
                    <td className={cn("py-2 pl-3 text-right", r.model === best.psnr && "font-semibold")}>{r.psnr.toFixed(2)}</td>
                    <td className={cn("py-2 pl-3 text-right", r.model === best.ssim && "font-semibold")}>{r.ssim.toFixed(3)}</td>
                    <td className={cn("py-2 pl-3 text-right", r.model === best.lpips && "font-semibold")}>{r.lpips.toFixed(3)}</td>
                    <td className={cn("py-2 pl-3 text-right font-mono text-xs whitespace-nowrap", r.d !== null && r.d < 0 ? "text-red" : "text-ink-2")}>
                      {r.d === null ? (
                        "reference"
                      ) : (
                        <>
                          {signed(r.d)} <span className="text-[10px] text-ink-3">[{signed(r.dLo!)}, {signed(r.dHi!)}]</span>
                        </>
                      )}
                    </td>
                    {showTumour && (
                      <td className={cn("py-2 pl-3 text-right font-mono text-xs", r.tumour !== null && r.tumour < 0 ? "text-red" : "text-ink-2")}>
                        {r.tumour === null ? "—" : signed(r.tumour)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-[1.5px] border-rule-strong">
                  <td colSpan={showTumour ? 6 : 5} className="pt-2 text-xs leading-relaxed text-ink-3">
                    PSNR (dB) and SSIM inside the head mask; LPIPS full-frame (AlexNet). Δ is the paired PSNR difference from bicubic interpolation with a 95%
                    bootstrap interval (10,000 resamples of {cohortMeta[cohort].unit}s).{" "}
                    {showTumour ? "Tumour Δ is the same difference inside the expert tumour mask." : "IXI was run with seven methods and has no tumour masks."}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </figure>
      </Reveal>
    </div>
  );
}
