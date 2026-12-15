# Orbit Rails roadmap

The goal is for a child to build something, predict what it will do, run it, notice a surprise and change one thing. Keep free play open from the first visit. A working machine is the reward.

**Current milestone** · F1 is playable on the Marble Factory development branch. The next step is a short playtest. The remaining items are proposals in priority order. Pick one unchecked item at a time and update this file when it passes its check.

## 1. Make Marble Factory worth coming back to

| Step | What to build or try | How we will know it works |
| --- | --- | --- |
| [x] F1 · A working neighborhood | Nine delivery jobs, a separate free factory, editable branches, programmable switches, color sorting, one-at-a-time predictions, local Pip recordings and saved machines. | A child can start with one tap, see a missed delivery, try another layout, and return to a saved design. The automated checks cover successful solutions and failures. Child testing remains open. |
| [ ] F2 · Watch a first visit | On a phone or iPad, watch a child try Lights on, Fair delivery, and My factory. See the short script below. Fix the biggest point of confusion first. | A child can find the starter, build a second route and change a switch with Pip's help. Record the main obstacle and one thing the child invented. |
| [ ] F3 · Invention shelf | Save several factories with picture names. Let a child duplicate a working job, change the copy freely and compare two runs. | Restore both versions after reloading. Changing a copy leaves the original and previous game saves intact. |
| [ ] F4 · Visitors with requests | A visitor arrives beside a child's machine and asks for a different delivery. Check for a solution on a copy before offering the job. Let the child wave the visitor away. | Play two requests on the same custom layout. One changes the number of marbles and another changes the grouping. Declining keeps play uninterrupted. |
| [ ] F5 · A growing town | Add a greenhouse, bakery and music stage that use actual deliveries. Make visitors use the player's machines when the factory reopens. | A different distribution visibly changes which building operates. A returning child can see what their earlier invention powered. |
| [ ] F6 · Machines that remember | Add one component at a time, starting with a gate that opens after two marbles, then a holding bin, then a timed release. | A child can build a two-at-a-time feeder, pause it, inspect the remainder and predict the next release. Repeated runs are deterministic. |
| [ ] F7 · Many ways to win | Offer a second solution, shorter track or fewer switches after success. Introduce changes of layout and supply, including odd totals and leftovers. | The same idea succeeds on an unfamiliar board. Each challenge has at least one verified solution and optional help. |

### F2 playtest script

Give the child the device with sound on. Let them choose a destination first. If they choose the lab, show them the factory icon once. Keep the first visit short.

1. **Lights on.** Wait for Pip. Watch what the child touches first. Does the gap or the green Run button make sense?
2. **Fair delivery.** Ask “Where do you think the next marble will go?” Let the child point, then use **One**. Watch whether they change the track or the switch after a surprise.
3. **My factory.** Ask “What would you like your machine to do?” Step back. Notice if the child experiments after it works.
4. **Next visit.** Check whether the child can find their own machine again. Try a different load and see if they can predict what changes.

Keep observations private. Record design findings in this roadmap without names, recordings or identifying details. If a child stalls, improve the visual cue or spoken prompt before adding more jobs.

## 2. Build a learning path through the toys

| Step | Playable experiment | Learning to look for | Finish check |
| --- | --- | --- | --- |
| [ ] L1 · Number World | Deliver the missing part of an order. Split the same total in different ways. | Counting, zero, combining, taking away and missing parts | A player can make seven two ways, then make eight using the same idea. |
| [ ] L2 · Motion World | Turn Marble Lab into a ride park. Run two copies of one track with different heights. | Cause and effect, gravity, speed, fair comparison | Ghost runs show where two marbles separate. The five-block roller coaster still works. |
| [ ] L3 · Builder World | Reconnect two towns with limited rails, then add a third stop. | Length, spatial reasoning, shared routes | Two different bridges can carry a train. A shorter connection can reuse a section. |
| [ ] L4 · Logic and Robot Worlds | Teach a helper a sequence, a loop and a color rule on a real factory. | Patterns, conditionals, debugging | A program works on a load the player has never seen. A child can step through the first unexpected move. |
| [ ] L5 · Space World | Route a rescue mission with limited energy and two pickup points. | Planning, ordering, comparing alternatives | The same rescue can be solved in different orders with visible costs. |
| [ ] L6 · Music World | Build a marble instrument. Place chimes to copy, reverse or invent a rhythm. | Repetition, symmetry, timing | The player can hear and see the pattern and replay a saved composition. |
| [ ] L7 · Life World | Divide water and light between growing plants. | Observation, prediction, changing one variable | Changing only water produces an interpretable side-by-side result. |
| [ ] L8 · Energy World | Connect a power source, a switch, lights and a moving ride. | Closed paths, branches, simple circuits | Opening one branch visibly stops one ride while the other operates. |

Revisit early ideas in new settings. A track shared by two destinations can later become an introduction to optimization. An odd delivery can become a question about parity. Let the child point, demonstrate or build an example to explain an idea.

## 3. Help adults follow the learning

- [ ] **P1 · Pip adapts to evidence.** Distinguish an independent solution, a solution after a demonstration, a retry and a successful transfer to a different setting. Use local rules. Verify that help never locks content or takes away a creation.
- [ ] **P2 · Parent view.** Show a few concrete observations and one suggested off-screen activity. For example, “Split six marbles between three bins. Try sharing eight buttons.” A star records a completed job. Avoid treating it as proof of mastery.
- [ ] **P3 · Portable progress.** Add an adult-controlled, versioned export and import. Preview conflicts and support restoring a backup. Keep all data local by default.

## Checks for every release

- Preserve the 62 lesson IDs, existing route IDs, Marble Lab designs and all previous saves. Add new stable IDs and validate saved data before use.
- Keep prompts short, replayable and prerecorded. Provide visual cues, large touch targets, mute, undo and a way back to free play. No paid service or live AI is required.
- Run `node test.mjs`. Check a new game and an older save in a WebGL 2 browser, including phone portrait and landscape, tablet and desktop. Check real touch hardware before calling a milestone child-tested.
- Preview before publishing. Use relative URLs. Remember that a preview and the public game keep separate browser saves.
