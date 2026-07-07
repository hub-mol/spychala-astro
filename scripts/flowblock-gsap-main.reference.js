// Reference only — the original Flowblock GSAP bundle the Webflow site loaded from
// https://cdn.flowblock.co/public/files/671ba9b13dce4bb7b0bff6da/gsap-main.js
// (prettified; archived 2026-07-07 because the CDN copy can vanish).
// Ported to src/scripts/animations.ts with our class hooks.
let isMobile = window.matchMedia("(max-width: 479px)").matches;
window.addEventListener("resize", () => {
  isMobile = window.matchMedia("(max-width: 479px)").matches;
});
const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
function gsapLinksHover() {
  const e = document.querySelectorAll(".oferta_link");
  e &&
    e.forEach((t) => {
      const o = () => {
          e.forEach((e) => {
            e !== t &&
              gsap.to(e, { opacity: 0.5, duration: 0.3, ease: "power1.out" });
          });
        },
        a = () => {
          e.forEach((e) => {
            gsap.to(e, { opacity: 1, duration: 0.3, ease: "power1.in" });
          });
        };
      (t.addEventListener("mouseenter", o),
        t.addEventListener("mouseleave", a),
        t.addEventListener("focus", o),
        t.addEventListener("blur", a));
    });
}
function gsapFloatingImages() {
  const e = document.querySelector(".section_portfolio");
  if (!e) return;
  const t = e.querySelectorAll(".portfolio_anchor"),
    o = { x: 24, y: 12 },
    a = { x: 0.9, y: 2.8 };
  isMobile
    ? t.forEach((t) => {
        const o = parseFloat(t.getAttribute("gsap-y")) || 0;
        gsap.to(t, {
          y: () => a.y * o + "lvh",
          x: () => a.x * o + "lvh",
          ease: "none",
          scrollTrigger: {
            trigger: e,
            start: "top bottom",
            end: "bottom top",
            scrub: !0,
          },
        });
      })
    : e.addEventListener("mousemove", (a) => {
        const r = e.getBoundingClientRect(),
          s = (a.clientX - r.left) / r.width - 0.5,
          i = (a.clientY - r.top) / r.height - 0.5;
        t.forEach((e) => {
          const t = parseFloat(e.getAttribute("gsap-x")) || 0,
            a = parseFloat(e.getAttribute("gsap-y")) || 0;
          gsap.to(e, {
            x: s * o.x * t,
            y: i * o.y * a,
            duration: 0.5,
            ease: "power2.out",
          });
        });
      });
  const r = e.querySelector(".link-arrow-wrapper");
  r &&
    (r.addEventListener("mouseenter", () => {
      gsap.to(e.querySelectorAll("img"), {
        opacity: 0.5,
        duration: 0.3,
        ease: "power1.out",
      });
    }),
    r.addEventListener("mouseleave", () => {
      gsap.to(e.querySelectorAll("img"), {
        opacity: 1,
        duration: 0.3,
        ease: "power1.in",
      });
    }),
    t.forEach((e) => {
      const o = () => {
          t.forEach((t) => {
            t !== e &&
              gsap.to(t.querySelector("img"), {
                opacity: 0.5,
                duration: 0.3,
                ease: "power1.out",
              });
          });
        },
        a = () => {
          t.forEach((e) => {
            gsap.to(e.querySelector("img"), {
              opacity: 1,
              duration: 0.3,
              ease: "power1.in",
            });
          });
        };
      (e.addEventListener("mouseenter", o),
        e.addEventListener("mouseleave", a),
        e.addEventListener("focus", o),
        e.addEventListener("blur", a));
    }));
}
const Presets = {
  fade: (e = 60, t = 0.6, o = 0.06) => [
    { opacity: 0, autoAlpha: 0, y: e },
    {
      opacity: 1,
      autoAlpha: 1,
      y: 0,
      duration: t,
      stagger: o,
      ease: "power2.out",
    },
  ],
  header: (e = 80, t = 0.5) => [
    { y: e, opacity: 0, autoAlpha: 0 },
    {
      y: 0,
      opacity: 1,
      autoAlpha: 1,
      duration: t,
      stagger: 0.02,
      ease: "power2.out",
    },
  ],
  imageClip: (e = 0) => [
    { maskSize: "100% 0%" },
    {
      maskSize: "100% 100%",
      duration: 0.6,
      delay: 0.1,
      stagger: e,
      ease: "power2.out",
    },
  ],
};
function inView(e, t, o = {}) {
  const a = new IntersectionObserver(
    (e, o) => {
      e.forEach((e) => {
        if (e.isIntersecting && !e.target.dataset.animated) {
          e.target.dataset.animated = "true";
          ((Array.isArray(t) ? t : [t]).forEach((t) => t(e.target)),
            o.unobserve(e.target));
        }
      });
    },
    { threshold: 0, ...o },
  );
  (Array.isArray(e) ? e : [e]).forEach((e) => {
    document.querySelectorAll(e).forEach((e) => a.observe(e));
  });
}
const Handlers = {
  opinia: (e) => {
    (gsap.fromTo(
      e.querySelectorAll("[gsap-animate], img"),
      Presets.fade()[0],
      Presets.fade()[1],
    ),
      gsap.fromTo(
        e.querySelector(".overflow-clip"),
        Presets.imageClip()[0],
        Presets.imageClip()[1],
      ));
  },
  cta: (e) => {
    (gsap.fromTo(
      e.querySelectorAll("[gsap-animate], img"),
      Presets.fade(60, 0.6, 0.02)[0],
      Presets.fade()[1],
    ),
      gsap.fromTo(
        e.querySelector(".overflow-clip"),
        Presets.imageClip()[0],
        Presets.imageClip()[1],
      ));
  },
  oferta: (e) => {
    (gsap.fromTo(
      e.querySelectorAll("[gsap-animate]"),
      Presets.fade(60, 0.5, 0.18)[0],
      Presets.fade()[1],
    ),
      gsap.fromTo(
        e.querySelectorAll(".overflow-clip"),
        Presets.imageClip(0.18)[0],
        Presets.imageClip(0.18)[1],
      ));
  },
  list: (e) => {
    gsap.fromTo(
      e.querySelectorAll("ul li, [gsap-animate]"),
      Presets.fade(60, 0.6, 0.1)[0],
      Presets.fade()[1],
    );
  },
  heading: (e) => {
    gsap.fromTo(
      e.querySelectorAll("h1, h2, h3, h4, h5"),
      Presets.fade(60, 0.5, 0)[0],
      Presets.fade()[1],
    );
  },
  portfolio: (e) => {
    gsap.fromTo(
      e.querySelectorAll(".portfolio_heading, .portfolio_anchor"),
      Presets.fade(60, 0.7)[0],
      Presets.fade()[1],
    );
  },
  przyklady: (e) => {
    gsap.fromTo(
      e.querySelectorAll(".portfolio_heading, .portfolio_anchor"),
      Presets.fade(60, 0.7, 0.1)[0],
      Presets.fade()[1],
    );
  },
};
function gsapMain() {
  if (mediaQuery.matches) return;
  const e = document.querySelector("header"),
    t = e?.querySelectorAll("[gsap-animate]"),
    o = e?.querySelector(".overflow-clip");
  (t?.length &&
    (gsap.fromTo(t, ...Presets.header()),
    gsap.fromTo(o, ...Presets.imageClip())),
    inView(".oferta_component", [Handlers.oferta, Handlers.heading], {
      threshold: 0.1,
    }),
    inView(".opinie_item", Handlers.opinia),
    inView(".opinie_component", Handlers.heading, { threshold: 0.1 }),
    inView(".proces_component", [Handlers.list, Handlers.heading]),
    inView(".faq_component", [Handlers.list, Handlers.heading]),
    inView(".cta_layout, .cta_layout-portfolio", Handlers.cta, {
      threshold: 0.1,
    }),
    inView(".portfolio_item", Handlers.przyklady),
    inView(".portfolio_component", Handlers.portfolio),
    inView(".pakiety_table ul", Handlers.list, { threshold: 0.1 }));
}
document.addEventListener("DOMContentLoaded", () => {
  (gsapLinksHover(), gsapMain(), gsapFloatingImages());
});
