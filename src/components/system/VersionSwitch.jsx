import { cn } from "@/lib/cn";
import { originFrom, useVersion } from "@/providers/versionContext";
import { LOCALE, t } from "@/i18n";

/**
 * The site as it was before the current redesign: an archived static build (public/v2), one per language.
 * Not the 2024 site, which is the in-page switch below.
 */
const PREVIOUS_VERSION_URL = LOCALE === "es" ? "/v2/es/" : "/v2/";
const PREVIOUS_VERSION_LABEL = t({ en: "View the previous version", es: "Ver la versión anterior" });

/**
 * The versions hub: a static page (public/versions), one per language, that lists every version and design of the
 * site. Explicit file form so the link works on the Vite dev server and on Netlify alike.
 */
const ALL_VERSIONS_URL = LOCALE === "es" ? "/versions/es/index.html" : "/versions/index.html";
const ALL_VERSIONS_LABEL = t({ en: "All versions and designs", es: "Todas las versiones y diseños" });

/** 'loading' while the 2024 chunk is fetched or the warp runs, 'error' after a failed fetch, else 'idle'. */
const stateOf = (status) => (status === "loading" || status === "warping" ? "loading" : status === "error" ? "error" : "idle");

/**
 * Era glyph: a half moon inside a thin orbit with one satellite. Hover / focus turns the moon over; the orbit
 * spins while the target era loads (VersionSwitch.css, motion-ok only). Decorative.
 */
export function EraIcon({ size = 20, tone = "ink", className }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0 overflow-visible", className)}
    >
      <g className="cn-era-orbit">
        <ellipse
          cx="10"
          cy="10"
          rx="8.6"
          ry="3.3"
          transform="rotate(-24 10 10)"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".45"
          strokeWidth="1"
        />
        <circle cx="17.86" cy="6.5" r="1.25" fill={tone === "gold" ? "var(--gold)" : "currentColor"} />
      </g>
      <g className="cn-era-moon">
        <circle cx="10" cy="10" r="4.4" fill="var(--space-900)" stroke="currentColor" strokeWidth="1.3" />
        <path d="M10 5.6a4.4 4.4 0 0 0 0 8.8z" fill="currentColor" />
      </g>
    </svg>
  );
}

/**
 * 2026 site, >= 1024 px: a vertical edge tab on the left, mirroring the chapter rail on the right. It is 36 px wide,
 * inside the container's 40 px gutter, so it never covers content. Hover / keyboard focus slides out a
 * "View the 2024 site" label. Stacked under it, a second tab links to the versions hub (/versions/). Below 1024 the
 * entries live in the mobile menu and the footer (VersionSwitchLink, PreviousVersionLink, AllVersionsLink).
 */
export function VersionPill() {
  const { status, switchTo, preload } = useVersion();
  const state = stateOf(status);
  const text =
    state === "loading"
      ? t({ en: "Loading 2024", es: "Cargando 2024" })
      : state === "error"
        ? t({ en: "Retry 2024", es: "Reintentar 2024" })
        : t({ en: "2024 version", es: "Versión 2024" });

  return (
    <div className="pointer-events-none fixed left-0 top-1/2 z-rail hidden -translate-y-1/2 flex-col items-start gap-2 lg:flex">
      <button
        type="button"
        data-state={state}
        aria-label={
          state === "idle" ? t({ en: "View the 2024 site (2024 version)", es: "Ver la web de 2024 (versión 2024)" }) : undefined
        }
        aria-busy={state === "loading" || undefined}
        onPointerDown={preload}
        onClick={(e) => switchTo("legacy", originFrom(e))}
        className={cn(
          "cn-era-tab cn-era-trigger pointer-events-auto relative flex w-9 flex-col items-center gap-3 rounded-r-md",
          "border border-l-0 border-line-strong bg-space-900/[.92] py-4 text-ink-2 shadow-hi-top",
          "transition-colors duration-ui ease-ui hover:border-ink-3 hover:text-ink-1 focus-visible:text-ink-1",
          state === "error" && "text-danger hover:text-danger"
        )}
      >
        <EraIcon size={18} />
        <span className="cn-era-tab-text font-mono text-hud-xs uppercase">{text}</span>
        {state === "idle" ? (
          <span aria-hidden="true" className="cn-era-tip text-small font-medium text-ink-1">
            {t({ en: "View the 2024 site", es: "Ver la web de 2024" })}
          </span>
        ) : null}
      </button>
      {/* Second tab, same language: a plain link to the versions hub (ALL_VERSIONS_URL), which lists the previous
          version and every alternative design. */}
      <a
        href={ALL_VERSIONS_URL}
        aria-label={t({
          en: "All versions and designs of this site",
          es: "Versiones y diseños de esta web: ver todos",
        })}
        className={cn(
          "cn-era-tab cn-era-trigger pointer-events-auto relative flex w-9 flex-col items-center gap-3 rounded-r-md",
          "border border-l-0 border-line-strong bg-space-900/[.92] py-4 text-ink-2 shadow-hi-top",
          "transition-colors duration-ui ease-ui hover:border-ink-3 hover:text-ink-1 focus-visible:text-ink-1"
        )}
      >
        <EraIcon size={18} />
        <span className="cn-era-tab-text font-mono text-hud-xs uppercase">{t({ en: "All versions", es: "Versiones" })}</span>
        <span aria-hidden="true" className="cn-era-tip text-small font-medium text-ink-1">
          {ALL_VERSIONS_LABEL}
        </span>
      </a>
    </div>
  );
}

/**
 * Plain link to the versions hub, for the mobile menu and the footer, next to PreviousVersionLink.
 * A full page load of a static page. Styling comes from the host.
 */
export function AllVersionsLink({ className, iconSize = 16 }) {
  return (
    <a href={ALL_VERSIONS_URL} className={cn("cn-era-trigger text-left", className)}>
      <EraIcon size={iconSize} />
      <span>{ALL_VERSIONS_LABEL}</span>
    </a>
  );
}

/**
 * Plain link to the previous version of the site, for the mobile menu and the footer, next to VersionSwitchLink.
 * A full page load of the archived static build, not a version switch. Styling comes from the host.
 */
export function PreviousVersionLink({ className, iconSize = 16 }) {
  return (
    <a href={PREVIOUS_VERSION_URL} className={cn("cn-era-trigger text-left", className)}>
      <EraIcon size={iconSize} />
      <span>{PREVIOUS_VERSION_LABEL}</span>
    </a>
  );
}

/** Text-style entry for the mobile menu and the footer ("View the 2024 version"). Styling comes from the host. */
export function VersionSwitchLink({ className, iconSize = 16 }) {
  const { status, switchTo, preload } = useVersion();
  const state = stateOf(status);
  return (
    <button
      type="button"
      data-state={state}
      aria-busy={state === "loading" || undefined}
      onPointerDown={preload}
      onClick={(e) => switchTo("legacy", originFrom(e))}
      className={cn("cn-era-trigger text-left", className)}
    >
      <EraIcon size={iconSize} />
      <span>
        {state === "loading"
          ? t({ en: "Loading the 2024 version…", es: "Cargando la versión 2024…" })
          : state === "error"
            ? t({ en: "Retry the 2024 version", es: "Reintentar la versión 2024" })
            : t({ en: "View the 2024 version", es: "Ver la versión 2024" })}
      </span>
    </button>
  );
}

/** 2024 site, every width: gold pill bottom-left that warps back to the 2026 site. */
export function LegacyReturnPill() {
  const { status, switchTo } = useVersion();
  const state = stateOf(status);
  return (
    // < 640: compact label ("Back to 2026"; its accessible name "Back to 2026 site" still contains it) and 12 px from
    // the bottom, so it clears the 2024 hero's rocket at 375 px.
    <div className="pointer-events-none fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-4 z-sticky sm:bottom-6 sm:left-6">
      <button
        type="button"
        data-state={state}
        aria-busy={state === "loading" || undefined}
        onClick={(e) => switchTo("new", originFrom(e))}
        className={cn(
          "cn-era-return cn-era-trigger pointer-events-auto inline-flex h-11 items-center gap-2.5 rounded-pill border border-gold/50",
          "bg-space-900/[.9] pl-2.5 pr-4 font-sans text-small font-semibold text-gold-hot",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_10px_36px_-14px_rgba(244,184,96,.55)]",
          "transition-colors duration-ui ease-ui hover:border-gold hover:bg-space-800"
        )}
      >
        <EraIcon tone="gold" />
        {/* es: "Volver a 2026" below 640 (the hidden span is display:none, so the accessible name matches),
            "Volver a la versión 2026" from 640. */}
        <span>
          {t({
            en: (
              <>
                Back to <span className="max-sm:hidden">the </span>2026<span className="max-sm:sr-only"> site</span>
              </>
            ),
            es: (
              <>
                Volver a <span className="max-sm:hidden">la versión </span>2026
              </>
            ),
          })}
        </span>
      </button>
    </div>
  );
}

/**
 * What the 2024 stage shows while its chunk loads on a direct entry (?v=legacy / stored choice), or if it fails.
 * The page is never blank, and the return pill stays available above it.
 */
export function LegacyNotice({ state = "loading", onRetry }) {
  const loading = state === "loading";
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center gap-5 bg-[#121212] px-6 pb-24 text-center">
      {loading ? (
        <div role="status" data-state="loading" className="cn-era-trigger flex flex-col items-center gap-4 text-ink-2">
          <EraIcon size={32} />
          <p className="font-mono text-hud uppercase">{t({ en: "Loading the 2024 site", es: "Cargando la web de 2024" })}</p>
        </div>
      ) : (
        <div role="alert" className="flex max-w-[40ch] flex-col items-center gap-4">
          <p className="text-lead text-ink-1">
            {t({
              en: "The 2024 site could not be shown on this device.",
              es: "No se ha podido mostrar la web de 2024 en este dispositivo.",
            })}
          </p>
          {state === "failed" && onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-11 items-center rounded-pill border border-line-strong px-5 text-small font-medium text-ink-1 hover:border-ink-3"
            >
              {t({ en: "Try again", es: "Reintentar" })}
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}
