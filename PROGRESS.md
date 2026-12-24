# Progress

## Done

- Step 1: Next.js app (drave-store) via create-next-app@16.5.0, core deps, env files, FEATURES.md design section
- Step 2: design foundation (tokens, fonts, grain, marquee, Reveal, folder structure)
- Step 3: MongoDB with the native driver (getDb), plain JS models for products, orders and user profiles (validate + indexes), seed script, db-check route
- Step 4a: storefront layout shell. Fixed header (announcement bar + navbar, transparent on the homepage until scroll), slide-in mobile menu, dark grain footer with newsletter UI
- Step 4b: real homepage. Hero slider, benefits row, bestsellers from MongoDB (server component, cached), promo banners with marquee. Design check page removed
- Step 4c: shop page (/shop). Search, category buttons and sort, all kept in the URL; skeleton loading; empty state with Clear filters
- Step 4d: product page (/products/[slug]). 4-photo gallery (left column on desktop, row below on phones, swipe, clip-path wipe, hover zoom), color/size/quantity with per-variant stock, details accordion, "You May Also Like", styled not-found page
- Step 5: cart. CartContext saved in localStorage, /api/cart returns live name, image, price and stock, spring cart drawer, /cart page, navbar badge, Add to cart wired. Phones get a "Back to shop" link on product pages
- Step 6: auth and roles. Better Auth (email + password) on the shared MongoClient, /signin and /signup split pages, role on the user (customer/admin), proxy.js cookie check, requireUser/requireAdmin in the /account and /admin layouts, navbar user menu, scripts/make-admin.js
- Step 7: checkout with cash on delivery (/checkout, POST /api/orders, success page), stock taken in a MongoDB transaction, order numbers DRV-YYYYMMDD-NNNN, customer cancel (pending only, stock returned), account pages: overview, orders, order detail, addresses, profile, with loading skeletons
- Step 8a: admin dashboard layout (dark sidebar, phone drawer), overview (revenue, orders today, pending, customers, 30-day sales chart, latest orders, low stock), orders list (status filter, search by number or phone, 20 per page, filters in the URL), order detail with allowed status steps, cancel with restock, COD delivered = paid, status history timeline (admin and customer pages)
- Step 8b: admin products (table with search, category/visibility filters and low stock; one create/edit form with auto slug, image URLs with preview and reorder, color x size stock grid, server errors next to fields; delete, or hide if the product is in orders), customers list (orders and total spent from an aggregation, search) and customer detail (orders, saved addresses)
- Homepage New Arrivals: isNewArrival flag on products (ticked by default for new products), New Arrivals section above Bestsellers, shared ProductShowcase layout
- Admin Hero editor (/admin/hero, after Overview): edit, reorder, add or remove hero slides (image from a path, allowed link or the photo library, label, 1-2 headline lines, text), live preview, built-in slides as the default
- Forgot password: "Forgot password?" on /signin, /forgot-password (asks for a link), /reset-password (new password from the emailed link), reset emails sent through Gmail (nodemailer + app password)
- Step 9: WhatsApp ordering next to cash on delivery. "Order on WhatsApp" on product pages (after size and color), "Confirm on WhatsApp" on the checkout success page and on pending orders, floating chat button on store pages. The "Pay online, coming soon" placeholder was removed; SSLCommerz/bKash moved to Later
- Step 10a: deploy prep. Clean build and lint (no warnings), "type": "module" in package.json, unused packages removed (mongoose, motion, react-icons), /api/db-check limited to development or admins, .env.example documents every variable, site URL + auth trustedOrigins for localhost, the live URL and Vercel previews, metadataBase + canonicals + share image, sitemap.xml and robots.txt, DRAVE-style site-wide 404 and error pages, README for clients and developers
- Step 8c: super admin. Roles customer / admin / superadmin; scripts/make-superadmin.js (only way to make one; make-admin.js removed); /admin/users for super admins (search, role and status filters, Make/Remove admin, Block/Unblock with a confirm modal); blocked accounts can't sign in; every change ends the user's sessions and is saved in the activity log shown on the page
- Collections: collections in MongoDB (ordered product list, banner, active/featured, position). /collections (dark grain banner cards, clip-path reveal, product counts), /collections/[slug] (banner hero, description, active products in the admin's order, not-found, metadata), featured collections on the homepage under Bestsellers, /admin/collections (list with Active/Featured switches, create/edit form with product search and reorder, delete with a confirm modal; products are never deleted), 2 sample collections in the seed
- Security pass: rate limits stored in MongoDB (sign in, sign up, forgot password, orders, image upload; 429 with a friendly message), security headers with a Content-Security-Policy, admin check added to /admin/hero (every other admin page, action and API route already had one), stricter input checks, Sentry error tracking that is off without SENTRY_DSN
- Order emails: customers get "Order placed" (items, total, address, payment, View invoice button) and an email when the order is confirmed, shipped, delivered or cancelled; the shop gets "New order". Sent with after() once the order is saved, so nobody waits and a failed email never affects an order. The password reset email has the same design
- Invoices: A4 invoice and packing slip (no prices) in black and white, ৳ and Bangla through Noto Sans Bengali. Customers: /account/orders/[orderId]/invoice (owner only), "View invoice" on the order and checkout success pages. Admins: /admin/orders/[orderId]/invoice (?type=packing), and ticked orders printed together at /admin/orders/invoices?ids=..., one per page. "Print" and "Save as PDF" both open the browser's print window. All noindex
- Legal and help pages: /shipping, /returns, /faq, /privacy, /terms on one shared layout (LegalPage: small dark hero, contents list, "Last updated", contact box). Business details in src/lib/site.js, fees from src/lib/shipping.js. Footer "Help" column, agreement line under Place order at checkout, sitemap. Footer links to /my-orders and /contact (404s) fixed
- Order activity log: /admin/orders/activity (button on the Orders page) lists every status change with who made it (Admin/Customer, name, email), filters for the change and who made it, search by order number or name, 30 per page. The order list shows "by <admin>" or "by customer" under the status; the order page's History is now "Activity log" with role, name and email. Reads the existing statusHistory, so past orders are included
- Auth forms: emails are trimmed of spaces and invisible copy-paste characters (cleanEmail in auth-messages.js). Errors are clearer: "Couldn't reach DRAVE" when the request never reaches the server, and unknown errors show their code (e.g. "Something went wrong (HTTP 500)") so customers can report it. Added after a sign-up from Saudi Arabia failed with a plain "Something went wrong"
- Delete account: "Delete account" at the bottom of /account/profile, password in a confirm modal (Better Auth deleteUser). Refused for admins and while an order is in progress (message shown on the page and checked again on the server). Deletes the user, sign-in account, sessions and saved addresses; orders stay for the shop but are unlinked. Lands on /signin?deleted=1 with a notice. Also: Sign out added to the mobile menu and, on phones, the bottom of the account Overview page
- Homepage manager (/admin/homepage, sidebar "Homepage" replaces "Hero"): one card per section (Hero, Benefits, New Arrivals, Bestsellers, Collections, Promo strip, Promo banners) with on/off switch, up/down order (hero stays first) and edit panels (label, title and how many for the product rows and collections; the 4 benefit texts; promo strip lines). The hero slide editor moved to /admin/homepage/hero; /admin/hero redirects there
- Image upload with Cloudinary: signed uploads (/api/admin/upload-signature, admins only) straight from the browser; ImageUploader with drag and drop, several files, JPG/PNG/WebP up to 5 MB, progress, drag to reorder, remove, first image is the main one; used for product images and collection banners (URL inputs removed). Images saved as { url, publicId }; old URLs keep working. Removed or replaced images, and those of deleted products and collections, are deleted from Cloudinary. Storefront asks Cloudinary for resized WebP/AVIF per place (card, gallery, thumbnail, banner)
- About page (/about): dark grain hero, brand story with a clip-path photo, values row, stats row (placeholder numbers), Shop + WhatsApp CTA. All text in one ABOUT object at the top of the file

## Now

- Step 10b: deploy on Vercel (Atlas network access, env vars, custom domain)

## Next

- Later: online payment (SSLCommerz or bKash), coupons, wishlist, reviews

## Files

- FEATURES.md, PROGRESS.md, CLAUDE.md
- src/app/globals.css, src/app/layout.js
- src/app/(store)/layout.js: Navbar (with AnnouncementBar inside) + page + Footer
- src/app/(store)/page.js: homepage (HeroSection, Benefits, NewArrivals, Bestsellers, PromoBanners)
- src/app/api/db-check/route.js: GET, returns { ok, products }
- src/lib/db.js: getDb() returns the "drave" database, getClient() for Better Auth and scripts
- src/lib/constants.js: categories, sizes, order/payment statuses, roles
- src/lib/format.js: formatPrice() -> "৳2,290", formatCategory() -> "T-Shirts"
- src/lib/products.js: parseShopFilters(), getShopProducts(), getShopCategories(), getActiveProductSlugs(), getProductBySlug(), getRelatedProducts() (all cached, tag "products")
- src/app/(store)/products/[slug]/page.js, loading.js (exports ProductSkeleton), not-found.js
- src/components/product/ProductGallery.js, ProductOptions.js
- src/components/ui/Accordion.js
- src/context/CartContext.js: CartProvider, useCart(), useHasMounted()
- src/lib/cart.js: lineKey(), isValidCartItem(), cleanCartItems(), MAX_LINE_QUANTITY (20), MAX_CART_LINES (50)
- src/app/api/cart/route.js: POST { items } -> live lines + subtotal
- src/components/cart/CartDrawer.js, CartLine.js, CartView.js, useCartDetails.js
- src/app/(store)/cart/page.js
- src/lib/auth.js (Better Auth server), src/lib/auth-client.js (signIn, signUp, signOut, useSession), src/lib/session.js (getSession, requireUser, requireAdmin), src/lib/safe-redirect.js
- src/app/api/auth/[...all]/route.js, src/proxy.js
- src/app/(auth)/layout.js, signin/page.js, signup/page.js
- src/components/auth/AuthField.js, SignInForm.js, SignUpForm.js, SignOutButton.js, auth-messages.js
- src/components/layout/UserMenu.js
- src/app/(store)/account/layout.js, page.js (placeholder)
- src/app/admin/layout.js, page.js (placeholder)
- scripts/make-admin.js: removed in Step 8c (see make-superadmin.js and /admin/users)
- .env.example: MONGODB_URI, BETTER_AUTH_SECRET, BETTER_AUTH_URL
- src/lib/shipping.js (fees), src/lib/address.js (districts, phone, parseAddress), src/lib/order-status.js (labels, badges, canCustomerCancel)
- src/lib/orders.js: placeOrder, cancelUserOrder, getUserOrders, getUserOrder, getUserOrderByNumber, OrderError
- src/lib/profile.js: getProfile, addAddress, updateAddress, deleteAddress, setDefaultAddress, updatePhone
- src/app/api/orders/route.js (POST)
- src/app/(store)/checkout/page.js, success/page.js
- src/components/checkout/CheckoutForm.js, AddressFields.js
- src/app/(store)/account/: layout, page, actions.js, orders/page, orders/[orderId]/page + not-found, addresses/page, profile/page, loading.js in each
- src/components/account/AccountNav.js, OrderRow.js, OrderStatusBadge.js, CancelOrderButton.js, AddressBook.js, ProfileForm.js, AccountSkeletons.js
- src/app/(store)/shop/page.js, loading.js
- src/components/product/ShopFilters.js
- src/models/product.js, order.js, user-profile.js, shared.js
- scripts/seed.js: run with `node --env-file=.env.local scripts/seed.js`
- src/components/layout/AnnouncementBar.js, Navbar.js, MobileMenu.js, Footer.js
- src/components/sections/Hero.js, Benefits.js, Bestsellers.js, PromoBanners.js
- src/components/product/ProductCard.js
- src/components/ui/Reveal.jsx
- public/assets (logo, logo-white, hero images), public/images/products (sample product photos)

## Files (admin, Step 8a)

- src/app/admin/layout.js, page.js, loading.js
- src/app/admin/orders/page.js, loading.js, actions.js, [orderId]/page.js, loading.js, not-found.js
- src/lib/admin-orders.js: getDashboardStats, parseOrderFilters, getAdminOrders, getAdminOrder, updateOrderStatus
- src/components/admin/AdminSidebar.js, StatCard.js, StatusBadge.js, SalesChart.js, OrdersTable.js, Pagination.js, StatusUpdater.js, AdminSkeletons.js
- src/components/ui/OrderTimeline.js (admin and customer order pages)
- src/lib/session.js getAdmin() (no redirect, for server actions); src/lib/format.js formatDate, formatDateTime

## Files (admin, Step 8b, New Arrivals, Hero)

- src/app/admin/products/page.js, loading.js, actions.js, new/page.js + loading.js, [id]/edit/page.js + loading.js + not-found.js
- src/lib/admin-products.js: parseProductFilters, getAdminProducts, getAdminProduct, saveProduct, deleteOrHideProduct, ProductError
- src/components/admin/ProductForm.js (ImagesField, StockGrid), ProductsTable.js, DeleteProductButton.js, AdminFilters.js (shared search + selects, replaced OrderFilters.js)
- src/app/admin/customers/page.js, loading.js, [id]/page.js + loading.js + not-found.js; src/lib/admin-customers.js
- src/lib/image-hosts.js (allowed image hosts, also used by next.config.mjs), src/lib/slug.js (slugify)
- src/models/product.js productErrorFields() (server errors -> form fields), isNewArrival field and index
- src/lib/products.js getHomeProducts("new" | "bestsellers")
- src/components/sections/ProductShowcase.js, NewArrivals.js, Bestsellers.js
- src/models/site-settings.js (siteSettings collection, DEFAULT_HERO_SLIDES, validateHeroSlides), src/lib/hero.js (getHeroSlides cached with tag "hero", getHeroSettings, saveHeroSlides)
- src/components/sections/HeroSection.js (server, loads slides) + Hero.js (client, takes slides)
- src/app/admin/hero/page.js, loading.js, actions.js; src/components/admin/HeroForm.js
- src/lib/rate-limit.js (AUTH_RATE_LIMIT for Better Auth, checkRateLimit() for our routes), src/lib/security-headers.js (used by next.config.mjs), src/lib/validate.js (isObjectIdString, parsePage, parseVersion), src/lib/user-rules.js (account name limits)
- src/lib/sentry/{options,server,client,report}.js, src/instrumentation.js, src/instrumentation-client.js, src/app/global-error.js
- src/lib/email/: send.js (sendEmail(): Gmail, then Resend, else printed in the dev terminal), layout.js (DRAVE look, esc()), order-templates.js (words of the order emails), order-notify.js (notifyOrderPlaced, notifyOrderStatus, with after()), password-reset.js
- src/app/(auth)/forgot-password/page.js, reset-password/page.js; src/components/auth/ForgotPasswordForm.js, ResetPasswordForm.js

## Files (Step 8c, super admin)

- src/lib/constants.js: ROLES, ADMIN_ROLES, ASSIGNABLE_ROLES, isAdminRole()
- src/models/user.js (USERS, roleOf, isAssignableRole), src/models/activity-log.js (ACTIVITY_LOG, labels, validateActivity, indexes)
- src/lib/session.js: requireAdmin/getAdmin accept admin + superadmin, requireSuperAdmin(); getSession() treats blocked users as signed out
- src/lib/auth.js: blocked field, session.create.before hook refuses blocked users
- src/lib/admin-users.js: parseUserFilters, getAdminUsers, getActivityLog, changeUserRole, setUserBlocked, UserAdminError
- src/app/admin/users/page.js, actions.js, loading.js
- src/components/admin/UserActions.js, ConfirmDialog.js (reusable confirm modal)
- scripts/make-superadmin.js: `node --env-file=.env.local scripts/make-superadmin.js you@email.com [--remove]`

## Files (Homepage manager)

- src/models/homepage.js: HOMEPAGE_SECTIONS (keys, names, fields, defaults), normalizeSections(), validateHomepageSections()
- src/lib/homepage.js: getHomepageSections() (cached, tag "homepage"), isHomeHeroActive(), getHomepageSettings(), saveHomepageSections() (conflict check on updatedAt)
- src/app/admin/homepage/ (page, actions, loading), hero/ moved here; src/app/admin/hero/page.js redirects
- src/components/admin/HomepageForm.js
- Homepage sections now take props: Benefits (items), NewArrivals/Bestsellers/FeaturedCollections (label, title, limit), PromoBanners split into PromoMarquee + PromoBanners
- src/app/(store)/page.js renders sections from the settings; (store)/layout.js passes homeHero to Navbar

## Files (Cloudinary uploads)

- src/lib/images.js (browser + server): toImage(), imageUrl(), checkImage(), cloudinaryUrl(), UPLOAD_FOLDERS, UPLOAD_RULES
- src/lib/cloudinary.js (server only): signUpload(), destroyImages(); src/lib/image-cleanup.js: deleteUnusedImages()
- src/app/api/admin/upload-signature/route.js, src/app/admin/upload-actions.js (discard unsaved uploads)
- src/components/admin/ImageUploader.js; used in ProductForm and CollectionForm
- src/components/ui/CloudImage.js; used in ProductCard, ProductGallery, CartLine, CheckoutForm, OrderRow, CollectionCard and the collection page
- Readers changed to imageUrl(): products.js, orders.js, api/cart, collections.js, admin-products.js, admin-collections.js
- next.config.mjs: res.cloudinary.com only for this site's cloud name

## Files (Collections and About)

- src/models/collection.js: validateCollection(), collectionErrorFields(), createCollectionIndexes() (slug unique). Limits in src/lib/constants.js so the admin form can use them in the browser
- src/lib/collections.js: store reads, cached with tags "collections" and "products" (getActiveCollections, getFeaturedCollections, getCollectionBySlug, getActiveCollectionSlugs)
- src/lib/admin-collections.js: admin list, read, product picker search, save (slug check, conflict check on updatedAt), flags, delete
- src/app/admin/collections/: page, new, [id]/edit, actions.js (getAdmin() in every action, updateTag("collections") + revalidatePath)
- src/components/admin/: CollectionForm, CollectionsTable, CollectionToggle, DeleteCollectionButton
- src/components/collections/CollectionCard.js, src/components/sections/FeaturedCollections.js
- src/app/(store)/collections/ (page, loading, [slug]/page, loading, not-found)
- src/lib/site.js (SITE business details, LEGAL_PAGES), src/components/layout/LegalPage.js, src/app/(store)/{shipping,returns,faq,privacy,terms}/page.js
- src/lib/invoice.js (invoiceNumber, amountToCollect, parseInvoiceType), src/components/invoice/{Invoice,InvoiceView,PrintActions}.js, src/components/admin/OrderSelection.js (checkboxes and bulk print), getAdminOrdersByIds() in src/lib/admin-orders.js
- src/app/(store)/about/page.js, src/components/ui/ImageReveal.js (clip-path photo reveal)
- Also changed: products.js exports toCardProduct/CARD_FIELDS; deleting a product removes it from collections; product saves refresh collection pages; sitemap lists /collections, each active collection and /about; admin sidebar has Collections

## Files (Step 10a, deploy prep)

- src/lib/site-url.js: getSiteUrl(), getTrustedOrigins()
- src/app/sitemap.js, src/app/robots.js
- src/app/not-found.js, src/app/error.js, src/components/ui/FullPageMessage.js (dark full-screen message)
- src/lib/products.js getSitemapProducts()
- README.md (client and developer guide), .env.example (all variables with comments)

## Files (Step 9, WhatsApp)

- src/lib/whatsapp.js: WHATSAPP_NUMBER, WHATSAPP_LINK_PROPS, buildWhatsAppLink(), GENERAL_MESSAGE, productOrderMessage(), orderConfirmMessage()
- src/components/ui/WhatsAppButton.js (green DRAVE-style link, disabled state), src/components/layout/WhatsAppFloat.js (round chat button, store layout only)
- Used in src/components/product/ProductOptions.js, src/app/(store)/checkout/success/page.js, src/app/(store)/account/orders/[orderId]/page.js, src/app/(store)/layout.js
- globals.css colors whatsapp (#25D366) and whatsapp-dark (#1EBE5A)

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
- Product pages are prerendered with generateStaticParams (active slugs; a "placeholder" slug when there are none, because Cache Components needs at least one). params is read inside <Suspense> so clicks from the shop show the skeleton at once
- Unknown or inactive slugs call notFound(). Slugs are checked against /^[a-z0-9-]{1,100}$/ before querying
- Stock is per size + color. Sold-out sizes are crossed out and disabled, "Only X left" at 5 or fewer, quantity capped at stock. Add to cart only logs the choice until Step 5
- "You May Also Like" shows the same category first, then fills up to 4 with other products
- Every seed product gets 4 photos: its own first, then other sample photos to fill the gallery
- The browser cart stores only { productId, size, color, quantity } under localStorage "drave-cart". Name, image, price and stock always come from POST /api/cart (never cached). Saved data is cleaned on load (bad ids dropped, duplicates merged, extra fields ignored)
- Cart is read with useSyncExternalStore: empty on the server and first render, so no hydration error; other tabs sync through the storage event
- Add to cart counts what is already in the cart and never adds past stock. Lines over stock or unavailable show a red warning, and Checkout is disabled until they are fixed
- Shipping is not calculated in the cart ("at checkout"); the fee is decided in Step 7
- Product page on phones shows "Back to shop" instead of the breadcrumb
- Better Auth uses the same MongoClient as the app (getMongoClient() in db.js). Its collections are user, session, account, verification in the "drave" database
- Role lives on the Better Auth user (additionalFields role, default "customer", input: false), not in userProfiles. Sign-up requests that send role are ignored (tested). Admins were made with scripts/make-admin.js until Step 8c; now a super admin does it in /admin/users
- proxy.js only checks that a session cookie exists for /account and /admin. The real checks are requireUser()/requireAdmin() in the layouts and pages
- /account and /admin use export const instant = false: they depend on who is signed in, so there is no static shell worth showing first
- Sign-in/up go to ?redirect= only if it is a path on this site (not //, not another domain, not /signin or /signup), otherwise home
- Auth URLs are /signin and /signup (old links to /sign-in were changed)
- Email verification is off until there is an email sender (comment in auth.js says where to turn it on)
- .gitignore ignores .env* except .env.example
- Checkout: the browser sends only cart lines, address, note, saveAddress and a requestId. The server reads prices from MongoDB, computes subtotal, fee and total, and ignores anything else
- Stock is taken inside a transaction with updates that only match while stock >= quantity; one failing line cancels the whole order and the error names the item and what's left
- One requestId per checkout attempt + unique index { userId, requestId }: double clicks and retries return the same order
- Order numbers: DRV-YYYYMMDD-NNNN in Dhaka time, from a daily counter in the "counters" collection
- Delivery: 60 BDT inside Dhaka district, 120 outside, free from a 5,000 BDT subtotal (matches the announcement bar). All in src/lib/shipping.js
- Phone numbers are stored as 01XXXXXXXXX (+880 and spaces are cleaned up)
- Customers can cancel only while an order is "pending"; cancelling returns the stock in a transaction
- Order pages query by order id AND userId, so other people's orders show "Order not found"
- Saved addresses live in userProfiles (max 10, one default, duplicates not saved). Email can't be changed yet (needs verification)
- Placing or cancelling an order calls revalidateTag("products", "max") so product pages pick up the new stock
- Account actions are server actions that check the session themselves; after a name change the client session is refetched so the navbar updates
- Every admin page calls requireAdmin() and every admin server action calls getAdmin() itself; the layout check and hidden links are not the protection
- Admin status steps live in ADMIN_TRANSITIONS (src/lib/order-status.js): pending -> confirmed -> shipped -> delivered, cancel from pending or confirmed. The server re-checks them
- A status change only applies if the order is still in the status the admin saw; otherwise "changed by someone else" and the page refreshes
- Cancelling (customer or admin) uses restockItems() in the same transaction. COD marked delivered sets paymentStatus "paid" and paidAt
- The order activity log is built from statusHistory (getOrderActivity in src/lib/admin-orders.js), not from the activityLog collection. The first test order (DRV-20261211-0001) has no "by", so it shows "not recorded"
- statusHistory entries are { status, at, by: { id, name, role } }. Customers see "by you" / "by DRAVE", never staff names
- Dashboard numbers come from MongoDB aggregations ($facet on orders, $unwind on variants); revenue leaves out cancelled orders; days are Dhaka time. Admin data is not cached
- Low stock means 5 or less per size/color (LOW_STOCK_LIMIT)
- HeroUI is not used yet: its stylesheet is global and would change store styles. Plan: bring it in for admin forms, scoped to /admin
- Product images are URLs for now: /images/..., /assets/... or https from images.unsplash.com and res.cloudinary.com (IMAGE_HOSTS). ImagesField is a separate component so real upload can replace it
- After any product change: updateTag("products") plus revalidatePath for /, /shop and the product page (old and new slug)
- A product that appears in any order is never deleted, only hidden (isActive false), so order history stays intact. Products with no orders are deleted after a confirm modal
- Product edits only save if updatedAt still matches what the form loaded (placeOrder and restock also bump updatedAt); otherwise "changed by someone else, reload"
- Slugs are made from the name, can be edited, and must be unique (checked before save and by the unique index)
- Customer list counts users with role not admin; total spent leaves out cancelled orders
- Homepage order: Hero, Benefits, New Arrivals, Bestsellers, Promo banners. New Arrivals and Bestsellers come from flags set in the admin, newest first, up to 8 each
- Hero slides live in siteSettings { _id: "hero" }. With no document the built-in slides show. Saving calls updateTag("hero") and only applies if updatedAt matches. Max 6 slides; with one slide the controls and autoplay are hidden
- The hero photo library lists files in public/assets/hero and public/images/products
- Email goes through sendEmail() in src/lib/email/send.js only. Gmail (GMAIL_USER + GMAIL_APP_PASSWORD) for now; Resend (RESEND_API_KEY + EMAIL_FROM) is ready for the live site once a domain is verified. With neither, emails are printed in the dev terminal
- Better Auth's limits count per IP address, and many phones on a mobile network can share one, so don't set them too low. If counting fails, orders and uploads still go through
- The Content-Security-Policy allows inline scripts, because Next.js puts them in prerendered pages
- Sentry: set SENTRY_DSN in Vercel and redeploy to turn it on. Emails, phone numbers, passwords, cookies and form data are not sent. In the browser it loads just after the page starts, so a very early error can be missed
- New-order emails go to SITE.email in src/lib/site.js; while that is empty, to GMAIL_USER. Replies to them go to the customer
- placeOrder() returns { order, created }; created is false for a repeated checkout request, so emails aren't sent twice. cancelUserOrder() and updateOrderStatus() return the changed order
- after() is best effort: a failed email is logged (`Email "..." failed`), not retried
- Password reset links work once, for 1 hour, and a reset signs the account out everywhere. "Forgot password" always gives the same answer, so it doesn't show which emails have accounts
- Email verification on sign-up is still off; it can now use sendEmail() too
- WhatsApp number comes from NEXT_PUBLIC_WHATSAPP_NUMBER (8801XXXXXXXXX). It is built into the page code, so a change needs a dev restart or a new build. Missing or malformed = no WhatsApp buttons at all
- WhatsApp buttons are green with ink text (white on #25D366 is too low contrast). All WhatsApp links open in a new tab with rel="noopener noreferrer"
- "Order on WhatsApp" doesn't create an order or take stock; the shop handles it in the chat. "Confirm on WhatsApp" only shows for pending orders
- Prices in WhatsApp messages are written "3,190 BDT" so they read clearly in any font
- The floating button lives in the (store) layout, so admin and auth pages never show it. The hero "Scroll" hint moved left to make room
- Online payment is Later; orders keep paymentMethod ("cod") and paymentStatus for it
- Super admins are made only by scripts/make-superadmin.js; --remove makes them an admin (a second super admin can then remove admin). More than one super admin is allowed; they can't change each other from the website
- /admin/users rules, checked on the server in src/lib/admin-users.js: not yourself, never a super admin, only customer <-> admin. Each change runs in a transaction (update with a filter on the state that was checked, delete the user's sessions, insert the log entry)
- Blocking: "blocked" on the Better Auth user (input: false). A session.create.before hook throws ACCOUNT_BLOCKED, so sign-in fails with a clear message; their sessions are deleted at block time
- Activity log copies names and emails, so it still reads right after accounts change; entries are never edited
- Customers page stays read-only and lists everyone who isn't admin or superadmin
- One site URL helper (src/lib/site-url.js): BETTER_AUTH_URL, else Vercel's production URL, else localhost. On Vercel a localhost BETTER_AUTH_URL is ignored (copied from .env.local by mistake), and Vercel's production URL is always a trusted origin too. Nothing else in the code hardcodes a URL. Better Auth gets it as baseURL; trustedOrigins add Vercel preview URLs and, in development only, localhost:3000 (so a live BETTER_AUTH_URL locally no longer blocks sign-in)
- robots.txt blocks /admin, /account, /checkout, /api, /cart and the auth pages. The sitemap has /, /shop and active products only; category filters are left out because /shop is their canonical
- The site-wide 404 and error pages are dark full-screen panels without the navbar (they sit outside the store layout). Product and order 404s keep their in-store versions
- The error page shows only a reference (digest), never error details
- Collections keep productIds in display order. The store only shows active products, so hiding a product hides it in every collection too; the admin list shows "N hidden in store"
- With an odd number of collections the first card is wide, so rows stay full (same on the homepage, which shows the first 3 featured by position)
- The seed adds sample collections only when missing ($setOnInsert), so re-seeding never undoes admin edits to collections
- Before launch: fill in address, phone and email in src/lib/site.js (hidden on the pages and invoices while empty), and confirm the delivery times, refund time and refund methods there
- The privacy page describes what the code really stores; update it when analytics, a newsletter, online payment or a courier service is added
- Invoice numbers are the order number with INV- instead of DRV-, so there is no second counter. "Amount to collect" shows only for unpaid COD orders that aren't cancelled
- Print CSS (globals.css, PRINT): the page margin is 0 and the sheet has the margin, so browsers don't add the date and URL. About 12 to 15 different items fit one page; longer orders continue on the next
- About page stats are placeholders; edit ABOUT.stats in src/app/(store)/about/page.js before launch
- Deleted accounts: orders keep the shipping name, phone and address (needed for delivery, returns and accounting); only the link to the account is removed. Deleting can't be undone; the same email can sign up again as a new account
- Account deletion isn't in the activity log yet (only super admin changes are)
- Homepage sections are a fixed list in code; admins choose on/off, order and texts, not new section types. A section added to the code later shows up in saved settings automatically (normalizeSections)
- Turning the hero off makes the homepage navbar solid with the normal spacer, so content doesn't sit under a see-through header
- Editing siteSettings by hand doesn't refresh a running dev server (cached for days); saving in /admin/homepage does
- Uploads are signed for one folder and allowed_formats jpg,png,webp, so Cloudinary itself refuses other files and other folders (tested: changed folder = Invalid Signature, GIF = not allowed). The 5 MB limit is checked in the browser only; Cloudinary's plan limit is the hard cap
- A signature lasts 1 hour (Cloudinary's rule); the uploader asks for a new one for every batch
- Image deletes never block or undo a save; a failed delete leaves an unused file and logs console.error. Images an order still shows are never deleted, so order history keeps its pictures
- An image uploaded and then left unsaved (form closed without saving) stays in Cloudinary unused. Removing it in the form before saving deletes it
- The hero editor still uses image paths/links (not part of this step)
- The dev-only email print in src/lib/email/send.js is the one console.log left in app code, on purpose (it is how reset links work without an email sender)

## Problems

- create-next-app 16.5.1 failed (next@16.5.1 not found). Use create-next-app@16.5.0
- Old auth had email verification required with no email sender; fixed in Step 6 (verification off for now)
- BETTER_AUTH_URL must be http://localhost:3000 in .env.local; the Vercel URL there makes local sign-in fail with "Invalid origin". Put the live URL in Vercel's environment variables instead
- Gmail sending needs 2-Step Verification and an app password; env changes need an npm run dev restart. Gmail allows about 500 emails a day, so switch to Resend with a real domain before launch
- Env variable is MONGODB_URI (not DB_URI)
- Old Mongoose data is still in the "test" database; it is unused and can be deleted
- Only t-shirt photos exist, so other sample products reuse them until real photos are added
- .grain sets position: relative, so it overrides absolute/fixed. Put it on an inner element (fixed in MobileMenu)
- After re-seeding or editing MongoDB by hand, cached pages show old data. In development: stop npm run dev, delete .next, start again. Built site: up to an hour. The admin dashboard will fix this with updateTag("products")
- Accordion "Fabric & Care" and "Delivery & Returns" text is generic and the same for every product; replace with real details
- Share images and the sitemap use BETTER_AUTH_URL, so set it to the live domain on Vercel
- Sold-out sizes are untested in the browser, because no sample variant has 0 stock
- next build needs MONGODB_URI, because the homepage is prerendered from the database
- "Easy Returns" text is generic ("Simple exchanges and returns"); replace with the real policy when there is one
- MODULE_TYPELESS_PACKAGE_JSON warnings (next.config importing image-hosts.js, scripts) fixed with "type": "module" in package.json
- TaskStop/Ctrl+C on npx next start can leave the node process holding the port on Windows; find it with netstat -ano and end it
- Don't run next build while npm run dev is running; dev can end up serving old output. Stop dev first
- Commit d7fd57d holds all of Steps 3 and 4a plus .claude/launch.json in one commit
