# Orbit Rails

Draw a railway, rescue stars, play a pattern, balance a crossing and share cargo. The campaign has 62 missions, seven Build trails and an open workshop.

## Start playing

Open **Super + Space → Game Vibes → Orbit Rails**. Choose **Show me** to watch Pip model a build. Pip returns your pieces afterwards so you can try it yourself. Tap the robot to hear the instruction again.

The original background music starts with your first interaction and gets quieter when Pip talks. Tap the music note to turn music off without muting Pip. The speaker controls all sound.

On **First delivery**, draw from the red marble through the gold star to the checkered flag. Press **Test**. Count the steps together. Four steps touch five squares because the start is a square too. Replay using a detour and compare the lengths.

**Trails** lets you jump between builds. Find paths around rocks, collect stars in order, plan with an eight-rail budget, stretch a route to exactly ten, then place dominoes on every second step. In **Your own railway**, compare your latest path with your shortest one. Saved designs from the old Build board are in that workshop.

**Lessons** returns to the campaign. Try playing a repeating tune in Prism Peaks or driving over a bridge in Gear Galaxy. In Luna Lagoon, drag from one plate to another to move a marble. Ask what changed and what stayed the same.

- **Map** opens all worlds. A check means a completed activity, including a win after watching Pip. It does not certify mastery.
- **Build** opens the latest trail. Tap adjoining squares or drag from the marble. Tap a previous square to remove the track after it. Test partial runs or reach the finish. Clear and undo let you try another idea. **Lessons** brings you back.
- Drag the background to rotate, scroll to zoom and tap the camera for a second angle. Arrow keys cycle build spots, Enter activates a spot, Space runs, Backspace undoes, M toggles audio, Esc pauses. Q at pause returns to Game Vibes.
- Choose **Restart mission** under pause for a fresh attempt. Each mission's unfinished layout, completed missions and the workshop are saved locally in the browser. Use the same launcher each time. The earlier quiz save is separate.

## Parent guide

First demonstrate, then let the child experiment, then change the materials and see if the idea transfers. Asking for a prediction before a run often reveals more than a completed launch.

| World | Lessons | Try away from the screen |
| --- | --- | --- |
| Sprout Moon | One-to-one counting, order, zero | Spread three dominoes out. Does that change how many there are? |
| Sunset Station | Join, remove, missing parts and ten | Hide some of ten under a cup and work out the hidden part. |
| Prism Peaks | Repeating patterns and reflection | Repeat a clap, clap, stomp pattern and invent another. |
| Gear Galaxy | Unit length and halves | Cover a gap with long blocks, then with short ones. |
| Crystal Caves | Comparing, equal groups, multiplication | Make three rows of two. Turn the array around. |
| Luna Lagoon | Sharing, halves, quarters, thirds | Split a dozen blocks into equal piles in several ways. |
| Vector Valley | Closed shapes, sides and directions | Use sticks to make two different triangles. |
| Orbit City | Hours, quarters, coin values and place value | Exchange ten singles for one bundle without changing the total. |
| Eclipse Reef | Parity, constraints, totals and differences | Move one block between equal piles. Why is the gap now two? |
| Cargo Bay | Balance and capacity | Pour equal amounts into wide and narrow transparent cups. |
| Discovery Dome | Solids, data, days and counting to 100 in twenties | Sort objects by shape, then sort the same objects by color. |
| Decimal Dock | Tenths, half, addition, subtraction and one whole | Line up ten dominoes. Turn five over. What part of the line changed? |

This is an original early-math sequence with introductory reasoning challenges. It does not cover an entire school or Olympiad syllabus. The worlds reuse some scenery and toys. Marble motion follows modeled paths, with rule-based dominoes, gravity effects and cargo interactions. This is not a rigid-body physics simulator.

## Run and maintain

Open index.html in a WebGL 2 browser or serve this folder locally. No account or network is required. The narration is synthetic English generated offline with Kokoro using the af_heart voice. The scripts and mission rules are in course.js. Audio lives in voice/. Three.js and Fredoka licenses are included.

Run `node test.mjs` to check all 62 demonstrations, the eight route examples, alternate solutions, constraints and voice files. To refresh the installed copy, copy index.html, style.css, course.js, icon.svg, three.min.js, the woff2 font and the voice directory into ~/Games/vibes/orbit-rails/.

## Phones and iPads

Use a modern WebGL 2 browser. Portrait and landscape are supported. Pinch the sky to zoom, drag to orbit, tap the camera to change view and tap Pip for audio. On small screens, pinch closer for precision with the longest bridges.

### Always-on home service

This computer runs `orbit-rails-home.service` under the user's systemd manager. The service starts at boot with user lingering enabled, waits for the selected home Wi-Fi profile and rebinds after address changes. The display can turn off, but sleep, shutdown and loss of home Wi-Fi interrupt play. Avahi provides the computer's .local name. Use the same bookmark each time because progress is stored by browser origin.

The local file `~/.config/orbit-rails/home.env` holds ORBIT_PORT, ORBIT_HOME_PROFILE (NetworkManager connection UUID) and ORBIT_PATH (the persistent random URL component). Keep this file outside Git. The service reads the game from this checkout. Only share the bookmark with trusted people. The local game uses TCP 53317, which can conflict with LocalSend. No firewall changes are made.

- Check with `systemctl --user status orbit-rails-home`.
- Stop with `systemctl --user disable --now orbit-rails-home`.
- Restore with `systemctl --user enable --now orbit-rails-home`.

### Temporary sharing

For a separate temporary session, run `./play-wifi.py` from the repository to show a QR code for the game. Scan it on another device connected to the same trusted home network. Leave the terminal open while playing. Ctrl+C stops sharing. A new session gets a new link. The launcher serves only the game files and accepts clients from the local subnet. It uses unencrypted HTTP. No child profile or progress is sent to the server.

The computer's firewall must permit inbound TCP 8785 from the playing device. Client isolation on a guest Wi-Fi network can also prevent connection. The launcher changes neither setting. Browser progress is separate on each device.
