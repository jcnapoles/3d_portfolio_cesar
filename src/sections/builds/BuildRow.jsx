import { ArrowUpRight } from "lucide-react";
import Chip from "@/components/ui/Chip";
import ExternalLink from "@/components/ui/ExternalLink";
import Picture from "@/components/ui/Picture";
import RevealItem from "@/components/ui/RevealItem";
import StatusDot from "@/components/ui/StatusDot";
import { cn } from "@/lib/cn";
import { projectShots } from "@/assets/media";
import { t } from "@/i18n";

/**
 * One build. A card below 1024 px (inline screenshot), a typographic index row from 1024 px whose
 * screenshot lives in the sticky BuildPreview next to the list (grid areas in builds.css).
 * The row is a <div> grid with sibling anchors, never nested: the main link stretches over the
 * whole row through an ::after overlay, and the secondary links ("Read the case study", "View code")
 * sit above that overlay (relative z-[2]).
 * The name is an <h4>: the group sub-heading above the list (Builds.jsx) is the <h3>.
 * `active` (desktop only) marks the row the preview is showing. `light` is the quieter style of the
 * client-website group (smaller name; from 1024 px also a tighter row without the stack chips).
 * `collapsed` hides the row below 640 px until "Show all projects" is pressed (Builds.jsx).
 */
export default function BuildRow({ build, index, active = false, light = false, collapsed = false }) {
  const { key, name, sector, status, href, code, caseStudy, description, stack, lead } = build;
  const live = status === "LIVE";
  const shot = projectShots[key];

  return (
    <RevealItem as="li" className={cn("h-full", collapsed && "max-sm:hidden")}>
      <div
        className="build-row group/row"
        data-build-key={key}
        data-active={active ? "true" : undefined}
        data-light={light ? "true" : undefined}
        data-cursor="lock"
      >
        <span aria-hidden="true" className="build-index font-mono text-[13px] tabular text-ink-3">
          {String(index + 1).padStart(2, "0")}
        </span>

        <h4 className={cn("build-name stretch-112 text-ink-1", light ? "text-h4" : "text-h3")}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="build-link after:absolute after:inset-0 after:z-[1] after:content-['']"
          >
            <span className="sr-only">
              {live ? t({ en: "Visit ", es: "Visitar la web de " }) : t({ en: "Open ", es: "Abrir la vista previa de " })}
            </span>
            <span className="build-name-text">{name}</span>
            <span className="sr-only">
              {live
                ? t({ en: " live site (opens in a new tab)", es: " (se abre en una pestaña nueva)" })
                : t({ en: " preview (opens in a new tab)", es: " (se abre en una pestaña nueva)" })}
            </span>
          </a>
        </h4>

        <p className="build-desc max-w-[46ch] text-small text-ink-2">{description}</p>

        <div className="build-meta">
          <p className="build-sector flex flex-wrap gap-1.5">
            <span className="sr-only">Sector: </span>
            <Chip>{sector}</Chip>
            {lead ? (
              <>
                <span className="sr-only">, </span>
                <Chip tone="ion">{t({ en: "Platform I lead", es: "Plataforma que lidero" })}</Chip>
              </>
            ) : null}
          </p>
          <div className="build-stack">
            <span className="sr-only">{lead ? "Stack: " : t({ en: "Built with: ", es: "Hecho con: " })}</span>
            <ul className="flex flex-wrap gap-1.5">
              {stack.slice(0, 3).map((tech) => (
                <li key={tech}>
                  <Chip className="px-2 py-0.5 text-[12px]">{tech}</Chip>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {caseStudy || code ? (
          <p className="build-code flex flex-wrap items-center gap-x-5">
            {caseStudy ? (
              <a href={caseStudy} className="link-ion relative z-[2] inline-flex items-center text-small coarse:min-h-11">
                {t({ en: "Read the case study", es: "Ver el caso" })}
                <span className="sr-only">{t({ en: `: ${name}`, es: ` de ${name}` })}</span>
              </a>
            ) : null}
            {code ? (
              <ExternalLink
                href={code}
                srHint={t({ en: `for ${name} (opens in a new tab)`, es: `de ${name} (se abre en una pestaña nueva)` })}
                className="relative z-[2] inline-flex items-center text-small coarse:min-h-11"
              >
                {t({ en: "View code", es: "Ver código" })}
              </ExternalLink>
            ) : null}
          </p>
        ) : null}

        <p className="build-status flex items-center gap-2 font-mono text-[12px] uppercase leading-none tracking-[0.14em]">
          <span className="sr-only">{t({ en: "Status: ", es: "Estado: " })}</span>
          {live ? (
            <>
              <StatusDot />
              <span className="text-ink-1">{t({ en: "Live", es: "En línea" })}</span>
            </>
          ) : (
            <>
              <span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-full border border-ink-3" />
              <span className="text-ink-3">{t({ en: "Preview", es: "Vista previa" })}</span>
            </>
          )}
        </p>

        <ArrowUpRight
          size={20}
          strokeWidth={1.75}
          aria-hidden="true"
          className="build-arrow text-ink-3 transition-colors duration-ui ease-ui"
        />

        {/* Card image (< 1024 only; display:none above, so the lazy image is never fetched on desktop,
            where the sticky preview shows it). */}
        <div className="build-media">
          <Picture
            image={shot}
            alt={t({ en: `${name} screenshot`, es: `Captura de pantalla de ${name}` })}
            sizes="(min-width: 640px) calc(50vw - 44px), calc(100vw - 58px)"
            className="block size-full"
            imgClassName="size-full object-cover object-top"
          />
        </div>
      </div>
    </RevealItem>
  );
}
