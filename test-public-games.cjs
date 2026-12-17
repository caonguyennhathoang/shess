// node test-public-games.cjs [10|12] with server.cjs on port 17864.
// Public aggregate scores only. This cannot check individual Chess.com move labels.
const assert = require('node:assert/strict')
const path = require('node:path')
const { Chess } = require('chess.js')
const { buildSync } = require('esbuild')
const { chromium } = require('playwright-core')

// First four eligible reviewed rapid games in each public archive at selection.
// Fix the IDs before scoring, since later reviews can change archive coverage.
const sample = {
  bobbyd_fischer: ['189578837442', '189587511488', '189646877340', '189702317968'],
  admarki: ['188612665770', '188762840744', '188779495892', '188847823256']
}
const origin = 'http://127.0.0.1:17864'
const depth = Number(process.argv[2] ?? 10)
const validScore = n => Number.isFinite(n) && n >= 0 && n <= 100
const mean = values => values.reduce((a, b) => a + b, 0) / values.length
const round = n => Number(n.toFixed(2))

async function loadSample() {
  const games = []
  for (const [player, ids] of Object.entries(sample)) {
    const archive = 'https://api.chess.com/pub/player/' + player + '/games/2026/12'
    const response = await fetch(archive, { redirect: 'error', signal: AbortSignal.timeout(25000),
      headers: { 'User-Agent': 'VanCo/1.0 (local game analysis)' } })
    assert.equal(response.status, 200, archive)
    const data = await response.json()
    for (const id of ids) {
      const url = 'https://www.chess.com/game/live/' + id
      const game = data.games.find(g => g.url === url)
      assert.ok(game, url)
      const { pgn, white, black, uuid, accuracies } = game
      assert.equal(game.rules, 'chess')
      assert.equal(game.time_class, 'rapid')
      assert.ok([white, black].some(side => side.username.toLowerCase() === player))
      assert.ok(!games.some(g => g.uuid === uuid || g.url === url))
      assert.match(uuid, /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i)
      const board = new Chess()
      board.loadPgn(pgn)
      const headers = board.getHeaders()
      assert.ok([url, 'https://www.chess.com/game/live/' + uuid].includes(headers.Link), url)
      assert.equal(headers.White, white.username, url)
      assert.equal(headers.Black, black.username, url)
      assert.equal(Number(headers.WhiteElo), white.rating, url)
      assert.equal(Number(headers.BlackElo), black.rating, url)
      const winner = white.result === 'win' ? 'w' : 'b'
      const loss = winner === 'w' ? black.result : white.result
      assert.equal(winner === 'w' ? white.result : black.result, 'win')
      assert.ok(['resigned', 'checkmated'].includes(loss))
      const result = winner === 'w' ? '1-0' : '0-1'
      assert.equal(headers.Result, result, url)
      assert.equal(pgn.trim().split(/\s+/).pop(), result, url)
      assert.equal(board.isCheckmate(), loss === 'checkmated', url)
      if (board.isCheckmate()) assert.notEqual(board.turn(), winner)
      assert.equal(board.fen(), game.fen, url)
      assert.ok(validScore(accuracies?.white) && validScore(accuracies?.black), url)
      const moves = board.history({ verbose: true }).map(m => [m.color, m.lan])
      games.push({ url, uuid, pgn, moves, result, accuracies })
    }
  }
  return games
}

async function run() {
  assert.ok([10, 12].includes(depth))
  const games = await loadSample()
  const script = buildSync({
    entryPoints: [path.join(__dirname, 'engine.js')],
    alias: { '@': path.join(__dirname, 'upstream/src') },
    bundle: true, write: false, format: 'iife', globalName: 'VanCoEngine'
  }).outputFiles[0].text
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const errors = { white: [], black: [] }
  try {
    const page = await browser.newPage()
    // Use the local engine assets without launching the UI or its demo game.
    await page.route(origin + '/', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
    await page.goto(origin)
    await page.addScriptTag({ content: script })
    console.log('Depth', depth, 'games', games.length, 'scores listed as [VanCo, Chess.com]')
    for (const game of games) {
      // The engine gets only the PGN. Keep published scores outside the browser.
      const estimate = await page.evaluate(async ({ pgn, depth }) => {
        const r = await VanCoEngine.analyze({ pgn }, depth)
        return { accuracy: r.accuracy, moves: r.moves.map(({ move }) => [move.color, move.uci]) }
      }, { pgn: game.pgn, depth })
      assert.deepEqual(estimate.moves, game.moves, game.url)
      const row = { url: game.url, result: game.result, plies: game.moves.length }
      for (const [side, color] of [['white', 'w'], ['black', 'b']]) {
        const score = estimate.accuracy[color]
        assert.ok(validScore(score), game.url + ' ' + side)
        row[side] = [score, game.accuracies[side]]
        errors[side].push(Math.abs(score - game.accuracies[side]))
      }
      console.log(JSON.stringify(row))
    }
  } finally {
    await browser.close()
  }
  const all = [...errors.white, ...errors.black]
  console.log({ games: games.length, sides: all.length, depth, mae: round(mean(all)),
    whiteMAE: round(mean(errors.white)), blackMAE: round(mean(errors.black)), maxError: round(Math.max(...all)) })
}
run().catch(error => { console.error(error); process.exitCode = 1 })
