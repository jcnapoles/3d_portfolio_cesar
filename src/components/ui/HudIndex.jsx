import { useRef } from "react";
import { cn } from "@/lib/cn";
import useInViewport from "@/hooks/useInViewport";

/**
 * aria-hidden HUD row: "02 / SERVICES" + a hairline rule that draws once in view + optional right label.
 * `name` is the text after the index: the plain section label (SectionHeading passes it), one step brighter than
 * the quiet right-hand label, which carries the themed name ("FLIGHT MODES") or a section's own readout.
 * The right label may shrink and truncate, so a long pair never pushes the row wider than a phone.
 */
export default function HudIndex({ index, name, right, className }) {
  const ref = useRef(null);
  useInViewport(ref);
  return (
    <div ref={ref} aria-hidden="true" className={cn("flex w-full items-center gap-4", className)}>
      <span className="flex shrink-0 items-baseline whitespace-nowrap">
        <span className="font-mono text-hud text-ion">{index}</span>
        {name ? <span className="hud-label text-ink-2">&nbsp;/ {name}</span> : null}
      </span>
      <span className="reveal-rule h-px min-w-6 flex-1 bg-line-strong" />
      {right ? <span className="hud-label min-w-0 truncate">{right}</span> : null}
    </div>
  );
}
