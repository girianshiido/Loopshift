# Loopshift

[Play Loopshift](https://girianshiido.github.io/Loopshift/) · English · v0.2.0

A programming puzzle game starring Milo, the last scientist on shift. Build a program by dragging blocks into the editor. Tap a table or line to bind a reference. Run the program, step through it in either direction or use the lightning bolt to check all batches instantly.

Six introductory missions unlock four independent paths with six missions each. Arithmetic missions 09 and 12 open two more wings, Sequences and Number theory, for a total of 42 missions. Progress and drafts are saved in the current browser.

## Development

Serve the root directory over HTTP. The game has no runtime dependencies. GitHub Pages publishes the root of main.

- Run `node test.js` to check reference programs and interpreter failures.
- Edit `engine.ts` and run `npm install && npm run build` to update the checked-in ES module.
- Define missions and test generators in `levels.js`. Seeded batches are reproducible.
- The SVG character and interactions are in `index.html`, `ui.css` and `scene.js`. Editing and simulation controls are in `game.js`.

## Execution rules

TAKE replaces the accumulator. Reading from an empty queue ends the run. All inputs must be consumed and the entire output must match in order. REPEAT closes a counted block and includes the initial pass. Drop onto a blank row or tap it before choosing a block. Jumps may point at empty rows. Execution advances to the next occupied row at no cost. Deletion leaves a gap. References to occupied lines follow moved instructions. A batch has a 4,000-step limit. Speed changes only playback.

Tap the block count to view size and total step targets and restore a best program. Stars for size and speed can be earned separately. The thresholds come from tested solutions, not a proof of optimality. After intentionally revising reference solutions or test data, regenerate thresholds with `node test.js --targets`.
