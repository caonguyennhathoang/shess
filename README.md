<p align="center"><img src="public/brand/shess.png" width="112" alt="Shess knight-cat logo" /></p>
<h1 align="center">Shess</h1>
<p align="center">Chess review on the web, Windows and Android.<br /><strong>by Shadrowsily</strong></p>
<p align="center"><a href="README.md">English</a> · <a href="README.vi.md">Tiếng Việt</a></p>

**Your games, explained. Your best moments, ready to share.** Enter a Chess.com username to review public games, explore variations and follow your progress. No Chess.com sign-in or Premium subscription is required to use Shess. Stockfish runs on your device, with Vietnamese explanations and a knight-cat identity by Shadrowsily.

## See Shess in action

[![Shess walkthrough: username lookup, game review, statistics and Flex](docs/assets/demo.gif)](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-demo-1.12.1.mp4)

[Watch the 32-second demo (MP4)](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-demo-1.12.1.mp4) · [See a Flex export (20-second MP4, with sound)](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-flex-example-1.12.1.mp4)

Find a player → read the game report → replay a brilliant move and its explanation → explore statistics → create a Flex video.

### Game review

A familiar board-first layout brings together accuracy, move classifications, the evaluation graph and replay controls. Open a brilliant move in the full game, then inspect the sacrifice and possible replies.

![Game report with accuracy, evaluation graph and move classifications](docs/assets/review.png)

![Replay of a brilliant move with its explanation and game context](docs/assets/replay.png)

### Performance and memorable moves

Browse an overall summary or focus on a time control. Filter by date and colour, explore openings, and revisit brilliant moves from the gallery.

<p align="center">
  <img src="docs/assets/statistics.png" width="390" alt="Performance summary across the sample games" />
  <img src="docs/assets/brilliant.png" width="390" alt="Brilliant-move gallery with opponents and board previews" />
</p>

### Flex: a game worth sharing

Export an analysed game as a video with the board, evaluation graph, move explanations and sound. Choose the aspect ratio and duration, then use Flex to highlight great moves, brilliant moves and checkmate. Share the result or save it to your device.

[![Flex export showing an analysed game](docs/assets/flex-output.png)](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-flex-example-1.12.1.mp4)

<details>
<summary>Export controls and phone layout</summary>

![Video composer with format, timing, audio and Flex settings](docs/assets/flex.png)

<p align="center">
  <img src="docs/assets/mobile-replay.png" width="290" alt="Game replay at phone width" />
  <img src="docs/assets/mobile-statistics.png" width="290" alt="Performance summary at phone width" />
</p>

</details>

The media shows the actual Shess interface using a selected sample of 17 previously analysed public Hikaru games, not his complete history. Saved reviews are loaded for the walkthrough; it is not an analysis-speed benchmark. Phone images use browser viewport emulation. The interface and in-game explanations are currently in Vietnamese. See [media notes](docs/MEDIA.md).

## Downloads

Get the Android APK or Windows ZIP from [Releases](https://github.com/caonguyennhathoang/shess/releases/latest).

| Platform | Requirements | Start |
| --- | --- | --- |
| Windows | Windows x64 and Microsoft Edge WebView2 Runtime | Extract the whole ZIP and run `Shess.exe` |
| Android | Android 10 or later with a current Android System WebView | Install the APK |

Install official Android updates over the previous app to retain local data. The package identifier and Windows data directory retain the earlier Ván Cờ names for compatibility. Uninstalling or clearing application storage can remove saved reviews.

## Features

- Find a player's public Chess.com games and review them at depths 10, 12, 14 or 18.
- Open a PGN shared by Ciel to review the game in the browser.
- Replay moves, inspect the evaluation graph and try alternatives on the analysis board.
- Read local explanations of mistakes, missed opportunities and sacrifices.
- Scan history and browse statistics by time control, date range and colour.
- Open brilliant moves directly in the full replay, with the opponent and game context.
- Save memorable games and export review images or **Flex videos**, with analysis, sound and highlights.
- See Chess.com opening metadata when supplied, with local-book fallback for games without it.

In Statistics, select **Scan** to review the latest 10, 20 or 30 games, continue back through older games, pick up new games since the latest saved checkpoint, or scan the full history. The date filter controls what's displayed. History scans use depth 12 for new analyses and reuse results from the current grading version.

Shess's classifications and accuracy estimates are calculated locally. They can differ from Chess.com's Game Review. The public API's opening label may also differ from the shorter name on Chess.com's game-list page.

## Privacy

Shess does not ask for your Chess.com password or sign in to your account. It requests public game and profile data. Reviews, favourites and scan progress are stored locally in WebView storage.

The development server binds to loopback. Windows and Android use local WebView hosts. On the web, a Vercel function forwards public player, statistics and game archive requests to Chess.com. Stockfish runs in the browser, and saved reviews belong to that browser profile and site address.

The in-app demonstration is fictional. README media uses the public game sample described above; the underlying review caches are not distributed. Source and release packages exclude signing keys, passwords, account tokens, cached profiles and development game dumps. See [SECURITY.md](SECURITY.md) for the review scope and reporting guidance.

## Development

Use Node.js 22 or later.

~~~sh
npm ci
npm run build
npm start
~~~

Open `http://127.0.0.1:17864/`. Build again after changing JavaScript. The interface is currently in Vietnamese.

~~~sh
npm test
npm run check:secrets
npm run test:ui
~~~

UI tests use installed Google Chrome by default. To use Playwright's Chromium, install it with `npx playwright-core install chromium` and set `SHESS_BROWSER=chromium`. UI checks use isolated browser data and mocked public assets.

### Windows build

Install the Microsoft WebView2 SDK through its NuGet package and extract it outside Git. Set the path to its extracted directory.

~~~powershell
npm run build
./desktop.ps1 -WebViewSdk C:/toolchains/webview2
~~~

The build uses Windows' .NET Framework C# compiler. Output goes to ignored `releases/`.

### Android build

Use a JDK and a toolchain directory containing Android API 35 at `android-35/android.jar`, Android build-tools at `android-15/`, and the Eclipse Java compiler at `ecj.jar`. The `android-15` folder name is historical; the target SDK is 35.

~~~powershell
npm run build
./android.ps1 -Sdk C:/toolchains/android -JavaBin C:/toolchains/jdk/bin
~~~

The script stores signing material outside the repository. A build signed with a new key cannot replace an official APK in place. Back up your own signing material privately if you distribute updates.

## Source layout

| Area | Responsibility |
| --- | --- |
| `app.js`, `home.js`, `player.js` | Navigation, player lookup and review UI |
| `engine.js`, `sacrifice.js` | Local review and grading |
| `scan*.js`, `chess-opening.js` | History, statistics and opening metadata |
| `coach.js`, `lab.js`, `library.js` | Explanations, variations and saved games |
| `card.js`, `replay.js`, `video.js` | Image and video export |
| `server.cjs` | Loopback development server |
| `vercel.json`, `api/player.js`, `chess-api.cjs` | Web deployment and public Chess.com data access |
| `Desktop.cs`, `Main.java` | Windows and Android WebView hosts |
| `upstream/` | The third-party review modules used by Shess |
| `public/` | App assets, engine, book and fictional demonstration |
| `branding/` | Shess logo and attribution |

See [ARCHITECTURE.md](docs/ARCHITECTURE.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

## Status and credits

Touchscreen menu behaviour has been checked in browser touch emulation. That does not replace testing on your particular Android device. Analysis speed depends on hardware, game length and depth. Video export support depends on the WebView's available codecs.

Project code is licensed under [GPL-3.0-or-later](LICENSE). Shess uses review modules from [What's This Position](https://github.com/acunli/whatsthisposition), Stockfish, chess.js, Mediabunny and other components. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for attribution and artwork provenance.
