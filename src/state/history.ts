/**
 * Safari (iOS and desktop WebKit) throws SecurityError after 100
 * history.replaceState calls in 10 seconds. React treats that effect
 * error as fatal and unmounts the tree, so the page goes blank.
 * A slider with step="any" emits one update per finger movement, which
 * crosses the limit in a single drag. Coalesce those writes.
 */
export const URL_REPLACE_DELAY_MS = 250

export interface UrlWriter {
  schedule: (readUrl: () => string) => void
  flush: () => void
}

export function createUrlWriter(replace: (url: string) => void, delayMs = URL_REPLACE_DELAY_MS): UrlWriter {
  let timer: ReturnType<typeof setTimeout> | undefined
  let readUrl: (() => string) | undefined

  const flush = () => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
    const read = readUrl
    readUrl = undefined
    if (!read) return
    try {
      replace(read())
    } catch {
      // WebKit refuses the call. Drop it; the next edit tries again.
    }
  }

  const schedule = (next: () => string) => {
    readUrl = next
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(flush, delayMs)
  }

  return { schedule, flush }
}
