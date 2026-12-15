# robbery.exe work in progress (2026-12-15, paused)

Branch `robbery-25d-models`. Not merged. The live site is unchanged.

## Done on this branch, not yet render-tested
- 2.5D models: people and players are stacked layers (shoes, legs, body, arms, head, hats); guns are held at shoulder height with an underside. Cars, vans, buses, limos, golf carts and karts are part models (wheels, body, glass cabin, roof, spoiler, siren). Tanks, mechs, bikes and helis are extruded solids. All of this is already applied in testing/index.html (source: wip/r25m.js, patch: wip/apply.py).
- Minimap toggle: a MINIMAP tile in MENU.EXE, saved in localStorage 'robNoMM'. The big map still opens.
- Changelog entry 183.
- Syntax check passes and every hook's names are in scope.

## Next
1. Fix the render harness (wip/r25mdl.js crashed on start), make before and after screenshots, check the models look right, then open the PR and merge into testing.
2. Editors revamp: wip/base-editor-wip.js has undo/redo, multi-select, box select, group drag, copy/paste, blueprints, snapping, layer toggles, collision view, ghost preview, base check and search. It is not wired in yet. Hooks still needed: bedMark/bedCommit, BEDG snapping, a bed() overlay, the toolbar HTML and ~20 new furniture items.
3. Move everything into in-game menus, phone included.
4. Start the standalone game and APK in damiencard243/robbery-exe.
5. Skip anything that needs the multiplayer server.
