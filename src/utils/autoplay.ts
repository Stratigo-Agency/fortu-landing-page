/** False for visitors who asked for less motion or less data: they get the still image. Browser only. */
export const allowsAutoplay = () =>
  !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
  !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
