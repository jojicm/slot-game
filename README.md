# Slot Game

A simple 5×3, 10-line slot built with **Cocos Creator 3.8.8** and **TypeScript**.
Reel and win animations are driven by **GSAP**. The codebase follows an **MVC**
architecture with a clear separation between game math (Model), presentation
(View), and flow control (Controller).

The game implements the provided design document: 5 reels, 3 rows, 10 paylines,
high/low symbols plus a Wild that substitutes for every other symbol. Wins are
evaluated left-to-right with a minimum of three matching symbols.

## Running the game

1. Open **Cocos Creator 3.8.8** and load this project folder.
2. Open the main scene in `assets/scenes/`.
3. Press **Play** in the editor (preview runs in the browser).
4. Click **SPIN** to spin the reels. Winning lines pulse and the win amount
   counts up in the win field.

No backend is required — spin outcomes are generated locally.

## Architecture (MVC)

The project is organised so that game rules never depend on the engine, the
views only display what they are told, and a single controller wires the two
together.

### Model — `assets/scripts/models/`
Pure TypeScript, **no Cocos imports**, fully unit-testable in plain Node.

- **`GameConfig.ts`** — single source of truth for the game math: symbol
  definitions, the paytable, and the 10 paylines, transcribed from the design
  document.
- **`WinEvaluator.ts`** — stateless evaluation of all paylines against a spin
  result. Handles Wild substitution, and pays each line as whichever is higher:
  a pure Wild run or the first non-Wild symbol with Wilds substituting.
- **`SpinResultGenerator.ts`** — generates a spin outcome locally using weighted
  reel strips. The RNG is injectable, which keeps generation deterministic in
  tests.

### View — `assets/scripts/views/`
Cocos components. "Dumb" display layer — they render and animate, but make no
game decisions.

- **`SymbolView.ts`** — one symbol cell; shows a symbol and plays the win pulse.
- **`Reel.ts`** — one reel column; owns its symbol strip, recycles symbols
  during the spin, and animates the spin (anticipation → spin core → bounce
  landing).
- **`ReelGrid.ts`** — builds the 5×3 grid from the symbol prefab and orchestrates
  the staggered left-to-right spin across all reels. Carries a `Mask` so buffer
  symbols stay hidden.
- **`UIView.ts`** — the UI required by the spec: the Spin button and the Win
  field, including the win count-up. Exposes a single callback to the controller
  and never talks to the model directly.

### Controller — `assets/scripts/controllers/`
- **`GameController.ts`** — the only place Model and View meet. Owns the game
  flow as an explicit state machine:

  ```
  Idle → Spinning → Presenting → Idle
  ```

  On spin it asks the Model for an outcome, tells the View to present it, then
  highlights winning positions and counts up the total.


## Project structure

```
assets/
  scenes/                 main scene
  scripts/
    models/               GameConfig, WinEvaluator, SpinResultGenerator
    views/                SymbolView, Reel, ReelGrid, UIView
    controllers/          GameController
  prefabs/                Symbol prefab
  textures/               symbols, background, button, panel, dividers
  libs/                   gsap.min.js
tests/                    model unit tests
```


## Animation

Animations use **GSAP**, loaded as a Cocos **plugin script**
(`assets/libs/gsap.min.js`) rather than an npm import. Cocos Creator's
editor-time module loader does not handle GSAP's package entry point, so the
plugin approach is the reliable way to make `gsap` available globally.

GSAP tweens a plain proxy object and the value is applied to the node on each
update — GSAP animates JavaScript properties, not Cocos nodes directly.


## Tests

The Model layer is engine-free, so it can be type-checked and tested without
Cocos. The unit tests cover the win evaluation (Wild substitution, the
Wild-vs-substitute payout choice, left-to-right rule, winning positions) and the
spin generator.

```bash
npx tsc --ignoreConfig --strict --module commonjs --target es2019 --outDir .test-build assets/scripts/models/*.ts tests/Model.test.ts
node .test-build/tests/Model.test.js
```

## Assets

- **Symbols** — "Slots Symbols Asset Pack" by **Ville Seppänen**
  (https://www.villeseppanen.com), licensed under
  **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/).
- **Background, button, panel and reel dividers** — original, generated programmatically for this project.


## Notes

- Targets Cocos Creator **3.8.8** with TypeScript.
- The game implements the base game only, as specified (Spin button + Win field).
- Spin outcomes are generated client-side; there is no server component.