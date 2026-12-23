"use client";

import { useState } from "react";
import { armMeta, type ModelId } from "@/lib/data";
import { taskReference, taskRows, type Est } from "@/lib/results-v4";
import { Reveal } from "@/components/ui/reveal";
import { Segmented } from "@/components/ui/segmented";

const INPUT: Partial<Record<ModelId, string>> = { Bicubic: "Interpolation", RealESRNet: "Real-ESRNet", RealESRGAN: "Real-ESRGAN" };
const ROW = "grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-3 sm:grid-cols-[8rem_minmax(0,1fr)_7.5rem]";

function Panel({
  title,
  rows,
  reference,
  domain,
  ticks,
  format,
}: {
  title: string;
  rows: { label: string; before: Est; after: Est }[];
  reference: Est;
  domain: [number, number];
  ticks: number[];
  format: (v: number) => string;
}) {
  const pos = (v: number) => ((v - domain[0]) / (domain[1] - domain[0])) * 100;
  return (
    <div className="mt-6">
      <p className="font-serif text-lg italic">{title}</p>
      {rows.map((r) => (
        <div key={r.label} className={`${ROW} border-t border-rule py-2`}>
          <span className="font-serif text-[0.9rem] leading-tight">{r.label}</span>
          <span className="relative block h-7" aria-hidden>
            <span className="absolute inset-y-0 border-l border-dashed border-red" style={{ left: `${pos(reference.v)}%` }} />
            {/* 95% intervals: HR-trained above the centre line, matched-domain below */}
            <span className="absolute top-[5px] h-px bg-ink-3 transition-all duration-700 motion-reduce:transition-none" style={{ left: `${pos(r.before.lo)}%`, width: `${pos(r.before.hi) - pos(r.before.lo)}%` }} />
            <span className="absolute bottom-[5px] h-px bg-ink transition-all duration-700 motion-reduce:transition-none" style={{ left: `${pos(r.after.lo)}%`, width: `${pos(r.after.hi) - pos(r.after.lo)}%` }} />
            <span className="absolute top-[5px] size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink bg-paper transition-all duration-700 motion-reduce:transition-none" style={{ left: `${pos(r.before.v)}%` }} />
            <span className="absolute bottom-[5px] size-[9px] -translate-x-1/2 translate-y-1/2 rounded-full bg-ink transition-all duration-700 motion-reduce:transition-none" style={{ left: `${pos(r.after.v)}%` }} />
          </span>
          <span className="col-start-2 text-right font-mono text-[11px] whitespace-nowrap tabular-nums sm:col-start-3">
            <span className="text-ink-3">{format(r.before.v)} → </span>
            <span className="text-ink">{format(r.after.v)}</span>
          </span>
        </div>
      ))}
      <div className={`${ROW} border-t border-rule-strong`} aria-hidden>
        <span />
        <span className="relative h-5">
          {ticks.map((t) => (
            <span key={t} className="absolute top-1 -translate-x-1/2 font-mono text-[10px] text-ink-3" style={{ left: `${pos(t)}%` }}>
              {t}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

export function Tasks() {
  const [arm, setArm] = useState<"kspace" | "blur">("kspace");
  const rows = taskRows.filter((r) => r.arm === arm);
  return (
    <div id="tasks">
      <Reveal>
        <div className="mt-14 border-t border-rule pt-8">
          <p className="label">Result 3 · What happens to the tumour tasks?</p>
          <p className="mt-3 max-w-[40rem] text-[0.98rem] leading-relaxed text-ink-2">
            A U-Net (segmentation) and a ResNet-18 (tumour type) were trained either on high-resolution images or on the same kind of input they were tested on,
            with five patient-grouped folds and three seeds.
          </p>
          <div className="mt-5">
            <Segmented
              label="Degradation · noise level 5"
              value={arm}
              onChange={setArm}
              options={[
                { id: "kspace", text: armMeta.kspace.short },
                { id: "blur", text: armMeta.blur.short },
              ]}
            />
          </div>
        </div>
      </Reveal>

      <Reveal>
        <figure className="mt-2">
          <Panel
            title="Segmentation Dice"
            rows={rows.map((r) => ({ label: INPUT[r.input]!, before: r.diceHr, after: r.diceMatched }))}
            reference={taskReference.dice}
            domain={[0.45, 0.75]}
            ticks={[0.5, 0.6, 0.7]}
            format={(v) => v.toFixed(3)}
          />
          <Panel
            title="Classification accuracy (%)"
            rows={rows.map((r) => ({ label: INPUT[r.input]!, before: r.accHr, after: r.accMatched }))}
            reference={taskReference.acc}
            domain={[65, 95]}
            ticks={[70, 80, 90]}
            format={(v) => `${v.toFixed(1)}%`}
          />
          <figcaption className="mt-3 max-w-[40rem] text-sm leading-relaxed text-ink-2">
            <span className="font-mono text-xs text-red">Fig. 3. </span>○ model trained on high-resolution images, ● model trained on that same input. Lines are 95%
            patient-bootstrap intervals; the dashed red line is the high-resolution reference (Dice {taskReference.dice.v.toFixed(3)}, accuracy{" "}
            {taskReference.acc.v.toFixed(1)}%). Retraining on interpolated images recovers most of the loss. For classification, super-resolution then adds no visible
            gain; for segmentation, training on blind-SR output stays 0.026–0.035 Dice higher.
          </figcaption>
        </figure>
      </Reveal>
    </div>
  );
}
