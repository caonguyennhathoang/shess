<p align="center"><img src="public/brand/shess.png" width="112" alt="Shess knight-cat logo" /></p>
<h1 align="center">Shess</h1>
<p align="center">Local chess review for Windows and Android.<br /><strong>by Shadrowsily</strong></p>
<p align="center"><a href="README.md">English</a> · <a href="README.vi.md">Tiếng Việt</a></p>

Shess helps you review Chess.com games, explore variations and follow your progress over time. Stockfish runs on your device, with Vietnamese explanations and a chess-knight mascot inspired by the Shadrowsily cat.

The repository keeps its original `vanco` name. The application is now called **Shess**.

<p align="center"><img src="docs/assets/home.png" width="300" alt="Shess home screen with fictional demo data" /></p>

## Downloads

Get the Android APK or Windows ZIP from [Releases](https://github.com/caonguyennhathoang/vanco/releases/latest).

| Platform | Requirements | Start |
| --- | --- | --- |
| Windows | Windows x64 and Microsoft Edge WebView2 Runtime | Extract the whole ZIP and run `Shess.exe` |
| Android | Android 10 or later with a current Android System WebView | Install the APK |

Install official Android updates over the previous app to retain local data. The package identifier and Windows data directory retain the earlier Ván Cờ names for compatibility. Uninstalling or clearing application storage can remove saved reviews.

## Features

- Find a player's public Chess.com games and review them at depths 10, 12, 14 or 18.
- Replay moves, inspect the evaluation graph and try alternatives on the analysis board.
- Read local explanations of mistakes, missed opportunities and sacrifices.
- Scan history and browse statistics by time control, date range and colour.
- Open brilliant moves directly in the full replay, with the opponent and game context.
- Save memorable games and export review images or videos.
- See Chess.com opening metadata when supplied, with local-book fallback for games without it.

History scans use depth 12 for new analyses and reuse stored results while the grading version is unchanged. A grading update makes affected games eligible for reanalysis. Opening metadata can update without running the engine again.

Shess's classifications and accuracy estimates are calculated locally. They can differ from Chess.com's Game Review. The public API's opening label may also differ from the shorter name on Chess.com's game-list page.

## Privacy

Shess does not ask for your Chess.com password or sign in to your account. It requests public game and profile data. Reviews, favourites and scan progress are stored locally in WebView storage.

The development server binds to loopback and only serves public app assets and allowlisted Chess.com requests. Windows and Android releases use their native local WebView hosts. No hosted Shess backend, account database or analytics service is required.

The included demonstration is fictional and contains no personal game history. Source and release packages exclude signing keys, passwords, account tokens, cached profiles and development game dumps. See [SECURITY.md](SECURITY.md) for the review scope and reporting guidance.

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
| `Desktop.cs`, `Main.java` | Windows and Android WebView hosts |
| `upstream/` | The third-party review modules used by Shess |
| `public/` | App assets, engine, book and fictional demonstration |
| `branding/` | Shess logo and attribution |

See [ARCHITECTURE.md](docs/ARCHITECTURE.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

## Status and credits

Touchscreen menu behaviour has been checked in browser touch emulation. That does not replace testing on your particular Android device. Analysis speed depends on hardware, game length and depth. Video export support depends on the WebView's available codecs.

Project code is licensed under [GPL-3.0-or-later](LICENSE). Shess uses review modules from [What's This Position](https://github.com/acunli/whatsthisposition), Stockfish, chess.js, Mediabunny and other components. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for attribution and artwork provenance.
