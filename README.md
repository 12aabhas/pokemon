# PokéVault

A fan-made Pokémon Base Set card gallery and 3D pack-opening demo.

## Run locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Publish on GitHub Pages

1. Upload the project files to a GitHub repository (the supplied compact ZIP is ready to extract and commit).
2. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Push the files to the `main` or `master` branch. The included `.github/workflows/deploy-pages.yml` installs dependencies, builds, and deploys the site automatically. You can also start it from **Actions → Deploy PokéVault to GitHub Pages → Run workflow**.
4. Once the workflow completes, use the URL shown in **Settings → Pages**.

The Vite config automatically builds repository sites at `https://<owner>.github.io/<repository>/` using the repository name supplied by GitHub Actions. It also handles user/organization sites (`<owner>.github.io`) at `/`. Local development and `npm run build` outside Actions use `/`.

## Included in this project

- The gallery-first app source (`index.html`, `src/`, and `vite.config.js`).
- The original 23-card featured collection and five-card booster flow.
- Base Set metadata in `src/base-set.json`.
- Local artwork for the 23 featured cards: high-resolution scans in `public/cards/base1/`, thumbnails in `public/cards/thumbs/base1/`, and the card back in `public/cards/card-back.jpg`. The compact upload bundle intentionally omits images for unfeatured Base Set cards.
- `ASSET_SOURCES.md` with asset sources and credits.

The app uses Three.js for interactive card rendering. Dependencies are recorded in `package.json` and `package-lock.json`; `node_modules/` is intentionally not included in the archive.
