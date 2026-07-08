import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

type Targets = NodeListOf<Element> | Element[]

const isReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const isMobile = () => matchMedia("(max-width: 479px)").matches

function fade(els: Targets, y = 60, vars: gsap.TweenVars = {}) {
  if (!els.length) return
  gsap.fromTo(
    els,
    { autoAlpha: 0, y },
    { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power2.out", ...vars },
  )
}

function imageClip(els: Targets | Element | null, stagger = 0) {
  if (!els) return
  const targets = "length" in els ? els : [els]
  if (!targets.length) return
  gsap.fromTo(
    targets,
    { maskSize: "100% 0%" },
    { maskSize: "100% 100%", duration: 0.6, delay: 0.1, stagger, ease: "power2.out" },
  )
}

function offerCardsReveal(cards: Element[]) {
  if (!cards.length) return

  const tl = gsap.timeline()

  cards.forEach((card, index) => {
    const media = card.querySelector(".card-media")
    const foot = card.querySelector(".card-foot")
    const start = index * 0.18

    if (media) {
      tl.fromTo(media, { maskSize: "100% 0%" }, { maskSize: "100% 100%", duration: 0.6, ease: "power2.out" }, start)
    }

    if (foot) {
      tl.fromTo(
        foot,
        { autoAlpha: 0, y: -60 },
        { autoAlpha: 1, y: 0, duration: 0.48, ease: "power2.out" },
        start + 0.06,
      )
    }
  })
}

function onceInView(selector: string, handler: (el: Element) => void, threshold = 0) {
  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        if ((entry.target as HTMLElement).dataset.animated) return
        ;(entry.target as HTMLElement).dataset.animated = "true"
        observer.unobserve(entry.target)
        handler(entry.target)
      })
    },
    { threshold },
  )

  document.querySelectorAll(selector).forEach((el) => io.observe(el))
}

function hover(el: Element, enter: () => void, leave: () => void) {
  el.addEventListener("mouseenter", enter)
  el.addEventListener("mouseleave", leave)
  el.addEventListener("focus", enter)
  el.addEventListener("blur", leave)
}

function dim(els: Targets, opacity: number) {
  gsap.to(els, { opacity, duration: 0.3, ease: opacity < 1 ? "power1.out" : "power1.in" })
}

function initOfertaHover() {
  document.querySelectorAll("[data-offer-grid]").forEach((grid) => {
    const links = [...grid.querySelectorAll("[data-offer-link]")]
    links.forEach((link) => {
      hover(
        link,
        () =>
          dim(
            links.filter((item) => item !== link),
            0.5,
          ),
        () => dim(links, 1),
      )
    })
  })
}

function initFloatingImages() {
  document.querySelectorAll<HTMLElement>("[data-collage]").forEach((section) => {
    const anchors = [...section.querySelectorAll<HTMLElement>("[data-collage-item]")]
    if (!anchors.length) return

    if (isMobile()) {
      anchors.forEach((anchor) => {
        const py = parseFloat(anchor.dataset.py ?? "0") || 0
        gsap.to(anchor, {
          y: () => 2.8 * py + "lvh",
          x: () => 0.9 * py + "lvh",
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
        })
      })
    } else {
      section.addEventListener("mousemove", (event) => {
        const rect = section.getBoundingClientRect()
        const relX = (event.clientX - rect.left) / rect.width - 0.5
        const relY = (event.clientY - rect.top) / rect.height - 0.5

        anchors.forEach((anchor) => {
          const px = parseFloat(anchor.dataset.px ?? "0") || 0
          const py = parseFloat(anchor.dataset.py ?? "0") || 0
          gsap.to(anchor, { x: relX * 24 * px, y: relY * 12 * py, duration: 0.5, ease: "power2.out" })
        })
      })
    }

    const headingLink = section.querySelector(".portfolio-head")
    if (headingLink) {
      hover(
        headingLink,
        () => dim(section.querySelectorAll("img"), 0.5),
        () => dim(section.querySelectorAll("img"), 1),
      )
    }

    anchors.forEach((anchor) => {
      hover(
        anchor,
        () => {
          const rest = anchors.flatMap((item) => (item === anchor ? [] : [...item.querySelectorAll("img")]))
          dim(rest, 0.5)
        },
        () =>
          dim(
            anchors.flatMap((item) => [...item.querySelectorAll("img")]),
            1,
          ),
      )
    })
  })
}

function initHero() {
  const header = document.querySelector("header")
  if (!header) return
  fade(header.querySelectorAll("[data-animate]"), 80, { duration: 0.5, stagger: 0.02 })
  imageClip(header.querySelector(".overflow-clip"))
}

const handlers = {
  opinia(el: Element) {
    fade(el.querySelectorAll("[data-animate], img"))
    imageClip(el.querySelector(".overflow-clip"))
  },
  cta(el: Element) {
    fade(el.querySelectorAll("[data-animate], img"))
    imageClip(el.querySelector(".overflow-clip"))
  },
  oferta(el: Element) {
    fade(el.querySelectorAll("[data-animate]:not(.card-foot)"))
    offerCardsReveal([...el.querySelectorAll(".card")])
  },
  list(el: Element) {
    fade(el.querySelectorAll("ul li, ol li, [data-animate]"))
  },
  heading(el: Element) {
    fade(el.querySelectorAll("h1, h2, h3, h4, h5"))
  },
  portfolio(el: Element) {
    fade(el.querySelectorAll(".portfolio-head, [data-collage-item]"))
  },
  przyklady(el: Element) {
    fade(el.querySelectorAll(".gallery-title, .gallery-anchor"))
  },
}

function runHandlers(...fns: Array<(el: Element) => void>) {
  return (el: Element) => fns.forEach((fn) => fn(el))
}

function initReveals() {
  onceInView("[data-offer-reveal]", handlers.oferta, 0.1)
  onceInView("[data-review-reveal]", handlers.opinia)
  onceInView("[data-heading-reveal]", handlers.heading, 0.1)
  onceInView("[data-list-reveal]", runHandlers(handlers.list, handlers.heading))
  onceInView("[data-cta]", handlers.cta, 0.1)
  onceInView("[data-portfolio-reveal]", handlers.przyklady)
  onceInView("[data-collage]", handlers.portfolio)
  onceInView("[data-package-list]", handlers.list, 0.1)

  onceInView("[data-compare]", (el) => {
    fade(el.querySelectorAll("h2, .pakiety-cta"))
  })
}

export function initAnimations() {
  initOfertaHover()
  initFloatingImages()

  if (isReduced()) return

  initHero()
  initReveals()
}
