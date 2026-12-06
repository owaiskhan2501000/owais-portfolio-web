"use client";

import { useMemo, useState } from "react";
import {
  bestOf,
  cohortMeta,
  cohortOrder,
  degradationMeta,
  degradationOrder,
  getHrAccuracy,
  getView,
  research,
  type CohortId,
  type DegradationId,
  type ModelId,
  type SRResult,
} from "@/lib/data";
import { Reveal } from "@/components/ui/reveal";
import { Section, Sidenote } from "@/components/ui/section";
import { cn } from "@/lib/utils";

/* ── Fig. 1: perception–distortion plane (PSNR vs LPIPS), one view at a time ── */
const W = 560;
const H = 340;
const PAD = { l: 62, r: 22, t: 22, b: 44 };
const PW = W - PAD.l - PAD.r;
const PH = H - PAD.t - PAD.b;

/** Axis range that fits the current view, with "nice" tick values. */
function axis(values: number[], steps: number[], pad: number) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const step = steps.find((st) => span / st <= 6) ?? steps[steps.length - 1];
  const min = Math.floor((lo - span * pad) / step) * step;
  const max = Math.ceil((hi + span * pad) / step) * step;
  const ticks: number[] = [];
  for (let t = min; t <= max + 1e-9; t += step) ticks.push(Number(t.toFixed(4)));
  return { min, max, ticks };
}

type Anchor = "start" | "end" | "middle";
type LabelSpot = { dx: number; dy: number; anchor: Anchor; leader: boolean };
type Box = { x0: number; x1: number; y0: number; y1: number };
const overlap = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const labelBox = (px: number, py: number, w: number, c: { dx: number; dy: number; anchor: Anchor }): Box => {
  const x0 = c.anchor === "start" ? px + c.dx : c.anchor === "end" ? px + c.dx - w : px + c.dx - w / 2;
  return { x0, x1: x0 + w, y0: py + c.dy - 11, y1: py + c.dy + 3 };
};

// near candidates first, then farther ones that get a leader line
const NEAR: Omit<LabelSpot, "leader">[] = [
  { dx: 11, dy: 4, anchor: "start" },
  { dx: -11, dy: 4, anchor: "end" },
  { dx: 0, dy: -12, anchor: "middle" },
  { dx: 0, dy: 22, anchor: "middle" },
  { dx: 10, dy: -11, anchor: "start" },
  { dx: -10, dy: -11, anchor: "end" },
  { dx: 10, dy: 21, anchor: "start" },
  { dx: -10, dy: 21, anchor: "end" },
];
const FAR: Omit<LabelSpot, "leader">[] = [];
for (const r of [30, 46, 62]) {
  for (const [ux, uy] of [
    [0, -1],
    [0, 1],
    [1, 0],
    [-1, 0],
    [0.8, -0.8],
    [-0.8, -0.8],
    [0.8, 0.8],
    [-0.8, 0.8],
  ]) {
    FAR.push({ dx: ux * r, dy: uy * r + 4, anchor: ux > 0.3 ? "start" : ux < -0.3 ? "end" : "middle" });
  }
}

/** Greedy, collision-aware label placement; labels that cannot sit next to their point get a leader line. */
function placeLabels(pts: { key: ModelId; text: string; x: number; y: number }[]): Record<ModelId, LabelSpot> {
  const dots: Box[] = pts.map((p) => ({ x0: p.x - 9, x1: p.x + 9, y0: p.y - 9, y1: p.y + 9 }));
  const placed: Box[] = [];
  const out = {} as Record<ModelId, LabelSpot>;
  // crowded points first (those with the most close neighbours) so they get the best spots
  const crowd = (p: { x: number; y: number }) => pts.filter((q) => Math.hypot(q.x - p.x, q.y - p.y) < 40).length;
  for (const p of [...pts].sort((a, b) => crowd(b) - crowd(a))) {
    const w = p.text.length * 6.4 + 4;
    let best: LabelSpot = { ...NEAR[0], leader: false };
    let bestScore = Infinity;
    const tryList = [...NEAR.map((c) => ({ ...c, leader: false })), ...FAR.map((c) => ({ ...c, leader: true }))];
    for (const c of tryList) {
      const box = labelBox(p.x, p.y, w, c);
      let score = c.leader ? 1 : 0;
      if (box.x0 < PAD.l - 4 || box.x1 > W - 2 || box.y0 < 2 || box.y1 > H - PAD.b + 2) score += 50;
      score += placed.filter((q) => overlap(q, box)).length * 20;
      score += dots.filter((q) => overlap(q, box)).length * 20;
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
      if (score <= 1) break;
    }
    placed.push(labelBox(p.x, p.y, w, best));
    out[p.key] = best;
  }
  return out;
}

function Figure1({
  view,
  title,
  hover,
  setHover,
}: {
  view: SRResult[];
  title: string;
  hover: ModelId | null;
  setHover: (m: ModelId | null) => void;
}) {
  const geo = useMemo(() => {
    const xa = axis(view.map((r) => r.psnr), [1, 2, 2.5, 5], 0.16);
    const ya = axis(view.map((r) => r.lpips), [0.02, 0.05, 0.1], 0.2);
    const sx = (v: number) => PAD.l + ((v - xa.min) / (xa.max - xa.min)) * PW;
    const sy = (v: number) => PAD.t + ((v - ya.min) / (ya.max - ya.min)) * PH;
    const pts = view.map((r) => ({ key: r.model, text: r.method, x: sx(r.psnr), y: sy(r.lpips) }));
    return { xa, ya, sx, sy, labels: placeLabels(pts) };
  }, [view]);
  const { xa, ya, sx, sy, labels } = geo;
  const topPsnr = bestOf(view).psnr;
  const top = view.find((r) => r.model === topPsnr)!;
  const fmtY = (t: number) => t.toFixed(ya.ticks[1] - ya.ticks[0] < 0.05 ? 2 : 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby="fig1-title">
      <title id="fig1-title">{`Head-mask PSNR versus LPIPS for seven super-resolution methods: ${title}`}</title>
      {/* ideal-corner shading (top-right of the plot area) */}
      <rect x={PAD.l + PW * 0.78} y={PAD.t} width={PW * 0.22} height={PH * 0.2} fill="var(--mark)" opacity="0.4" />
      <text x={PAD.l + PW - 6} y={PAD.t + PH * 0.2 - 5} textAnchor="end" className="fill-ink-2 font-mono text-[9px] uppercase tracking-wider">
        better ↗
      </text>
      {/* grid + ticks */}
      {xa.ticks.map((t) => (
        <g key={`x${t}`}>
          <line x1={sx(t)} x2={sx(t)} y1={PAD.t} y2={H - PAD.b} stroke="var(--rule)" />
          <text x={sx(t)} y={H - PAD.b + 16} textAnchor="middle" className="fill-ink-3 font-mono text-[10px]">
            {Number.isInteger(t) ? t : t.toFixed(1)}
          </text>
        </g>
      ))}
      {ya.ticks.map((t) => (
        <g key={`y${t}`}>
          <line x1={PAD.l} x2={W - PAD.r} y1={sy(t)} y2={sy(t)} stroke="var(--rule)" />
          <text x={PAD.l - 8} y={sy(t) + 3} textAnchor="end" className="fill-ink-3 font-mono text-[10px]">
            {fmtY(t)}
          </text>
        </g>
      ))}
      <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="var(--rule-strong)" />
      <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={H - PAD.b} stroke="var(--rule-strong)" />
      <text x={(W + PAD.l) / 2} y={H - 8} textAnchor="middle" className="fill-ink-2 font-mono text-[10px]">
        Head-mask PSNR (dB) →
      </text>
      <text transform={`translate(13 ${(H - PAD.b + PAD.t) / 2}) rotate(-90)`} textAnchor="middle" className="fill-ink-2 font-mono text-[10px]">
        ← LPIPS (lower is better)
      </text>

      {/* highest-PSNR marker: a dashed ring that follows the winner of the current view */}
      <circle
        r="13"
        fill="none"
        stroke="var(--red)"
        strokeDasharray="3 3"
        strokeWidth="1.2"
        className="transition-transform duration-700 ease-out motion-reduce:transition-none"
        style={{ transform: `translate(${sx(top.psnr)}px, ${sy(top.lpips)}px)` }}
      />

      {view.map((r) => {
        const active = hover === r.model;
        const dim = hover && !active;
        const lp = labels[r.model];
        const isGan = r.type === "GAN";
        return (
          <g
            key={r.model}
            onMouseEnter={() => setHover(r.model)}
            onMouseLeave={() => setHover(null)}
            className="cursor-default transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none"
            style={{ transform: `translate(${sx(r.psnr)}px, ${sy(r.lpips)}px)`, opacity: dim ? 0.3 : 1 }}
          >
            {lp.leader && (
              <line
                x1={0}
                y1={0}
                x2={lp.dx - (lp.anchor === "start" ? 2 : lp.anchor === "end" ? -2 : 0)}
                y2={lp.dy - 4 + (lp.dy > 0 ? -5 : 5)}
                stroke="var(--ink-3)"
                strokeWidth="0.8"
              />
            )}
            {r.type === "Interpolation" ? (
              <rect x={-5} y={-5} width="10" height="10" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
            ) : (
              <circle
                r={active ? 8 : 6}
                fill={isGan ? "var(--red)" : r.type === "Transformer" ? "var(--ink)" : "var(--paper)"}
                stroke={isGan ? "var(--red)" : "var(--ink)"}
                strokeWidth="1.5"
              />
            )}
            <text x={lp.dx} y={lp.dy} textAnchor={lp.anchor} className={cn("font-serif text-[13px] italic", isGan ? "fill-red" : "fill-ink")}>
              {r.method}
            </text>
            <circle r="16" fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; text: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="min-w-0">
      <p className="label" id={`seg-${label.replace(/\s+/g, "-").toLowerCase()}`}>
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={`seg-${label.replace(/\s+/g, "-").toLowerCase()}`} className="mt-2 flex flex-wrap border border-rule-strong">
        {options.map((o, i) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.id)}
              className={cn(
                "px-3 py-2 text-left text-[0.8125rem] leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red",
                i > 0 && "border-l border-rule-strong",
                on ? "bg-ink text-paper" : "text-ink-2 hover:bg-mark/40 hover:text-ink",
              )}
            >
              {o.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Research() {
  const [hover, setHover] = useState<ModelId | null>(null);
  const [cohort, setCohort] = useState<CohortId>("kaggle");
  const [deg, setDeg] = useState<DegradationId>("kspace_rician");

  const view = useMemo(() => getView(cohort, deg), [cohort, deg]);
  const best = useMemo(() => bestOf(view), [view]);
  const hr = getHrAccuracy(cohort, deg);
  const cm = cohortMeta[cohort];
  const dm = degradationMeta[deg];
  const ranking = useMemo(() => [...view].sort((a, b) => b.psnr - a.psnr), [view]);

  return (
    <Section
      id="research"
      num="2"
      title="Research"
      aside={
        <>
          <Sidenote n={3}>
            <strong className="font-medium text-ink">Status.</strong> {research.status}
          </Sidenote>
          <Sidenote n={4}>
            Each cohort&rsquo;s low-resolution inputs were synthesised once and shared by every model, and every network ran with its released weights. Bicubic-only
            benchmarks can mislead checkpoint selection; these results describe off-the-shelf transfer under synthetic MR degradations, not clinical performance. The Kaggle
            archive includes JPEG-converted slices originating from Cheng et&nbsp;al.; the cohorts are not treated as statistically independent.
          </Sidenote>
          <Reveal>
            <ul className="space-y-2 border-t border-rule pt-4 text-sm">
              {[
                ["Target journal · RPT", research.venueUrl],
                ["Code · GitHub", research.links.code],
                ["Archive · Zenodo DOI", research.links.zenodo],
                ["Dataset · Kaggle", research.links.dataset],
                ["Dataset · Figshare (Cheng)", research.links.datasetFigshare],
              ].map(([l, h]) => (
                <li key={l}>
                  <a href={h} target="_blank" rel="noopener noreferrer" className="flex justify-between gap-2 border-b border-rule pb-2 hover:text-red">
                    {l} <span aria-hidden>↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </>
      }
    >
      <Reveal>
        <p className="label">
          {research.role} · {research.period}
        </p>
        <h3 className="mt-3 max-w-3xl font-serif text-[1.65rem] leading-[1.15] tracking-tight sm:text-[2.1rem]">{research.title}</h3>
        <p className="mt-4 text-sm text-ink-2">
          <span className="text-ink underline decoration-red decoration-2 underline-offset-4">Mohammad Owais</span>
          <sup>*</sup> and Muhammad Owais — <span className="italic">AUST, Pakistan; Tokyo Metropolitan University, Japan</span>
        </p>
        <p className="mt-6 max-w-[40rem] text-[1.0625rem] leading-[1.75] text-ink-2">{research.summary}</p>
      </Reveal>

      {/* View selector: 2 cohorts x 3 degradations */}
      <Reveal>
        <div className="mt-12 grid gap-6 border-t border-rule pt-8 sm:grid-cols-2">
          <Segmented
            label="Cohort"
            value={cohort}
            onChange={setCohort}
            options={cohortOrder.map((c) => ({ id: c, text: `${cohortMeta[c].short} · n = ${cohortMeta[c].n.toLocaleString("en-US")}` }))}
          />
          <Segmented
            label="Degradation"
            value={deg}
            onChange={setDeg}
            options={degradationOrder.map((d) => ({ id: d, text: degradationMeta[d].short }))}
          />
        </div>
        <p className="mt-4 max-w-[40rem] text-sm leading-relaxed text-ink-2" aria-live="polite">
          <span className="font-mono text-[11px] uppercase tracking-wide text-ink-3">PSNR ranking · </span>
          {ranking.map((r, i) => (
            <span key={r.model}>
              {i > 0 && <span className="text-ink-3"> &gt; </span>}
              <span className={cn(i === 0 ? "font-semibold text-ink" : "", r.model === "Bicubic" && "underline decoration-red decoration-2 underline-offset-4")}>{r.method}</span>
            </span>
          ))}
        </p>
      </Reveal>

      {/* Table 1 */}
      <Reveal>
        <figure className="mt-8">
          <figcaption className="mb-3 text-sm text-ink-2">
            <span className="font-mono text-xs text-red">Table 1. </span>
            Seven 4× super-resolution methods on the {cm.label} cohort ({cm.n.toLocaleString("en-US")} slices), {dm.label.toLowerCase()} (per-slice mean).{" "}
            <span className="font-semibold text-ink">Bold</span> marks the best in each column.
          </figcaption>
          <p className="mb-1 font-mono text-[10px] text-ink-3 sm:hidden" aria-hidden>
            swipe the table sideways for all columns →
          </p>
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[38rem] border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-y-[1.5px] border-rule-strong">
                  {["Method", "Type", "PSNR ↑", "SSIM ↑", "LPIPS ↓", "Acc. ↑ (±SD)", "Δ vs bicubic"].map((h, i) => (
                    <th key={h} className={cn("py-2.5 font-mono text-[11px] font-normal tracking-wide text-ink-2 uppercase", i < 2 ? "text-left" : "text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {view.map((r) => (
                  <tr
                    key={r.model}
                    onMouseEnter={() => setHover(r.model)}
                    onMouseLeave={() => setHover(null)}
                    className={cn("border-b border-rule transition-colors", hover === r.model && "bg-mark/40")}
                  >
                    <td className={cn("py-2.5 font-serif text-base", r.type === "GAN" && "text-red")}>{r.method}</td>
                    <td className="py-2.5 text-ink-3">{r.type}</td>
                    <td className={cn("py-2.5 text-right", r.model === best.psnr && "font-semibold")}>{r.psnr.toFixed(2)}</td>
                    <td className={cn("py-2.5 text-right", r.model === best.ssim && "font-semibold")}>{r.ssim.toFixed(3)}</td>
                    <td className={cn("py-2.5 text-right", r.model === best.lpips && "font-semibold")}>{r.lpips.toFixed(3)}</td>
                    <td className={cn("py-2.5 text-right", r.model === best.acc && "font-semibold")}>
                      {r.acc.toFixed(1)}%<span className="ml-1 text-xs font-normal text-ink-3">±{r.accSd.toFixed(1)}</span>
                    </td>
                    <td className={cn("py-2.5 text-right font-mono text-xs", r.model === "Bicubic" ? "text-ink-3" : r.delta < 0 ? "text-red" : "text-ink-2")}>
                      {r.model === "Bicubic" ? "—" : `${r.delta >= 0 ? "+" : "−"}${Math.abs(r.delta).toFixed(2)} dB`}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-[1.5px] border-rule-strong">
                  <td colSpan={7} className="pt-2 text-xs leading-relaxed text-ink-3">
                    {dm.label}: {dm.blurb}. PSNR/SSIM inside the head mask; LPIPS full-frame (AlexNet). Accuracy: ResNet-18, five-fold StratifiedGroupKFold grouped by{" "}
                    {cm.groupLabel} ({cm.groups}), mean ± fold SD; original HR slices {hr.acc.toFixed(2)}% ± {hr.sd.toFixed(2)}. Best accuracy is taken among learned models.
                    Δ is head-mask PSNR relative to plain bicubic interpolation in the same run. Bootstrap CIs and Wilcoxon tests are in the repository.
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </figure>
      </Reveal>

      {/* Figure 1 */}
      <Reveal>
        <figure className="mt-14 border-t border-rule pt-8">
          <Figure1 view={view} title={`${cm.label}, ${dm.label}`} hover={hover} setHover={setHover} />
          <figcaption className="mt-3 max-w-[40rem] text-sm leading-relaxed text-ink-2">
            <span className="font-mono text-xs text-red">Fig. 1. </span>
            The perception–distortion plane for the selected cohort and degradation (□ interpolation, ○ CNN, ● Transformer, <span className="text-red">●</span> GAN). The dashed
            ring marks the highest head-mask PSNR. Switch the degradation above and watch the order change: SwinIR-M leads on clean bicubic input, but plain bicubic
            interpolation leads under k-space truncation. Hover the table or the points to compare them.
          </figcaption>
        </figure>
      </Reveal>

      {/* Findings */}
      <Reveal>
        <div className="mt-14">
          <p className="label">Principal findings</p>
          <ol className="mt-4 max-w-[40rem] space-y-4">
            {research.highlights.map((h, i) => (
              <li key={h} className="grid grid-cols-[2rem_1fr] border-t border-rule pt-4 text-[0.98rem] leading-relaxed text-ink-2">
                <span className="font-serif text-xl italic text-red">{["i", "ii", "iii", "iv"][i]}.</span>
                <span>{h}</span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </Section>
  );
}
