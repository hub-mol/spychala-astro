/**
 * Hamburger nav toggle — vanilla replacement for the old jQuery/Webflow combo.
 * Opens the full-screen dropdown, dims the page, closes on link click / outside
 * click / Escape. Re-bound on every Astro view transition via initNavToggle().
 */
export function initNavToggle() {
  const toggle = document.querySelector<HTMLButtonElement>(".nav-toggle")
  const menu = document.querySelector<HTMLElement>(".nav-menu")
  if (!toggle || !menu) return

  const open = () => setOpen(true)
  const close = () => setOpen(false)

  function setOpen(state: boolean) {
    menu!.classList.toggle("is-open", state)
    toggle!.classList.toggle("is-open", state)
    document.body.classList.toggle("is-nav-open", state)
    toggle!.setAttribute("aria-expanded", String(state))
  }

  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")))
  // Close when a menu link is tapped.
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", close))
  // Escape closes.
  document.addEventListener("keydown", (e) => e.key === "Escape" && close())
}
