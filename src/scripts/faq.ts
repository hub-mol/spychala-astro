/**
 * Native FAQ accordion — replaces the old jQuery accordionjs plugin.
 * One panel open at a time; animates max-height; rotates the plus icon via the
 * `.is-open` class on the item. Accessible (button aria-expanded + panel hidden).
 */
export function initFaq() {
  const list = document.querySelector<HTMLElement>("[data-faq]")
  if (!list) return

  const items = [...list.querySelectorAll<HTMLElement>(".faq-item")]

  items.forEach((item) => {
    const button = item.querySelector<HTMLButtonElement>(".faq-button")
    const panel = item.querySelector<HTMLElement>(".faq-panel")
    if (!button || !panel) return

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open")
      // Close all, then open the clicked one if it was closed.
      items.forEach((other) => collapse(other))
      if (!isOpen) expand(item, panel, button)
    })
  })

  function expand(item: HTMLElement, panel: HTMLElement, button: HTMLButtonElement) {
    item.classList.add("is-open")
    button.setAttribute("aria-expanded", "true")
    panel.style.maxHeight = `${panel.scrollHeight}px`
  }

  function collapse(item: HTMLElement) {
    const panel = item.querySelector<HTMLElement>(".faq-panel")
    const button = item.querySelector<HTMLButtonElement>(".faq-button")
    item.classList.remove("is-open")
    button?.setAttribute("aria-expanded", "false")
    if (panel) panel.style.maxHeight = "0px"
  }
}
