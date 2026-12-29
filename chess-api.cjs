function isPlayerPath(path) {
  return /^\/pub\/player\/[a-z0-9_-]{1,50}(\/stats|\/games\/(archives|\d{4}\/\d{2}))?$/.test(path)
}

async function fetchPlayer(path) {
  try {
    const response = await fetch('https://api.chess.com' + path, {
      headers: { 'User-Agent': 'Shess/1.12.1 (https://github.com/caonguyennhathoang/shess)' },
      signal: AbortSignal.timeout(25000),
      redirect: 'error'
    })
    if (!response.ok) return { status: response.status, body: '{}' }
    return { status: 200, body: await response.text() }
  } catch {
    return { status: 502, body: '{}' }
  }
}

module.exports = { isPlayerPath, fetchPlayer }
