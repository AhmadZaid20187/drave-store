# Progress

## Done

- Step 1: Next.js app (drave-store) via create-next-app@16.5.0, core deps, env files, FEATURES.md design section
- Step 2: design foundation (tokens, fonts, grain, marquee, Reveal, folder structure)

## Now

- Step 3: MongoDB connection (db.js) and data models (products, orders, users/roles)

## Next

- Storefront: (store) layout, navbar, footer, hero, bestsellers, product pages

## Files

- FEATURES.md, PROGRESS.md, .env.example
- src/app/globals.css
- src/app/layout.jsx
- src/app/(store)/page.jsx (temporary design check, replace in storefront step)
- src/components/ui/Reveal.jsx
- public/logo.png

## Decisions

- Keep old light/cream theme with dark hero/footer, Inter + Playfair Display
- Added: film grain, marquee strip, shared Reveal component
- Use route groups (store) and (auth) instead of the old pathname-checking ClientLayout
- HeroUI is installed but not set up yet; configure it when we first use it (admin dashboard)

## Problems

- create-next-app 16.5.1 failed (next@16.5.1 not found). Use create-next-app@16.5.0
- Old auth had email verification required with no email sender; fix in auth step
