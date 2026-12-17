// node test-fair-games.cjs [number of games | all] [optional Elo for both players]
// Replay cached engine lines, never the labels saved in the source files. This tests
// classification, not search noise, opening coverage, or the live sacrifice pass.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { Chess } = require('chess.js')
const { buildSync } = require('esbuild')

const code = buildSync({
  stdin: { contents: `
    export { parseGame } from './upstream/src/lib/review/pgn'
    export { unpackReview } from './upstream/src/lib/review/share'
    export { classifyGame } from './upstream/src/lib/review/review'
    export { isBad } from './upstream/src/lib/review/classify'
  `, resolveDir: __dirname },
  alias: { '@': path.join(__dirname, 'upstream/src') },
  platform: 'node', format: 'cjs', bundle: true, write: false
})
const api = {}
new Function('module', 'require', code.outputFiles[0].text)(api, require)
const { parseGame, unpackReview, classifyGame, isBad } = api.exports

// Reflect ranks, not files. This preserves the two castling wings. Replay the
// reflected moves legally so checks, promotion and en passant stay meaningful.
const opposite = c => c === 'w' ? 'b' : 'w'
const mirror = uci => uci.replace(/[1-8]/g, rank => String(9 - rank))
function reflectGame(game) {
  const [ranks, turn, rights, ep, half, full] = game.startFen.split(' ')
  const swap = s => s.replace(/[A-Za-z]/g, c => c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())
  const castling = [...'KQkq'].filter(c => swap(rights).includes(c)).join('') || '-'
  const startFen = [swap(ranks.split('/').reverse().join('/')), opposite(turn), castling, mirror(ep), half, full].join(' ')
  const board = new Chess(startFen)
  const moves = game.moves.map(m => {
    const copy = board.move(mirror(m.uci))
    assert.equal(copy.color, opposite(m.color))
    assert.equal(copy.san.endsWith('#'), m.isMate)
    return { ...m, from: copy.from, to: copy.to, color: copy.color, san: copy.san, uci: copy.lan,
      fenBefore: copy.before, fenAfter: copy.after, moveNumber: Number(copy.before.split(' ')[5]) }
  })
  return { ...game, moves, startFen, white: game.black, black: game.white,
    whiteElo: game.blackElo, blackElo: game.whiteElo }
}
const reflectScore = e => e.kind === 'cp' ? { ...e, cp: -e.cp } : { ...e, winner: opposite(e.winner) }
const reflectLine = l => ({ ...l, eval: reflectScore(l.eval), pv: l.pv.map(mirror) })
const reflectPosition = p => ({ ...p, eval: reflectScore(p.eval), lines: p.lines.map(reflectLine),
  quiet: p.quiet && reflectLine(p.quiet) })

async function run() {
  const dir = path.join(__dirname, 'upstream/content/games')
  const names = fs.readdirSync(dir).filter(n => n.endsWith('.json'))
    .map(n => [createHash('sha256').update(n).digest('hex'), n]).sort()
  const size = process.argv[2] === 'all' ? names.length : Number(process.argv[2] || 16)
  const elo = process.argv[3]
  assert.ok(Number.isInteger(size) && size > 0 && size <= names.length)
  if (elo) assert.ok(/^\d+$/.test(elo) && Number(elo) > 0)
  const counts = {}, colors = { w: 0, b: 0 }, sources = {}, depths = {}
  const count = (obj, k) => { obj[k] = (obj[k] || 0) + 1 }
  for (const [, name] of names.slice(0, size)) {
    const g = JSON.parse(fs.readFileSync(path.join(dir, name)))
    const game = parseGame(g.pgn)
    if (elo) game.whiteElo = game.blackElo = elo
    const { positions, depth } = await unpackReview(g.data)
    count(depths, depth)
    count(sources, g.source.kind)
    assert.equal(positions.length, game.moves.length + 1, name)
    assert.ok(positions.every(Boolean), name)
    // A mirrored opening is not a normal starting position. Apply the same
    // rule to both games: evaluate every move, without book overrides.
    const actual = classifyGame(game, positions, null).moves
    const twins = classifyGame(reflectGame(game), positions.map(reflectPosition), null).moves
    assert.equal(actual.length, game.moves.length)
    assert.equal(twins.length, actual.length)
    actual.forEach((m, i) => {
      const where = name + ' ply ' + (i + 1) + ' ' + m.move.san
      const twin = twins[i]
      assert.equal(m.cls, twin.cls, where)
      assert.equal(m.missed?.kind, twin.missed?.kind, where)
      assert.ok(m.loss >= 0 && m.loss <= 1 && Math.abs(m.loss - twin.loss) < 1e-10, where)
      assert.ok(m.accuracy >= 0 && m.accuracy <= 100 && Math.abs(m.accuracy - twin.accuracy) < 1e-8, where)
      if (m.move.isMate || m.move.uci === m.bestUci) assert.ok(!isBad(m.cls), where)
      if (m.cls === 'forced' || m.move.uci === m.bestUci) {
        assert.equal(m.loss, 0, where)
        assert.equal(twin.loss, 0, where + ' mirrored')
      }
      count(counts, m.cls)
      count(colors, m.move.color)
    })
  }
  assert.ok(colors.w && colors.b)
  console.log({ games: size, sources, depths, elo: elo || 'PGN', pairs: colors.w + colors.b, colors, counts })
}
run().catch(err => { console.error(err); process.exitCode = 1 })
