import { lazy, Suspense, useCallback, useLayoutEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import Picture from "@/components/ui/Picture";
import Reveal from "@/components/ui/Reveal";
import RevealItem from "@/components/ui/RevealItem";
import StarGlyph from "@/components/ui/StarGlyph";
import useLazyGsap from "@/hooks/useLazyGsap";
import useMediaQuery from "@/hooks/useMediaQuery";
import useMotionPreference from "@/hooks/useMotionPreference";
import { cn } from "@/lib/cn";
import { requestRefresh } from "@/lib/gsap";
import { staggerParent } from "@/lib/motion";
import { companyLogos } from "@/assets/media";
import { CAREER } from "@/constants/career";
import { intlLocale, t } from "@/i18n";

// Lazy chunk (spec 7.2): only requested when the desktop rail mounts below the fold with motion on.
const NumberFlow = lazy(() => import("@number-flow/react"));

const YEAR_FORMAT = { useGrouping: false };
const TRANSFORM_TIMING = { duration: 500, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
const SPIN_TIMING = { duration: 500, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
const OPACITY_TIMING = { duration: 250, easing: "ease-out" };

const pad2 = (n) => String(n).padStart(2, "0");
// Display order: current and recent roles (open), then the two disclosures: earlier roles and own products.
// `index` is the row's position in that order (it matches DOM order and keys the year rail). The rail counter
// numbers roles across both role groups ("LOG 03 / 11") and own products on their own ("PRODUCT 02 / 04").
const ROLE_ROWS = CAREER.filter((row) => !row.own);
const OWN_ROWS = CAREER.filter((row) => row.own);
const ROWS = [
  ...ROLE_ROWS.filter((row) => !row.earlier),
  ...ROLE_ROWS.filter((row) => row.earlier),
].map((row, i) => ({ ...row, seq: i + 1, total: ROLE_ROWS.length }))
  .concat(OWN_ROWS.map((row, i) => ({ ...row, seq: i + 1, total: OWN_ROWS.length })))
  .map((row, index) => ({ ...row, index }));
const RECENT = ROWS.filter((row) => !row.earlier && !row.own);
const EARLIER = ROWS.filter((row) => row.earlier && !row.own);
const OWN = ROWS.filter((row) => row.own);
const ROW_STAGGER = staggerParent({ stagger: 0.045 });
const DISCLOSURE_SUMMARY =
  "ml-8 mt-6 inline-flex min-h-11 items-center gap-3 rounded-pill border border-line-strong bg-white/[.04] px-5 py-2 text-button stretch-105 text-ink-1 transition-colors duration-ui ease-ui hover:border-ink-3 hover:bg-white/[.07] lg:ml-12";

/** Desktop year rail (decorative, aria-hidden: every date is also in the rows as plain text). */
function YearRail({ index, animate }) {
  const row = ROWS[index];
  const year = row.year;
  const text = String(year);
  return (
    <div aria-hidden="true" className="sticky top-[120px]">
      <div className="text-stat stretch-125 font-light tabular text-ink-3">
        <span className="text-ink-1">
          {animate ? (
            <Suspense fallback={text}>
              <NumberFlow
                value={year}
                format={YEAR_FORMAT}
                locales={intlLocale()}
                respectMotionPreference={false}
                transformTiming={TRANSFORM_TIMING}
                spinTiming={SPIN_TIMING}
                opacityTiming={OPACITY_TIMING}
                willChange
              />
            </Suspense>
          ) : (
            text
          )}
        </span>
      </div>
      <p className="hud-label mt-5 tabular">
        {row.own ? t({ en: "PRODUCT", es: "PRODUCTO" }) : t({ en: "LOG", es: "BITÁCORA" })} {pad2(row.seq)} / {pad2(row.total)}
      </p>
    </div>
  );
}

function LogRow({ row, onToggle }) {
  const logo = companyLogos[row.logo];
  return (
    <RevealItem as="li" data-fl-row="" data-fl-index={row.index} className="relative pl-8 lg:pl-12">
      <span data-fl-node="" aria-hidden="true" className="fl-node" />
      {/* Below 640 px the 36 px logo sits inline with the company heading and the rest spans the full width;
          from 640 px the 56 px logo is a left column beside heading and body. */}
      <div
        className={cn(
          "fl-body grid grid-cols-[36px_minmax(0,1fr)] gap-x-3 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-x-4 lg:gap-x-6",
          row.index > 0 && "border-t border-line"
        )}
      >
        <div className="grid size-9 place-items-center rounded-md border border-line bg-space-800 sm:row-span-2 sm:size-14">
          {logo ? <Picture image={logo} alt="" className="grid place-items-center" imgClassName="fl-logo-img" /> : null}
        </div>
        <h4 className="flex min-h-9 min-w-0 items-center text-h4 text-ink-1 sm:block sm:min-h-0 lg:pr-32">{row.company}</h4>
        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
          <p className="mt-2 text-small text-ink-2 sm:mt-1 lg:pr-32">
            {row.role} <span className="whitespace-nowrap tabular">· {row.dates}</span>
          </p>
          <p className="mt-2 text-body text-ink-1">{row.impact}</p>
          <details className="disclosure group/fd" onToggle={onToggle}>
            <summary className="fl-details-summary mt-3 inline-flex items-center gap-2 rounded-sm text-small text-ink-2 transition-colors duration-ui ease-ui hover:text-ink-1 coarse:min-h-11 lg:mt-0">
              <span>
                {t({ en: "Details", es: "Detalles" })}<span className="sr-only">: {row.company}, {row.role}</span>
              </span>
              <span
                aria-hidden="true"
                className="grid size-5 place-items-center rounded-full border border-line-strong group-open/fd:rotate-45 motion-ok:transition-transform motion-ok:duration-ui motion-ok:ease-ui"
              >
                <Plus size={12} strokeWidth={2} />
              </span>
            </summary>
            <ul className="space-y-2 pb-1 pt-3">
              {row.details.map((item) => (
                <li key={item} className="flex gap-3 text-small text-ink-2">
                  <StarGlyph size={10} className="mt-[5px] text-ink-3" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </RevealItem>
  );
}

/**
 * 6b Flight log. Rows are plain markup (final state). With GSAP (lazy, never under reduced motion):
 * the gold fill scrubs down the line with a comet head, nodes light as the head passes them, and
 * each row's trigger drives the desktop year rail and LOG counter.
 */
export default function FlightLog() {
  const logRef = useRef(null);
  const { reduced } = useMotionPreference();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [belowFold, setBelowFold] = useState(false);

  // Decide once, before paint: the odometer year is only worth loading if the log starts below the fold.
  useLayoutEffect(() => {
    const el = logRef.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight) setBelowFold(true);
  }, []);

  const activate = useCallback((i) => {
    if (activeRef.current === i) return;
    activeRef.current = i;
    setActive(i);
  }, []);

  // Disclosures change the log height: re-measure every ScrollTrigger (debounced in lib/gsap).
  const onToggle = useCallback(() => requestRefresh(), []);

  useLazyGsap(logRef, ({ gsap, ScrollTrigger }) => {
    const root = logRef.current;
    const track = root.querySelector("[data-fl-track]");
    const fill = root.querySelector("[data-fl-fill]");
    const head = root.querySelector("[data-fl-head]");
    const rows = Array.from(root.querySelectorAll("[data-fl-row]"));
    if (!track || !fill || !head || rows.length === 0) return undefined;

    const isHidden = (row) => !!row.closest("details:not([open])");
    // Layout offset inside the log (offsetTop ignores the Motion reveal transforms).
    const offsetWithin = (el) => {
      let y = 0;
      let node = el;
      while (node && node !== root) {
        y += node.offsetTop;
        node = node.offsetParent;
      }
      return node ? y : Number.NaN;
    };

    let height = 0;
    let nodes = [];
    const measure = () => {
      height = track.offsetHeight;
      nodes = rows.map((row) => {
        const el = row.querySelector("[data-fl-node]");
        const y = isHidden(row) || !el ? Number.POSITIVE_INFINITY : offsetWithin(el) + el.offsetHeight / 2;
        return { el, y };
      });
    };
    const setHeadY = gsap.quickSetter(head, "y", "px");
    const paint = (progress) => {
      const y = progress * height;
      setHeadY(y);
      for (const n of nodes) if (n.el) n.el.classList.toggle("is-lit", y >= n.y - 0.5);
    };

    root.classList.add("is-armed");
    measure();
    gsap.set(head, { autoAlpha: 1 });
    gsap.fromTo(
      fill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top 70%",
          end: "bottom 60%",
          scrub: 0.3,
          onRefresh: (self) => {
            measure();
            if (self.animation) paint(self.animation.progress());
          },
        },
        onUpdate() {
          paint(this.progress());
        },
      }
    );

    rows.forEach((row) => {
      const index = Number(row.dataset.flIndex);
      const enter = () => {
        if (!isHidden(row)) activate(index);
      };
      ScrollTrigger.create({ trigger: row, start: "top 55%", end: "bottom 55%", onEnter: enter, onEnterBack: enter });
    });

    return () => {
      root.classList.remove("is-armed");
      for (const n of nodes) if (n.el) n.el.classList.remove("is-lit");
      activate(0);
    };
  }, []);

  return (
    <div className="mt-16 lg:mt-24">
      <h3 className="text-h3 text-ink-1">{t({ en: "Where I've led and built", es: "Dónde he liderado y construido" })}</h3>
      <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-6">
        <div className="hidden lg:col-span-3 lg:block">
          <YearRail index={active} animate={belowFold && isDesktop && !reduced} />
        </div>
        <div ref={logRef} className="fl-log lg:col-span-9">
          <div data-fl-track="" aria-hidden="true" className="fl-track">
            <div data-fl-fill="" className="fl-fill" />
            <div data-fl-head="" className="fl-head" />
          </div>
          <Reveal as="ol" variants={ROW_STAGGER}>
            {RECENT.map((row) => (
              <LogRow key={row.index} row={row} onToggle={onToggle} />
            ))}
          </Reveal>
          <details className="disclosure group/early" onToggle={onToggle}>
            <summary className={DISCLOSURE_SUMMARY}>
              <span>{t({ en: "Show earlier roles (2012–2024)", es: "Ver puestos anteriores (2012–2024)" })}</span>
              <Plus
                size={16}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0 group-open/early:rotate-45 motion-ok:transition-transform motion-ok:duration-ui motion-ok:ease-ui"
              />
            </summary>
            <Reveal as="ol" variants={ROW_STAGGER} className="pt-4">
              {EARLIER.map((row) => (
                <LogRow key={row.index} row={row} onToggle={onToggle} />
              ))}
            </Reveal>
          </details>
          <details className="disclosure group/own" onToggle={onToggle}>
            <summary className={DISCLOSURE_SUMMARY}>
              <span>
                {t({ en: "Show my own products", es: "Ver mis productos propios" })} ({OWN.length})
              </span>
              <Plus
                size={16}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0 group-open/own:rotate-45 motion-ok:transition-transform motion-ok:duration-ui motion-ok:ease-ui"
              />
            </summary>
            <Reveal as="ol" variants={ROW_STAGGER} className="pt-4">
              {OWN.map((row) => (
                <LogRow key={row.index} row={row} onToggle={onToggle} />
              ))}
            </Reveal>
          </details>
        </div>
      </div>
    </div>
  );
}
