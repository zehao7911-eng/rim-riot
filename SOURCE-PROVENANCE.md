# Actual source reuse

Upstream: [zheyas/basketball_simulator](https://github.com/zheyas/basketball_simulator), develop revision `5aad49a2537dc289c964961f53b667678b56547c`, retrieved November 26, 2026. The original README explicitly declares **MIT License © 2025**. There was no separate LICENSE file at this revision. That declaration is preserved verbatim in `upstream/README.md`; `upstream/NOTICE.txt` records this limitation and the MIT permission terms. Original code files are retained unmodified. The original third-party image files are neither copied nor used.

`core.mjs` is the runtime adaptation of the upstream full playable game's `index.js`:

- `calculateInitialVelocity` adapts the target-direction, horizontal-distance, flight-time decomposition and maximum speed cap (upstream lines 362–399). Vertical launch is corrected to hit the chosen target at its intended time.
- `checkBackboardCollision` adapts the board bounds, one-hit guard and velocity reflection factors (401–428). The front face now uses a swept intersection so the ball cannot tunnel through it.
- `checkBasketScore` adapts the descending plane crossing, inner radius, velocity check and one-score guard (432–464). The clock cooldown is replaced by a per-ball flag and interpolated plane crossing.
- `advance` adapts gravity integration and floor restitution/friction from the original animation loop, with bounded substeps and explicit round transitions instead of uncancelled reset timers.

These functions **run on every actual shot**, including browser play and the tests. The upstream source is not merely included as an unused sample. Three.js r147 is bundled under its own MIT license. The renderer, connected character model and animation, court designs, six-round progression, interface and synthesized soundtrack are newly authored for this adaptation. No Roblox export is involved.

# Reference observations

On Rezona's public game gallery, Hit'em – Batting Center was entered and two swings produced misses. That mechanic was excluded because Midnight at Bat had already been delivered. RIP the net was opened and found to be a two-dimensional cloth toy, not basketball. Fossil Wash was started and a short spray was attempted with no restoration progress; it was excluded as too close to previous cleaning games. La Pulga's briefing was completed and its first 3D scene entered; movement and strike inputs were attempted, not a completed mission. It informed the sports-character/cinematic presentation only. **Rim Riot is not a port of La Pulga or a claim to copy unseen Rezona basketball code. Its actual gameplay-source foundation is the MIT project above.**

# Skills applied

`open-source-game-reference`: verify repository entry, source and license, preserve upstream notices, record actual reused modules.

`game-development`, `3d-games`, `web-games`, `mobile-games`: state separation, substepped physics, parented character joints, scene material batching, instanced skyline, capped pixel ratio, pointer capture/cancellation, safe areas and independent single-file startup.

`game-design`, `game-art`: immediate visible target, short rounds, six progressive court configurations, best-only stars, consistent sports identity, visible shot arc, net recoil, punchy feedback and earned cosmetics.
