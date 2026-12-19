# Family Chess (PWA)

A mobile-first, offline-capable Chess Progressive Web App (PWA) designed for local two-player games on Android phones.

## Features

- **Installable Android PWA**: Includes `manifest.webmanifest`, `192x192` & `512x512` icons, and a Service Worker (`sw.js`) for full offline play.
- **Strict Chess Rules**: Enforces all standard FIDE rules (legal piece movement, pins, check/checkmate, stalemate, castling, en passant, pawn promotion, 50-move rule, threefold repetition, and insufficient material). Illegal moves are rejected.
- **Legal Move Hints**: Toggleable **Show Legal Moves** setting highlights unoccupied valid destination squares with a dot and valid captures with a ring.
- **Custom Piece & Board Themes**:
  - 4 built-in SVG piece themes: **Classic Staunton**, **Modern Minimal**, **Playful Toy**, and **High Contrast**.
  - 4 board palettes: **Tournament Green**, **Classic Wood**, **Ocean Blue**, and **Midnight Slate**.
  - **Load Custom Pieces**: Import a `.json` piece pack or upload individual `.svg` / `.png` images for each piece directly in Settings.
- **Pass-and-Play Helpers**: Undo move, Flip Board, Auto-Flip on turn toggle, sound effects toggle, and automatic `localStorage` game persistence.

## Custom Piece Theme JSON Format

In **Settings → Load Custom Pieces**, you can download a sample JSON template or import your own `.json` file structured like:

```json
{
  "name": "My Custom Theme",
  "pieces": {
    "wp": "<svg ...>...</svg>",
    "wn": "data:image/png;base64,...",
    "wb": "...",
    "wr": "...",
    "wq": "...",
    "wk": "...",
    "bp": "...",
    "bn": "...",
    "bb": "...",
    "br": "...",
    "bq": "...",
    "bk": "..."
  }
}
```

Keys follow `<color><piece>` (`w`/`b` + `p`, `n`, `b`, `r`, `q`, `k`). Values can be inline `<svg>...</svg>` strings or image URLs / `data:` URIs.

## Local Development & Testing

No build step is required.

```bash
# Run the chess rules test suite (Node.js 18+)
node --test tests/chess.test.js

# Serve locally
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Publishing to GitHub Pages

This repository includes `.nojekyll` and `.github/workflows/pages.yml` so you can publish directly to GitHub Pages:

1. Create a new repository on GitHub (e.g. `family-chess`).
2. Initialize git and push your code to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Family Chess PWA"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. Once the **Deploy to GitHub Pages** workflow finishes (usually ~30 seconds), your app will be live at:
   `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`

## Installing on an Android Phone

1. Open your published GitHub Pages URL in **Chrome** on Android.
2. Tap the **Install** button in the top bar (or open Chrome's **⋮ Menu → Add to Home screen / Install app**).
3. Launch **Family Chess** from your home screen — it will run full-screen and work offline.
