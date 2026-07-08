export function initNavToggle() {
  const menu = document.querySelector<HTMLElement>(".nav-menu")
  const hamburger = document.querySelector<HTMLButtonElement>(".nav-button")
  const main = document.querySelector<HTMLElement>(".main-wrapper")
  if (!menu || !hamburger || !main) return

  function setOpen(open: boolean) {
    menu!.classList.toggle("is-open", open)
    hamburger!.classList.toggle("is-open", open)
    document.body.classList.toggle("is-nav-open", open)
    hamburger!.setAttribute("aria-expanded", String(open))
    main!.style.opacity = open ? "0.33" : "1"
  }

  const toggle = () => setOpen(!menu.classList.contains("is-open"))
  const close = () => setOpen(false)

  hamburger.addEventListener("click", toggle)
  menu.addEventListener("click", (event) => {
    if (event.target === menu) close()
  })
  main.addEventListener("click", () => {
    if (menu.classList.contains("is-open")) close()
  })
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", close))
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close()
  })

  const header = document.querySelector("header")
  if (!document.body.classList.contains("is-home") || !header) return

  const observer = new IntersectionObserver(
    ([entry]) => {
      document.body.classList.toggle("is-nav-background-visible", !entry?.isIntersecting)
    },
    { threshold: 0 },
  )

  observer.observe(header)
}
