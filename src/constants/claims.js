// The single source of gated numbers. Cesar flips `verified` here, nowhere else.
// Numbers that are not yet confirmed default to verified:false and render their fallback.
import { t } from "@/i18n";

export const FACTS = {
  yearsShipping: { value: 12, suffix: "+", label: t({ en: "years shipping production software", es: "años poniendo software en producción" }), source: t({ en: "Since 2012", es: "Desde 2012" }) },
  sttokUsers: { value: 250000, format: { notation: "compact" }, suffix: "+", display: "250K+", label: t({ en: "users: the scale Sttok's new architecture was built for", es: "usuarios: la escala para la que se diseñó la nueva arquitectura de Sttok" }), source: "Sttok · 2024–25", href: "#mission-sttok" },
};
export const CLAIMS = {
  // Confirmed by Cesar (Oct 2026), together with fiatcAdoption and isernUptime; also added to the CV.
  sttokP95: { verified: true, value: -70, suffix: "%", display: "−70%", label: t({ en: "database query response time (p95)", es: "tiempo de respuesta de las consultas a base de datos (p95)" }), source: "Sttok · MongoDB Atlas", href: "#mission-sttok" },
  // Verified against the CV (page 2): TCO projections "reducing projected infrastructure spend by 30%".
  sttokInfraSpend: { verified: true, value: -30, suffix: "%", display: "−30%", label: t({ en: "projected cloud costs, per the AWS migration analysis", es: "costes cloud proyectados según el análisis de migración a AWS" }), source: t({ en: "Sttok · AWS migration", es: "Sttok · migración a AWS" }), href: "#mission-sttok" },
  fiatcAdoption: { verified: true, value: 45, prefix: "+", suffix: "%", display: "+45%", label: t({ en: "internal adoption after the intranet migration", es: "adopción interna tras la migración de la intranet" }), source: "FIATC Seguros", href: "#mission-fiatc" },
  // `display` follows the locale's decimal mark (the animated value does too, through Intl in NumberTicker).
  isernUptime: { verified: true, value: 99.5, suffix: "%", display: t({ en: "99.5%", es: "99,5%" }), label: t({ en: "system uptime after modernization", es: "disponibilidad del sistema tras la modernización" }), source: "Isern", href: "#mission-isern" },
};
// FIATC sits second so the telemetry band's two claim cells are not both Sttok (it already shows 250K+ users).
export const CLAIM_PRIORITY = ["sttokP95", "fiatcAdoption", "sttokInfraSpend", "isernUptime"];
export const isVerified = (key) => CLAIMS[key]?.verified === true;
export const verifiedClaims = () => CLAIM_PRIORITY.filter(isVerified).map((k) => ({ key: k, ...CLAIMS[k] }));
/** The single Sttok metric to show where only one fits: sttokP95 when verified, else sttokInfraSpend (when verified), else null. */
export const sttokMetricKey = () => (isVerified("sttokP95") ? "sttokP95" : isVerified("sttokInfraSpend") ? "sttokInfraSpend" : null);
export const AVAILABILITY = { show: true, text: t({ en: "Open to new fractional CTO engagements", es: "Disponible para nuevos proyectos como CTO fraccional" }) };
