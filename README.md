# DRAVE

A complete online store for a streetwear brand, with a customer storefront and
an admin dashboard. Built with Next.js and MongoDB, ready to deploy on Vercel.

> Practice project: a template for small fashion businesses in Bangladesh that
> want their own shop instead of selling only through Facebook pages.

---

## For shop owners: what the site does

**Customers can**

- Browse the homepage: a full-screen campaign slider, New Arrivals, Bestsellers
  and featured collections
- Explore curated collections, and read the brand story on the About page
- Search and filter the shop by category, and sort by newest or price
- Open a product, see every photo, pick a color and size, and see live stock
  ("Only 2 left", sold-out sizes crossed out)
- Add to a cart that remembers its contents, and check out with **cash on delivery**
- Order or confirm an order on **WhatsApp** with one tap (the message is
  written for them), or ask a question through the floating chat button
- Create an account, reset a forgotten password by email, save delivery
  addresses, follow their orders and cancel an order before it's confirmed

**The shop owner (admin) can**

- See the day at a glance: revenue, orders today, pending orders, customers,
  a 30-day sales chart and low-stock warnings
- Manage orders: search by order number or phone, move them through
  Pending, Confirmed, Shipped and Delivered, or cancel (stock goes back automatically)
- Add and edit products: upload photos by drag and drop, price and sale price, and stock per color and size;
  mark them as New Arrival or Bestseller, or hide them from the shop
- See every customer with their order count and total spent
- Manage the homepage: switch sections on or off, change their order and texts,
  and edit the slider (photos, headlines and text) without a developer
- Build collections: pick and order products, set a banner, show or hide them,
  and feature them on the homepage

**The owner account (super admin) can also**

- Give staff admin access or take it away, and block accounts (blocked people
  can't sign in). Every change signs that person out at once and is written to
  an activity log: who changed whom, what and when

**Built to be safe and honest**

- Prices and stock are always checked on the server at checkout, so nobody
  can change a price in the browser
- Stock is taken in a database transaction, so two people can't buy the last item
- Admin pages and actions check the admin role on the server every time
- Products that were ever ordered are hidden, never deleted, so order history stays complete

---

## Screenshots

_Add screenshots before showing this to clients. Suggested set:_

| Page | Screenshot |
| --- | --- |
| Homepage (hero + New Arrivals) | `docs/screenshots/home.png` _(placeholder)_ |
| Shop with filters | `docs/screenshots/shop.png` _(placeholder)_ |
| Product page | `docs/screenshots/product.png` _(placeholder)_ |
| Cart drawer and checkout | `docs/screenshots/checkout.png` _(placeholder)_ |
| Customer account and order | `docs/screenshots/account.png` _(placeholder)_ |
| Admin overview | `docs/screenshots/admin-overview.png` _(placeholder)_ |
| Admin product editor | `docs/screenshots/admin-product.png` _(placeholder)_ |
| Mobile views | `docs/screenshots/mobile.png` _(placeholder)_ |

---

## For developers

### Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components), JavaScript only |
| UI | React 19, Tailwind CSS v4, Framer Motion, lucide-react icons |
| Database | MongoDB with the native driver (no Mongoose) |
| Auth | Better Auth (email + password, roles: customer / admin / superadmin) |
| Email | nodemailer (Gmail app password) or Resend |
| Hosting | Vercel + MongoDB Atlas |

### Project structure

```
src/
  app/
    (store)/      storefront: home, shop, products, cart, checkout, account
    (auth)/       sign in, sign up, forgot and reset password
    admin/        dashboard: overview, orders, products, customers, hero
    api/          auth, cart prices, place order, db-check
    sitemap.js, robots.js, not-found.js, error.js
  components/     sections (homepage), product, cart, checkout, account,
                  admin, auth, layout, ui
  lib/            database, auth, orders, products, email, WhatsApp, formatting
  models/         plain JS models: validation and indexes per collection
scripts/          seed.js (sample products and collections), make-superadmin.js
```

`FEATURES.md` lists the features, `PROGRESS.md` the build log and the reasons
behind decisions, `CLAUDE.md` the project rules.

### Run it locally

Needs Node.js 20.9 or newer and a MongoDB database (a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster works).

```bash
git clone <your-repo-url> drave-store
cd drave-store
npm install
cp .env.example .env.local     # then fill in the values (see below)
node --env-file=.env.local scripts/seed.js
npm run dev
```

Open http://localhost:3000.

Other commands:

```bash
npm run lint     # ESLint
npm run build    # production build (needs MONGODB_URI: the homepage is prerendered)
npm start        # run the production build
```

### Environment variables

All of them are listed with comments in `.env.example`.

| Name | Required | What it is |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string. The app always uses the `drave` database |
| `BETTER_AUTH_SECRET` | yes | Random string of 32+ characters that signs session cookies (`npx @better-auth/cli secret`) |
| `BETTER_AUTH_URL` | yes | The site's URL, no trailing slash: `http://localhost:3000` locally, `https://your-domain.com` live |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | for emails | Gmail address and a Google app password; sends password reset and order emails |
| `RESEND_API_KEY`, `EMAIL_FROM` | for emails | Alternative to Gmail for a live shop with its own domain |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for uploads | Cloudinary account (Settings > API Keys) for product and collection images. The secret stays on the server |
| `SENTRY_DSN` | optional | Turns on error tracking with Sentry. Empty: off, nothing is loaded or sent |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | optional | Upload source maps during the build, so Sentry shows the real code lines |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | optional | Shop WhatsApp number like `8801712345678`. Empty hides the WhatsApp buttons |

Without an email sender, emails are printed in the terminal
running `npm run dev`, so the flow still works while developing.

### Seed sample products

```bash
node --env-file=.env.local scripts/seed.js
```

Adds the sample products and creates every database index. Safe to run again:
products are matched by slug and updated. Note that re-running it resets those
products' stock to the sample values.

### Roles: super admin, admins and customers

| Role | Can do |
| --- | --- |
| customer | Shop, order, manage their own account (everyone starts here) |
| admin | The admin dashboard: orders, products, customers (read-only), hero |
| superadmin | Everything an admin can, plus **Users**: make or remove admins, block or unblock accounts |

Create the owner's super admin account once. Sign up on the site first, then run:

```bash
node --env-file=.env.local scripts/make-superadmin.js you@example.com
```

That account is signed out; sign in again and **Admin → Users** appears. From there
the super admin makes other admins. The script is the only way to create a super
admin (it needs the database connection string), and nobody can change or block a
super admin from the website. `--remove` turns a super admin back into an admin.

### Deploy on Vercel

1. **Database:** in MongoDB Atlas, under Network Access, allow connections from
   anywhere (`0.0.0.0/0`), because Vercel's servers don't have fixed IPs.
   Use a database user with a strong password.
2. **Import:** push the project to GitHub, then on vercel.com choose
   **Add New → Project** and import the repository. The defaults
   (Framework: Next.js, `npm run build`) are right.
3. **Environment variables:** in **Settings → Environment Variables** add
   `MONGODB_URI`, `BETTER_AUTH_SECRET` (a new one, not your local one),
   `BETTER_AUTH_URL` (your live URL, e.g. `https://drave-store.vercel.app`),
   an email sender and `NEXT_PUBLIC_WHATSAPP_NUMBER`.
4. **Deploy.** The build prerenders the homepage from the database, so
   `MONGODB_URI` must be set before the first build.
5. **Seed and admin:** if the live site uses a new database, run `seed.js` and
   `make-superadmin.js` from your machine with the live `MONGODB_URI`.
6. **Custom domain:** add it under **Settings → Domains**, then change
   `BETTER_AUTH_URL` to it and redeploy (it's used in emails, the sitemap and share images).

Preview deployments can sign in too: their Vercel URLs are trusted automatically
(`src/lib/site-url.js`).

### SEO

- Page titles and descriptions on every page; canonical URLs for the
  homepage, shop and products; share images from the hero photo or product photo
- `/sitemap.xml` lists the homepage, shop, about, collections, the legal and help
  pages, and every active product
- `/robots.txt` blocks `/admin`, `/account`, `/checkout`, `/api`, the cart and the
  sign-in pages; private pages also send `noindex`

### Security

- **Rate limits**, counted in MongoDB so they work on Vercel. Too many tries get
  a 429 answer with a friendly message. Change them in `src/lib/rate-limit.js`.

  | What | Limit | Counted per |
  | --- | --- | --- |
  | Sign in | 10 in 5 minutes | IP address |
  | Sign up | 10 in 10 minutes | IP address |
  | Forgot password | 5 in 15 minutes | IP address |
  | Place an order | 10 in 10 minutes | customer |
  | Image upload | 100 in 10 minutes | admin |

- **Security headers** on every response, including a Content-Security-Policy
  (`src/lib/security-headers.js`). Add new outside services there
- **Admin pages and actions** each check the role on the server, and all input is
  checked for type, allowed values and length
- **Error tracking** with Sentry when `SENTRY_DSN` is set. Emails, phone numbers,
  addresses, passwords, cookies and form data are not sent (`src/lib/sentry/options.js`)

### Checking the database connection

`GET /api/db-check` returns `{ ok: true, products: <count> }`. It's open in
development; on the live site only a signed-in admin gets an answer
(everyone else gets a 404).

---

## Not yet included

- Online payment (SSLCommerz or bKash). Orders already store `paymentMethod`
  and `paymentStatus` for it
- Coupons, wishlist, product reviews
- Image upload (product and hero images are URLs or files in `public/` for now)
- Email verification on sign-up (the email sender is ready for it)
