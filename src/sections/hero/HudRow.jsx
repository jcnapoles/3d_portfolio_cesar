import Container from "@/components/ui/Container";
import MissionElapsed from "@/components/ui/MissionElapsed";
import LocalTime from "@/components/ui/LocalTime";
import { t } from "@/i18n";

/**
 * Hero HUD row (aria-hidden), 88 px from the top of the hero. Hidden below 768, where the hero starts higher
 * (Hero.jsx) so the headline and the CTA sit above the fold.
 * >= 1024: MET (time on page) / Tarragona time / 00 LAUNCH. 768 to 1023: Tarragona time only.
 * A hairline tick ruler draws once under it.
 */
export default function HudRow() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[88px] z-[2] max-md:hidden">
      <Container>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap font-mono text-hud-xs uppercase text-ink-3">
          <MissionElapsed className="hidden lg:inline" />
          <LocalTime />
          <span className="hidden lg:inline">
            <span className="text-ion">00</span> / {t({ en: "LAUNCH", es: "DESPEGUE" })}
          </span>
        </div>
        {/* Hairline rhythm: 14 px under the readout below 1024 (the badge row starts at 132 px), 20 px from 1024. */}
        <div className="hero-ticks reveal-rule mt-3.5 lg:mt-5" />
      </Container>
    </div>
  );
}
