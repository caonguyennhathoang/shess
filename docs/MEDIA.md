# Shess demonstration media

The README walkthrough and screenshots show the real Shess 1.12.1 interface. The Flex example is an MP4 produced by Shess's own video exporter, including its generated soundtrack. No illustrated or reconstructed interface is used.

## What's shown

| Media | Content |
| --- | --- |
| [Walkthrough](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-demo-1.12.1.mp4) | About 32 seconds: username lookup, report, brilliant-move replay and explanation, statistics, opening statistics, brilliant gallery and Flex composer |
| [Flex example](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-flex-example-1.12.1.mp4) | 20-second analysed-game export, 1280 × 720, 30 fps, with audio and Flex highlights enabled |
| [Animated preview](assets/demo.gif) | A reduced-size, silent preview of the walkthrough; use the MP4 for readable detail |
| [Explanation](assets/explanation.png), [opening statistics](assets/openings.png) | Additional desktop screenshots |

The interface and generated chess explanations are in Vietnamese. The walkthrough has English navigation captions, without narration. Desktop footage is captured in Chrome at 1360 × 900; a caption strip is added below the interface. Phone screenshots use a 390 × 844 browser viewport, rather than a physical Android recording. App windows, browser chrome and the user's desktop are not included.

## Public game sample

The isolated capture session loads 17 selected public Hikaru games and their saved, local depth-12 Shess reviews. The main report and Flex sample show [Hikaru vs endgame_learning](https://www.chess.com/game/live/189825683958), including `29. Bxe5`. The displayed brilliant classification is Shess's result, not an imported official Chess.com Game Review label.

These selected games are a demonstration sample, not a complete or representative account history. The statistics apply only to that sample. Reviews are prepared before recording and opened from local storage; the walkthrough does not measure network or engine speed. It does not show an account sign-in, a live full-history scan or access to private/premium Chess.com data.

Raw review caches, profile JSON, authentication data and local browser storage are not part of the published media or repository. Visible names, ratings and avatar images belong to the public game/profile data.

## Reproducing the capture

Build the app and use an isolated browser session. The capture utility accepts three local JSON files: an array of public reviewed games (`{source, item, r}`), the public player profile, and public player statistics. It currently expects a Hikaru sample with a white brilliant move in the newest game. It does not fetch, generate or publish these inputs.

```sh
npm ci
npm run build
npx playwright-core install ffmpeg
node scripts/capture-demo.cjs /path/to/public-reviews.json /path/to/profile.json /path/to/stats.json --preview --export-flex
node scripts/capture-demo.cjs /path/to/public-reviews.json /path/to/profile.json /path/to/stats.json
node scripts/prepare-demo.cjs /path/to/ffmpeg
```

Chrome is used by default; `SHESS_BROWSER=chromium` selects a separately installed Playwright Chromium. Preview mode captures phone layouts and can create the Flex export. Recording mode captures the desktop walkthrough. The preparation script needs a full FFmpeg build with H.264 and ASS subtitle support. It trims capture startup, adds the caption strip, prepares the GIF and extracts a Flex poster frame. The Flex MP4 itself is copied without re-encoding.

Intermediate videos, captions, browser data and tooling stay in the ignored `test-results/` directory. Screenshots and the small GIF live in `docs/assets/`; MP4 files are attached to the GitHub release. The capture scripts do not change application behaviour.
