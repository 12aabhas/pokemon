# PokéVault asset sources

PokéVault is a fan-made interactive demo and is not affiliated with The Pokémon Company.

- **Base Set card fronts:** 600 × 825 scans from the Pokémon TCG API image CDN: `https://images.pokemontcg.io/base1/{collector-number}_hires.png`. Local files are in `public/cards/base1/`.
- **Base Set thumbnails:** 240 × 330 images from `https://images.pokemontcg.io/base1/{collector-number}.png`. Local files are in `public/cards/thumbs/base1/`.
- **Card metadata:** Base Set metadata is stored in `src/base-set.json`. The current gallery uses the original 23-card featured selection; the compact project includes local artwork only for those 23 cards.
- **Card back:** 660 × 921 image from the official Pokémon TCG site: `https://tcg.pokemon.com/assets/img/global/tcg-card-back-2x.jpg`, stored as `public/cards/card-back.jpg`.
- **Demo pack recipe:** Five cards per pack: 3 Common, 1 Uncommon, and 1 Rare slot. When available, the rare slot uses a Holo Rare 70% of the time. This is the demo's earlier pack mechanic, not a historical pack-odds claim.

Local image assets keep the preview independent of external image hosts. Pokémon names, card scans, logos, and related artwork remain the property of their respective rights holders.
