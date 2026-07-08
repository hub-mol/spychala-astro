import PhotoSwipeLightbox from "photoswipe/lightbox"
import "photoswipe/style.css"
import "../styles/photoswipe.css"

const arrowPrev =
  '<svg width="100" height="125" viewBox="0 0 100 125" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="8" y1="50" x2="56" y2="50" stroke="currentColor"/><path d="M8 50C16 50 32 55 32 74" stroke="currentColor"/><path d="M32 26C32 34 26 50 8 50" stroke="currentColor"/></svg>'
const arrowNext =
  '<svg width="100" height="125" viewBox="0 0 100 125" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="67" y1="50" x2="19" y2="50" stroke="currentColor"/><path d="M67 50C59 50 43 45 43 26" stroke="currentColor"/><path d="M43 74C44 66 48 50 67 50" stroke="currentColor"/></svg>'
const closeIcon =
  '<svg width="100" height="125" viewBox="0 0 100 125" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 33L33 17" stroke="currentColor"/><path d="M33 33L17 17" stroke="currentColor"/></svg>'

let lightbox: PhotoSwipeLightbox | null = null

export function initLightbox() {
  lightbox?.destroy()
  if (!document.querySelector("[data-pswp]")) return

  lightbox = new PhotoSwipeLightbox({
    gallery: "[data-pswp]",
    children: "a[href]",
    pswpModule: () => import("photoswipe"),
    paddingFn: (viewportSize) => ({
      top: 48,
      right: viewportSize.x > 480 ? 75 : 0,
      bottom: 48,
      left: viewportSize.x > 480 ? 75 : 0,
    }),
    loop: false,
    showHideAnimationType: "zoom",
    showAnimationDuration: 400,
    hideAnimationDuration: 200,
    errorMsg: "Zdjęcie nie może zostać wyświetlone",
    zoom: false,
    bgOpacity: 1,
    arrowPrevSVG: arrowPrev,
    arrowNextSVG: arrowNext,
    closeSVG: closeIcon,
  })

  lightbox.addFilter("domItemData", (itemData, _element, linkEl) => {
    const img = linkEl?.querySelector("img")
    if (!img) return itemData

    itemData.src = linkEl?.getAttribute("href") || img.currentSrc || img.src
    itemData.width = Number(linkEl?.dataset.pswpWidth) || itemData.width
    itemData.height = Number(linkEl?.dataset.pswpHeight) || itemData.height
    itemData.srcset = linkEl?.dataset.pswpSrcset ?? undefined
    itemData.sizes = "100vw"
    return itemData
  })

  lightbox.init()

  document.querySelectorAll<HTMLElement>("[data-pswp]").forEach((gallery) => {
    gallery.addEventListener("click", (event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const anchor = target.closest<HTMLAnchorElement>("a[href]")
      if (!anchor || !gallery.contains(anchor)) return

      const anchors = [...gallery.querySelectorAll<HTMLAnchorElement>("a[href]")]
      const index = anchors.indexOf(anchor)
      if (index < 0) return

      event.preventDefault()
      lightbox?.loadAndOpen(index, { gallery }, { x: event.clientX, y: event.clientY })
    })
  })
}
