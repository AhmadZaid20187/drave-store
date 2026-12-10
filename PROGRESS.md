# Progress

## Done

- Step 1: Next.js app (drave-store) via create-next-app@16.5.0, core deps, env files, FEATURES.md design section
- Step 2: design foundation (tokens, fonts, grain, marquee, Reveal, folder structure)
- Step 3: MongoDB with the native driver (getDb), plain JS models for products, orders and user profiles (validate + indexes), seed script, db-check route
- Step 4a: storefront layout shell. Fixed header (announcement bar + navbar, transparent on the homepage until scroll), slide-in mobile menu, dark grain footer with newsletter UI
- Step 4b: real homepage. Hero slider, benefits row, bestsellers from MongoDB (server component, cached), promo banners with marquee. Design check page removed
- Step 4c: shop page (/shop). Search, category buttons and sort, all kept in the URL; skeleton loading; empty state with Clear filters

## Now

- Step 4d: product page (/products/[slug]) with images, size, color and stock

## Next

- Cart (drawer, cart state), then auth and roles

## Files

- FEATURES.md, PROGRESS.md, CLAUDE.md
- src/app/globals.css, src/app/layout.js
- src/app/(store)/layout.js: Navbar (with AnnouncementBar inside) + page + Footer
- src/app/(store)/page.js: homepage (Hero, Benefits, Bestsellers, PromoBanners)
- src/app/api/db-check/route.js: GET, returns { ok, products }
- src/lib/db.js: getDb() returns the "drave" database, getClient() for Better Auth and scripts
- src/lib/constants.js: categories, sizes, order/payment statuses, roles
- src/lib/format.js: formatPrice() -> "৳2,290", formatCategory() -> "T-Shirts"
- src/lib/products.js: parseShopFilters(), getShopProducts(), getShopCategories() (cached, tag "products")
- src/app/(store)/shop/page.js, loading.js
- src/components/product/ShopFilters.js
- src/models/product.js, order.js, user-profile.js, shared.js
- scripts/seed.js: run with `node --env-file=.env.local scripts/seed.js`
- src/components/layout/AnnouncementBar.js, Navbar.js, MobileMenu.js, Footer.js
- src/components/sections/Hero.js, Benefits.js, Bestsellers.js, PromoBanners.js
- src/components/product/ProductCard.js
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
- Files use .js (components too). Reveal.jsx is the last .jsx file
- Header is 108px (36px bar + 72px nav). Navbar adds a 108px spacer on every page except "/", where the hero sits under the transparent navbar
- URLs: product list is /shop (?category=t-shirts etc.), product page is /products/[slug]. Navbar, footer, hero and banners all use /shop
- Navbar links: Shop, Collections, About. Account goes to /sign-in. Cart count is a placeholder 0 until the cart step
- Newsletter form is UI only until an email service exists
- Footer year is hard-coded (2026): new Date() in a prerendered client component breaks Cache Components
- Homepage sections live in src/components/sections (components/home was removed)
- Bestsellers reads MongoDB in a server component with "use cache", cacheLife("hours") and cacheTag("products"). The homepage is prerendered and revalidates hourly; the admin step should call updateTag("products") after product changes
- Hero's first slide shows without a fade so the largest image paints early; later slides crossfade
- Shop filters live in the URL: ?q=&category=&sort= (newest | price-asc | price-desc). Unknown values are ignored, search is capped at 60 characters and regex-escaped
- Category and sort changes add a history entry; search typing replaces it (400ms debounce)
- /shop reads searchParams inside <Suspense> (Cache Components rule), so the header and skeleton are static and the list streams in
- Category buttons only show categories that have active products
- Logo images use sizes="120px" so next/image doesn't fetch a 1920px file for a 57px logo

## Problems

- create-next-app 16.5.1 failed (next@16.5.1 not found). Use create-next-app@16.5.0
- Old auth had email verification required with no email sender; fix in auth step
- Env variable is MONGODB_URI (not DB_URI)
- Old Mongoose data is still in the "test" database; it is unused and can be deleted
- mongoose is still in package.json but nothing imports it; remove with npm uninstall mongoose
- Node prints a MODULE_TYPELESS_PACKAGE_JSON warning when running scripts/seed.js; harmless
- Only t-shirt photos exist, so other sample products reuse them until real photos are added
- .grain sets position: relative, so it overrides absolute/fixed. Put it on an inner element (fixed in MobileMenu)
- After re-seeding, the built site's homepage can take up to an hour to show changes (cache); restart npm run dev in development
- next build needs MONGODB_URI, because the homepage is prerendered from the database
- "Easy Returns" text is generic ("Simple exchanges and returns"); replace with the real policy when there is one
- Commit d7fd57d holds all of Steps 3 and 4a plus .claude/launch.json in one commit
