# Chess Piece Themes & Battle Animations Guide

This document describes all piece themes, board color palettes, and capture battle animations in **Family Chess**, along with step-by-step instructions for adding or amending themes.

---

## 1. Architecture Overview

| File | Responsibility |
| :--- | :--- |
| `src/themes.js` | Defines `BUILTIN_PIECE_THEMES`, `BOARD_THEMES`, `PIECE_KEYS`, `THEME_CHARACTERS`, `getPieceCharacter()`, `renderPieceMarkup()`, custom theme `localStorage` persistence (`chess_custom_piece_themes_v1`), and JSON template generation. |
| `src/battle.js` | Implements `playCaptureBattle()`, `resolveArenaType()`, and `MOVE_FX`, rendering theme-aware capture animations with character names, signature moves, and per-move effect colours (`--fx`). |
| `styles.css` | Contains `.battle-stage` arena styles, `--fx` overrides (`.gb-flash`, `.battle-wizarding.has-fx`), and `@keyframes` animations for each battle style. |
| `src/app.js` | Stores `settings.whitePieceTheme`, `settings.blackPieceTheme`, `settings.boardTheme`, and `settings.captureAnimation` (off by default). Uses `getPieceThemeForColor(color)` so White and Black can use different themes simultaneously. |
| `themes/*.json` | Standalone exportable JSON theme packs (`pokemon.json`, `harry-potter.json`, `medieval-humans.json`). |

### Piece Key Convention & SVG Guidelines
Every theme maps 12 piece keys (`PIECE_KEYS` in `src/themes.js`):
- **White**: `wp` (Pawn), `wn` (Knight), `wb` (Bishop), `wr` (Rook), `wq` (Queen), `wk` (King)
- **Black**: `bp` (Pawn), `bn` (Knight), `bb` (Bishop), `br` (Rook), `bq` (Queen), `bk` (King)

All built-in SVG pieces use `wrapSvg(body, '0 0 45 45')` so they scale crisply inside any square or battle sprite container.
- **No `<defs>` gradient IDs**: Many SVGs are rendered inline simultaneously on the board, so avoid IDs that would collide across pieces.
- **No duplicate SVG attributes**: Use the `st(color, width)` helper for stroke attributes, `outlinedStroke(d, color, width, outline)` for outlined limbs/tails, and `shinyEye(cx, cy, rx, ry, iris, pupil)` for character eyes.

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

### 5. Pokémon (`pokemon` / `themes/pokemon.json`)
Full character illustrations (`POKEMON_ART` + `pokemonPiece` in `src/themes.js`) standing on side-identifying ball plinths (`pokeBase(color)`).
- **Side Plinths**:
  - **White (Kanto Heroes)**: Classic red-and-white Poké Ball base.
  - **Black (Ghost / Dark / Legendary Rivals)**: Purple Master Ball base.
- **Characters & Signature Moves (`THEME_CHARACTERS.pokemon`)**:
  | Key | White Character | Move | Black Character | Move |
  | :--- | :--- | :--- | :--- | :--- |
  | `p` (Pawn) | **Pikachu** | Thunderbolt | **Gastly** | Lick |
  | `n` (Knight) | **Ponyta** | Flame Charge | **Umbreon** | Dark Pulse |
  | `b` (Bishop) | **Bulbasaur** | Vine Whip | **Haunter** | Shadow Punch |
  | `r` (Rook) | **Snorlax** | Body Slam | **Onix** | Rock Slide |
  | `q` (Queen) | **Mew** | Psychic | **Gengar** | Shadow Ball |
  | `k` (King) | **Charizard** | Flamethrower | **Mewtwo** | Psystrike |
- **Battle Arena**: `pokemon` (Game Boy LCD Battle).

### 6. Eevee (`eevee` / `themes/eevee.json`)
Eevee & Eeveelutions set (`EEVEE_PALETTE` + `eeveePiece` in `src/themes.js`) using lighter sunlit shades for White and darker moonlit shades for Black, paired with side-identifying ball plinths (`pokeBase(color)`).
- **Side Plinths & Shades**:
  - **White (Light Shades)**: Bright/pastel fur & fin palettes on a red-and-white Poké Ball plinth.
  - **Black (Dark Shades)**: Deeper/richer fur & fin palettes on a purple Master Ball plinth.
- **Characters & Signature Moves (`THEME_CHARACTERS.eevee`)**:
  | Key | Character | Signature Move | Visual Highlights |
  | :--- | :--- | :--- | :--- |
  | `p` (Pawn) | **Eevee** | Swift | Fluffy mane ruff, big fox ears, cream-tipped bushy tail |
  | `n` (Knight) | **Flareon** | Flare Blitz | Flame-shaped mane, forehead tuft, huge fluffy yellow/amber tail |
  | `b` (Bishop) | **Jolteon** | Thunderbolt | Spiky starburst neck collar, spiky tail tuft, jagged cheeks |
  | `r` (Rook) | **Vaporeon** | Hydro Pump | Three webbed head/ear fins, pleated neck frill, forked mermaid tail |
  | `q` (Queen) | **Espeon** | Psychic | Forehead ruby gem, tall pointed ears, forked twin-tip tail |
  | `k` (King) | **Umbreon** | Dark Pulse | Glowing gold forehead, ear, leg, and tail rings; crimson eyes |
- **Battle Arena**: `pokemon` (Game Boy LCD Battle).

### 7. Harry Potter (`wizarding` / `themes/harry-potter.json`)
Character portraits (`HARRY_POTTER_ART` + `wizardingPiece` in `src/themes.js`) with side-identifying house plinths (`hpBase(color)`) and curly-hair helper (`hairCurls`).
- **Side Plinths**:
  - **White (Order / Hogwarts)**: Scarlet plinth with gold rim.
  - **Black (Death Eaters / Dark Forces)**: Emerald plinth with silver rim (dark robes outlined in `#64748b` for contrast on dark squares).
- **Characters & Signature Moves (`THEME_CHARACTERS.wizarding`)**:
  | Key | White Character | Move | Black Character | Move |
  | :--- | :--- | :--- | :--- | :--- |
  | `p` (Pawn) | **Hedwig** (carrying letter) | Owl Post Swoop | **Dementor** | Dementor's Kiss |
  | `n` (Knight) | **Buckbeak** | Hippogriff Charge | **Thestral** | Shadow Gallop |
  | `b` (Bishop) | **Harry Potter** (scar, glasses, scarf) | Expelliarmus | **Severus Snape** | Sectumsempra |
  | `r` (Rook) | **Hagrid** (with pink umbrella) | Umbrella Hex | **The Basilisk** | Petrifying Gaze |
  | `q` (Queen) | **Hermione Granger** (with book & wand) | Petrificus Totalus | **Bellatrix Lestrange** | Confringo |
  | `k` (King) | **Albus Dumbledore** (starry hat & beard) | Expulso | **Lord Voldemort** (with Nagini) | Avada Kedavra |
- **Battle Arena**: `wizarding` (Wizard's Duel).

### 8. Medieval Humans (`medieval` / `themes/medieval-humans.json`)
Human character figures in medieval attire (`medievalPiece`, `MEDIEVAL_PALETTE`, `MEDIEVAL_SKIN` in `src/themes.js`). Skin tones vary by role (`MEDIEVAL_SKIN`) rather than by side, while armour, heraldry, and plinths clearly separate White and Black.
- **Colors & Plinths**:
  - **White (Ivory & Royal Blue/Gold Kingdom)**: Ivory plinth with gold rim (`#d97706`), white/silver armour, royal blue royal mantles, gold crosses/emblems.
  - **Black (Dark Stone & Crimson Kingdom)**: Dark stone plinth with crimson rim (`#dc2626`), charcoal/slate armour, deep crimson mantles and crosses.
- **Characters & Signature Moves (`THEME_CHARACTERS.medieval`)**:
  | Key | Piece | Signature Move | Visual |
  | :--- | :--- | :--- | :--- |
  | `p` | Foot Soldier | Spear Thrust | Kettle helmet, tabard with cross, upright spear |
  | `n` | Knight | Lance Charge | Visored great helm with plume, heater shield, lance |
  | `b` | Bishop | Crozier Smite | Cross-adorned mitre, vestments, golden crozier |
  | `r` | Castle Guard | Halberd Sweep | Coif/helmet, tower-emblem surcoat, halberd |
  | `q` | Queen | Royal Decree | Jeweled crown, veil, royal mantle, sceptre |
  | `k` | King | Sword of State | Crown, beard, ermine collar, globus cruciger (orb) |
- **Battle Arena**: `medieval` (Medieval Clash).

### 9. Super Mario (`mario` / `themes/mario.json`)
Mushroom Kingdom Heroes vs. Bowser's Koopa Troop (`MARIO_ART` + `marioPiece` in `src/themes.js`) standing on side-identifying plinths (`marioBase(color)`).
- **Side Plinths**:
  - **White (Mushroom Kingdom Heroes)**: Gold `?` Block plinth (`#facc15` with `#92400e` rim and coin-shine highlights).
  - **Black (Bowser's Koopa Troop)**: Dark Castle Stone & Lava plinth (`#1e293b` with `#ef4444` rim and orange ember highlights).
- **Characters & Signature Moves (`THEME_CHARACTERS.mario`)**:
  | Key | White Character | Move | Black Character | Move |
  | :--- | :--- | :--- | :--- | :--- |
  | `p` (Pawn) | **Toad** | Turnip Toss | **Goomba** | Headbonk |
  | `n` (Knight) | **Yoshi** | Flutter Jump | **Koopa Paratroopa** | Shell Spin |
  | `b` (Bishop) | **Luigi** | Green Missile | **Kamek** | Magic Blast |
  | `r` (Rook) | **Donkey Kong** | Barrel Slam | **Thwomp** | Stone Crush |
  | `q` (Queen) | **Princess Peach** | Royal Parasol | **Bowser Jr.** | Paint Splash |
  | `k` (King) | **Mario** | Fireball | **Bowser** | Fire Breath |
- **Battle Arena**: `mario` (Mushroom Kingdom Battle).

### 10. Christmas (`christmas` / `themes/christmas.json`)
Festive North Pole chess set (`CHRISTMAS_PALETTE` + `christmasPiece` in `src/themes.js`) pitting **Red Team** (White) against **Green Team** (Black) on side-identifying holiday plinths (`xmasBase(color)`).
- **Side Plinths & Palettes**:
  - **White (Festive Red Team)**: Crimson red plinth (`#dc2626`) with gold rim (`#facc15`), red suits/hats/scarves/harnesses, and a snow-flocked red-decorated Christmas Tree.
  - **Black (Festive Green Team)**: Deep evergreen plinth (`#15803d`) with frost-silver rim (`#e2e8f0`), evergreen suits/hats/scarves/harnesses, and a classic deep-pine Christmas Tree.
- **Characters & Signature Moves (`THEME_CHARACTERS.christmas`)**:
  | Key | Character | Signature Move | Visual Highlights |
  | :--- | :--- | :--- | :--- |
  | `p` (Pawn) | **Elf** | Candy Cane Whack | Pointed ears, curled-toe shoes with bells, floppy elf hat, striped candy cane |
  | `n` (Knight) | **Reindeer** | Antler Dash | Branching antlers with festive bow, jingle-bell harness & saddle, shiny nose |
  | `b` (Bishop) | **Snowman** | Snowball Barrage | Stacked snowballs, carrot nose, top hat with holly, wrapped winter scarf & mittens |
  | `r` (Rook) | **Christmas Tree** | Tinsel Storm | Layered pine tiers, festive pot with wrapped gifts, garlands, baubles, gold star |
  | `q` (Queen) | **Mrs. Claus** | Gingerbread Blitz | Silver hair bun with ribbon bow, round spectacles, aproned holiday gown, festive wreath |
  | `k` (King) | **Santa** | Sleigh Bells Slam | Fluffy white beard & moustache, fur-trimmed coat, gold-buckled belt, Santa hat, candy-cane staff |
- **Battle Arena**: `christmas` (Winter Wonderland Battle).

---

## 3. Capture Battle Animations (`src/battle.js` & `styles.css`)

When **Settings → Capture Battle Animation** (`settings.captureAnimation`) is enabled (default `false`), any capturing move triggers `playCaptureBattle()` in `src/battle.js` inside `#battleModal` (`#battleStage`).

### Mixed-Theme Resolution & Character Lookup
Because White and Black can use different themes:
1. `resolveArenaType(attackerThemeId, defenderThemeId)` selects the arena: attacker's special theme (`pokemon` / `eevee` → `pokemon`, `wizarding`, `medieval`, `mario`, `christmas`) first, then defender's special theme, otherwise `standard`.
2. `describePiece(themeId, piece)` calls `getPieceCharacter(themeId, piece.color, piece.type)` from `src/themes.js` to get `{ name, move }`, falling back to a generic title (e.g. `"White Queen"`) for non-character themes.
3. `MOVE_FX` in `src/battle.js` maps each signature move string to a hex colour and sets the `--fx` CSS custom property (plus `.has-fx` class) on `#battleStage`.

In all cases, the attacker sprite is rendered with `attackerThemeId` and the defender sprite with `defenderThemeId`. Each animation lasts **1900ms** and can be skipped immediately by tapping anywhere on `#battleModal`.

### Arena Styles

| Arena ID | CSS Class | Visuals & Keyframes |
| :--- | :--- | :--- |
| `pokemon` | `.battle-pokemon` | Classic Game Boy DMG green LCD (`#9bbc0f` background, `#306230` border, scanlines, monospace HUD) showing uppercase character names. Attacker lunges (`gbLunge`), a move-type coloured screen flash plays (`.gb-flash` / `gbFlash` using `--fx`), defender HP drops to 0% (`gbHpDrop`), defender flashes (`gbHit`) and faints (`gbFaint`), with dialog: `"[CHARACTER] used [MOVE]! Foe [DEFENDER] fainted!"`. |
| `wizarding` | `.battle-wizarding` | Dark starry dueling hall (`#2e1065` → `#090617`). Attacker casts (`wizCast`), firing a glowing spell beam (`wizBeam`) coloured by `--fx` (e.g. green for *Avada Kedavra*, red for *Expelliarmus*, blue for *Petrificus Totalus*; defaults to `.beam-gryffindor` / `.beam-slytherin`) into a matching burst (`wizBurst`) that blasts the defender away (`wizBlast`). Caption: `✨ [Attacker]: “[Spell]!” [Defender] is defeated!`. |
| `medieval` | `.battle-medieval` | Torchlit stone/amber arena (`#292524` → `#451a03`). Attacker charges across (`medCharge`), triggers a golden sword-slash arc (`medSlash`), and the defender topples (`medFall`). Caption: `⚔️ [Attacker] — [Move]! [Defender] falls!`. |
| `mario` | `.battle-mario` | Mushroom Kingdom sky-blue stage with clouds and grass-topped brick ground. Attacker leaps across (`marioJump`), triggers a move-coloured starburst (`.mario-burst` using `--fx`), and the defender squashes and gets bopped off-screen (`marioBop`). Caption: `⭐ [Attacker] — [Move]! [Defender] is KO’d!`. |
| `christmas` | `.battle-christmas` | Starry North Pole night sky (`#0b192c` → `#3b6998`) with crimson-and-gold border, drifting snowflakes (`xmasSnow`), and snowy ground bank. Attacker dashes across (`xmasDash`), triggers a move-coloured starlight burst (`.xmas-burst` using `--fx`), and the defender tumbles away (`xmasTumble`). Caption: `🎄 [Attacker] — [Move]! [Defender] is snowed under!`. |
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
   - Wrap every piece with `wrapSvg(...)` (`viewBox="0 0 45 45"`). Avoid `<defs>` IDs and duplicate attributes; reuse `st()`, `outlinedStroke()`, and `shinyEye()` where helpful.
   - Give White and Black unmistakable side markers (e.g. distinct plinths or palettes) and strong contrast on both light and dark squares.
2. **Register it** in `BUILTIN_PIECE_THEMES` in `src/themes.js`:
   ```js
   myTheme: {
     id: 'myTheme',
     name: 'My Theme Name',
     builtin: true,
     getSvg: myNewPiece,
   },
   ```
3. *(Optional)* **Add character names & signature moves**:
   - Add an entry under `THEME_CHARACTERS.myTheme` in `src/themes.js` mapping `w` and `b` → `p|n|b|r|q|k` → `[displayName, moveName]`.
   - Add each `moveName` to `MOVE_FX` in `src/battle.js` to give it a custom `--fx` colour.
4. *(Optional)* **Add a custom Capture Battle Arena**:
   - In `src/battle.js`, add `'myTheme'` to the `special` Set in `resolveArenaType()`.
   - Add an `else if (arena === 'myTheme')` branch in `playCaptureBattle()` setting `stageEl.className = 'battle-stage battle-mytheme'` and rendering the HTML markup.
   - Add `.battle-mytheme` and its `@keyframes` animations to `styles.css`.
5. *(Optional)* **Export a standalone JSON pack** in `themes/my-theme.json` with `{ "name": "...", "pieces": { "wp": "<svg...", ... } }`.

### Amending an Existing Theme or Animation
- **Piece visuals**: Edit `POKEMON_ART`, `HARRY_POTTER_ART`, or `medievalPiece` (or the classic/modern/playful/highContrast functions) in `src/themes.js`. If a standalone JSON exists in `themes/`, regenerate it so it stays in sync:
  ```bash
  node --input-type=module -e "import fs from 'node:fs'; import {BUILTIN_PIECE_THEMES,PIECE_KEYS} from './src/themes.js'; const m={pokemon:'pokemon.json',wizarding:'harry-potter.json',medieval:'medieval-humans.json'}; for(const [id,f] of Object.entries(m)){const t=BUILTIN_PIECE_THEMES[id];const p={};for(const k of PIECE_KEYS)p[k]=t.getSvg(k[0],k[1]);fs.writeFileSync('themes/'+f,JSON.stringify({name:t.name,pieces:p},null,2));}"
  ```
- **Character names / moves**: Edit `THEME_CHARACTERS` in `src/themes.js` and `MOVE_FX` in `src/battle.js`.
- **Battle animation**: Edit the HTML template in `src/battle.js` and its CSS classes/keyframes in `styles.css`.

### Verification After Edits
Run syntax checks and unit tests from the project root:
```bash
node --check src/themes.js && node --check src/battle.js && node --check src/app.js
node --test tests/chess.test.js
```
