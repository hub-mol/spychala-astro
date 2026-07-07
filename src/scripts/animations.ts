/**
 * Port of the original site's Flowblock GSAP bundle (archived copy:
 * scripts/flowblock-gsap-main.reference.js). Same choreography, our hooks:
 *
 *   hero            → rise-in on load (y80, stagger) + mask clip on the photo
 *   section reveals → IntersectionObserver fires once per section and fades
 *                     [data-animate] / list items / imgs, clips `.reveal`
 *   collage         → desktop: mouse parallax via data-px/data-py;
 *                     mobile (≤479px): scroll scrub. Hover dims the others.
 *   oferta cards    → hovering one card dims its siblings
 *
 * Timing note: the original passed per-section duration/stagger overrides
 * into gsap.fromTo's *from* vars where GSAP ignores them, so every fade
 * effectively ran with the preset defaults (0.6s / 0.06 stagger; header
 * 0.5s / 0.02). We reproduce the effective values, not the dead code.
 * Hover dims run even with prefers-reduced-motion (like the original —
 * they're opacity-only); everything that moves is guarded.
 */
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

let ctx: gsap.Context | null = null
let observers: IntersectionObserver[] = []

type Targets = NodeListOf<Element> | Element[]

function fade(els: Targets, y = 60, vars: gsap.TweenVars = {}) {
  if (!els.length) return
  gsap.fromTo(
    els,
    { autoAlpha: 0, y },
    { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power2.out", ...vars },
  )
}

function clip(els: Targets, stagger = 0) {
  if (!els.length) return
  gsap.fromTo(
    els,
    { maskSize: "100% 0%" },
    { maskSize: "100% 100%", duration: 0.6, delay: 0.1, stagger, ease: "power2.out" },
  )
}

/** Observe every match; run the handler once when it enters the viewport. */
function inView(selector: string, handler: (el: Element) => void, threshold = 0) {
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        obs.unobserve(entry.target)
        ctx?.add(() => handler(entry.target))
      })
    },
    { threshold },
  )
  document.querySelectorAll(selector).forEach((el) => io.observe(el))
  observers.push(io)
}

function initHero() {
  const hero = document.querySelector(".hero, .oferta-hero")
  if (!hero) return
  fade(hero.querySelectorAll("[data-animate]"), 80, { duration: 0.5, stagger: 0.02 })
  clip(hero.querySelectorAll(".reveal"))
}

function initSectionReveals() {
  inView(
    ".oferta-inner, .offers-inner",
    (el) => {
      fade(el.querySelectorAll("[data-animate], .card-media"))
      clip(el.querySelectorAll(".reveal"), 0.18)
    },
    0.1,
  )
  inView(".review", (el) => {
    fade(el.querySelectorAll("[data-animate], img"))
    clip(el.querySelectorAll(".reveal"))
  })
  inView(".opinie-inner", (el) => fade(el.querySelectorAll(":scope > h2")), 0.1)
  inView(".proces-inner", (el) => fade(el.querySelectorAll("ol li, [data-animate]")))
  inView(".faq-inner", (el) => fade(el.querySelectorAll("ul li, [data-animate]")))
  inView(
    ".cta-layout",
    (el) => {
      fade(el.querySelectorAll("[data-animate], img"))
      clip(el.querySelectorAll(".reveal"))
    },
    0.1,
  )
  inView(".portfolio-inner, .przyklady-inner", (el) =>
    fade(el.querySelectorAll(".portfolio-head, .przyklady-heading, .shot")),
  )
  inView(".gallery", (el) => fade(el.querySelectorAll(".gallery-title, .gallery-anchor")))
  // Pricing table on the oferta subpages: heading + CTA, then each package
  // column staggers its rows as it scrolls in.
  inView(".pakiety-inner", (el) => fade(el.querySelectorAll(":scope > h2, .pakiety-cta")), 0.1)
  inView(".pakiety-list ul", (el) => fade(el.querySelectorAll("li")), 0.1)
}

function initCollageParallax() {
  const collage = document.querySelector<HTMLElement>("[data-collage]")
  if (!collage) return
  const section = collage.closest("section") ?? collage
  const shots = gsap.utils.toArray<HTMLElement>(".shot", collage)

  if (matchMedia("(max-width: 479px)").matches) {
    // No pointer on mobile — drift the shots on scroll instead (py only,
    // exactly like the original).
    shots.forEach((shot) => {
      const py = parseFloat(shot.dataset.py ?? "0") || 0
      gsap.to(shot, {
        y: () => 2.8 * py + "lvh",
        x: () => 0.9 * py + "lvh",
        ease: "none",
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
      })
    })
    return
  }

  section.addEventListener("mousemove", (e) => {
    const r = section.getBoundingClientRect()
    const relX = (e.clientX - r.left) / r.width - 0.5
    const relY = (e.clientY - r.top) / r.height - 0.5
    shots.forEach((shot) => {
      const px = parseFloat(shot.dataset.px ?? "0") || 0
      const py = parseFloat(shot.dataset.py ?? "0") || 0
      gsap.to(shot, { x: relX * 24 * px, y: relY * 12 * py, duration: 0.5, ease: "power2.out" })
    })
  })
}

const dimTo = (els: Targets, opacity: number) =>
  gsap.to(els, { opacity, duration: 0.3, ease: opacity < 1 ? "power1.out" : "power1.in" })

function onHover(el: Element, enter: () => void, leave: () => void) {
  el.addEventListener("mouseenter", enter)
  el.addEventListener("mouseleave", leave)
  el.addEventListener("focus", enter)
  el.addEventListener("blur", leave)
}

function initHoverDims() {
  // Oferta cards: hovering one fades the rest of the grid to half.
  document.querySelectorAll(".oferta-grid, .offers-grid").forEach((grid) => {
    const cards = [...grid.querySelectorAll(".card")]
    cards.forEach((card) => {
      onHover(
        card,
        () =>
          dimTo(
            cards.filter((c) => c !== card),
            0.5,
          ),
        () => dimTo(cards, 1),
      )
    })
  })

  // Collage: the centre Portfolio link dims every shot; hovering a shot dims
  // the other shots.
  const collage = document.querySelector("[data-collage]")
  if (!collage) return
  const section = collage.closest("section") ?? collage
  const shots = [...collage.querySelectorAll(".shot")]
  const head = section.querySelector(".portfolio-head")
  if (head) {
    onHover(
      head,
      () => dimTo(section.querySelectorAll("img"), 0.5),
      () => dimTo(section.querySelectorAll("img"), 1),
    )
  }
  const imgsOf = (els: Element[]) => els.flatMap((s) => [...s.querySelectorAll("img")])
  shots.forEach((shot) => {
    onHover(
      shot,
      () => dimTo(imgsOf(shots.filter((s) => s !== shot)), 0.5),
      () => dimTo(imgsOf(shots), 1),
    )
  })
}

export function initAnimations() {
  // Tear down triggers/observers from the previous page before re-binding.
  ctx?.revert()
  observers.forEach((o) => o.disconnect())
  observers = []

  initHoverDims()

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return

  ctx = gsap.context(() => {
    initHero()
    initSectionReveals()
    initCollageParallax()
  })
}
