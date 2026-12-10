# Progress

## Done

- Step 1: Next.js app (drave-store) via create-next-app@16.5.0, core deps, env files, FEATURES.md design section
- Step 2: design foundation (tokens, fonts, grain, marquee, Reveal, folder structure)
- Step 3: MongoDB with the native driver (getDb), plain JS models for products, orders and user profiles (validate + indexes), seed script, db-check route
- Step 4a: storefront layout shell. Fixed header (announcement bar + navbar, transparent on the homepage until scroll), slide-in mobile menu, dark grain footer with newsletter UI. Homepage is still the design check page
- Built early, not on the homepage yet: hero, feature strip

## Now

- Step 4b: homepage sections (replace the design check page with hero, feature strip, bestsellers from MongoDB, promo banner)

## Next

- Product list with search and category filter, product page, then cart

## Files

- FEATURES.md, PROGRESS.md, CLAUDE.md
- src/app/globals.css, src/app/layout.js
- src/app/(store)/layout.js: Navbar (with AnnouncementBar inside) + page + Footer
- src/app/(store)/page.js (temporary design check, replace in Step 4b)
- src/app/api/db-check/route.js: GET, returns { ok, products }
- src/lib/db.js: getDb() returns the "drave" database, getClient() for Better Auth and scripts
- src/lib/constants.js: categories, sizes, order/payment statuses, roles
- src/models/product.js, order.js, user-profile.js, shared.js
- scripts/seed.js: run with `node --env-file=.env.local scripts/seed.js`
- src/components/layout/AnnouncementBar.js, Navbar.js, MobileMenu.js, Footer.js
- src/components/home/Hero.jsx, FeatureStrip.jsx
- src/components/ui/Reveal.jsx
- public/assets (logo, logo-white, hero images), public/images/products (sample product photos)

## Decisions

- Keep old light/cream theme with dark hero/footer, Inter + Playfair Display
- Added: film grain, marquee strip, shared Reveal component
- Use route groups (store) and (auth) instead of the old pathname-checking ClientLayout
- HeroUI is installed but not set up yet; configure it when we first use it (admin dashboard)
- Native MongoDB driver, no Mongoose. Each model exports its collection name, a validate function (returns a list of errors) and an index function
- Prices are whole taka (integers). Order items copy name and price from the database at checkout, never from the browser
- Better Auth keeps its own user collection; shop data (role, phone, addresses) lives in userProfiles, linked by userId
- Seeding is a local script, not an API route, so it can't be called on the live site. It upserts by slug, so it is safe to run again
- Database name is "drave" (set in db.js), whatever the connection string's default database is
- New files use .js (components too). Old .jsx files are renamed when next changed
- Header is 108px (36px bar + 72px nav). Navbar adds a 108px spacer on every page except "/", where the hero sits under the transparent navbar
- Navbar links: Shop (/products), Collections, About. Account goes to /sign-in. Cart count is a placeholder 0 until the cart step
- Newsletter form is UI only until an email service exists
- Footer year is hard-coded (2026): new Date() in a prerendered client component breaks Cache Components

## Problems

- create-next-app 16.5.1 failed (next@16.5.1 not found). Use create-next-app@16.5.0
- Old auth had email verification required with no email sender; fix in auth step
- Env variable is MONGODB_URI (not DB_URI)
- Old Mongoose data is still in the "test" database; it is unused and can be deleted
- mongoose is still in package.json but nothing imports it; remove with npm uninstall mongoose
- Node prints a MODULE_TYPELESS_PACKAGE_JSON warning when running scripts/seed.js; harmless
- Only t-shirt photos exist, so other sample products reuse them until real photos are added
- .grain sets position: relative, so it overrides absolute/fixed. Put it on an inner element (fixed in MobileMenu)
- Hero.jsx uses -mt-20 from the old sticky navbar; adjust for the fixed 108px header in Step 4b
- Design check page points its logo at /logo.png, which doesn't exist (logo is /assets/logo.png); page is replaced in Step 4b
