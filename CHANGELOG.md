# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-11

First release.

### Added

- Agent skill `escape-md` for Claude Code, Cursor, Codex and other agents. The skill designs a puzzle chain from a story, writes a JSON file, validates it, shows theme previews and renders the kit.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Six puzzle types: cipher wheel, number lock, word search, map coordinates, symbol substitution and cut-up note.
- A chain check: every puzzle reachable, no cycles, every key and code derivable from what the players hold.
- Real encoders with round-trip tests: the wheel cipher, the symbol code, the word search, the map and the counting picture.
- Print-ready HTML for A4 and US Letter: host guide, envelope fronts, clue cards, a cut-out cipher wheel, lock code cards and a final reveal card.
- Five themes: `lantern`, `casefile`, `starship`, `storybook` and `manor`.
- Labels in English, Russian and Arabic. Right-to-left pages. All user text is escaped.
- Five example stories and a website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/escape-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/escape-md/releases/tag/v0.1.0
