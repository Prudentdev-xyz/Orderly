# Orderly: V0 Build Guide

This is the order of work for the V0 prototype shown at the exhibition on Wednesday 9 December 2026. It contains no code. It says what to build, in what order, and how to know each step is done. The [Product Specification](Product%20Description.md) says what each feature does; the [Architecture](Architecture.md) doc says how the parts fit together.

## 1. Ground rules

- **Goal:** one complete path that works end to end: the seller signs in, adds products, shares an order link, the buyer pays in test mode, the order shows Paid, and stock drops.
- **Build thin, then wide.** Finish phases 1 to 4 (the core flow) before any extra tool.
- **Cut order if time runs short:** WhatsApp messages first, then the sales summary, then POS. Never cut the core flow, the three logins or the store page.
- **Money rules:** prices stored as whole kobo; totals computed on the server; payment secret keys only on the server; only the payment provider's signed notification marks an order Paid.
- **Deploy to Vercel from the first day** and commit often, so a working version is always online.

## 2. Build phases

| Phase | What you finish | Steps | When | Checkpoint (you can show this) |
|---|---|---|---|---|
| 1. Setup and database | Accounts, project, tables, access rules | 3 to 4 | Mon 7 Dec, afternoon | Blank app live on Vercel; one seller cannot see another's rows |
| 2. Sign-in and seller CMS | Three logins, business profile, products, categories, store settings | 5 to 6 | Mon evening and night | A seller signs in, adds products and sets her theme |
| 3. Storefront | Public store page, product page, cart, link previews | 7 | Tue 8 Dec, morning | The store opens from its link on a phone |
| 4. Orders and verified payment | Order links, buyer page, test payment, signed notification | 8 to 9 | Tue 8 Dec, late morning | A test payment turns an order Paid exactly once (core demo works) |
| 5. Seller tools | Orders screen, POS, customers, sales summary | 10 to 12 | Tue 8 Dec, afternoon | The seller sees orders, one POS sale, customers and totals |
| 6. Extras, polish and demo | WhatsApp messages, demo data, rehearsal | 13 to 15 | Tue evening, Wed 9 Dec morning | The demo script runs clean twice and a backup video exists |

---

## Phase 1: Setup and database

**Goal:** a deployed empty app, a working database and safe access rules.
**Checkpoint:** the blank app is live on Vercel and a second test seller cannot see the first seller's rows.

### 3. Accounts and keys

Do this first, because phone login can need waiting time.

- GitHub repository, and a Vercel project connected to it.
- Supabase project (database, sign-in, file storage).
- Google sign-in credentials (from Google Cloud) added to Supabase.
- An SMS provider for phone codes, or Supabase test phone numbers as the fallback. Decide this in the first hour.
- Paystack test keys (no business registration needed for test mode). Flutterwave test keys only if you switch provider.
- Keep every key in environment variables, never in the code or the repository.

**Done when:** you have all keys saved safely and a blank app deployed on Vercel.

### 4. Project setup and database

- Create the Next.js app with TypeScript, Tailwind v4, Shadcn UI and Motion, and connect it to Supabase.
- Create the tables from the Architecture doc: sellers, stores, categories, products, variants, customers, orders, order items, payments, payout accounts.
- Store every price as whole kobo. Give orders a long random token for the buyer link.
- Turn on access rules from the start: a seller can read and change only her own rows; the public can read only active stores and their products; orders are read only through the token.
- Create a storage bucket for logos, cover photos and product photos.

**Done when:** you can add a row as one seller and a second test seller cannot see it.

---

## Phase 2: Sign-in and seller CMS

**Goal:** a seller can sign in and manage her products and store.
**Checkpoint:** she signs in with Google, email and phone, adds five products and saves her theme.

### 5. Logins and seller setup

- Google sign-in first, because it is the quickest to confirm.
- Email with a one-time code or link.
- Phone with a one-time code (use the fallback if the SMS provider is not ready).
- After the first sign-in, a short business profile: store name, WhatsApp number (always required), and the bank account for payouts.
- Protect the seller area so signed-out visitors go to the login page.

**Done when:** all three logins reach the seller area, and a new seller is asked for her business profile once.

### 6. Seller CMS: products, categories, store settings

- Products: name, price, photos, stock, category, optional variants. Hide a product instead of deleting it once it has orders.
- Categories: add, rename and order them; they become tabs on the store page.
- Store settings: logo, cover photo, store name, about line, and a colour theme chosen from the presets with a live preview.
- Compress photos before upload so pages load fast on mobile data.

**Done when:** a seller can add five products in two categories, set her theme and see the changes saved.

---

## Phase 3: Storefront

**Goal:** the public store a buyer sees from a shared link.
**Checkpoint:** the store page opens from its link on your phone and looks right in the chosen theme.

### 7. Public store page

- Store home: header with logo, search and cart; cover photo with the store name; category tabs; product grid. Search filters by name.
- Product page with photos, price, variants and add to cart.
- Footer with phone, address, a sign-up box that feeds the customer list, and the "Powered by Orderly" line.
- Floating WhatsApp button that opens the seller's WhatsApp with a prefilled message.
- Page tags set for link previews, so a shared link looks right in WhatsApp and Instagram.
- Apply the chosen theme; check button and text contrast.

**Done when:** the store page loads from its link on your phone and looks right in the chosen theme.

---

## Phase 4: Orders and verified payment

**Goal:** the core flow that makes Orderly different.
**Checkpoint:** a test payment turns an order Paid exactly once and stock drops. If you finish only up to here, you can already give the demo.

### 8. Orders and the buyer order page

- Two ways to create an order: the buyer checks out from the store, or the seller creates one by hand and shares the link.
- The server computes the total from the stored prices, never from the browser.
- Reserve stock with an expiry when an order is created; the reservation is released if it expires unpaid.
- The buyer order page (by token) shows items, total, seller name and the pay button, with no account needed.

**Done when:** a seller can create an order, copy the link, and open it as a buyer in another browser.

### 9. Payment and verification (the trust feature)

- Create the seller's payout destination with the provider (resolve the account name, then create a subaccount), and show the account name back to the seller to confirm.
- When the buyer taps pay, the server starts the payment with the seller's subaccount and the order reference.
- Build the signed-notification endpoint: check the signature, check the amount against the order, store the notification id so a repeat does nothing, then mark the order Paid and reduce stock once.
- The buyer page and seller screen update to Paid after the notification, never from the browser alone.
- Test with the provider's test cards and transfers, including a repeated notification and a wrong amount.

**Done when:** a test payment turns the order to Paid exactly once, and a forged or repeated notification changes nothing.

---

## Phase 5: Seller tools

**Goal:** the business tools around the core flow.
**Checkpoint:** the seller sees her orders, records one POS sale, and sees correct customers and totals. If time is short, cut POS and the summary before anything in phases 1 to 4.

### 10. Seller orders screen

- List of orders with status (awaiting payment, paid, expired), customer, total and date; open one to see items and share the link again.

**Done when:** the seller sees the demo order change to Paid without refreshing for long.

### 11. POS (in-person sales)

- Pick products, set quantities, take payment in cash or by the same verified payment flow, and record the sale so stock and the summary update.

**Done when:** one in-person sale reduces stock and appears in the orders list.

### 12. Customers and sales summary

- Customers: built automatically from orders and the footer sign-up box; shows name, phone, orders and total spent.
- Sales summary: today's and this week's sales, paid orders count, and top products.

**Done when:** both screens show correct numbers for the demo data.

---

## Phase 6: Extras, polish and demo

**Goal:** a demo that runs clean. Wednesday morning has no new features, only rehearsal and bug fixes.
**Checkpoint:** the demo script runs clean twice and a backup video exists.

### 13. WhatsApp messages

- Pre-written messages (payment reminder, order confirmation) that open the seller's WhatsApp with the customer's number and text filled in. This is the first thing to cut if time runs short.

### 14. Polish and demo data

- Add a ready demo seller with a logo, cover photo, three categories and about ten products.
- Check every screen on a phone-sized view.
- Add clear empty states and error messages.
- Use Motion lightly (page and card entrances); skip anything risky.
- Make sure the app clearly says payments are in test mode.

### 15. Demo script and fallbacks

**Script (about four minutes):**

1. State the problem: orders and fake transfer screenshots in chats.
2. Show the seller's store page and change the theme live.
3. Create an order, copy the link, open it as a buyer.
4. Pay in test mode; show the order turning Paid and stock dropping.
5. Show the sales summary and customer list.

**Fallbacks:** record a short screen video of the full flow tonight; keep the demo seller signed in; if the provider is down, show the video; if phone login fails, sign in with Google.

## 16. Open decisions to settle early

- [ ] Payment provider: Paystack or Flutterwave (test mode works for both).
- [ ] Phone codes: real SMS provider or Supabase test numbers.
- [ ] Whether the free plan shows the "Powered by Orderly" line.
- [ ] How long an unpaid order holds stock (suggest 30 minutes for the demo).
- [ ] Checking the Orderly name (domain, app stores, trademark) after the exhibition.
