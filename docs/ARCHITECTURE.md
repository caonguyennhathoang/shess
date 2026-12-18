# Architecture

The JavaScript app renders review, statistics, practice and export screens. Stockfish runs in browser workers. Node.js is used for development and bundling, with no remote Shess analysis service.

Windows hosts the bundle in WebView2 with a local HTTPS virtual host. Android uses WebViewAssetLoader-style interception at appassets.androidplatform.net and a small native export bridge. Compatibility hostnames and package IDs retain Ván Cờ naming to preserve local data.

The development server serves only public assets and fixed Chess.com public API routes. It binds to loopback and does not accept uploads or arbitrary filesystem paths. The native Windows and Android hosts have their own read-only Chess.com proxy implementations.

Reviews are stored in IndexedDB. History scan summaries are built from stored reviews and public archive metadata. The engine result's gradingVersion controls whether a game needs recalculation. Opening metadata is updated independently.

Only the upstream files present in the application bundle's dependency graph are retained. The original full Next.js site, its services and its unrelated example content are not part of the Shess runtime.

The demo is a fictional Scholar's Mate line. Its stored review is produced locally by scripts/make-demo.cjs rather than copied from a player account.
