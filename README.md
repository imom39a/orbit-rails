# Orbit Rails

A local 3D marble run for practicing math. Open index.html in Chromium with WebGL enabled. Everything needed for play is included. Speech depends on the browser's available voices.

On this machine, use Super + Space → Game Vibes → Orbit Rails, or run `omarchy-games-vibes-launch orbit-rails`. Use the same launcher each time because browser storage is separate for each origin. To update an existing Game Vibes installation after editing, copy index.html, icon.svg, three.min.js and the woff2 file into ~/Games/vibes/orbit-rails/.

## How to play

Tap the speaker beside a question to hear it. Tap stars to count them in any order. Select an answer by clicking a number or using the arrow keys and Space. Escape pauses. Q from pause returns to Game Vibes. M toggles sound.

A correct choice sends the marble down the track. An incorrect choice gives a hint and another try. No timers. After five solves, fewer than three independent solves suggests repeating the level. Choose Next level to move on anyway. The map switches topics at any time between launches. Switching topics starts a new five-puzzle round and keeps accumulated scores.

## Playing together

Start with a five-question round. Ask “How did you know?” before launching. Let the child show the same idea with real dominoes. Try building two rows of three, then three rows of two. What changes? What stays the same?

| Levels | Focus | Try together |
| --- | --- | --- |
| 1–2 | Count and compare | Move the same stars into a different arrangement. Does the count change? |
| 3–5 | Join, take away and find a missing part | Hide part of a group under a cup. How many are hidden? |
| 6 | Patterns | Explain the rule and predict two more numbers. |
| 7–8 | Equal groups and sharing | Make equal piles and check by adding them back together. |
| 9–11 | Work backwards, count routes, solve sum and difference clues | Draw every route or make two towers with a fixed difference. |
| 12 | Mixed practice | Explain a second way to solve a favorite puzzle. |

The level map shows independent solves over all completed puzzles. A wrong choice or Hint marks the puzzle as assisted. Counting and listening are allowed. These are practice counts, not a mastery assessment. Progress lives in localStorage. Reset progress in pause clears the current run and practice counts.

Original puzzles draw on early number topics in the [Codeyoung exercise catalog](https://sandbox.codeyoung.com/#/exercises) and extend into introductory mathematical reasoning. This is a starting point for Olympiad-style reasoning, not a complete competition course. There is no Codeyoung account integration.

## Checks and credits

Run `node test.mjs` to exercise the question generator. Built from the Omarchy Game Vibes template with Three.js (MIT) and Fredoka (OFL). See the included license files.
