# Chess Piece Themes & Battle Animations Guide

This document describes all piece themes, board color palettes, and capture battle animations in **Family Chess**, along with step-by-step instructions for adding or amending themes.

---

## 1. Architecture Overview

| File | Responsibility |
| :--- | :--- |
| `src/themes.js` | Defines `BUILTIN_PIECE_THEMES`, `BOARD_THEMES`, `PIECE_KEYS`, `renderPieceMarkup()`, custom theme `localStorage` persistence (`chess_custom_piece_themes_v1`), and JSON template generation. |
| `src/battle.js` | Implements `playCaptureBattle()` and `resolveArenaType()`, rendering theme-aware capture animations using the actual attacker and defender piece markup. |
| `styles.css` | Contains `.battle-stage` arena styles and `@keyframes` animations for each battle style. |
| `src/app.js` | Stores `settings.whitePieceTheme`, `settings.blackPieceTheme`, `settings.boardTheme`, and `settings.captureAnimation` (off by default). Uses `getPieceThemeForColor(color)` so White and Black can use different themes simultaneously. |
| `themes/*.json` | Standalone exportable JSON theme packs (`pokemon.json`, `harry-potter.json`, `medieval-humans.json`). |

### Piece Key Convention
Every theme maps 12 piece keys (`PIECE_KEYS` in `src/themes.js`):
- **White**: `wp` (Pawn), `wn` (Knight), `wb` (Bishop), `wr` (Rook), `wq` (Queen), `wk` (King)
- **Black**: `bp` (Pawn), `bn` (Knight), `bb` (Bishop), `br` (Rook), `bq` (Queen), `bk` (King)

All built-in SVG pieces use `wrapSvg(body, '0 0 45 45')` so they scale crisply inside any square or battle sprite container.

---

## 2. Built-In Piece Themes

### 1. Classic Staunton (`classic`)
Traditional Staunton chess silhouettes (`classicPiece` in `src/themes.js`).
- **Colors**: White `#ffffff` fill / `#1e2024` stroke; Black `#26282c` fill / `#111214` stroke / `#e5e7eb` inner details.
- **Pieces**: Standard Staunton Pawn, Rook (crenellated tower), Knight (horse head), Bishop (mitre with cross), Queen (5-point coronet), King (cross-topped crown).
- **Battle Arena**: `standard`.

### 2. Modern Minimal (`modern`)
Clean geometric silhouettes (`modernPiece` in `src/themes.js`) optimized for small mobile screens.
- **Colors**: White `#f8fafc` fill / `#0f172a` stroke / `#334155` accent; Black `#1e293b` fill / `#020617` stroke / `#cbd5e1` accent.
- **Pieces**: Circle-on-arch Pawn, notched geometric Rook, angular Knight profile, pointed Bishop with plus-emblem, sharp-pointed Queen crown, cross-topped trapezoid King.
- **Battle Arena**: `standard`.

### 3. Playful Toy (`playful`)
Chunky, rounded kid-friendly silhouettes (`playfulPiece` in `src/themes.js`).
- **Colors**: White `#fffbeb` fill / `#92400e` stroke / `#f59e0b` accent base; Black `#312e81` fill / `#1e1b4b` stroke / `#818cf8` accent base.
- **Pieces**: Rounded Pawn, squat Rook, friendly horse Knight, orb-topped Bishop, tri-ball Queen crown, chunky cross-crest King.
- **Battle Arena**: `standard`.

### 4. High Contrast (`highContrast`)
Modified Classic Staunton (`highContrastPiece` in `src/themes.js`) with thickened outlines (`stroke-width="2.4"` for White, `2.1` with `#f8fafc` white halo stroke on `#000000` fill for Black) for bright outdoor visibility.
- **Battle Arena**: `standard`.

### 5. Pokémon Style (`pokemon` / `themes/pokemon.json`)
Retro monster-battler inspired pieces (`pokemonPiece` in `src/themes.js`).
- **Colors**:
  - **White (Electric/Fire)**: `#facc15` main, `#ef4444` accent, `#713f12` stroke, `#fef08a` base.
  - **Black (Shadow/Psychic)**: `#4c1d95` main, `#a855f7` accent, `#0f0720` stroke, `#2e1065` base, `#f43f5e` eyes.
- **Pieces**:
  - `wp` / `bp`: Pokéball / Shadow Orb buddy with center button.
  - `wn` / `bn`: Electric Fox / Shadow Hound with pointed ears and cheek/shoulder mark.
  - `wb` / `bb`: Mystic Psychic / Ghost creature with forehead gem.
  - `wr` / `br`: Armored Rock / Bastion Guardian with visor eyes.
  - `wq` / `bq`: Crowned Star Champion with 5-point star emblem.
  - `wk` / `bk`: Crowned Mascot / Shadow Legend with lightning bolt crest.
- **Battle Arena**: `pokemon` (Game Boy LCD Battle).

### 6. Wizarding World (`wizarding` / `themes/harry-potter.json`)
Wizard-school inspired pieces (`wizardingPiece` in `src/themes.js`).
- **Colors**:
  - **White (Gryffindor)**: `#991b1b` crimson robes, `#fbbf24` gold trim, `#fde68a` skin, `#78350f` hat.
  - **Black (Slytherin)**: `#064e3b` emerald robes, `#34d399` trim, `#cbd5e1` skin, `#1e293b` hat.
- **Pieces**:
  - `wp` / `bp`: Wizard Student with house scarf, round glasses, and forehead scar/mark.
  - `wn` / `bn`: Broomstick Seeker chasing a winged Snitch.
  - `wb` / `bb`: Pointed Sorting/Wizard Hat with house band.
  - `wr` / `br`: Castle Turret with pointed roof and arched window.
  - `wq` / `bq`: Witch in flowing robes with tiara and glowing wand.
  - `wk` / `bk`: Bearded Arch-Wizard (White) / Dark Lord (Black) with pointed hat/crest and wand.
- **Battle Arena**: `wizarding` (Wizard's Duel).

### 7. Medieval Humans (`medieval` / `themes/medieval-humans.json`)
Human character busts and figures in medieval attire (`medievalPiece` in `src/themes.js`).
- **Colors**:
  - **White (Ivory/Gold Kingdom)**: `#e2e8f0` tunic, `#f8fafc` armor, `#d97706` gold/amber trim, `#fde68a` skin.
  - **Black (Charcoal/Crimson Kingdom)**: `#334155` tunic, `#1e293b` armor, `#ef4444` crimson trim, `#d6b48c` skin.
- **Pieces**:
  - `wp` / `bp`: Medieval Peasant / Foot Soldier in tunic and cap.
  - `wn` / `bn`: Armored Knight in visored helm with plumed crest.
  - `wb` / `bb`: Medieval Cleric / Bishop in vestments and cross-adorned mitre.
  - `wr` / `br`: Castle Guard / Warden in chainmail coif with heater shield.
  - `wq` / `bq`: Medieval Queen in royal gown and jeweled coronet.
  - `wk` / `bk`: Medieval King in ermine-trimmed cloak, beard, and crown.
- **Battle Arena**: `medieval` (Medieval Clash).

---

## 3. Capture Battle Animations (`src/battle.js` & `styles.css`)

When **Settings → Capture Battle Animation** (`settings.captureAnimation`) is enabled (default `false`), any capturing move triggers `playCaptureBattle()` in `src/battle.js` inside `#battleModal` (`#battleStage`).

### Mixed-Theme Resolution
Because White and Black can use different themes, `resolveArenaType(attackerThemeId, defenderThemeId)` in `src/battle.js` selects the arena as follows:
1. If `attackerThemeId` is `'pokemon'`, `'wizarding'`, or `'medieval'`, use that arena.
2. Otherwise, if `defenderThemeId` is one of those three special themes, use the defender's arena.
3. Otherwise, use `'standard'`.

In all cases, the attacker sprite is rendered with `attackerThemeId` and the defender sprite with `defenderThemeId`. Each animation lasts **1650ms** and can be skipped immediately by tapping anywhere on `#battleModal`.

### Arena Styles

| Arena ID | CSS Class | Visuals & Keyframes |
| :--- | :--- | :--- |
| `pokemon` | `.battle-pokemon` | Classic Game Boy DMG green LCD (`#9bbc0f` background, `#306230` border, scanline gradient, monospace HUD). Defender HP bar drops to 0% (`gbHpDrop`), attacker lunges (`gbLunge`), defender flashes (`gbHit`) and drops off-screen (`gbFaint`), with dialog: `"[ATTACKER] used TAKEDOWN! It's super effective!"`. |
| `wizarding` | `.battle-wizarding` | Dark starry dueling hall (`#2e1065` → `#090617`). Attacker lunges to cast (`wizCast`), firing a glowing spell beam (`wizBeam`: `.beam-gryffindor` scarlet/gold for White, `.beam-slytherin` emerald for Black) into a spark burst (`wizBurst`) that blasts the defender away (`wizBlast`). |
| `medieval` | `.battle-medieval` | Torchlit stone/amber arena (`#292524` → `#451a03`). Attacker charges across (`medCharge`), triggers a golden sword-slash arc (`medSlash`), and the defender topples (`medFall`). |
| `standard` | `.battle-standard` | Dark slate arena matching the app UI. Attacker dashes (`medCharge`), triggers an accent impact ring (`std-impact` / `wizBurst`), and the defender topples (`medFall`). |

---

## 4. Board Color Themes (`BOARD_THEMES` in `src/themes.js`)

| ID | Name | Light Square | Dark Square |
| :--- | :--- | :--- | :--- |
| `tournament` | Tournament Green | `#eeeed2` | `#769656` |
| `wood` | Classic Wood | `#f0d9b5` | `#b58863` |
| `ocean` | Ocean Blue | `#e8eef5` | `#5b82a6` |
| `slate` | Midnight Slate | `#d5dbe3` | `#526071` |

---

## 5. How to Add or Amend a Theme

### Adding a New Built-In Piece Theme
1. **Create the SVG generator** in `src/themes.js`:
   - Write `function myNewPiece(color, type)` handling `type` in `'p' | 'n' | 'b' | 'r' | 'q' | 'k'` for both `color === 'w'` and `color === 'b'`.
   - Wrap every piece with `wrapSvg(...)` (`viewBox="0 0 45 45"`).
   - Ensure strong contrast between White and Black pieces on both light and dark board squares.
2. **Register it** in `BUILTIN_PIECE_THEMES` in `src/themes.js`:
   ```js
   myTheme: {
     id: 'myTheme',
     name: 'My Theme Name',
     builtin: true,
     getSvg: myNewPiece,
   },
   ```
3. *(Optional)* **Add a custom Capture Battle Arena**:
   - In `src/battle.js`, add `'myTheme'` to the `special` Set in `resolveArenaType()`.
   - Add an `else if (arena === 'myTheme')` branch in `playCaptureBattle()` setting `stageEl.className = 'battle-stage battle-mytheme'` and rendering the HTML markup.
   - Add `.battle-mytheme` and its `@keyframes` animations to `styles.css`.
4. *(Optional)* **Export a standalone JSON pack** in `themes/my-theme.json` with `{ "name": "...", "pieces": { "wp": "<svg...", ... } }`.

### Amending an Existing Theme or Animation
- **Piece visuals**: Edit the corresponding `switch (type)` case in `src/themes.js` (e.g. `pokemonPiece`, `wizardingPiece`, `medievalPiece`). If a standalone JSON exists in `themes/`, regenerate it so it stays in sync.
- **Battle animation**: Edit the HTML template in `src/battle.js` and its CSS classes/keyframes in `styles.css`.

### Verification After Edits
Run syntax checks and unit tests from the project root:
```bash
node --check src/themes.js && node --check src/battle.js && node --check src/app.js
node --test tests/chess.test.js
```
