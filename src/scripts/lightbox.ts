/**
 * PhotoSwipe lightbox for galleries. Binds to any [data-pswp] container whose
 * anchors carry href (full image) + data-pswp-width/height. Custom hand-drawn
 * arrow/close icons match the original site.
 */
import PhotoSwipeLightbox from "photoswipe/lightbox"
import "photoswipe/style.css"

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
    children: "a",
    pswpModule: () => import("photoswipe"),
    arrowPrevSVG: arrowPrev,
    arrowNextSVG: arrowNext,
    closeSVG: closeIcon,
    bgOpacity: 1,
  })
  lightbox.init()
}
