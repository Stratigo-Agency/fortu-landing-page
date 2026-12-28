/**
 * Google Analytics events and Meta Pixel events, only with cookie consent. Until the visitor answers the banner the
 * events wait in memory: "Terima" sends them, "Tolak" or leaving the page drops them.
 */
let waiting: (() => void)[] = []

/** Called by CookieBanner.vue once the visitor has answered. */
export function settleWaitingEvents(accepted: boolean): void {
  const events = waiting
  waiting = []
  if (accepted) events.forEach((send) => send())
}

const consent = (): string | null => {
  try {
    return localStorage.getItem('fortu_cookie_consent')
  } catch {
    return 'declined' // storage blocked: the answer cannot be read, so nothing is sent
  }
}

const sendOrWait = (send: () => void) => {
  const answer = consent()
  if (answer === 'accepted') send()
  else if (!answer) waiting.push(send)
}

export const useAnalytics = () => {
  const trackEvent = (eventName: string, eventParams?: Record<string, any>) => {
    // An event that waits may be sent from a later page, so it takes its own page along
    const page = consent() ? {} : { page_location: window.location.href, page_title: document.title }
    sendOrWait(() => {
      try {
        ;(window as any).gtag?.('event', eventName, { ...page, ...eventParams })
      } catch (error) {
        console.error('Failed to track analytics event:', error)
      }
    })
  }

  /** Meta Pixel standard event (e.g. 'Contact'). Same consent rule as GA. */
  const trackPixel = (eventName: string, eventParams?: Record<string, any>) => {
    sendOrWait(() => {
      try {
        ;(window as any).fbq?.('track', eventName, eventParams || {})
      } catch (error) {
        console.error('Failed to track pixel event:', error)
      }
    })
  }

  return { trackEvent, trackPixel }
}
