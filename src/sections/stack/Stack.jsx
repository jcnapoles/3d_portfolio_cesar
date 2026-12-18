import { useRef } from "react";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import useBrandIcons from "@/hooks/useBrandIcons";
import { ALSO_IN_THE_LOG } from "@/constants/stack";
import SkyChart from "./SkyChart";
import StackLegend from "./StackLegend";
import { t } from "@/i18n";
import "./stack.css";

/**
 * 08 SYSTEMS (spec 6.12): the accessible legend at every size, the primary view. From 1024 px a compact,
 * decorative sky chart sits beside it (6/6 columns, 7/5 from 1280) and rides along while the legend scrolls.
 * The brand glyphs arrive from a lazy chunk once the section is about one viewport away (useBrandIcons);
 * all names and groups are plain text in the entry chunk, and the icon slots are reserved.
 */
export default function Stack() {
  const sectionRef = useRef(null);
  const icons = useBrandIcons(sectionRef);
  return (
    <Section ref={sectionRef} id="stack" chapter="08" labelledBy="stack-title">
      <SectionHeading
        index="08"
        name={t({ en: "SYSTEMS", es: "SISTEMAS" })}
        title={t({ en: "Tools I trust in production", es: "Herramientas en las que confío en producción" })}
        lead={t({ en: "Chosen for your problem, not my preferences.", es: "Elegidas para tu problema, no por mis preferencias." })}
        id="stack-title"
      />
      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-10">
        <StackLegend className="lg:col-span-6 xl:col-span-7" icons={icons} />
        <SkyChart className="hidden lg:sticky lg:top-28 lg:col-span-6 lg:block xl:col-span-5" icons={icons} />
      </div>
      <Reveal as="p" className="mt-12 border-t border-line pt-6 text-small text-ink-3">
        {ALSO_IN_THE_LOG}
      </Reveal>
    </Section>
  );
}
