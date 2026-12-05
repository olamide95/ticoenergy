# Tico Energy Limited — website + owner dashboard

Next.js 14 (App Router, TypeScript, Tailwind, Framer Motion) on Firebase (Auth, Firestore, Storage).

## Run
```bash
npm install
npm run dev          # http://localhost:3000   ·   dashboard at /admin
npm run build && npm start
```
Deploy on Vercel: import the repo and add the variables from `.env.example`.

## Firebase setup (once)
1. **Authentication → Sign-in method:** enable Email/Password, then add the owner's user.
2. **Firestore:** create a document `tico_admins/{that user's UID}` (any field, e.g. `role: "owner"`). Only UIDs listed there can open `/admin`.
3. Publish `firestore.rules` and `storage.rules` (Console, or `firebase deploy --only firestore:rules,storage`).
4. **Authentication → Settings → Authorised domains:** add your live domain.
5. Sign in at `/admin`, go to **Settings → Load starter catalogue**, then edit prices, stock and bank details.

Every collection is prefixed `tico_` (`NEXT_PUBLIC_COLLECTION_PREFIX`) so this site can share a Firebase project without touching its data.

## Demo mode
`NEXT_PUBLIC_DEMO_MODE=true` runs with no Firebase: the data lives in the browser, with sample sales so the dashboard has something to show. The live preview uses this mode.

## What's inside
- **Site:** government-first home page with a live day/night scene of a solar-powered health centre in Abuja; a Government & projects page (sectors, delivery stages with documents, equipment at scale, procurement checklist, 3-step proposal/RFQ form); shop with filters, product pages, cart and checkout; projects with lightbox; about; contact form; floating WhatsApp button.
- **Dashboard:** revenue, gross profit, orders, average order and outstanding balances by period; a revenue/profit chart; sales by category and channel; top products; low-stock and new-lead alerts. Sales & orders (filter, update status/payment, record offline sales, export CSV; stock is deducted automatically). Products, projects and testimonials (CRUD with photo upload). Proposals & leads (organisation, tender reference, scope, locations, timeline; new → contacted → won/lost). Settings (contacts, promotion bar, bank details, delivery fee).

## Replace before launch
- Product prices, cost prices and stock (starter values are placeholders).
- Bank details in Settings.
- The logo is redrawn in SVG (`src/components/Logo.tsx`). Swap in the official vector file if you have it.
- Starter projects use the company's flyer photos. Replace them with documented jobs.
- Testimonials are empty on purpose. Add real ones and the section appears on the home page.
# ticoenergy
