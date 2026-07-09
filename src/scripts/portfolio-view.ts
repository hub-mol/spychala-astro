const dragThreshold = 6
const placementInset = 8
const edgePanBreakpoint = "(min-width: 992px)"
const edgeSize = 160
const edgeMaxSpeed = 12
const edgeReturnSpeed = 10
const touchReturnSpeed = edgeReturnSpeed / 8
const edgeEase = 0.08
const introPanOffset = { x: 200, y: 100 }
const minCreativeScale = 0.9
const maxCreativeScale = 1.03
const minCreativeDepth = 0.8
const maxCreativeDepth = 1.1

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function hash(value: number) {
  const x = Math.sin(value * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function smoothstep(value: number) {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function round1(value: number) {
  return Math.round(value * 10) / 10
}

function list(page: HTMLElement) {
  return page.querySelector<HTMLElement>(".portfolio-list")
}

function panBounds(page: HTMLElement) {
  const stage = list(page)
  if (!stage) return { minX: 0, maxX: 0, minY: 0, maxY: 0 }

  return {
    minX: Math.min(page.clientWidth - stage.offsetWidth, 0),
    maxX: 0,
    minY: Math.min(page.clientHeight - stage.offsetHeight, 0),
    maxY: 0,
  }
}

function centerPan(page: HTMLElement) {
  const bounds = panBounds(page)

  return {
    x: (bounds.minX + bounds.maxX) / 2,
    y: (bounds.minY + bounds.maxY) / 2,
  }
}

function boundaryDamping(value: number, velocity: number, min: number, max: number, slowZone: number) {
  if (!velocity) return 1

  const distance = velocity > 0 ? max - value : value - min
  return smoothstep(distance / slowZone)
}

function updateCreativePan(page: HTMLElement, x: number, y: number) {
  const center = centerPan(page)
  const deltaX = x - center.x
  const deltaY = y - center.y

  page.querySelectorAll<HTMLElement>(".gallery-anchor").forEach((anchor) => {
    const baseX = Number(anchor.dataset.portfolioBaseX) || 0
    const baseY = Number(anchor.dataset.portfolioBaseY) || 0
    const depth = Number(anchor.dataset.portfolioDepth) || 1

    anchor.style.setProperty("--portfolio-x", `${round1(baseX + x + deltaX * (depth - 1))}px`)
    anchor.style.setProperty("--portfolio-y", `${round1(baseY + y + deltaY * (depth - 1))}px`)
  })
}

function setPan(page: HTMLElement, x: number, y: number) {
  const { minX, maxX, minY, maxY } = panBounds(page)
  const nextX = clamp(x, minX, maxX)
  const nextY = clamp(y, minY, maxY)

  updateCreativePan(page, nextX, nextY)

  return { x: nextX, y: nextY }
}

function centerStage(page: HTMLElement) {
  const center = centerPan(page)
  return setPan(page, center.x, center.y)
}

function easeOutCubic(value: number) {
  return 1 - Math.pow(1 - value, 3)
}

function creativeCells(columns: number, rows: number, count: number) {
  const cells = Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    const edgeDistance = Math.min(column, row, columns - 1 - column, rows - 1 - row)

    return {
      column,
      row,
      edgeDistance,
      removeRank: hash(index + 41),
      placeRank: hash(index + 1),
    }
  })

  const emptyCount = Math.max(cells.length - count, 0)
  const removed = new Set(
    [...cells]
      .sort((a, b) => a.edgeDistance - b.edgeDistance || a.removeRank - b.removeRank)
      .slice(0, emptyCount)
      .map((cell) => `${cell.column}:${cell.row}`),
  )

  return cells.filter((cell) => !removed.has(`${cell.column}:${cell.row}`)).sort((a, b) => a.placeRank - b.placeRank)
}

function positionCreativeItems(page: HTMLElement) {
  const anchors = [...page.querySelectorAll<HTMLElement>(".gallery-anchor")]
  const stage = list(page)
  if (!stage || anchors.length === 0) return

  const columns = Math.ceil(Math.sqrt((anchors.length * stage.offsetWidth) / stage.offsetHeight))
  const rows = Math.ceil(anchors.length / columns)
  const cells = creativeCells(columns, rows, anchors.length)
  const margin = (Math.min(stage.offsetWidth, stage.offsetHeight) * placementInset) / 100
  const cellWidth = (stage.offsetWidth - margin * 2) / columns
  const cellHeight = (stage.offsetHeight - margin * 2) / rows

  anchors.forEach((anchor, index) => {
    const img = anchor.querySelector<HTMLImageElement>("img")
    const sourceWidth = Number(anchor.dataset.pswpWidth) || img?.naturalWidth || 3
    const sourceHeight = Number(anchor.dataset.pswpHeight) || img?.naturalHeight || 4
    const ratio = sourceWidth / sourceHeight
    const cell = cells[index]
    const jitterX = (hash(index + 101) - 0.5) * 0.1
    const jitterY = (hash(index + 211) - 0.5) * 0.1
    const scale = minCreativeScale + hash(index + 307) * (maxCreativeScale - minCreativeScale)
    const depth =
      minCreativeDepth +
      ((scale - minCreativeScale) / (maxCreativeScale - minCreativeScale)) * (maxCreativeDepth - minCreativeDepth)
    const fitWidth = Math.min(cellWidth * 0.72, cellHeight * ratio * 0.72)
    const width = fitWidth / maxCreativeScale
    const x = margin + (cell.column + 0.5 + jitterX) * cellWidth
    const y = margin + (cell.row + 0.5 + jitterY) * cellHeight

    anchor.dataset.portfolioBaseX = String(x)
    anchor.dataset.portfolioBaseY = String(y)
    anchor.dataset.portfolioDepth = String(depth)
    anchor.style.setProperty("--portfolio-ratio", String(ratio))
    anchor.style.setProperty("--portfolio-width", `${round1(width)}px`)
    anchor.style.setProperty("--portfolio-scale", String(scale))
    anchor.style.setProperty("--portfolio-layer", String(Math.round(scale * 100)))
  })
}

export function initPortfolioView() {
  const page = document.querySelector<HTMLElement>("[data-portfolio-view]")
  if (!page) return

  let panX = 0
  let panY = 0
  let startX = 0
  let startY = 0
  let baseX = 0
  let baseY = 0
  let activePointerId = -1
  let isPointerDown = false
  let isDragging = false
  let frame = 0
  let edgeFrame = 0
  let edgeVelocityX = 0
  let edgeVelocityY = 0
  let targetEdgeVelocityX = 0
  let targetEdgeVelocityY = 0
  const desktop = window.matchMedia(edgePanBreakpoint)

  const applyPan = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      const next = setPan(page, panX, panY)
      panX = next.x
      panY = next.y
      frame = 0
    })
  }

  const stopEdgePan = () => {
    targetEdgeVelocityX = 0
    targetEdgeVelocityY = 0
  }

  const cancelEdgePan = () => {
    stopEdgePan()
    edgeVelocityX = 0
    edgeVelocityY = 0
    if (!edgeFrame) return

    cancelAnimationFrame(edgeFrame)
    edgeFrame = 0
  }

  const runEdgePan = () => {
    const center = centerPan(page)
    const bounds = panBounds(page)
    const slowZoneX = Math.max(page.clientWidth * 0.8, 240)
    const slowZoneY = Math.max(page.clientHeight * 0.8, 240)
    const returnSpeed = desktop.matches ? edgeReturnSpeed : touchReturnSpeed
    const returnX = center.x - panX
    const returnY = center.y - panY
    const returnVelocityX =
      targetEdgeVelocityX || Math.abs(returnX) < 0.5
        ? targetEdgeVelocityX
        : Math.sign(returnX) * smoothstep(Math.abs(returnX) / slowZoneX) * returnSpeed
    const returnVelocityY =
      targetEdgeVelocityY || Math.abs(returnY) < 0.5
        ? targetEdgeVelocityY
        : Math.sign(returnY) * smoothstep(Math.abs(returnY) / slowZoneY) * returnSpeed
    const dampedTargetX = returnVelocityX * boundaryDamping(panX, returnVelocityX, bounds.minX, bounds.maxX, slowZoneX)
    const dampedTargetY = returnVelocityY * boundaryDamping(panY, returnVelocityY, bounds.minY, bounds.maxY, slowZoneY)

    edgeVelocityX += (dampedTargetX - edgeVelocityX) * edgeEase
    edgeVelocityY += (dampedTargetY - edgeVelocityY) * edgeEase

    if (
      Math.abs(edgeVelocityX) < 0.02 &&
      Math.abs(edgeVelocityY) < 0.02 &&
      !targetEdgeVelocityX &&
      !targetEdgeVelocityY &&
      Math.abs(returnX) < 0.5 &&
      Math.abs(returnY) < 0.5
    ) {
      edgeVelocityX = 0
      edgeVelocityY = 0
      edgeFrame = 0
      return
    }

    panX += edgeVelocityX
    panY += edgeVelocityY

    const next = setPan(page, panX, panY)
    panX = next.x
    panY = next.y
    edgeFrame = requestAnimationFrame(runEdgePan)
  }

  const updateEdgePan = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !desktop.matches || page.dataset.portfolioView !== "creative" || isDragging) {
      stopEdgePan()
      return
    }

    const left = event.clientX
    const top = event.clientY
    const right = window.innerWidth - left
    const bottom = window.innerHeight - top
    const leftForce = left < edgeSize ? (edgeSize - left) / edgeSize : 0
    const rightForce = right < edgeSize ? (edgeSize - right) / edgeSize : 0
    const topForce = top < edgeSize ? (edgeSize - top) / edgeSize : 0
    const bottomForce = bottom < edgeSize ? (edgeSize - bottom) / edgeSize : 0

    targetEdgeVelocityX = (smoothstep(leftForce) - smoothstep(rightForce)) * edgeMaxSpeed
    targetEdgeVelocityY = (smoothstep(topForce) - smoothstep(bottomForce)) * edgeMaxSpeed

    if ((targetEdgeVelocityX || targetEdgeVelocityY || edgeVelocityX || edgeVelocityY) && !edgeFrame) {
      edgeFrame = requestAnimationFrame(runEdgePan)
    }
  }

  page.addEventListener("pointerdown", (event) => {
    if (page.dataset.portfolioView !== "creative") return
    if (event.pointerType === "mouse" && desktop.matches) return

    isPointerDown = true
    activePointerId = event.pointerId
    cancelEdgePan()
    startX = event.clientX
    startY = event.clientY
    baseX = panX
    baseY = panY
  })

  page.addEventListener("pointermove", (event) => {
    if (!isPointerDown || event.pointerId !== activePointerId) return

    const deltaX = event.clientX - startX
    const deltaY = event.clientY - startY

    if (!isDragging) {
      if (Math.hypot(deltaX, deltaY) <= dragThreshold) return

      isDragging = true
      page.classList.add("is-dragging")
      page.setPointerCapture(event.pointerId)
    }

    event.preventDefault()
    panX = baseX + deltaX
    panY = baseY + deltaY
    applyPan()
  })

  page.addEventListener("pointerup", (event) => {
    if (!isPointerDown || event.pointerId !== activePointerId) return

    const distance = Math.hypot(event.clientX - startX, event.clientY - startY)
    const wasDragging = isDragging
    isPointerDown = false
    isDragging = false
    activePointerId = -1
    page.classList.remove("is-dragging")

    if (page.hasPointerCapture(event.pointerId)) {
      page.releasePointerCapture(event.pointerId)
    }

    if (wasDragging && distance > dragThreshold) {
      page.dataset.portfolioDragged = "true"
      window.setTimeout(() => {
        delete page.dataset.portfolioDragged
      }, 120)

      if (!desktop.matches && !edgeFrame) {
        edgeFrame = requestAnimationFrame(runEdgePan)
      }
    }
  })

  page.addEventListener("pointercancel", (event) => {
    if (!isPointerDown || event.pointerId !== activePointerId) return

    isPointerDown = false
    isDragging = false
    activePointerId = -1
    page.classList.remove("is-dragging")
    if (page.hasPointerCapture(event.pointerId)) {
      page.releasePointerCapture(event.pointerId)
    }
  })

  window.addEventListener("pointermove", updateEdgePan)
  window.addEventListener("blur", stopEdgePan)

  window.addEventListener("resize", () => {
    if (page.dataset.portfolioView !== "creative") return

    cancelEdgePan()
    positionCreativeItems(page)
    const next = centerStage(page)
    panX = next.x
    panY = next.y
  })

  if (page.dataset.portfolioView === "creative") {
    positionCreativeItems(page)
    const center = centerPan(page)
    const start = setPan(page, center.x + introPanOffset.x, center.y + introPanOffset.y)
    const duration = 1400
    const startedAt = performance.now()
    panX = start.x
    panY = start.y

    const animateIntroPan = (now: number) => {
      if (page.dataset.portfolioView !== "creative") return

      const progress = clamp((now - startedAt) / duration, 0, 1)
      const eased = easeOutCubic(progress)
      const next = setPan(page, start.x + (center.x - start.x) * eased, start.y + (center.y - start.y) * eased)
      panX = next.x
      panY = next.y

      if (progress < 1) requestAnimationFrame(animateIntroPan)
    }

    requestAnimationFrame(animateIntroPan)
  }
}
