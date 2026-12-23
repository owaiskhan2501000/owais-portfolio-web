"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/** Square-cornered radio group used to switch the view of a table or figure. */
export function Segmented<T extends string>({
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
  const id = useId();
  return (
    <div className="min-w-0">
      <p className="label" id={id}>
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={id} className="mt-2 flex flex-wrap border border-rule-strong">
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
                "grow px-3 py-2 text-left text-[0.8125rem] leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red",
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
