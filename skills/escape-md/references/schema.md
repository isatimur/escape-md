# Kit JSON

One kit is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any other field is an error.

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `title` | yes | 80 characters | The name of the game. |
| `story` | yes | 900 | The opening story. The host reads it aloud. |
| `puzzles` | yes | 1 to 8 | The puzzles in play order. |
| `reveal` | yes | | The final card: `title` (80) and `text` (500). |
| `tagline` | no | 140 | One line under the title. |
| `players`, `ages` | no | 30, 20 | Free text, such as "2 to 5 players". |
| `minutes` | no | 5 to 240 | How long the game takes. |
| `setup` | no | 8 lines of 140 | Extra lines for the setup checklist. |
| `theme` | no | | `lantern` (default), `casefile`, `starship`, `storybook` or `manor`. |
| `paper` | no | | `a4` (default) or `letter`. Portrait. |
| `lang` | no | | A language tag. Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `seed` | no | 0 to 999999 | Changes the layout of grids and symbols. The same seed gives the same kit. |

## A puzzle

| Field | Required | What it holds |
| --- | --- | --- |
| `id` | yes | Lower-case letters, digits and hyphens. Other puzzles refer to it. |
| `type` | yes | One of the six types in [puzzles.md](puzzles.md). |
| `title` | yes | Up to 60 characters. |
| `answer` | yes | What the players find. For a number lock, the code. |
| `story` | no | The text on the clue card, up to 280 characters. |
| `unlocks` | no | The id of the puzzle this answer opens, or `reveal`. |
| `clueFrom` | no | The id of an earlier puzzle whose answer gives the key or the code. |
| `start` | no | `true` when the envelope sits on the table at the start. The first puzzle always does. |
| `hints` | no | Up to 3 hints, gentle to strong. |
| `hide` | no | Where the host hides this envelope. |

Type fields: `shift` (cipher wheel), `riddle` (number lock), `words` (word search), `places` (map), `pieces` (jigsaw note). Each belongs to one type only.

## The chain rules

The engine rejects a kit when:

- a puzzle cannot be reached, or opens in two ways;
- the chain has a cycle, or a puzzle waits for a later one;
- no puzzle, or more than one, unlocks `reveal`;
- a number lock with `clueFrom` has a code that its source answer does not give;
- a cipher wheel takes a key from an answer that gives none (a number must be 1 to 25).

## Example

```json
{
  "title": "The Attic Key",
  "story": "A key is hidden in the attic. Follow the envelopes.",
  "theme": "lantern",
  "puzzles": [
    { "id": "lock", "type": "number-lock", "title": "The box", "answer": "531", "start": true, "unlocks": "note", "hints": ["Count the pictures."] },
    { "id": "note", "type": "cipher-wheel", "title": "The note", "answer": "OPEN THE BOX", "shift": 4, "unlocks": "reveal" }
  ],
  "reveal": { "title": "Found", "text": "The key was in the box." }
}
```
