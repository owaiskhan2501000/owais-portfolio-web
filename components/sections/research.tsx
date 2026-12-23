import { research } from "@/lib/data";
import { Fidelity } from "@/components/research/fidelity";
import { Sweep } from "@/components/research/sweep";
import { Tasks } from "@/components/research/tasks";
import { Reveal } from "@/components/ui/reveal";
import { Section, Sidenote } from "@/components/ui/section";

export function Research() {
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
            All networks ran with their released weights; none was trained or fine-tuned for super-resolution. These results describe off-the-shelf transfer under
            simulated MR degradations, not clinical performance.
          </Sidenote>
          <Reveal>
            <ul className="space-y-2 border-t border-rule pt-4 text-sm">
              {[
                ["Journal", research.venueUrl],
                ["Code · GitHub", research.links.code],
                ["Archive v4.0.0 · Zenodo", research.links.zenodoVersion],
                ["Errata for v3", research.links.errata],
                ["Dataset · Figshare (Cheng)", research.links.datasetFigshare],
                ["Dataset · IXI", research.links.datasetIxi],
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
        <h3 className="mt-3 max-w-3xl font-serif text-[1.55rem] leading-[1.18] tracking-tight sm:text-[2rem]">{research.title}</h3>
        <p className="mt-4 text-sm text-ink-2">
          <span className="text-ink underline decoration-red decoration-2 underline-offset-4">Mohammad Owais</span>
          <sup>*</sup> and Muhammad Owais, <span className="italic">AUST, Pakistan; Tokyo Metropolitan University, Japan</span>
        </p>
        <p className="mt-6 max-w-[40rem] text-[1.0625rem] leading-[1.75] text-ink-2">{research.summary}</p>
      </Reveal>

      <Reveal>
        <ol className="mt-10 border-t border-rule-strong">
          {research.hypotheses.map((h) => (
            <li key={h.id} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 border-b border-rule py-4">
              <span className="font-mono text-xs leading-6 text-red">{h.id}</span>
              <div>
                <p className="font-serif text-lg leading-snug">{h.question}</p>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-2">
                  <span className="marker mr-2 font-mono text-[11px] tracking-wide text-ink uppercase">{h.verdict}</span>
                  {h.answer}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal>
        <div className="mt-8 border border-red/60 p-4">
          <p className="label !text-red">Correction of my earlier release</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            {research.correction}{" "}
            <a href={research.links.errata} target="_blank" rel="noopener noreferrer" className="underline decoration-rule hover:decoration-red">
              Read the errata ↗
            </a>
          </p>
        </div>
      </Reveal>

      <Fidelity />
      <Sweep />
      <Tasks />

      <Reveal>
        <div className="mt-14 border-t border-rule pt-8">
          <p className="label">Principal findings</p>
          <ol className="mt-4 max-w-[40rem] space-y-4">
            {research.highlights.map((h, i) => (
              <li key={h} className="grid grid-cols-[2rem_1fr] border-t border-rule pt-4 text-[0.98rem] leading-relaxed text-ink-2">
                <span className="font-serif text-xl text-red italic">{["i", "ii", "iii", "iv"][i]}.</span>
                <span>{h}</span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <Reveal>
        <div className="mt-10">
          <p className="label">Limitations</p>
          <ul className="mt-3 max-w-[40rem] space-y-1.5 text-sm leading-relaxed text-ink-2">
            {research.limitations.map((l) => (
              <li key={l} className="flex gap-2">
                <span className="text-red">–</span>
                {l}
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-[40rem] text-xs leading-relaxed text-ink-3">
            Use of AI tools: an AI assistant was used substantively in the audit, study design, analysis code and drafting. The authors ran the experiments, verified
            the reported numbers and are responsible for the content; the full statement is in the paper&rsquo;s Declarations.
          </p>
        </div>
      </Reveal>
    </Section>
  );
}
