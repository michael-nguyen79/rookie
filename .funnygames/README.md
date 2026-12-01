# Rookie static release adapter

Use Node 26 and the committed npm lockfile:

```sh
npm ci
node --test .funnygames/*.test.mjs
npm test
GAME_RELEASE_ID="${GITHUB_SHA}-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}" \
GAME_BASE_PATH="/releases/${GITHUB_SHA}-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}/" \
node .funnygames/build.mjs
```

Both variables are required: a lowercase full SHA, positive run ID and attempt,
and the exact paired release directory. Invalid input is rejected before the
compiler touches the previous artifact. The adapter typechecks and builds Vite
production source once with that directory as the asset base. Upload only `dist`
under the same immutable prefix; `index.html` is the entrypoint. Missing files
must return 404. No router fallback, runtime configuration, backend, service
worker, cross-origin isolation, CDN or external API is required.

The original MIT license and Geist font notice accompany the local bundled font
in `LICENSE.txt` and `notices/fonts.md`. Social artwork also points to the release.
The original credits and outbound project links remain user actions.

Saves retain the game's original origin-wide `rookie.*` localStorage keys and
schema. Keep the same game origin across releases; release paths never enter
save keys. Development, standalone production and GitHub Pages builds retain
their existing relative asset base.

The R2 workflow tests pull requests without production secrets. A main-branch
push packages and smoke-tests its single build, uploads an immutable artifact,
and passes that same artifact to the shared publisher. Re-running a workflow
uses a new attempt in the release ID. The shared tooling is pinned to a full
commit SHA in all three workflow references.

Click the `Oval` preset in `#picks`, select `[data-speed="0"]` (Max), and
wait for `#gen` to advance and `#race` to enable. Click `#race`, let its countdown
finish, and use the arrow keys; `.steer-right.down` follows right-key input.
`#race-quit` returns to training with the learned driver still available.

The shared smoke test runs this gameplay in the same sandbox used by the portal,
while rejecting missing assets and external or out-of-release runtime requests.

The inherited GitHub Pages deployment remains available through manual workflow dispatch. Automatic default-branch releases use the R2 workflow.
