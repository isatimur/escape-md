# escape-md

[![CI](https://github.com/isatimur/escape-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/escape-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/escape-md)](https://github.com/isatimur/escape-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17100a)](https://isatimur.github.io/escape-md/)

Give your agent a story, get a printable escape-room kit for home.

![A printable escape room: kraft envelopes with wax seals, a cipher wheel and clue cards](site/shots/prop-wheel.png)

escape-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/escape-md/

## What it does

- Turns a story and a list of puzzles into one print-ready HTML file.
- Prints numbered envelope fronts, clue cards, a cut-out cipher wheel (two discs and a split pin), lock code cards, a host guide and a final reveal card.
- Proves the game can be won: every puzzle is reachable, no puzzle waits on itself, and every code comes from something the players hold.
- Encodes the ciphers for real. The tests decode every cipher and symbol message back to the answer.
- Supports six puzzle types: cipher wheel, number lock, word search, map coordinates, symbol substitution and cut-up note.
- Ships five themes. Each has its own type, palette and ornament.
- Escapes all user text. Labels exist in English, Russian and Arabic, and Arabic runs right to left.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/escape-md
/plugin install escape-md@escape-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/escape-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/escape-md render story.json --out kit.html
```

## Ask your agent

> Make a 40-minute escape room for my two kids, about a missing birthday cake. Five puzzles, a cipher wheel and a number lock.

The skill will:

1. Ask for the story details it does not have yet.
2. Design the puzzle chain and write a small JSON file.
3. Validate it. The engine rejects dead ends, cycles and codes the players cannot know.
4. Show your story in every theme, so you can pick one.
5. Render the kit and open it for you to print.

## Themes

| | |
| --- | --- |
| ![Lantern theme: parchment cards and stencil capitals](site/shots/lantern.jpg) **lantern**: parchment, kraft, stencil capitals | ![Casefile theme: manila cards and black label bars](site/shots/casefile.jpg) **casefile**: evidence folder, hazard tape |
| ![Starship theme: blueprint grid and navy panels](site/shots/starship.jpg) **starship**: ship console, orange alerts | ![Storybook theme: round letters in teal and coral](site/shots/storybook.jpg) **storybook**: round letters, for young players |
| ![Manor theme: ivory and gold frames](site/shots/manor.jpg) **manor**: ivory and gold, italic serifs | |

More in [skills/escape-md/references/themes.md](skills/escape-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/escape-md.mjs <command>`.

```text
escape-md validate <kit.json>
escape-md render   <kit.json> [--theme lantern|casefile|starship|storybook|manor] [--paper a4|letter] [--out kit.html]
escape-md preview  <kit.json> [--themes a,b] [--out previews.html]
escape-md pdf      <kit.html> [--out kit.pdf]    # only when Playwright is installed
escape-md themes
```

The input format is in [skills/escape-md/references/schema.md](skills/escape-md/references/schema.md) and [schema/escape-md.schema.json](schema/escape-md.schema.json). The puzzle types are in [skills/escape-md/references/puzzles.md](skills/escape-md/references/puzzles.md). The five stories in [examples/](examples/) are fictional.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, chain, round-trip, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on the expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
