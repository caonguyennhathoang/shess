# Contributing

Start with [README.md](README.md) or [README.vi.md](README.vi.md). Use Node.js 22 or later, run npm ci and build before opening the app.

Run npm test, npm run check:secrets and the relevant UI tests before submitting a change. Keep bug reports reproducible with fictional or anonymized positions. Include device, WebView version and steps for touch or rendering bugs.

Keep scoring rules general. A grading change must update gradingVersion in sacrifice.js so saved reviews can be refreshed. Opening metadata or presentation changes should not invalidate engine results.

Update both README languages when changing user-facing setup or behaviour. Preserve upstream attribution and document any new dependency.

Do not commit signing keys, credentials, personal exports, SDKs, browser profiles or local test output. See SECURITY.md.
