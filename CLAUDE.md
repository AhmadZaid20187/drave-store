# DRAVE v2: instructions for Claude

Streetwear e-commerce site with an admin dashboard. Practice project before
offering services to small businesses. Read FEATURES.md and PROGRESS.md first.

## Stack

- Next.js App Router, JavaScript only (no TypeScript). Files use .js,
  components included. Reveal.jsx is the last .jsx file; rename it when next changed
- MongoDB with the native driver (no Mongoose): getDb() in src/lib/db.js,
  plain JS models in src/models/, seeding in scripts/seed.js.
  Better Auth, Tailwind CSS v4, HeroUI
- framer-motion, lucide-react

## Design (keep the old DRAVE look)

- Colors in globals.css @theme: ink #0A0A0A, bone #F4F1EA, cream #E9E3D8,
  paper #FAF8F5, line #E5E5E5, grays #F5F5F5 to #171717
- Light/cream pages with dark hero, footer and banners
- Fonts: Inter (body), Playfair Display (headlines), loaded with next/font
- Tiny uppercase labels with wide tracking (tracking-[0.2em], 10-11px)
- Motion: Framer Motion with useReducedMotion, the shared Reveal component
  (src/components/ui/Reveal.jsx, .js once renamed), clip-path image reveals, staggered hero,
  spring cart drawer, hover zoom about 1.04
- Extras: .grain on dark sections, marquee strip for promo banners
- Layout: .container-drave (max 1400px), fixed navbar and announcement bar

## Structure

- Route groups: src/app/(store) with navbar/footer/cart, src/app/(auth) with none
- src/app/admin with its own layout and an admin role check (Users: super admin only)
- src/lib/db.js for MongoDB, separate from src/lib/auth.js
- src/models/ for product, order, user-profile, user (role/blocked notes), activity-log, site-settings, collection, homepage
- Homepage parts go in src/components/sections, product parts in
  src/components/product, shared layout parts in src/components/layout,
  shared UI in src/components/ui
- Store URLs: product list /shop (?category=...), product page /products/[slug],
  /collections, /collections/[slug], /about
- Server components read MongoDB with getDb() directly; cache reads with
  "use cache" + cacheLife + cacheTag("products") (collections also tag "collections";
  homepage settings "homepage", hero slides "hero")

## Decisions (fixes from the old project)

- Products live in MongoDB with stock, not a hardcoded array
- The server re-checks prices and stock at checkout. Never trust browser prices
- No fake WELCOME10 discount. Coupons come later, as real coupons
- Roles: customer (default), admin, superadmin, stored as "role" on the Better
  Auth user (additionalFields, input: false), not in userProfiles. Lists in
  src/lib/constants.js (ROLES, ADMIN_ROLES, ASSIGNABLE_ROLES, isAdminRole).
  Admin pages and APIs use requireAdmin()/getAdmin() (admin or superadmin);
  /admin/users and its actions use requireSuperAdmin() (src/lib/session.js).
  proxy.js only does a quick cookie check
- A super admin is made only with scripts/make-superadmin.js. In /admin/users a
  super admin can switch customer <-> admin and block/unblock; never themselves,
  never another super admin, never any other role (checked on the server in
  src/lib/admin-users.js). Each change ends the user's sessions and is written to
  the activityLog collection
- Blocked users ("blocked" on the Better Auth user) can't sign in: a
  session.create.before hook in src/lib/auth.js refuses it, and getSession()
  treats them as signed out
- Delete account (/account/profile): Better Auth user.deleteUser with the
  password. beforeDelete/afterDelete in src/lib/account-deletion.js: customers
  only (admins must be demoted first), not while an order is pending, confirmed
  or shipped; afterwards userProfiles are deleted and orders are kept but
  unlinked (userId "deleted:<id>")
- Order activity log (/admin/orders/activity, all admins) reads each order's
  statusHistory. Every status change must push { status, at, by: actorOf(user, role) }
  in the same update. Customers never see staff names
- Email verification must not block sign-in until an email sender exists
- Wishlist, reviews, coupons are "Later"
- WhatsApp ordering: links built with buildWhatsAppLink() in src/lib/whatsapp.js,
  number from NEXT_PUBLIC_WHATSAPP_NUMBER (country code, no + or spaces, like
  8801XXXXXXXXX) in .env.local and .env.example. Links open in a new tab with
  rel="noopener noreferrer"
- Site URL comes from getSiteUrl() in src/lib/site-url.js (BETTER_AUTH_URL, then
  Vercel's URL). Use it for absolute links; auth trustedOrigins come from the same file
- Images: product images and collection banners are uploaded to Cloudinary from
  the admin (ImageUploader; signed by /api/admin/upload-signature, admin only;
  the browser uploads straight to Cloudinary). Stored as { url, publicId }; old
  plain-string URLs stay valid, so read them with toImage()/imageUrl() from
  src/lib/images.js. Folders drave/products and drave/collections; saved
  publicIds must match their folder. src/lib/cloudinary.js is server only.
  Removed images are deleted with deleteUnusedImages() (src/lib/image-cleanup.js),
  which skips anything a product, collection or order still uses. Storefront
  images use CloudImage (src/components/ui/CloudImage.js) with a variant (card,
  gallery, thumb, banner) so Cloudinary resizes them
- Homepage: /admin/homepage switches each section on/off, orders them (hero
  always first) and edits their texts; stored in siteSettings _id "homepage"
  (src/models/homepage.js, src/lib/homepage.js). New homepage sections must be
  added to HOMEPAGE_SECTIONS and to the SECTIONS map in src/app/(store)/page.js.
  Hero slides are edited at /admin/homepage/hero (/admin/hero redirects there).
  With the hero off, the navbar is solid on the homepage (store layout passes homeHero)
- Business details (shop name, address, phone, email, return days, refund and
  delivery times, "Last updated" dates) live in src/lib/site.js; delivery fees stay
  in src/lib/shipping.js. Legal and help pages use LegalPage
  (src/components/layout/LegalPage.js) and are listed in LEGAL_PAGES, which feeds
  the footer and sitemap. Update /privacy when the site stores or shares new data
- Emails: src/lib/email/. Send only with sendEmail() (send.js); build HTML with
  layout.js (tables and inline styles) and put customer or database text through
  esc(). Order emails go through order-notify.js after the order is saved, inside
  after(); a failed email is logged and must never break an order
- Invoices and packing slips: src/components/invoice/Invoice.js, rules in
  src/lib/invoice.js. Packing slips never show prices. Hide anything that
  shouldn't be on paper with print:hidden; A4 rules are under PRINT in globals.css
- Rate limits are counted in MongoDB, never in memory (Vercel): src/lib/rate-limit.js.
  AUTH_RATE_LIMIT is Better Auth's own limiter (per IP, "rateLimit" collection);
  checkRateLimit(name, userId) is ours (per user, "apiRateLimits", TTL index) and
  returns null or a ready 429 response. Call it after the sign-in/admin check
- Security headers: src/lib/security-headers.js, used by next.config.mjs. A new
  outside service (images, scripts, API calls from the browser) must be added to
  its Content-Security-Policy or the browser blocks it
- Input checks: every API route and server action checks who is calling first,
  then every value (type, allowed list, max length). Helpers in src/lib/validate.js
  (isObjectIdString, parsePage, parseVersion). Never use ObjectId.isValid() on
  browser input: it accepts any 12 characters. Server actions take `payload` and
  read `payload ?? {}`. Account fields (name) are limited in src/lib/user-rules.js
- Sentry (src/lib/sentry/, src/instrumentation*.js) is on only when SENTRY_DSN is
  set. Errors only; console.error on the server is reported too, so never put
  customer data in it. cleanEvent() in options.js removes personal data
- Every env var is listed with a comment in .env.example. Add new ones there
- SEO: every page has metadata (private pages use robots noindex); public
  pages set alternates.canonical. Update src/app/sitemap.js and robots.js when
  adding public or private routes
- /api/db-check works only in development or for admins
- No console.log in app code (scripts may log). console.error for real errors only
- package.json is "type": "module"; scripts and config files are ES modules

## Build order

setup and models, storefront, cart, auth and roles, checkout and orders,
admin dashboard, payment (COD plus WhatsApp ordering; SSLCommerz or bKash later), deploy and README
(10a: deploy prep, done; 10b: deploy on Vercel)

## How to work with me

- One step at a time. Say which file path each file goes in, and briefly why
- Give full files, not partial patches
- Tell me how to test the change, and wait for me to confirm it works
  before the next task
- At the end of each step, update PROGRESS.md
- Git: one commit per logical change, format type(scope): short description
  (feat, fix, style, refactor, docs, chore). The message must say what changed
- Remind me to run git status before git add . and never commit .env files
