// Dozvoljava samo putanje unutar sajta, da link za prijavu ne može da odvede na tuđi sajt.
export function safeNext(value, fallback = '/my-courses') {
  if (typeof value !== 'string' || !value.startsWith('/')) return fallback
  try {
    const url = new URL(value, 'http://internal.local')
    if (url.origin !== 'http://internal.local') return fallback
    const path = url.pathname + url.search
    return path.startsWith('//') ? fallback : path
  } catch {
    return fallback
  }
}
