# Our Planet Barbershop — website

A premium, animated website for **Our Planet Barbershop**, 46 Mohamed Farid Street, Heliopolis, Cairo, with a real online booking system.

**Stack:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Framer Motion, GSAP + ScrollTrigger, Lenis smooth scrolling, Lucide icons, React Three Fiber (one lazy-loaded 3D scene), Supabase (bookings).

---

## 1. Run it locally

Requirements: **Node.js 20.19 or newer**.

```bash
cd our-planet-site
npm install
npm run dev          # http://localhost:5173
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks, then builds the production site into `dist/` |
| `npm run preview` | Serves the production build on http://localhost:4173 |
| `npm run test` | Runs the unit tests (slot logic, phone validation) |
| `npm run typecheck` | Type-checks only |

The site works without any configuration. Until Supabase is connected, the booking form sends the request **through WhatsApp** and clearly tells the client that nothing is booked until the shop confirms.

---

## 2. Pages

| Route | Contents |
| --- | --- |
| `/` | Intro loader, cinematic hero (the shop's backlit oval mirror), brand statement, signature packages, White Friday offers, pinned horizontal gallery, reviews slider, 3D booking call-to-action |
| `/about` | Story, editorial image layout, philosophy, team preview |
| `/services` | Offers, package cards, full price menu (Hair / Beard / Skin / Hands & feet) with Arabic names |
| `/gallery` | Filterable masonry gallery with a full-screen lightbox (keyboard, swipe) |
| `/team` | Barber profiles with "Book with …" buttons |
| `/book` | Booking flow: service → barber → date & time → details |
| `/contact` | Address, phones, WhatsApp, Instagram, opening hours with live "open now", Google map, WhatsApp message form |

Deep links work (`/book?service=vip&barber=ahmed` pre-selects both).

---

## 3. Edit the content

Everything a shop owner would change lives in four files:

| File | What's in it |
| --- | --- |
| `src/config/site.ts` | Address, phone numbers, WhatsApp number, Instagram/Facebook links, **opening hours**, booking rules (slot length, days ahead), optional hero video |
| `src/data/services.ts` | Packages, White Friday offers (switch on/off, optional end date), full price menu, **service durations** |
| `src/data/team.ts` | Barbers: name, role, bio, specialties, photo |
| `src/data/content.ts` | Gallery photos, testimonials, philosophy text |
| `src/data/images.ts` | All photographs in one place |

### Before you launch — replace the placeholders

These were not on the flyers, so the site ships with clearly marked sample values:

- [ ] **Opening hours** in `site.ts` (currently 12 PM – midnight, Thu/Fri until 1 AM, Fri from 2 PM).
- [ ] **Barbers** in `team.ts` (sample names and stock portraits). Keep the `id`s in sync with Supabase (see 4.4).
- [ ] **Testimonials** in `content.ts` are sample text. Replace them with real client reviews (with permission). Don't publish invented reviews.
- [ ] **Photos**: currently Unsplash stock. Put your own photos in `public/images/` and use `local("/images/name.jpg", "description", 4 / 5)` in `images.ts`.
- [ ] **Instagram link** was taken from the QR label on the flyer (`ourplanet.barbershop`). Check it opens your profile. Facebook is hidden until you add a URL.
- [ ] **Service durations** in `services.ts` are estimates. They decide how long a barber is blocked for each booking.
- [ ] **White Friday**: set `offersEndDate` (e.g. `"2026-12-05"`) or `offersActive = false` when the offer ends.
- [ ] Set `VITE_SITE_URL` to your real domain (see 5).

### Hero video (optional)

Put a short, muted MP4 in `public/media/hero.mp4` and set `heroVideo: "/media/hero.mp4"` in `site.ts`. It plays inside the mirror; the photo is used as its poster.

---

## 4. Online booking with Supabase

### 4.1 How it works

- The browser talks to Supabase with the **publishable (anon) key only**. That key is meant to be public.
- Visitors **cannot read or write any table**. Row Level Security is on with no policies, and table privileges are revoked.
- They can call exactly two database functions:
  - `get_busy_slots(date)`: busy time ranges per barber. No names or phone numbers.
  - `create_booking(...)`: validates every field, then inserts the booking.
- **Double booking is impossible.** A PostgreSQL exclusion constraint rejects two active bookings for the same barber whose times overlap, even if two people press "Confirm" in the same instant. The second person sees "That time was just booked" and the free times refresh.
- "Any barber" bookings are assigned to the first free barber on the server.
- Abuse limit: a phone number can hold at most 3 upcoming bookings.
- All times use **Cairo time**, whatever the visitor's device timezone.

### 4.2 Set up (about 5 minutes)

1. Create a free project at [supabase.com](https://supabase.com) (region: Frankfurt `eu-central-1` is closest to Egypt).
2. Open **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. It is safe to run again later.
3. Open **Project Settings → API Keys** (or **API**). Copy:
   - the **Project URL** (e.g. `https://abcd1234.supabase.co`)
   - the **publishable key** (`sb_publishable_…`) or, on older projects, the **anon public** key.
4. Copy `.env.example` to `.env` and fill in:

   ```env
   VITE_SUPABASE_URL=https://abcd1234.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxx
   ```

5. Restart `npm run dev`. The booking button now reads **Confirm booking** and bookings are saved.

> **Never** put the `service_role` / secret key in this project or in any `VITE_` variable. It would be visible to everyone.

### 4.3 See and manage bookings

- **Table Editor → `upcoming_bookings`** lists upcoming appointments with Cairo local times, barber, service, client name and phone.
- To **cancel** a booking, open the `bookings` table and set `status` to `cancelled`. The slot becomes bookable again immediately. Other statuses: `completed`, `no_show`.
- Want an email or a Telegram message for every new booking? Use **Database → Webhooks** on `INSERT` into `bookings` (for example, pointing at a Zapier/Make webhook or an Edge Function).

### 4.4 Adding or renaming a barber

The barber list exists in two places on purpose: the website shows `src/data/team.ts`, and the database validates against the `barbers` table.

```sql
insert into public.barbers (id, name) values ('karim', 'Karim');   -- add
update public.barbers set active = false where id = 'omar';         -- stop taking bookings
```

Use the same `id` in `team.ts`. Don't change an `id` once it has bookings.

### 4.5 Optional hardening

For a busy public site, consider adding a CAPTCHA (e.g. Cloudflare Turnstile) checked in a Supabase Edge Function before calling `create_booking`, to stop automated fake bookings.

---

## 5. Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SITE_URL` | Recommended | Your domain without trailing slash, e.g. `https://ourplanetbarbershop.com`. Used for canonical links, `sitemap.xml`, `robots.txt` and social previews. |
| `VITE_SUPABASE_URL` | For online booking | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | For online booking | Supabase publishable or anon key (public by design) |

---

## 6. Deploy

The project lives in the `our-planet-site` folder, so tell your host that it is the **root directory**.

### Vercel

1. Push the project to GitHub (the `.env` file is ignored on purpose).
2. On [vercel.com](https://vercel.com): **Add New → Project** → import the repository.
3. **Root Directory:** `our-planet-site`. Framework preset: **Vite** (detected automatically; `vercel.json` is included).
4. **Environment Variables:** add `VITE_SITE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
5. **Deploy.** Add your own domain under **Settings → Domains**, then update `VITE_SITE_URL` and redeploy.

### Netlify

1. **Add new site → Import an existing project** → choose the repository.
2. **Base directory:** `our-planet-site`. Build command `npm run build`, publish directory `dist` (both read from `netlify.toml`).
3. Add the same environment variables under **Site configuration → Environment variables**, then deploy.

### GitHub Pages (automatic)

The code lives in the public repository `trza2004122-droid/our-planet-site`. Every push to `main` runs `.github/workflows/pages.yml`, which builds the site under `/our-planet-site/` and publishes it to **https://trza2004122-droid.github.io/our-planet-site/** in about two minutes. The Supabase URL and publishable key come from the repository's **Settings → Secrets and variables → Actions → Variables** (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

To publish a change from this computer:

```powershell
git add -A
git commit -m "Describe the change"
git push
```

Then watch progress under the repository's **Actions** tab.

### Redeploy to Vercel from this computer

This folder is already linked to the Vercel project `our-planet-barbershop` (live at https://our-planet-barbershop.vercel.app) with the Supabase variables set. After editing, run this in the `our-planet-site` folder:

```powershell
npx.cmd vercel@68.0.0 deploy --prod
```

(`npx.cmd` rather than `npx` because PowerShell's script policy on this computer blocks `npx.ps1`.) The `.env.local` file Vercel created holds a short-lived Vercel token: it is git-ignored and never uploaded.

Both configs include the single-page-app fallback (so `/services` etc. load directly), long-term caching for hashed assets, and basic security headers.

---

## 7. Project structure

```
our-planet-site/
├── index.html                 SEO meta, Open Graph, JSON-LD (generated from site.ts)
├── vite.config.ts             build + sitemap/robots/structured-data generation
├── vercel.json / netlify.toml deployment
├── supabase/schema.sql        database, security and booking functions
├── public/
│   ├── brand/                 transparent wordmark, icons, social image (from the shop logo)
│   └── favicon.svg
└── src/
    ├── config/                site.ts (business details), nav.ts
    ├── data/                  services, team, gallery, testimonials, images
    ├── lib/                   time.ts (Cairo slots), booking.ts (Supabase API), calendar.ts (.ics)
    ├── hooks/                 media queries, page meta, open-now status
    ├── context/AppState.tsx   intro state, Lenis instance, menu state
    ├── components/
    │   ├── layout/            Navbar, MobileMenu, Footer, Loader, Page (curtain transitions), PageHeader
    │   ├── motion/            SmoothScroll, Cursor, Magnetic, SplitReveal, ScrubText, ParallaxImage
    │   ├── home/              Hero, Intro, GalleryReel, Testimonials, BookingCta
    │   ├── services/          PackageList, PackageCards, MenuTabs, OfferBand
    │   ├── booking/           BookingFlow, Pickers, Confirmation
    │   ├── gallery/           Lightbox
    │   ├── three/             PlanetScene (lazy-loaded WebGL)
    │   └── ui/                Button, Logo, Img, SectionHead, BrandIcons
    ├── pages/                 Home, About, Services, Gallery, Team, Book, Contact, NotFound
    └── styles/index.css       design tokens (Tailwind @theme), mirror effects, cursor, grain
```

## 8. Design system

- **Colour:** black `#000000`, charcoal `#151517`, bone white `#EEEBE5`, gold `#C8A15A` (light `#ECD8A0`, deep `#8A6A2E`), silver `#C9C9CE`. Gold marks anything you can book or buy; silver marks brand and structure.
- **Type:** Bodoni Moda (display), Archivo with its width axis (text and UI), Amiri for the Arabic menu names. All self-hosted.
- **Signature element:** the backlit oval mirror from the shop floor. It frames the hero and shapes the image masks across the site.

## 9. Accessibility and performance

- Respects **reduced motion**: smooth scrolling, cursor, parallax, 3D and long animations switch off.
- Keyboard-friendly: skip link, visible focus, focus-trapped menu and lightbox, arrow-key tabs, accessible radio groups in the booking form, announced errors.
- The custom cursor and magnetic buttons only run on mouse/trackpad devices.
- Pages are code-split and prefetched when the browser is idle. Three.js loads only on screens ≥ 768 px, near the 3D section, when WebGL is available. The map loads only when scrolled near.
- The intro loader plays once per browser session.
