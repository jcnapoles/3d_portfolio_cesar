import { useMemo } from "react";
import { Compass, Gauge, GitBranch, UsersRound } from "lucide-react";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import SpotlightCard from "@/components/ui/SpotlightCard";
import BookingButton from "@/components/ui/BookingButton";
import Reveal from "@/components/ui/Reveal";
import useMediaQuery from "@/hooks/useMediaQuery";
import { fadeUp, fadeUpScale, STAGGER } from "@/lib/motion";
import { FIT_CARDS } from "@/constants/fit";
import { t } from "@/i18n";

// FIT_CARDS[].icon -> lucide-react 1.57.0 export (all four exist in that version).
const ICONS = { Gauge, Compass, GitBranch, UsersRound };

/**
 * 6.4 Briefing (#fit, chapter 01).
 * Desktop (>= 1024): 5/7 split. Left column (sticky, top 120 px): heading, closing line, text CTA. Right: 2x2 cards.
 * The 5-column heading keeps the standard H2 size (a 4-column one wrapped to too many lines, and the line-mask
 * reveal of the last lines ran long); the cards drop to p-8 to keep their measure.
 * The HUD row's plain label ("Is this you?") comes from CHAPTERS (src/constants/site.js).
 * Below 1024 it stacks: heading, cards, then the closing line + CTA (the left column uses `display: contents`
 * so its two blocks can sit either side of the cards without duplicating any markup).
 */
export default function Fit() {
  const twoCol = useMediaQuery("(min-width: 768px)");
  const isMobile = !twoCol;

  // One Motion reveal per card (each enters on its own on a 1-column phone stack); on 2 columns the
  // per-index delay gives the 50 ms stagger (4 cards: 0 / 50 / 100 / 150 ms, inside the 300 ms cap).
  const cardVariants = useMemo(
    () => FIT_CARDS.map((_, i) => fadeUpScale({ delay: twoCol ? i * STAGGER.cards : 0 })),
    [twoCol]
  );
  const closingVariants = useMemo(() => fadeUp({ y: isMobile ? 12 : 16, delay: isMobile ? 0 : 0.06 }), [isMobile]);

  return (
    <Section id="fit" chapter="01" labelledBy="fit-title">
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-x-6">
        <div className="contents lg:sticky lg:top-[120px] lg:col-span-5 lg:block lg:self-start">
          <SectionHeading
            index="01"
            name={t({ en: "BRIEFING", es: "BRIEFING" })}
            title={t({
              en: "For founders and business owners who can't afford the wrong tech bet",
              es: "Para fundadores y dueños de pymes que no pueden fallar en su apuesta técnica",
            })}
            id="fit-title"
            className="order-1 lg:order-none lg:mb-10"
          />
          <Reveal variants={closingVariants} className="order-3 mt-12 sm:mt-14 lg:order-none lg:mt-0">
            <p className="max-w-[26ch] text-lead text-ink-1">
              {t({ en: "Sound familiar? Let's talk it through.", es: "¿Te suena? Hablémoslo." })}
            </p>
            <BookingButton variant="text" placement="fit" cursorLock className="mt-6" />
          </Reveal>
        </div>

        <ul role="list" className="order-2 grid grid-cols-1 gap-6 md:grid-cols-2 lg:order-none lg:col-span-7">
          {FIT_CARDS.map((card, i) => {
            const Icon = ICONS[card.icon] ?? Gauge;
            return (
              <Reveal as="li" key={card.key} variants={cardVariants[i]} className="flex">
                {/* Copy starts at the top of every card (cards in a row share one height: the grid stretches
                    them). The icon sits left of the title, centred on its first line (h-[1lh]). */}
                <SpotlightCard className="w-full sm:p-8">
                  <h3 className="flex items-start gap-3 text-h4 text-ink-1">
                    <span aria-hidden="true" className="flex h-[1lh] shrink-0 items-center text-ion">
                      <Icon size={20} strokeWidth={1.5} />
                    </span>
                    <span>{card.title}</span>
                  </h3>
                  <p className="mt-3 text-body text-ink-2">{card.body}</p>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
