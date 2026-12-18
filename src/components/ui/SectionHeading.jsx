import { cn } from "@/lib/cn";
import { CHAPTERS } from "@/constants/site";
import HudIndex from "@/components/ui/HudIndex";
import Reveal from "@/components/ui/Reveal";

/**
 * Section header: HUD index row (aria-hidden) -> H2 (GSAP line mask via data-reveal="lines") -> optional lead
 * (Motion fade-up).
 * One label per heading, plain word first: the HUD row reads "{index} / {plain label}". The label is `label` when
 * given, else the chapter's own label (CHAPTERS, by index). The themed `name` ("FLIGHT MODES") is the quiet text at
 * the right end of the rule, unless `hudRight` takes that slot. There is no separate eyebrow line any more:
 * `eyebrow` is still accepted so callers need not change, and it is the label of last resort.
 * Rhythm: index->H2 16 px (20 px from 768, so the HUD hairline reads clear of the H2's cap height), H2->lead 24 px,
 * heading->content 40 px mobile / 56 px desktop (bottom margin; override with className, e.g. "mb-0").
 * With srOnly, only an sr-only <h2> is rendered.
 */
export default function SectionHeading({ index, name, label, eyebrow, title, lead, id, align = "left", hudRight, srOnly = false, className }) {
  if (srOnly) {
    return (
      <h2 id={id} className="sr-only">
        {title}
      </h2>
    );
  }
  const center = align === "center";
  const plain = label ?? CHAPTERS.find((c) => c.index === index)?.label ?? eyebrow;
  // No plain label at all: the themed name keeps its place after the index (and is not repeated on the right).
  const right = hudRight ?? (plain ? name : undefined);
  return (
    <div className={cn("mb-10 lg:mb-14", center && "mx-auto flex flex-col items-center text-center", className)}>
      {index || plain || name ? <HudIndex index={index} name={plain || name} right={right} /> : null}
      <h2 id={id} data-reveal="lines" className={cn("mt-4 text-h2 stretch-110 text-ink-1 md:mt-5", center && "mx-auto")}>
        {title}
      </h2>
      {lead ? (
        <Reveal as="p" className={cn("mt-6 max-w-measure text-lead text-ink-2", center && "mx-auto")}>
          {lead}
        </Reveal>
      ) : null}
    </div>
  );
}
