# Build progress (working notes, removed when the project ships)

Working title: **Vastly**. Stack: React 19 + TypeScript + Vite, canvas stage, localStorage.

## Decisions
- Reference object = off-white silhouette, fixed, real size shown. Adjustable object = neon yellow, dragged to size.
- Art is a display list (paths + tones) so the same data draws on canvas (stage) and in SVG (library).
- Objects live in data/objects/*.json, sources in data/sources.json, outlines in data/geo.
- Scoring is ratio based, tolerance widens with the size gap.
- No object repeats in a session, no pair repeats across sessions, unseen objects are picked first.

## Status
- [x] npm scaffold
- [ ] engine + unit tests
- [ ] art system
- [ ] database
- [ ] UI
- [ ] e2e tests
- [ ] ask to allow sizeitup.games and en.wikipedia.org, then study site + cross-check measurements
- [ ] README, credits, publish playable link
