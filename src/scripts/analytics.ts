/**
 * PostHog analytics. No-ops entirely when PUBLIC_POSTHOG_KEY is unset, so dev
 * builds and forks make zero network calls. Pageviews are captured manually on
 * each Astro view transition (capture_pageview is off) — see Page.astro.
 */
type PosthogClient = typeof import("posthog-js").default

const KEY = import.meta.env.PUBLIC_POSTHOG_KEY
const HOST = import.meta.env.PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com"

let started = false
let client: PosthogClient | null = null
let ready: Promise<PosthogClient> | null = null

function loadPosthog() {
  ready ??= import("posthog-js").then(({ default: posthog }) => {
    client = posthog
    return posthog
  })

  return ready
}

export function initAnalytics() {
  if (!KEY || started) return
  started = true
  loadPosthog().then((posthog) => {
    posthog.init(KEY, { api_host: HOST, capture_pageview: false, defaults: "2026-01-30" })
  })
}

export function capturePageview() {
  if (!KEY) return
  const capture = (posthog: PosthogClient) => posthog.capture("$pageview", { $current_url: location.href })

  if (client) {
    capture(client)
    return
  }

  loadPosthog().then(capture)
}
