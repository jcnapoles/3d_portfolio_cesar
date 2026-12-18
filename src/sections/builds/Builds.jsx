import { useCallback, useEffect, useRef, useState } from "react";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import useMediaQuery from "@/hooks/useMediaQuery";
import useMotionPreference from "@/hooks/useMotionPreference";
import useInViewport from "@/hooks/useInViewport";
import useLenisScroll from "@/hooks/useLenisScroll";
import { staggerParent } from "@/lib/motion";
import { cn } from "@/lib/cn";
import Button from "@/components/ui/Button";
import { BUILDS, BUILD_GROUPS } from "@/constants/builds";
import BuildRow from "@/sections/builds/BuildRow";
import BuildPreview from "@/sections/builds/BuildPreview";
import { t } from "@/i18n";
import "./builds.css";

const ROW_STAGGER = staggerParent({ stagger: 0.04 });
const FIRST_KEY = BUILDS[0].key;

// Each group with its rows; `index` is the row's position in BUILDS, so the numbering runs on across groups.
const GROUPS = BUILD_GROUPS.map((group) => ({
  ...group,
  rows: BUILDS.map((build, index) => ({ build, index })).filter((row) => row.build.group === group.key),
})).filter((group) => group.rows.length > 0);

// Below 640 px only the first PHONE_LIMIT projects show until "Show all projects" is pressed.
const PHONE_LIMIT = 6;
const FIRST_COLLAPSED_KEY = BUILDS[PHONE_LIMIT]?.key;

const isHoverPointer = (e) => e.pointerType === "mouse" || e.pointerType === "pen";
const rowKeyAt = (target) => (target instanceof Element ? target.closest("[data-build-key]")?.dataset.buildKey ?? null : null);
const isFocusVisible = (el) => {
  try {
    return el instanceof Element && el.matches(":focus-visible");
  } catch {
    return false;
  }
};

/**
 * 07 FLEET: products, platforms and client sites, in three labelled groups (BUILD_GROUPS) numbered
 * continuously.
 * < 1024: a card list with inline screenshots. Below 640 only the first six cards show, then a
 * "Show all projects" button reveals the rest (CSS-hidden until then, so nothing is hidden from 640 up).
 * >= 1024: the typographic index list (7/12) next to a sticky preview (5/12) that always shows a
 * screenshot. Active project = the hovered row, or the keyboard-focused row; otherwise, while
 * scrolling, the row nearest the viewport centre. Default: the first project.
 */
export default function Builds() {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { reduced } = useMotionPreference();

  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const pointerInList = useRef(false);
  const focusInList = useRef(false);
  const [activeKey, setActiveKey] = useState(FIRST_KEY);
  const [showAll, setShowAll] = useState(false);

  const revealAll = useCallback(() => setShowAll(true), []);
  // The button unmounts once pressed: hand focus to the first project it revealed.
  useEffect(() => {
    if (showAll) listRef.current?.querySelector(`[data-build-key="${FIRST_COLLAPSED_KEY}"] .build-link`)?.focus({ preventScroll: true });
  }, [showAll]);

  const near = useInViewport(sectionRef, { rootMargin: "0px", once: false, attr: false });
  const nearRef = useRef(near);
  nearRef.current = near;

  /** The row whose centre is closest to the viewport centre. */
  const syncToScroll = useCallback(() => {
    const list = listRef.current;
    if (!isDesktop || !list || pointerInList.current || focusInList.current) return;
    const mid = (window.innerHeight || document.documentElement.clientHeight) / 2;
    let best = null;
    let bestDistance = Infinity;
    list.querySelectorAll("[data-build-key]").forEach((row) => {
      const r = row.getBoundingClientRect();
      const distance = Math.abs(r.top + r.height / 2 - mid);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = row.dataset.buildKey;
      }
    });
    if (best) setActiveKey(best);
  }, [isDesktop]);

  // At most every 100 ms while scrolling (it reads every row's rect), not on every scroll frame.
  useLenisScroll(
    () => {
      if (nearRef.current) syncToScroll();
    },
    [syncToScroll],
    { throttle: 100 }
  );

  useEffect(() => {
    if (!isDesktop) {
      pointerInList.current = false;
      focusInList.current = false;
      return undefined;
    }
    if (near) syncToScroll();
    window.addEventListener("resize", syncToScroll, { passive: true });
    return () => window.removeEventListener("resize", syncToScroll);
  }, [isDesktop, near, syncToScroll]);

  const onPointerOver = useCallback((e) => {
    if (!isHoverPointer(e)) return;
    pointerInList.current = true;
    const key = rowKeyAt(e.target);
    if (key) setActiveKey(key);
  }, []);
  // Leaving keeps the hovered project (the pointer may be heading for the preview to click it);
  // the next scroll hands control back to the viewport centre.
  const onPointerLeave = useCallback((e) => {
    if (isHoverPointer(e)) pointerInList.current = false;
  }, []);
  const onFocus = useCallback((e) => {
    if (!isFocusVisible(e.target)) return;
    const key = rowKeyAt(e.target);
    if (!key) return;
    focusInList.current = true;
    setActiveKey(key);
  }, []);
  const onBlur = useCallback((e) => {
    const next = e.relatedTarget;
    if (next instanceof Node && listRef.current?.contains(next)) return;
    focusInList.current = false;
  }, []);

  return (
    <Section ref={sectionRef} id="builds" chapter="07" labelledBy="builds-title">
      <SectionHeading
        index="07"
        name={t({ en: "FLEET", es: "FLOTA" })}
        title={t({ en: "Products I've built and platforms I lead", es: "Productos que he creado y plataformas que lidero" })}
        lead={t({
          en: "My own products, the platforms I lead as fractional CTO, and client websites. Every one opens in a new tab.",
          es: "Mis propios productos, las plataformas que lidero como CTO fraccional y webs de clientes. Todos se abren en una pestaña nueva.",
        })}
        id="builds-title"
      />

      <div className="builds-layout">
        <div
          ref={listRef}
          className="builds-list"
          onPointerOver={isDesktop ? onPointerOver : undefined}
          onPointerLeave={isDesktop ? onPointerLeave : undefined}
          onFocus={isDesktop ? onFocus : undefined}
          onBlur={isDesktop ? onBlur : undefined}
        >
          <div aria-hidden="true" className="builds-head hud-label hidden lg:grid">
            <span>Nº</span>
            <span>{t({ en: "Project", es: "Proyecto" })}</span>
            <span>{t({ en: "Status", es: "Estado" })}</span>
            <span />
          </div>
          {GROUPS.map((group) => {
            const titleId = `builds-group-${group.key}`;
            return (
              <div
                key={group.key}
                className={cn("builds-group", !showAll && group.rows[0].index >= PHONE_LIMIT && "max-sm:hidden")}
              >
                <h3 id={titleId} className="builds-group-title text-body font-semibold text-ink-1">
                  {group.title}
                </h3>
                <Reveal
                  as="ol"
                  start={group.rows[0].index + 1}
                  aria-labelledby={titleId}
                  variants={ROW_STAGGER}
                  className="grid gap-4 sm:grid-cols-2 lg:block"
                >
                  {group.rows.map(({ build, index }) => (
                    <BuildRow
                      key={build.key}
                      build={build}
                      index={index}
                      active={isDesktop && activeKey === build.key}
                      light={group.light}
                      collapsed={!showAll && index >= PHONE_LIMIT}
                    />
                  ))}
                </Reveal>
              </div>
            );
          })}

          {!showAll && BUILDS.length > PHONE_LIMIT ? (
            <Button variant="ghost" icon="down" fullWidth onClick={revealAll} className="mt-6 sm:hidden">
              {t({ en: `Show all ${BUILDS.length} projects`, es: `Ver los ${BUILDS.length} proyectos` })}
            </Button>
          ) : null}
        </div>

        {isDesktop ? <BuildPreview activeKey={activeKey} reduced={reduced} /> : null}
      </div>
    </Section>
  );
}
