// Analytics is anonymous, best-effort and never persists events or retries.
export const ANALYTICS_ENDPOINT = "https://idbuslad-express-alonapi.apps-5.websson.cloud/analytics/v1/events"
const PRODUCTION_ORIGIN = "https://casino.alon.one"
const variants = new Set(["blackjack","roulette","slots","texas","craps","baccarat","bingo","race","video","keno","sicbo","hilo","wheel"])
const allowed = new Set(["page_view","game_start","game_end","level_complete","round_complete"])
export const analyticsNotice = "Analítica anónima: contamos visitas y partidas mediante eventos agregados. No utilizamos cookies, identificadores ni datos de cuenta. Se respeta No rastrear (DNT) y Global Privacy Control (GPC)."
type Event = "page_view" | "game_start" | "game_end" | "level_complete" | "round_complete"
type Details = {variant?: string; mode?: "normal" | "daily"; outcome?: "win" | "loss" | "abandoned"; level?: number; score?: number; duration_ms?: number}
type Options = {enabled?: () => boolean; request?: (url: string, init: RequestInit) => Promise<Response>}
const enabled = () => typeof window !== "undefined" && window.location.origin === PRODUCTION_ORIGIN
  && navigator.doNotTrack !== "1" && navigator.doNotTrack !== "yes"
  && (navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl !== true
export function createAnalytics(options: Options = {}) {
  const request = options.request ?? ((url: string, init: RequestInit) => fetch(url, init))
  const allowedNow = options.enabled ?? enabled
  let pageOpened = false
  return (event: Event, details: Details = {}) => {
    try {
      if (!allowedNow() || !allowed.has(event)) return
      if (event === "page_view") {
        if (pageOpened) return
        pageOpened = true
      }
      const payload: Record<string, string | number> = {game_slug: "casino", event}
      if (event !== "page_view") {
        if (typeof details.variant === "string" && variants.has(details.variant)) payload.variant = details.variant
        else return
        if (details.mode === "normal" || details.mode === "daily") payload.mode = details.mode
        
      }
      void request(ANALYTICS_ENDPOINT, {
        method: "POST", headers: {"Content-Type": "application/json"},
        credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
        keepalive: true, body: JSON.stringify(payload),
      }).catch(() => {})
    } catch { /* Telemetry must not interrupt gameplay. */ }
  }
}
export const track = createAnalytics()
