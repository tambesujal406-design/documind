// Helpers shared by the pretend servers (documents/mockData.ts and chat/mockChat.ts), which stand in
// for the backend until it has an API for them. They are deleted together with the pretend servers.
//
// Add ?mock=... to the address to change how the pretend servers behave. Words can be combined
// with commas, e.g. ?mock=empty,fast. Each pretend server lists the words it understands at the top
// of its own file. These two work everywhere:
//   fast   delays and processing run about ten times faster
//   slow   the document list takes a few seconds to load

/** The ?mock= words in the address. */
export function mockModes(): ReadonlySet<string> {
  const raw = new URLSearchParams(window.location.search).get('mock') ?? ''
  return new Set(
    raw
      .split(',')
      .map((word) => word.trim())
      .filter((word) => word !== ''),
  )
}

/** Wait for a while, or stop early (and reject) if the request is cancelled. */
export function pause(milliseconds: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Cancelled', 'AbortError'))
    const timer = window.setTimeout(resolve, milliseconds)
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        reject(new DOMException('Cancelled', 'AbortError'))
      },
      { once: true },
    )
  })
}

/** How long a request takes, shorter with ?mock=fast. */
export function latency(normal: number): number {
  return mockModes().has('fast') ? Math.round(normal / 10) : normal
}
