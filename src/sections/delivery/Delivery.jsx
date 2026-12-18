import { TrendingDown, TrendingUp } from "lucide-react";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Picture from "@/components/ui/Picture";
import Reveal from "@/components/ui/Reveal";
import useMediaQuery from "@/hooks/useMediaQuery";
import { STAGGER } from "@/lib/motion";
import { companyLogos } from "@/assets/media";
import {
  DELIVERY_CAPTION,
  DELIVERY_CLIENTS,
  DELIVERY_COPY,
  DELIVERY_OUTCOMES,
  DELIVERY_STATS,
  DELIVERY_STATS_TITLE,
  DELIVERY_STEPS,
} from "@/constants/delivery";
import { t } from "@/i18n";
import "./delivery.css";

const TREND_ICONS = { up: TrendingUp, down: TrendingDown };

/**
 * AI-native delivery (#delivery), a band right after Services, still chapter 02.
 * Heading, the two client logos, "the model in numbers" (current totals only, owner's call, see
 * src/constants/delivery.js; one attribution line under the title), the four-step loop
 * (expert -> AI -> automated QA -> expert), then the four outcomes as plain lines.
 * Stats: 2 x 2 up to 1023, one row from 1024. Steps: stacked on phones, 2 x 2 from 768, one row from 1024.
 * Outcomes: stacked, two columns from 640.
 * Per-item fade-up through Reveal, staggered only where items share a row.
 */
export default function Delivery() {
  const twoUp = useMediaQuery("(min-width: 640px)");
  const stepsTwoUp = useMediaQuery("(min-width: 768px)");
  const fourUp = useMediaQuery("(min-width: 1024px)");
  // Stagger within a row only. Steps: stacked below 768, 2 x 2 up to 1023. Stats: 2 x 2 up to 1023.
  const stepDelay = (i) => (stepsTwoUp ? (i % (fourUp ? 4 : 2)) * STAGGER.cards : 0);
  const statDelay = (i) => (i % (fourUp ? 4 : 2)) * STAGGER.cards;
  const outcomeDelay = (i) => (twoUp ? (i % 2) * STAGGER.cards : 0);

  return (
    <Section id="delivery" chapter="02" tone="band" labelledBy="delivery-title">
      <SectionHeading
        index="02"
        label={DELIVERY_COPY.label}
        name={DELIVERY_COPY.name}
        hudRight={DELIVERY_COPY.hudRight}
        title={DELIVERY_COPY.title}
        lead={DELIVERY_COPY.lead}
        id="delivery-title"
        className="mb-10 lg:mb-12"
      />

      <Reveal as="ul" role="list" aria-label={t({ en: "Companies", es: "Empresas" })} className="flex flex-wrap items-center gap-x-12 gap-y-5">
        {DELIVERY_CLIENTS.map((client) => {
          const logo = companyLogos[client.logo];
          return (
            <li key={client.key} className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Picture image={logo} alt={logo.alt} className="block shrink-0" imgClassName="dlv-logo block h-6 w-auto" />
              <span className="text-small text-ink-2">{client.meta}</span>
            </li>
          );
        })}
      </Reveal>

      <h3 className="hud-label mt-12 lg:mt-14">{DELIVERY_STATS_TITLE}</h3>
      <p className="mt-2 text-small text-ink-2">{DELIVERY_CAPTION}</p>
      <ul role="list" className="dlv-stats mt-8">
        {DELIVERY_STATS.map((item, i) => (
          <Reveal as="li" key={item.key} delay={statDelay(i)} className="dlv-stat">
            <p className="dlv-stat-value whitespace-nowrap text-stat stretch-112 tabular text-ink-1">{item.value}</p>
            <p className="mt-4 max-w-[34ch] text-small text-ink-2">{item.label}</p>
            {item.caption ? <p className="mt-2 text-small text-ink-2">{item.caption}</p> : null}
          </Reveal>
        ))}
      </ul>

      <ol className="dlv-steps mt-14 lg:mt-16">
        {DELIVERY_STEPS.map((step, i) => (
          <Reveal as="li" key={step.n} delay={stepDelay(i)} className="dlv-step" data-kind={step.kind}>
            <div className="flex items-center justify-between gap-4">
              <span aria-hidden="true" className="font-mono text-hud text-ink-3">
                {step.n}
              </span>
              <span className="dlv-badge">{step.badge}</span>
            </div>
            <h3 className="mt-5 text-h4 text-ink-1">{step.title}</h3>
            <p className="mt-2 text-small text-ink-2">{step.body}</p>
          </Reveal>
        ))}
      </ol>

      <ul role="list" aria-label={t({ en: "Outcomes", es: "Resultados" })} className="dlv-outcomes mt-12 lg:mt-14">
        {DELIVERY_OUTCOMES.map((item, i) => {
          const Icon = TREND_ICONS[item.trend];
          return (
            <Reveal as="li" key={item.key} delay={outcomeDelay(i)} className="flex items-start gap-3 text-body text-ink-2">
              {/* 16 px arrow, centred on the sentence's first line (28 px line box). */}
              <Icon aria-hidden="true" size={16} strokeWidth={2} className="mt-1.5 shrink-0 text-ion" />
              <p>
                <span className="sr-only">{item.sr}: </span>
                {item.label}
              </p>
            </Reveal>
          );
        })}
      </ul>
    </Section>
  );
}
