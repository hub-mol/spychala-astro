/**
 * PostHog analytics. No-ops entirely when PUBLIC_POSTHOG_KEY is unset, so dev
 * builds and forks make zero network calls. Pageviews are captured manually on
 * each Astro view transition (capture_pageview is off) — see Page.astro.
 */
import posthog from "posthog-js"

const KEY = import.meta.env.PUBLIC_POSTHOG_KEY
const HOST = import.meta.env.PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com"

let started = false

export function initAnalytics() {
  if (!KEY || started) return
  started = true
  posthog.init(KEY, { api_host: HOST, capture_pageview: false, defaults: "2026-01-30" })
}

export function capturePageview() {
  if (!KEY) return
  posthog.capture("$pageview", { $current_url: location.href })
}
