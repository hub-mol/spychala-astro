/**
 * GSAP scroll reveals — kept on GSAP per the brief. Replaces the old Webflow
 * `gsap-animate` / flowblock bundle with our own equivalents:
 *   [data-animate]   → fade + rise in on scroll
 *   [data-reveal]    → mask wipe up (the old .overflow-clip effect)
 *   [data-px]/[data-py] → subtle parallax drift (portfolio collage)
 * All guarded by prefers-reduced-motion.
 */
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

let ctx: gsap.Context | null = null

export function initAnimations() {
  // Tear down any triggers from the previous page before re-binding.
  ctx?.revert()

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return

  ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-animate]").forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 24,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%" },
      })
    })

    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { "--reveal": "0%" },
        {
          "--reveal": "100%",
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
        },
      )
    })

    gsap.utils.toArray<HTMLElement>("[data-px], [data-py]").forEach((el) => {
      const px = Number(el.dataset.px ?? 0)
      const py = Number(el.dataset.py ?? 0)
      gsap.fromTo(
        el,
        { xPercent: px * -1.5, yPercent: py * -1.5 },
        {
          xPercent: px * 1.5,
          yPercent: py * 1.5,
          ease: "none",
          scrollTrigger: { trigger: el.closest("[data-collage]") ?? el, start: "top bottom", end: "bottom top", scrub: true },
        },
      )
    })
  })
}
