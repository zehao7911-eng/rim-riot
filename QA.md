# Verification record — November 26, 2026

## Aim-preview regression fix

The user reported a large white tube blocking the court while holding aim. `CourtView.render` replaced each unit sphere's original 0.055 world-unit scale with a dimensionless 0.58–1.10 multiplier. The update now multiplies that pulse factor by the base radius, producing 0.0319–0.0605 world-unit markers. Preview visibility also explicitly requires active play and a ready shot. The save key, progress, controls, character, physics and SDK adapter are unchanged.

`node aim-render-tests.mjs` executes the real render-update method with real Three.js transforms and a GPU-free render sink. It holds/drags aim for 240 frames and checks actual world radii, separated markers, release/non-play/flight cleanup and scale isolation. This is a renderer regression test, not a physical-phone or real-host test. Browser and public fix checks are recorded in the workspace delivery evidence.

## Automated

55 game-specific physics/progression checks passed: complete nine-shot rounds on all six courts, achievable targets, actual changes in required aim on later angles, terminal guards, exactly one score per crossing, descending-only scoring, board reflection, in-flight checkpoint restoration, best-only star rewards and frame-step invariance.

26 SDK adapter mocks passed: absent/partial/late host, thrown/rejected APIs, asynchronous registration results and timeouts, unsubscribe after disposal, direct callback fields, string IDs, unlike rejection, image-only direct comments, duplicate reward guards, recognized profile merge, foreign-cloud preservation, save failures and nonoverlapping delayed writes.

## Native browser interactions

Local ordinary browser: real pointer swipes scored; a full first court completed 9/9, 1,800 points, three stars. Returning from a saved one-bucket round continued correctly. Ice unlocked at three stars; selecting it and reloading preserved the selection. Final-course adjusted diagonal pointer shot scored against a moving rim after the final aim changes. No captured JS warnings or errors during these checks.

Actual game inside a **local mock SDK host**: normal start/menu produced no gameStart. First committed swipe produced one start. Pause/resume did not add lifecycle calls. Going home ended the session once; resuming and committing the next shot started a new session. Final 8/9 round produced the matching second end and saved this game's profile only. Repeated positive likes and repeated image-only comments granted one Violet and one Gold reward: two reward saves, no false lifecycle events. An unlike granted nothing. Optional cosmetics became genuinely selectable in the Locker.

Layouts inspected at 390×844, 320×568 and 844×390. The small-screen result actions stayed within bounds; landscape kept a centered playable canvas without an orientation blocker or document overflow. These are desktop viewport tests, **not physical-device tests**.

## Package and delivery gates

Both compiled entries are byte-identical. All runtime rendering, UI, sounds and Three.js are embedded; static inspection finds no external script, stylesheet or image dependency in either root game entry. ZIP integrity and exact entry/file comparisons are performed by build.py. The unchanged upstream source and license declaration are bundled, with original image assets omitted.

Direct file-URL browser testing was blocked by the browser's protocol policy, so no offline file-start playtest is claimed. Packaged single-file startup is covered by static bundling checks and HTTP browser play. No attempt was made to bypass the file-URL restriction.

The official GameWave specification was checked in its public browser document, last modified November 24. **Real GameWave App import, actual platform interaction callbacks, and physical phones remain untested.** The hosted browser fixture above is explicitly a mock.

Public deployed entry / immutable archive byte verification is recorded separately in the workspace delivery evidence after publication; it is not implied by these local tests.
