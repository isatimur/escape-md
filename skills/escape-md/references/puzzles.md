# Puzzle types

| Type | The players | `answer` | Own fields |
| --- | --- | --- | --- |
| `cipher-wheel` | Turn the paper wheel and decode a message. | The plain message, letters A to Z. | `shift` 1 to 25 (the printed key), or `clueFrom` |
| `number-lock` | Find a code of 3 to 6 digits. | The digits, such as `742`. | `riddle`, or `clueFrom` |
| `word-search` | Cross out the listed words. The leftover letters spell a word. | One hidden word of 3 to 12 letters. | `words` (3 to 10, the hidden word stays off the list) |
| `map-coordinates` | Visit squares A1 to H6 in the order on a route slip and read the letters. | 2 to 16 letters or digits. | `places` (landmarks with `name`, `at`, `icon`) |
| `symbol-substitution` | Decode symbols with a key card. | The message, up to 60 characters. | none |
| `jigsaw-note` | Cut up a note, rebuild it and read it. | The note text. | `pieces`: 6, 9 or 12 |

## How keys and codes flow

- **Cipher wheel with `clueFrom`.** The earlier answer sets the wheel. A word sets it with its first letter (D means 3). A number sets it by value. The card tells the players how.
- **Number lock with `clueFrom`.** The earlier answer must hold the digits: `742`, or the words "seven four two". The engine checks that they match.
- **Number lock with `riddle`.** The riddle gives the digits. The engine cannot solve it, so it warns: solve it yourself.
- **Number lock with neither.** The card shows a picture, and the count of each icon is one digit.
- **Symbol key.** One key card for the whole kit. It goes in the envelope named on the clue card.

## Encoders are real

The wheel and the symbol code decode back to the answer. The tests prove it for every example. The word search hides the answer exactly once, in any of eight directions.

## Good chains

- Alternate types: a picture puzzle, then a cipher, then a search.
- Let a short answer feed the next puzzle: a word becomes a wheel key, a spelled number becomes a lock code.
- End on a physical lock if the family owns a padlock; otherwise end with a cipher.
