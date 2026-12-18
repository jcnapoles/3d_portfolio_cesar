// AI-native delivery band (#delivery, chapter 02, right after Services): how Cesar runs engineering as
// fractional CTO at Cashela and 1234ticket. Public-safe wording, as in career.js: no provider names.
// Figures (owner's call, Dec 2026): only DELIVERY_STATS carries numbers, and only current totals measured in the
// clients' repositories (Dec 2026). Never the starting point, audit scores, security findings or business volumes:
// nothing that could make either company look bad.
// `logo` is a key of companyLogos in src/assets/media.js.

import { t } from "@/i18n";

export const DELIVERY_COPY = {
  // Plain label for the HUD row ("02 / ..."): the chapter's own label is "Services".
  label: t({ en: "AI-native delivery", es: "Entrega con IA" }),
  // Themed name: SectionHeading shows it on the right only when `hudRight` is free, so here it stays unseen.
  name: t({ en: "AI-NATIVE DELIVERY", es: "ENTREGA CON IA" }),
  // Short enough to share the HUD row with the label at 375 px (the clients are named right below).
  hudRight: t({ en: "2 CLIENTS", es: "2 CLIENTES" }),
  title: t({ en: "AI builds. Experts decide. Every change is tested.", es: "La IA construye. Los expertos deciden. Todo cambio se prueba." }),
  lead: t({
    en: "How I run engineering as fractional CTO at Cashela and 1234ticket: AI agents do the implementation, senior engineers own every decision, and automated tests guard every release.",
    es: "Así dirijo la ingeniería como CTO fraccional en Cashela y 1234ticket: los agentes de IA implementan, los ingenieros sénior asumen cada decisión y las pruebas automáticas protegen cada versión.",
  }),
};

export const DELIVERY_CLIENTS = [
  { key: "cashela", logo: "cashelaLogo", meta: t({ en: "Fintech · Fractional CTO since 2025", es: "Fintech · CTO fraccional desde 2025" }) },
  { key: "1234ticket", logo: "1234ticketLogo", meta: t({ en: "Ticketing · Fractional CTO since 2026", es: "Ticketing · CTO fraccional desde 2026" }) },
];

/** The loop, in order. `kind` sets the badge colour: expert (gold), ai (ion), qa (signal). */
export const DELIVERY_STEPS = [
  { n: "01", kind: "expert", badge: t({ en: "Expert", es: "Experto" }), title: t({ en: "Scope", es: "Definir" }), body: t({ en: "A senior engineer defines the change, its architecture constraints and the acceptance criteria.", es: "Un ingeniero sénior define el cambio, sus restricciones de arquitectura y los criterios de aceptación." }) },
  { n: "02", kind: "ai", badge: t({ en: "AI", es: "IA" }), title: t({ en: "Implement", es: "Implementar" }), body: t({ en: "AI agents write the code, tests and documentation following the team's rules, one small change per branch.", es: "Los agentes de IA escriben el código, los tests y la documentación siguiendo las reglas del equipo, un cambio pequeño por rama." }) },
  { n: "03", kind: "qa", badge: t({ en: "Automated", es: "Automático" }), title: t({ en: "Verify", es: "Verificar" }), body: t({ en: "Every proposed change is tested automatically (CI): test suites plus architecture and payment-safety checks.", es: "Cada cambio propuesto se prueba automáticamente (CI): suites de tests y controles de arquitectura y de seguridad de pagos." }) },
  { n: "04", kind: "expert", badge: t({ en: "Expert", es: "Experto" }), title: t({ en: "Review & ship", es: "Revisar y lanzar" }), body: t({ en: "An engineer reviews and approves every change; new features ship switched off behind feature flags.", es: "Un ingeniero revisa y aprueba cada cambio; las funciones nuevas salen desactivadas, protegidas con feature flags." }) },
];

/**
 * Outcomes, without numbers, shown as plain lines: `trend` draws the arrow and `label` is the sentence.
 * `sr` is what a screen reader hears in place of the arrow. `value` is the outcome's short name (not displayed).
 */
export const DELIVERY_OUTCOMES = [
  { key: "revenue", trend: "up", value: t({ en: "Revenue", es: "Ingresos" }), sr: t({ en: "More revenue", es: "Más ingresos" }), label: t({ en: "Delivery capacity goes to the revenue path: checkout, payment links and partner sales.", es: "La capacidad de entrega se dedica a lo que genera ingresos: checkout, enlaces de pago y ventas con partners." }) },
  { key: "manual", trend: "down", value: t({ en: "Manual work", es: "Trabajo manual" }), sr: t({ en: "Less manual work", es: "Menos trabajo manual" }), label: t({ en: "Reconciliation, deploys, backups and release checks run automatically instead of by hand.", es: "La conciliación, los despliegues, las copias de seguridad y las comprobaciones de release se ejecutan solos, no a mano." }) },
  { key: "speed", trend: "up", value: t({ en: "Delivery speed", es: "Velocidad de entrega" }), sr: t({ en: "Faster delivery", es: "Entregas más rápidas" }), label: t({ en: "AI carries the implementation load, so engineers spend their time on decisions and review.", es: "La IA asume la carga de implementación, así que los ingenieros dedican su tiempo a decidir y revisar." }) },
  { key: "risk", trend: "down", value: t({ en: "Release risk", es: "Riesgo en cada versión" }), sr: t({ en: "Lower release risk", es: "Menor riesgo en cada versión" }), label: t({ en: "Automated QA and feature flags catch problems before customers do.", es: "El QA automatizado y los feature flags detectan los problemas antes que los clientes." }) },
];

/** Attribution for the stats, printed once under their title. */
export const DELIVERY_CAPTION = "Cashela · 1234ticket";

/**
 * The model in numbers: current totals only (see the header). Sources, Dec 2026: test files/methods via git ls-tree and
 * git grep on each production branch (Cashela backend ~11.3k + end-to-end ~1.1k, 1234ticket ~21.6k); workflows in
 * .github/workflows (Cashela backend 34, 1234ticket core repos 20); Cashela `rollback/main` release tags since Jul 2026
 * (106); wiki pages (Cashela ~1,000 bilingual pages, 1234ticket ~80).
 * `caption` only where a figure comes from one client, not both (DELIVERY_CAPTION covers the rest).
 */
export const DELIVERY_STATS_TITLE = t({ en: "The model in numbers", es: "El modelo en cifras" });
export const DELIVERY_STATS = [
  { key: "tests", value: t({ en: "30,000+", es: "30.000+" }), label: t({ en: "Automated tests across both platforms, from backend to end to end.", es: "Tests automatizados en ambas plataformas, del backend al end to end." }) },
  { key: "workflows", value: "50+", label: t({ en: "CI/CD workflows: test suites, secret scanning, safety guards and deploys.", es: "Workflows de CI/CD: suites de tests, escaneo de secretos, controles de seguridad y despliegues." }) },
  { key: "releases", value: "100+", label: t({ en: "Production releases behind a health gate with automatic rollback.", es: "Versiones en producción tras superar un control de salud, con rollback automático." }), caption: "Cashela" },
  { key: "docs", value: t({ en: "1,000+", es: "1.000+" }), label: t({ en: "Bilingual wiki pages, runbooks and decision records the teams work from.", es: "Páginas de wiki bilingüe, runbooks y registros de decisiones con los que trabajan los equipos." }) },
];
