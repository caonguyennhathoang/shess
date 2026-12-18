# Security and privacy

Shess uses public Chess.com data and local analysis. It has no password-based account system or hosted application backend.

## Reporting

Keep vulnerability details private while they are investigated. Contact the maintainer through their GitHub profile or GitHub's private vulnerability reporting when available. Do not include access tokens, signing material, local browser storage or unredacted device screenshots in public issues.

## Reviewed boundaries

- The development server binds to 127.0.0.1. It rejects unexpected Host headers, unsupported methods, foreign-origin proxy requests and paths outside public app assets.
- Chess.com proxy destinations are fixed and player routes are allowlisted. Clients cannot supply an arbitrary upstream host.
- Windows navigation is restricted to the application's local host.
- Android disables file/content access in WebView, uses HTTPS resources and exposes a local bridge for user-requested export. The image/video provider is read-only and validates generated filenames.
- No actual password, token or signing private key is stored in the current tracked source or distributed by the release packaging process.

This is a maintainer review and a set of targeted tests, not an independent security audit. The repository's pattern scanner is a preventative check and cannot prove the absence of every possible secret.

## Local data

Android and Windows retain the older package/storage identifiers for upgrade compatibility. User reviews, favourites and scan progress remain in WebView storage. Sharing an exported review may disclose game URLs and public player names. Keep local application data and signing backups private.

Signing material is held outside the repository. Do not commit .env files, key stores, password files, browser profiles, exported personal games or diagnostic screenshots.

## Historical commits

The previous source snapshot included development game records and a local machine path. These are removed from the current tree. The existing Git history has not been rewritten. No credentials were identified in that snapshot by the checks performed. Review historical content separately before changing repository visibility.
