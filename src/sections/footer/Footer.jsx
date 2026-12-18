import { useRef, useState } from "react";
import { ArrowUp, FileDown } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { scrollToId, scrollToTop } from "@/lib/scroll";
import { CV_LABEL, LINKS } from "@/constants/site";
import { AVAILABILITY } from "@/constants/claims";
import Container from "@/components/ui/Container";
import BookingButton from "@/components/ui/BookingButton";
import ExternalLink from "@/components/ui/ExternalLink";
import LocalTime from "@/components/ui/LocalTime";
import MissionElapsed from "@/components/ui/MissionElapsed";
import LcpReadout from "@/components/ui/LcpReadout";
import MotionToggle from "@/components/ui/MotionToggle";
import LanguageSwitch from "@/components/ui/LanguageSwitch";
import OrbitRing from "@/components/ui/OrbitRing";
import StatusDot from "@/components/ui/StatusDot";
import { AllVersionsLink, PreviousVersionLink, VersionSwitchLink } from "@/components/system/VersionSwitch";
import useLenis from "@/hooks/useLenis";
import useInViewport from "@/hooks/useInViewport";
import Wordmark from "@/sections/footer/Wordmark";
import { t } from "@/i18n";
import "@/sections/footer/footer.css";

const NAVIGATE = [
  { id: "services", label: t({ en: "Services", es: "Servicios" }) },
  { id: "results", label: t({ en: "Results", es: "Resultados" }) },
  { id: "process", label: t({ en: "Process", es: "Proceso" }) },
  { id: "about", label: t({ en: "About", es: "Sobre mí" }) },
  { id: "builds", label: t({ en: "Projects", es: "Proyectos" }) },
  { id: "faq", label: "FAQ" },
  { id: "blog", label: "Blog", href: LINKS.blog },
  { id: "contact", label: t({ en: "Contact", es: "Contacto" }) },
];

const LINK = "inline-flex min-h-8 items-center gap-2.5 text-base text-ink-2 transition-colors duration-ui ease-ui hover:text-ink-1 coarse:min-h-11";
// External links: the brand icon + label sit in one group so the trailing ArrowUpRight stays close to the label.
const EXT_LINK = "inline-flex min-h-8 items-center text-base text-ink-2 no-underline transition-colors duration-ui ease-ui hover:text-ink-1 coarse:min-h-11";
const LIST = "mt-5 space-y-1.5 coarse:space-y-0";
// Navigate: two columns of links below 768 (eight links would otherwise be a screen of their own), one list above.
const NAV_LIST = "mt-5 grid grid-cols-2 gap-x-6 gap-y-1.5 coarse:gap-y-0 md:block md:space-y-1.5 md:coarse:space-y-0";
// The two version links in the bottom bar (< 768): same mono voice as the bar, one step brighter, 44 px targets.
const BAR_LINK = "inline-flex min-h-11 items-center gap-2 font-mono text-hud-xs uppercase text-ink-2 transition-colors duration-ui ease-ui hover:text-ink-1 md:hidden";

/** Keyboard activation (Enter on a link): move focus to the target's heading so Tab continues from there. */
function focusSection(id) {
  const section = document.getElementById(id);
  if (!section) return;
  const target = section.querySelector("h1, h2") || section;
  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  }
  target.focus({ preventScroll: true });
}

function ColumnTitle({ id, children }) {
  return (
    <p id={id} className="hud-label">
      {children}
    </p>
  );
}

/** "Back to top": small orbit whose satellite loops only while the button is hovered or focused. */
function BackToTop({ lenis }) {
  const [engaged, setEngaged] = useState(false);
  const onClick = (e) => {
    scrollToTop(lenis);
    // Keyboard users: continue from the top of the page (the navbar home link), not from the footer.
    if (e.detail === 0) document.querySelector("[data-nav-home]")?.focus({ preventScroll: true });
  };
  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      className="group inline-flex h-10 items-center gap-2 rounded-pill border border-line-strong bg-white/[.04] pl-1.5 pr-4 text-small font-medium text-ink-1 transition-[background-color,border-color] duration-ui ease-ui hover:border-ink-3 hover:bg-white/[.07] coarse:h-11"
    >
      <span aria-hidden="true" className="relative inline-flex h-6 w-10 shrink-0 items-center justify-center">
        <OrbitRing
          width={40}
          height={24}
          rx={16}
          ry={6}
          satellite
          satelliteDuration={3.2}
          paused={!engaged}
          className="absolute inset-0"
        />
        <ArrowUp
          size={13}
          strokeWidth={2}
          className="relative text-ink-2 transition-[color,transform] duration-ui ease-ui group-hover:text-ink-1 motion-ok:group-hover:-translate-y-px"
        />
      </span>
      {t({ en: "Back to top", es: "Volver arriba" })}
    </button>
  );
}

/** Footer (spec 6.15): END OF TRANSMISSION. */
export default function Footer() {
  const lenis = useLenis();
  const footerRef = useRef(null);
  // Same contract as <Section>: CSS loops inside (the status ping) pause while the footer is offscreen.
  const onScreen = useInViewport(footerRef, { rootMargin: "200px 0px", once: false, attr: false, initial: false });

  const onAnchor = (e, id) => {
    e.stopPropagation();
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    scrollToId(id, lenis);
    if (e.detail === 0) focusSection(id);
  };

  // flow-root: overflow:clip does not create a block formatting context, so without it the wordmark's
  // negative bottom margin would collapse through the footer instead of sinking the letters under its edge.
  // Below 768 everything is centred (owner feedback, polish 3): text-align on the container centres the titles, the
  // inline-flex links (icons stay inline with their label) and the Back-to-top button; the flex rows (the
  // availability line, the bottom bar) centre with justify-center. 768 and up keep the left-aligned grid.
  // Below 768 the footer is also trimmed: Navigate spans the width with its links in two columns, Connect and
  // Resources share a row, Status spans the width; the clock, the mission timer, the LCP readout and the location
  // line are hidden, and the two version links move from Resources to the bottom bar.
  return (
    <footer
      ref={footerRef}
      data-site-footer=""
      data-offscreen={onScreen ? "false" : "true"}
      className="relative z-content flow-root overflow-clip border-t border-line pt-20"
    >
      <Container className="max-md:text-center">
        {/* Row 1 */}
        <div className="flex items-center gap-4" aria-hidden="true">
          <span className="h-px flex-1 bg-line-strong" />
          <span className="hud-label">{t({ en: "END OF TRANSMISSION", es: "FIN DE LA TRANSMISIÓN" })}</span>
          <span className="h-px flex-1 bg-line-strong" />
        </div>

        {/* Row 2 */}
        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:gap-y-12 lg:mt-16 lg:grid-cols-4">
          <nav aria-labelledby="footer-navigate" className="max-md:col-span-2">
            <ColumnTitle id="footer-navigate">{t({ en: "Navigate", es: "Navegación" })}</ColumnTitle>
            <ul className={NAV_LIST}>
              {NAVIGATE.map((l) => (
                <li key={l.id}>
                  <a href={l.href || `#${l.id}`} onClick={l.href ? undefined : (e) => onAnchor(e, l.id)} className={LINK}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <ColumnTitle id="footer-connect">{t({ en: "Connect", es: "Contacto" })}</ColumnTitle>
            <ul aria-labelledby="footer-connect" className={LIST}>
              <li>
                <ExternalLink href={LINKS.linkedin} className={EXT_LINK}>
                  <span className="inline-flex items-center gap-2.5">
                    <FaLinkedinIn size={15} aria-hidden="true" />
                    LinkedIn
                  </span>
                </ExternalLink>
              </li>
              <li>
                <ExternalLink href={LINKS.github} className={EXT_LINK}>
                  <span className="inline-flex items-center gap-2.5">
                    <FaGithub size={15} aria-hidden="true" />
                    GitHub
                  </span>
                </ExternalLink>
              </li>
              <li className="pt-1 coarse:pt-0">
                {/* < 768 this column is half the width: the label may wrap instead of running into Resources. */}
                <BookingButton
                  variant="text"
                  placement="footer"
                  label={t({ en: "Book a call", es: "Agenda una llamada" })}
                  className="min-h-8 max-md:whitespace-normal"
                />
              </li>
            </ul>
          </div>

          <div>
            <ColumnTitle id="footer-resources">{t({ en: "Resources", es: "Recursos" })}</ColumnTitle>
            <ul aria-labelledby="footer-resources" className={LIST}>
              <li>
                <a href={LINKS.cv} download className={LINK}>
                  <FileDown size={16} strokeWidth={1.75} aria-hidden="true" />
                  {CV_LABEL}
                </a>
              </li>
              {/* The version links: here from 768, in the bottom bar below it. */}
              <li className="max-md:hidden">
                <VersionSwitchLink className={LINK} />
              </li>
              <li className="max-md:hidden">
                <PreviousVersionLink className={LINK} />
              </li>
              <li className="max-md:hidden">
                <AllVersionsLink className={LINK} />
              </li>
            </ul>
          </div>

          <div className="max-md:col-span-2">
            <ColumnTitle id="footer-status">{t({ en: "Status", es: "Estado" })}</ColumnTitle>
            <ul aria-labelledby="footer-status" className="mt-5 space-y-3.5">
              <li className="max-md:hidden">
                <LocalTime prefix="TARRAGONA" className="text-hud-xs uppercase text-ink-2" />
              </li>
              {AVAILABILITY.show ? (
                <li className="flex items-start gap-2.5 text-small text-ink-1 max-md:justify-center">
                  <StatusDot className="mt-[0.4375rem]" />
                  {AVAILABILITY.text}
                </li>
              ) : null}
              <li aria-hidden="true" className="max-md:hidden">
                <MissionElapsed label={t({ en: "MISSION ELAPSED TIME", es: "TIEMPO DE MISIÓN" })} className="text-hud-xs uppercase text-ink-3" />
              </li>
              <li className="pt-1.5">
                <BackToTop lenis={lenis} />
              </li>
            </ul>
          </div>
        </div>

        {/* Row 3 */}
        <div className="mt-16 border-t border-line pt-10 lg:mt-20">
          <p className="max-w-[40ch] text-lead font-medium text-ink-1 max-md:mx-auto max-md:text-balance">
            {t({
              en: "Fractional CTO for startups and SMEs. Strategy, architecture and teams that ship.",
              es: "CTO fraccional para startups y pymes. Estrategia, arquitectura y equipos que sacan producto.",
            })}
          </p>
          <p className="mt-3 text-small text-ink-2 max-md:hidden">
            {t({ en: "Based in Tarragona, Spain · Remote & hybrid", es: "Con base en Tarragona, España · Remoto e híbrido" })}
          </p>
        </div>

        {/* Row 4: bottom bar */}
        {/* < 768: centred and wrapping; the LCP readout is hidden and the version links join the bar. */}
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-hud-xs uppercase text-ink-3 max-md:justify-center max-md:text-balance">
          <span>© {new Date().getFullYear()} Cesar Napoles</span>
          <span>{t({ en: "Chat assistant powered by Closevibe", es: "Asistente de chat con tecnología de Closevibe" })}</span>
          <LcpReadout className="max-md:hidden" />
          <VersionSwitchLink className={BAR_LINK} iconSize={14} />
          <PreviousVersionLink className={BAR_LINK} iconSize={14} />
          <AllVersionsLink className={BAR_LINK} iconSize={14} />
          {/* Pushed to the row's right edge from 768 (tablet matches desktop); centred with the rest below 768. */}
          <MotionToggle className="md:ml-auto" />
          <LanguageSwitch />
        </div>
      </Container>

      {/* Row 5: giant wordmark, clipped by the footer's bottom edge */}
      <Wordmark aria-hidden="true" trackRef={footerRef} className="mb-[-0.16em] mt-12 lg:mt-16" />
    </footer>
  );
}
