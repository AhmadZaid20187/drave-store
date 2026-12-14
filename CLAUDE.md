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
- src/app/admin with its own layout and an admin role check
- src/lib/db.js for MongoDB, separate from src/lib/auth.js
- src/models/ for product, order, user-profile
- Homepage parts go in src/components/sections, product parts in
  src/components/product, shared layout parts in src/components/layout,
  shared UI in src/components/ui
- Store URLs: product list /shop (?category=...), product page /products/[slug]
- Server components read MongoDB with getDb() directly; cache reads with
  "use cache" + cacheLife + cacheTag("products")

## Decisions (fixes from the old project)

- Products live in MongoDB with stock, not a hardcoded array
- The server re-checks prices and stock at checkout. Never trust browser prices
- No fake WELCOME10 discount. Coupons come later, as real coupons
- Roles: customer and admin, stored as "role" on the Better Auth user
  (additionalFields, input: false), not in userProfiles. Make an admin with
  scripts/make-admin.js. Admin pages and APIs are protected with requireAdmin()
  (src/lib/session.js); proxy.js only does a quick cookie check
- Email verification must not block sign-in until an email sender exists
- Wishlist, reviews, coupons are "Later"
- WhatsApp ordering: links built with buildWhatsAppLink() in src/lib/whatsapp.js,
  number from NEXT_PUBLIC_WHATSAPP_NUMBER (country code, no + or spaces, like
  8801XXXXXXXXX) in .env.local and .env.example. Links open in a new tab with
  rel="noopener noreferrer"

## Build order

setup and models, storefront, cart, auth and roles, checkout and orders,
admin dashboard, payment (COD plus WhatsApp ordering; SSLCommerz or bKash later), deploy and README

## How to work with me

- One step at a time. Say which file path each file goes in, and briefly why
- Give full files, not partial patches
- Tell me how to test the change, and wait for me to confirm it works
  before the next task
- At the end of each step, update PROGRESS.md
- Git: one commit per logical change, format type(scope): short description
  (feat, fix, style, refactor, docs, chore). The message must say what changed
- Remind me to run git status before git add . and never commit .env files
