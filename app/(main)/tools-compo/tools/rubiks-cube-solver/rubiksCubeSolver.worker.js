importScripts(
  "https://cdn.jsdelivr.net/npm/cubejs@1.3.2/lib/cube.js",
  "https://cdn.jsdelivr.net/npm/cubejs@1.3.2/lib/solve.js",
);

let tablesReady = false;

self.onmessage = (event) => {
  const { facelets } = event.data ?? {};
  try {
    const Cube = self.Cube;
    if (!Cube?.fromString || !Cube.initSolver) {
      throw new Error("The cube solver library could not be loaded. Check your connection and try again.");
    }

    const cube = Cube.fromString(facelets);
    if (!cube || cube.asString() !== facelets) {
      throw new Error("These colors do not describe a reachable cube. Check for a flipped edge or twisted corner.");
    }
    if (!cube.isSolved()) {
      if (!tablesReady) {
        Cube.initSolver();
        tablesReady = true;
      }
      const solution = cube.solve();
      if (typeof solution !== "string") throw new Error("No solution was found for this cube state.");

      const verification = new Cube(cube);
      verification.move(solution);
      if (!verification.isSolved()) throw new Error("The solution did not pass its final check. Please try again.");
      self.postMessage({ ok: true, moves: solution.trim() });
    } else {
      self.postMessage({ ok: true, moves: "" });
    }
  } catch (error) {
    self.postMessage({ ok: false, error: error instanceof Error ? error.message : "Unable to solve this cube." });
  }
};
