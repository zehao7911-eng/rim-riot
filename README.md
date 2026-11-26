# RIM RIOT

One finger. Nine shots. Six courts. Swipe upward anywhere on the court to shoot. Start with a straight swipe about one fifth of the screen high. The dotted arc shows the shot before release; shorter/longer swipes adjust distance and sideways swipes adjust aim. Space is an accessible straight-shot alternative. Three consecutive buckets build a scoring streak. Each court has a visible bucket target and best-only star rewards. Every court is available in the Courts menu; later courts introduce new angles, moving rims and crosswind. Replays revisit six authored layouts, not infinite unique levels.

Open **index.html** or **standalone.html** directly, or serve this folder over HTTP. Both are complete bundled entries: no installation, network, image generation, external asset server, framework CDN or GameWave host is required. Touch and mouse use the same captured pointer gesture. There is no landscape blocker; larger screens show a portrait play area. Music is an original 144 BPM synthesized track and starts after a user gesture. Sound, stars, ball cosmetics and the exact in-flight/current-round checkpoint use only `rim-riot-v1` in this browser. Pause/home preserves the round; a completed round offers replay or the next court.

## Source and licenses

This game adapts the **actual gameplay source** of zheyas/Basketball Simulator; it is not a Roblox game export. See [SOURCE-PROVENANCE.md](SOURCE-PROVENANCE.md) for the pinned revision, reused functions and license scope. The unchanged upstream JS/HTML/CSS/build source is included under `upstream/`; the upstream README declares MIT, but no separate license file exists there. Its original images are not reused. Three.js r147 and its license are included. All new visuals are procedural 3D/canvas/SVG assets, with no AI-generated images.

## GameWave

The official public specification was reread on November 26, 2026 and identifies its latest update as November 24. Startup never depends on `window.neonlib`. Real committed shots start a round session; completion and leaving an active round end it once. Returning to a checkpoint starts a new session on its next real shot or resumed midair simulation. Pause and menus emit no fabricated rounds. Only the `rim-riot` v1 envelope is uploaded, containing this game's profile; exact active round state is local-only. Recognized cloud profile progress merges by best stars and reward unions while preserving local sound and ball choices. Failed/unknown cloud loads are not overwritten. Other games' localStorage is never enumerated, read or cleared.

On a supported host, the Locker explains optional cosmetics: a confirmed positive like unlocks Violet and a confirmed direct comment (including image-only content) unlocks Gold. Stars can also earn both normally. No host interaction is needed to play. Direct callback fields, registration code 0, string project ID, unlike rejection, duplicate guards and asynchronous unsubscribe are implemented. Unsupported prompts are hidden. Local reward flags are profile/browser scoped; this does not promise platform-wide server-verified exactly-once rewards.

## Build and verification

Run `python build.py` to rebuild both root entries and `../RIM-RIOT.zip`. Run `node core-tests.mjs`, `node sdk-tests.mjs` and `node aim-render-tests.mjs`. Tests cover real round physics, swept collisions, star progression, flight restore, held-aim marker geometry, release cleanup, no/partial/late SDK, registration failure/timeout, callback semantics, duplicate rewards, cloud rejection and cleanup. QA distinguishes these simulations and SDK mocks from actual public-browser play. Physical phones and the real GameWave App/host need separate validation and are not claimed tested.
