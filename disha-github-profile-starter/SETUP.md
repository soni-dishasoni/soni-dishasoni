# Disha Soni — GitHub profile starter

This folder contains:
- `README.md` — profile README for `soni-dishasoni/soni-dishasoni`
- `.github/workflows/snake.yml` — daily contribution-snake workflow
- `chess/` — a responsive browser chess game for GitHub Pages

## 1. Publish the profile README

1. Sign in to GitHub as `soni-dishasoni`.
2. Create a **public** repository named exactly `soni-dishasoni`.
3. Upload the contents of this folder to the repository root (not the outer folder).
4. Commit the files. The README appears on your profile automatically.

## 2. Enable the contribution snake

In the repository, open **Settings → Actions → General → Workflow permissions** and enable **Read and write permissions**. Save.
Then open **Actions → Generate contribution snake → Run workflow**.
The workflow publishes `github-snake.svg` to the `output` branch. The README image may take a minute to appear after the workflow succeeds.

## 3. Publish the chess game

Open **Settings → Pages**:
1. Choose **Deploy from a branch**.
2. Select branch `main` and folder `/(root)`.
3. Save and wait for the Pages deployment.

The game URL is:
`https://soni-dishasoni.github.io/soni-dishasoni/chess/`

The game imports chess.js from esm.sh, so visitors need an internet connection. Its computer opponent is deliberately a simple random-legal-move opponent (with a slight capture preference), not Stockfish. Local two-player mode is also included.

## 4. Personalize before publishing

- Check that the LinkedIn URL in `README.md` is correct.
- Edit the skills and technology badges so they represent tools you have actually used.
- Add project cards only when you have real repositories to feature.
- You can add your banner and portrait later under `assets/` and insert their image tags into the README.

## Notes

GitHub README Markdown does not support arbitrary JavaScript, so the chess game is hosted as a separate GitHub Pages website and linked from the README.
