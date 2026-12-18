import { useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { EASE } from "@/lib/motion";
import { ANCHORS } from "@/constants/site";
import BookingButton from "@/components/ui/BookingButton";
import useMediaQuery from "@/hooks/useMediaQuery";
import { t } from "@/i18n";

/** Resolves `find()` now or as soon as it appears in the DOM. Returns a cleanup. */
function whenPresent(find, cb) {
  const now = find();
  if (now) {
    cb(now);
    return () => {};
  }
  const mo = new MutationObserver(() => {
    const el = find();
    if (el) {
      mo.disconnect();
      cb(el);
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => mo.disconnect();
}

// Full-size gold booking buttons inside the page (BookingButton sets the attribute; the pill itself is outside <main>).
const PRIMARY_CTA = '#main [data-booking-cta="primary"]';
const RESCAN_MS = 250;

/**
 * Mobile sticky booking CTA (spec 6.16), < 768 only. It appears once the hero CTA (#hero-cta) has scrolled
 * out of view above, and hides again from the contact section to the end of the page (#contact and the footer),
 * while a gold in-section booking button is on screen (one booking action in view at a time) and while the
 * mobile menu is open ("cn:menu" event). Keeps 96 px clear on the right for the chat bubble.
 */
export default function MobileStickyCta() {
  const mobile = useMediaQuery("(max-width: 767px)");
  return mobile ? <StickyCta /> : null;
}

function StickyCta() {
  const [pastHero, setPastHero] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [ctaInView, setCtaInView] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Past the hero CTA: it is out of view AND above the viewport (never shown while it is still below the fold).
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    let io;
    const stop = whenPresent(
      () => document.getElementById(ANCHORS.heroCta) || document.getElementById("top"),
      (el) => {
        // A busy main thread can deliver the initial and the current entry in one batch: read the last one.
        io = new IntersectionObserver((entries) => {
          const entry = entries[entries.length - 1];
          setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 0);
        });
        io.observe(el);
      }
    );
    return () => {
      stop();
      io?.disconnect();
    };
  }, []);

  // End zone: #contact or the footer intersecting the viewport.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
      setAtEnd(Array.from(seen.values()).some(Boolean));
    });
    const stops = [
      whenPresent(() => document.getElementById("contact"), (el) => io.observe(el)),
      whenPresent(() => document.querySelector("[data-site-footer]"), (el) => io.observe(el)),
    ];
    return () => {
      stops.forEach((s) => s());
      io.disconnect();
    };
  }, []);

  // A gold in-section booking button is on screen: the pill would only repeat it. Sections mount group by group
  // (DeferredMount), so <main> is re-scanned, at most every 250 ms, whenever its tree changes.
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main || typeof IntersectionObserver === "undefined" || typeof MutationObserver === "undefined") return undefined;
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
      setCtaInView(Array.from(seen.values()).some(Boolean));
    });
    const scan = () => {
      const found = new Set(document.querySelectorAll(PRIMARY_CTA));
      seen.forEach((_, el) => {
        if (!found.has(el)) {
          io.unobserve(el);
          seen.delete(el);
        }
      });
      found.forEach((el) => {
        if (!seen.has(el)) {
          seen.set(el, false);
          io.observe(el);
        }
      });
      setCtaInView(Array.from(seen.values()).some(Boolean));
    };
    let timer = 0;
    const mo = new MutationObserver(() => {
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        scan();
      }, RESCAN_MS);
    });
    mo.observe(main, { childList: true, subtree: true });
    scan();
    return () => {
      window.clearTimeout(timer);
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  // Mobile menu state (dispatched by MobileMenu).
  useEffect(() => {
    const onMenu = (e) => setMenuOpen(!!e.detail?.open);
    window.addEventListener("cn:menu", onMenu);
    return () => window.removeEventListener("cn:menu", onMenu);
  }, []);

  const visible = pastHero && !atEnd && !ctaInView && !menuOpen;

  return (
    <AnimatePresence>
      {visible ? (
        <m.div
          key="sticky-cta"
          initial={{ opacity: 0, y: 96 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: EASE.out } }}
          exit={{ opacity: 0, y: 96, transition: { duration: 0.2, ease: EASE.in } }}
          className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-4 right-[96px] z-sticky md:hidden"
        >
          {/* 48 px pill: a 2 px frame around a 44 px button (the touch-target floor). */}
          <div className="h-12 rounded-pill border-t border-line bg-space-800/[.92] p-0.5 shadow-hi-top">
            <BookingButton placement="sticky" label={t({ en: "Book a call", es: "Agenda una llamada" })} size="sm" fullWidth className="h-11" />
          </div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
