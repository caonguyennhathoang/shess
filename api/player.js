const { isPlayerPath, fetchPlayer } = require('../chess-api.cjs')

module.exports = async function player(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD')
    return res.status(405).end()
  }

  const path = '/pub/player/' + req.query.path
  if (typeof req.query.path !== 'string' || !isPlayerPath(path)) {
    return res.status(404).end('{}')
  }

  const { status, body } = await fetchPlayer(path)
  if (status === 200) {
    const ttl = path.includes('/games/') && !path.endsWith('/archives') ? 300 : 60
    res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=' + ttl)
  }
  res.status(status).end(req.method === 'HEAD' ? undefined : body)
}
