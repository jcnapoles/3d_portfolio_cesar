// Section 6.13 FAQ (#faq). Six full-sentence questions, in the order a buyer asks them; the first one renders open.
// "How do we start?" restates steps 1-3 of the process (src/constants/process.js): keep the two in step.
// The pricing and capacity question is intentionally left out until Cesar supplies the answers (spec 7.6 #9).
import { t } from "@/i18n";

export const FAQ = [
  {
    q: t({ en: "What does a fractional CTO do?", es: "¿Qué hace un CTO fraccional?" }),
    a: t({
      en: "A fractional CTO gives you senior technology leadership part-time or per project: strategy, architecture, and team and vendor decisions. It suits companies that need CTO judgment before, or instead of, a full-time hire.",
      es: "Un CTO fraccional te da liderazgo tecnológico sénior a tiempo parcial o por proyecto: estrategia, arquitectura y decisiones sobre equipo y proveedores. Encaja en empresas que necesitan el criterio de un CTO antes de contratar a uno a tiempo completo, o en lugar de hacerlo.",
    }),
  },
  {
    q: t({ en: "Do you only advise, or do you also build?", es: "¿Solo asesoras o también construyes?" }),
    a: t({
      en: "Both. I set direction and still design and build: I built Closevibe's platform end to end.",
      es: "Las dos cosas. Marco la dirección y sigo diseñando y construyendo: construí la plataforma de Closevibe de principio a fin.",
    }),
  },
  {
    q: t({ en: "How do we start?", es: "¿Cómo empezamos?" }),
    a: t({
      en: "With a 30-minute intro call about your product, your team and the decision that's keeping you up at night. If it makes sense to continue, I review your architecture, code, cloud setup and delivery process and give you a prioritized roadmap.",
      es: "Con una llamada inicial de 30 minutos sobre tu producto, tu equipo y la decisión que te quita el sueño. Si tiene sentido seguir, reviso tu arquitectura, código, infraestructura cloud y proceso de entrega y te doy una hoja de ruta priorizada.",
    }),
  },
  {
    q: t({ en: "Can you help us hire engineers?", es: "¿Puedes ayudarnos a contratar ingenieros?" }),
    a: t({
      en: "Yes. I run structured technical interviews for full-stack developer candidates at CaixaBank Tech, and I can help you define roles, run interviews and onboard new engineers.",
      es: "Sí. Hago entrevistas técnicas estructuradas a candidatos a desarrollador full-stack en CaixaBank Tech, y puedo ayudarte a definir los roles, hacer las entrevistas e incorporar a los nuevos ingenieros.",
    }),
  },
  {
    q: t({ en: "Which industries have you worked in?", es: "¿En qué sectores has trabajado?" }),
    a: t({
      en: "Banking, fintech and payments, insurance, e-commerce, event ticketing and SaaS, plus intellectual-property and public-sector software earlier in my career.",
      es: "Banca, fintech y pagos, seguros, e-commerce, venta de entradas para eventos y SaaS; y, antes en mi carrera, software para la propiedad intelectual y el sector público.",
    }),
  },
  {
    q: t({ en: "Do you work remotely, and in which languages?", es: "¿Trabajas en remoto y en qué idiomas?" }),
    a: t({
      en: "Yes. I'm based in Tarragona, Spain, available for remote and hybrid work, in Spanish and English.",
      es: "Sí. Vivo en Tarragona (España), estoy disponible para trabajo remoto e híbrido, y trabajo en español e inglés.",
    }),
  },
];
