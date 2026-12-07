# Orderly: Brand

How Orderly looks, sounds and behaves, everywhere the Orderly name appears. This covers the seller app, the login screens, the buyer order page, the "Powered by Orderly" line, the exhibition stand and anything we post.

> Status: v0.1, December 2026. The palette is final from the design file. The name is still a placeholder until trademark and domain checks are done (see the [Product Specification](Product%20Description.md), section 18). The logo and typeface are not designed yet; this doc says what they need to do.

---

## 1. Two kinds of surface, two kinds of style

Orderly has two kinds of surface, and they are styled differently. Keep this straight, because it affects every screen.

| Surface | Whose brand | Colours come from |
|---|---|---|
| Seller app, login, onboarding, settings | **Orderly's** | This doc |
| Buyer order page (`/o/[token]`) | **Orderly's frame, seller's name** | This doc, with the seller's name and logo at the top |
| Public store page (`/s/[store]`) | **The seller's** | The seller's chosen theme (Product Specification, section 6.1) |
| "Powered by Orderly" line in the store footer | **Orderly's** | A small, quiet mark that works on all 10 store themes |
| Pitch deck, exhibition, social posts | **Orderly's** | This doc |

The store page belongs to the seller. Orderly never pushes its cyan into a seller's store. The only Orderly element there is the small footer line.

The buyer order page is where Orderly's own brand matters most, because a nervous buyer like Femi has to trust it. It should look calm, official and identical every time, so buyers learn to recognise it.

---

## 2. Who we are

**What Orderly does:** it gives a social seller a full shop in one phone and makes sure the seller gets paid safely.

**One-line pitch:** Take the order in the chat, get paid safely, and let stock keep itself.

**Positioning:** most shop tools help a seller run the business. Orderly makes sure the seller gets paid safely by a stranger in a chat.

**Who it is for:** student sellers on Instagram and WhatsApp (Tola, Bisi, Ada) and the buyers who pay them (Femi, Segun). Busy, on one phone, often on slow data, and tired of fake transfer screenshots.

### What the brand should make people feel

| Who | Should feel | Because |
|---|---|---|
| Seller | In control | Orders, stock and money are in one tidy place, not lost in DMs |
| Buyer | Safe | The page looks official and says Paid only when money really landed |
| Both | That it is quick | Nothing on screen wastes their time or data |

### Personality

| We are | We are not |
|---|---|
| Calm and sure | Loud or hypey |
| Plain-spoken | Corporate or full of jargon |
| Friendly, like a sharp classmate who has it together | Jokey about money |
| Quick | Rushed or careless |
| Honest about what is live and what is coming | Promising features we have not built |

### Brand values

1. **Verified, not claimed.** We only say Paid when the payment system says Paid. The brand never overstates.
2. **Stay in the chat.** We fit into how people already sell. We do not ask them to change habits.
3. **Simple before complete.** One clear action per screen.
4. **Trust is built in steps.** Proof of payment, then proof of delivery, then held funds.

---

## 3. Name and wordmark

### The name

- Write it **Orderly**: capital O, one word, no space and no symbols.
- Do not write ORDERLY in running text, or "Order-ly" or "OrderLy".
- The name is a placeholder until checks are done. Keep it out of anything that is hard to change (printed banners, paid domains) until it is confirmed.

### Wordmark (to design)

No logo exists yet. When it is made, it must:

- Read clearly at 16 px tall (the "Powered by" line and the phone app icon).
- Work in one colour: Ink on light, Paper on dark, and also in Signal Cyan on Ink.
- Have a square mark (an app icon and favicon) that works at 32 px.
- Avoid a shopping bag, a cart or a padlock. Those are what every shop and payment app uses.

**Direction to explore:** the rounded chevron bands from the palette artwork (`Pallette.svg`) read as forward movement, like an order moving from chat to paid. A single rounded chevron, or an "O" built from one, would tie the mark to that artwork.

### Clear space and minimum size

- Clear space around the wordmark: at least the height of the "O" on every side.
- Minimum size: 16 px tall on screen, 6 mm in print.

---

## 4. Colour

### 4.1 Core palette

These six colours are the brand palette from the design file.

| Swatch | Name | Hex | Role |
|---|---|---|---|
| ![#00C7FF](https://placehold.co/24x24/00C7FF/00C7FF.png) | **Signal Cyan** | `#00C7FF` | The brand colour. Primary buttons, the active tab, focus rings, highlights, and the Paid moment |
| ![#05131C](https://placehold.co/24x24/05131C/05131C.png) | **Ink** | `#05131C` | Main text on light screens, and the dark-mode background |
| ![#161718](https://placehold.co/24x24/161718/161718.png) | **Graphite** | `#161718` | Cards and raised surfaces in dark mode; neutral dark sections |
| ![#64DCEC](https://placehold.co/24x24/64DCEC/64DCEC.png) | **Aqua** | `#64DCEC` | Secondary accent: hover and pressed states, charts, illustration |
| ![#D3F5FF](https://placehold.co/24x24/D3F5FF/D3F5FF.png) | **Mist** | `#D3F5FF` | Soft tinted backgrounds: selected rows, info banners, the empty state |
| ![#FAFAFA](https://placehold.co/24x24/FAFAFA/FAFAFA.png) | **Paper** | `#FAFAFA` | The light-mode page background |

### 4.2 Supporting colours (from the palette artwork)

`Pallette.svg` also uses two extra colours. They are for illustration and marketing graphics, plus one important UI job for Deep Sea.

| Swatch | Name | Hex | Role |
|---|---|---|---|
| ![#003657](https://placehold.co/24x24/003657/003657.png) | **Deep Sea** | `#003657` | Text links on light backgrounds, and the dark band in graphics |
| ![#8DDCFF](https://placehold.co/24x24/8DDCFF/8DDCFF.png) | **Sky** | `#8DDCFF` | Graphics and illustration only |

### 4.3 Readability rules (checked)

Contrast ratios were measured with the WCAG formula. Body text needs at least 4.5:1 (AA) and large text or icons at least 3:1.

| Pair | Ratio | Use it for |
|---|---|---|
| Ink on Paper | 18.0 : 1 | Body text on light screens ✅ |
| Paper on Ink | 18.0 : 1 | Body text on dark screens ✅ |
| **Ink on Signal Cyan** | **9.5 : 1** | **Primary button text** ✅ |
| Signal Cyan on Ink | 9.5 : 1 | Links and accents in dark mode ✅ |
| Signal Cyan on Graphite | 9.1 : 1 | Accents on dark cards ✅ |
| Ink on Aqua | 11.6 : 1 | Text on Aqua chips ✅ |
| Ink on Mist | 16.4 : 1 | Text on tinted banners ✅ |
| Deep Sea on Paper | 12.1 : 1 | Text links on light screens ✅ |
| Deep Sea on Mist | 11.0 : 1 | Links inside info banners ✅ |
| White on Signal Cyan | 2.0 : 1 | ❌ Never. White text on the cyan button is unreadable |
| Signal Cyan on Paper | 1.9 : 1 | ❌ Never for text. Use Deep Sea for links on light screens |
| Aqua or Sky on Paper | 1.5 : 1 | ❌ Never for text. Decoration only |

**The rule to remember:** Signal Cyan is a *background*, never a text colour on light screens. Buttons are cyan with **Ink** text. On light screens, links and cyan-feeling text use **Deep Sea**.

### 4.4 Proportions

Most of any screen is Paper (or Ink in dark mode). Cyan is the signal, so it stays rare.

- About **70%** neutral background (Paper or Ink)
- About **20%** text and surfaces (Ink, Graphite, Mist)
- About **10%** Signal Cyan and Aqua, saved for the one action and the good news

If a screen has three cyan buttons, two of them are wrong. One primary action per screen.

### 4.5 Order status colours

Order states need colours of their own that people read without thinking. The palette has none, so these are added and checked.

| State | Light mode text | Dark mode text | Ratio (on Paper / on Ink) |
|---|---|---|---|
| Paid, Completed | `#0E7A4E` | `#4ADE80` | 5.1 / 10.8 ✅ |
| Unpaid, awaiting payment | `#B45309` | `#FBBF24` | 4.8 / 11.3 ✅ |
| Cancelled, Expired, Problem | `#C62828` | `#F87171` | 5.4 / 6.8 ✅ |
| Shipped, info | `#003657` (Deep Sea) | `#00C7FF` (Signal Cyan) | 12.1 / 9.5 ✅ |
| Muted text, timestamps | `#5B6670` | `#9AA4AE` | 5.6 / 7.4 ✅ |

- Always pair a status colour with a **word** ("Paid", "Unpaid") and ideally an icon. Never colour alone, so colour-blind users are covered.
- Put status text on Paper or white, not on Mist. The Unpaid amber drops to 4.4:1 on Mist.
- **Paid** is the most important moment in the product. Use green for the word, and a short Signal Cyan flash or check animation for the moment it lands.

### 4.6 Test mode

During the exhibition every payment is in test mode, and the docs say to show that clearly. Use a slim amber (`#B45309` text on `#FFF7ED`, or `#FBBF24` on Ink) bar that reads **"Test mode: no real money moves"** at the top of the seller app and the buyer order page. Never style it in cyan, so it can't be mistaken for a brand element.

---

## 5. Typography

### Typeface (proposal)

**Plus Jakarta Sans** for everything: headings, body and numbers.

- Free (Google Fonts, Open Font License), self-hosted through `next/font`, so there are no extra requests on slow data.
- Friendly and modern without being childish. It holds up on cheap Android screens.
- Has tabular figures for prices and totals.
- Fallback stack: `"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.

Load only the weights used: **400, 600 and 700**. One family keeps store and app pages light.

### Type scale (mobile first)

| Style | Size / line height | Weight | Use |
|---|---|---|---|
| Display | 32 / 38 | 700 | Totals on the Paid screen, the sales summary headline |
| H1 | 24 / 30 | 700 | Screen titles |
| H2 | 20 / 26 | 600 | Section titles |
| H3 | 17 / 24 | 600 | Card titles, product names |
| Body | 16 / 24 | 400 | Default text. Never smaller on inputs (stops iPhone zoom) |
| Small | 14 / 20 | 400 | Helper text, timestamps |
| Micro | 12 / 16 | 600 | Badges, the "Powered by" line. Use sparingly |

### Money and numbers

- Naira with the sign and thousands separators: **₦12,500**. Leave out kobo when it is zero, and show it when it is not: **₦12,500.50**.
- Use tabular figures (`font-variant-numeric: tabular-nums`) in lists, totals and the POS, so columns line up.
- Prices are stored in kobo (Architecture doc, section 7). Formatting to naira happens only at display time.
- The total on the buyer page is the largest number on the screen.

---

## 6. Voice and tone

Write the way the docs are written: short sentences, plain words, active voice. A student seller reading on a bus should get it in one glance.

### Rules

- **Say what happened, then what to do.** "Payment not received yet. Resend the link." not "Error: transaction pending verification."
- **Use the seller's words.** Order, link, paid, stock, customer. Not "transaction", "SKU", "inventory unit" or "client".
- **Be exact about money.** "Paid" only after the provider confirms. Never "Payment successful!" from a browser redirect.
- **One idea per sentence.** Keep buttons to two or three words: "Share link", "Record sale", "Mark shipped".
- **No exclamation marks around money.** Calm builds trust. Save warmth for empty states and onboarding.
- **Address the person as "you".** Use "we" for Orderly sparingly.
- **Do not promise the roadmap.** Escrow, dollar payments and chat integration are "coming next", never "available".

### Tone by moment

| Moment | Tone | Example |
|---|---|---|
| Onboarding | Warm, encouraging | "Add your first product. A photo and a price is enough to start." |
| Empty state | Friendly, points to the next step | "No orders yet. Create one and paste the link in your chat." |
| Order paid | Clear, quietly happy | "Paid. ₦18,000 from Femi. Stock updated." |
| Unpaid reminder (WhatsApp prefill) | Polite, not pushy | "Hi Femi, just a reminder about your order from Tola's Kicks. You can pay here: [link]" |
| Error | Plain, blame-free, with a fix | "We couldn't upload that photo. Try a smaller one (under 5 MB)." |
| Fake screenshot situation | Firm, neutral | "This order is still unpaid. Only payments through the link show as Paid." |
| Buyer order page | Reassuring, official | "You're paying Tola's Kicks. Your card details go straight to the payment provider." |

### Words we use and avoid

| Use | Avoid |
|---|---|
| Order link | Payment URL, checkout session |
| Paid, Unpaid | Settled, outstanding, pending verification |
| Stock | Inventory, SKU |
| Customer | Client, user, lead |
| Store page | Website, storefront (in the UI) |
| Record sale | Log transaction |
| Test mode | Sandbox, staging |

---

## 7. Shape, space and layout

- **Corner radius:** 12 px on cards and buttons, 999 px (full pill) on status badges and chips, 20 px on sheets and modals. The rounded corners echo the chevron artwork.
- **Spacing:** a 4 px base grid. Common steps are 4, 8, 12, 16, 24 and 32.
- **Touch targets:** at least 44 by 44 px. Primary buttons are full width on mobile and 48 px tall.
- **Layout:** mobile first, single column. Design for a 360 px wide Android screen before anything bigger.
- **Shadows:** almost none. Use a 1 px border (Ink at 8% on light, Paper at 8% on dark) to separate cards. Shadows cost clarity on cheap screens.

---

## 8. Iconography and imagery

### Icons

- **Lucide** (it ships with shadcn/ui), 1.75 px stroke, 20 or 24 px.
- Outline by default, and filled only for the active tab.
- Keep the same icon for the same idea everywhere: link, paid check, stock box, customer, POS.

### Imagery

- **Real products, real sellers.** In marketing, show phones in hands, sneakers, fabric, bags and hostel corridors. No stock photos of people in suits.
- **The chevron bands** from `Pallette.svg` are the brand's graphic motif. Use them for social banners, the exhibition backdrop, slide covers and the login screen background. Never use them on the store page or behind order details.
- **Product photos** are the seller's, compressed before upload. Neutral placeholders only (Mist background with a Lucide image icon in Ink at 40%).

---

## 9. Motion

The full rules are in the Architecture doc, section 9. In short:

- **Motion for React only**, with no GSAP in V0.
- Animate opacity and transform only, at 150 to 250 ms with ease-out.
- Respect the reduced-motion setting.
- **One moment gets a flourish: Paid.** A short check-mark draw plus a Signal Cyan pulse, under 600 ms. Everything else stays quiet.

---

## 10. Components at a glance

| Component | Light mode | Dark mode |
|---|---|---|
| Primary button | Signal Cyan fill, **Ink** text, Aqua on press | Signal Cyan fill, **Ink** text, Aqua on press |
| Secondary button | Paper fill, Ink text, 1 px Ink 15% border | Graphite fill, Paper text, 1 px Paper 15% border |
| Text link | Deep Sea, underlined | Signal Cyan, underlined |
| Page background | Paper | Ink |
| Card | White, 1 px border | Graphite, 1 px border |
| Selected row or tab | Mist background, Ink text | Signal Cyan at 15%, Paper text |
| Focus ring | 2 px Signal Cyan, 2 px offset | 2 px Signal Cyan, 2 px offset |
| Info banner | Mist background, Ink text, Deep Sea link | Graphite background, Paper text, Signal Cyan link |
| Status badge | Status colour text on white, full pill | Status colour text on Graphite, full pill |
| Test mode bar | Amber, see section 4.6 | Amber, see section 4.6 |

### "Powered by Orderly" line (store footer)

It has to sit quietly on all 10 seller themes, light and dark.

- Micro size (12 px, weight 600) in the **theme's own text colour at 60% opacity**. It never uses cyan, so it never clashes with a seller's theme.
- Wording: "Powered by Orderly", linking to the Orderly home page.
- Free plan only; removing it is a possible paid add-on (an open question in the spec).

---

## 11. Design tokens (Tailwind v4)

For `app/globals.css`. Orderly's own screens use these. The store page swaps in the seller's theme variables instead.

```css
@theme {
  /* Core palette */
  --color-signal: #00C7FF;
  --color-ink: #05131C;
  --color-graphite: #161718;
  --color-aqua: #64DCEC;
  --color-mist: #D3F5FF;
  --color-paper: #FAFAFA;

  /* Supporting */
  --color-deep-sea: #003657;
  --color-sky: #8DDCFF;

  /* Status (light mode) */
  --color-paid: #0E7A4E;
  --color-unpaid: #B45309;
  --color-danger: #C62828;
  --color-muted: #5B6670;

  /* Type */
  --font-sans: "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;

  /* Shape */
  --radius-card: 12px;
  --radius-sheet: 20px;
}

/* Semantic roles, light mode */
:root {
  --background: var(--color-paper);
  --foreground: var(--color-ink);
  --primary: var(--color-signal);
  --primary-foreground: var(--color-ink);
  --link: var(--color-deep-sea);
  --accent: var(--color-mist);
  --muted-foreground: var(--color-muted);
  --ring: var(--color-signal);
}

/* Semantic roles, dark mode */
.dark {
  --background: var(--color-ink);
  --foreground: var(--color-paper);
  --card: var(--color-graphite);
  --primary: var(--color-signal);
  --primary-foreground: var(--color-ink);
  --link: var(--color-signal);
  --muted-foreground: #9AA4AE;
  --color-paid: #4ADE80;
  --color-unpaid: #FBBF24;
  --color-danger: #F87171;
}
```

shadcn/ui reads `--primary` and `--primary-foreground`, so every shadcn button comes out cyan with Ink text, the readable pairing.

---

## 12. Do and don't

| Do | Don't |
|---|---|
| Cyan buttons with Ink text | White text on cyan |
| Deep Sea for links on light screens | Cyan text on Paper or white |
| One primary (cyan) action per screen | Several cyan buttons competing |
| Status as word plus colour plus icon | Status shown by colour alone |
| Say Paid only after the provider confirms | Celebrate a browser redirect |
| Keep Orderly colours out of seller store pages | Put the chevron artwork or cyan inside a store |
| Show "Test mode" clearly in the demo | Let a test payment look like real money |
| Plain words: order, link, paid, stock | Jargon: transaction, SKU, settlement |

---

## 13. Brand files

| File | What it is |
|---|---|
| `~/Downloads/Pallette.svg` | Palette artwork with the rounded chevron bands (1920 x 1080) |
| `~/Downloads/LayiLabs/Rectangle 25.svg` | Graphite `#161718` swatch |
| `~/Downloads/LayiLabs/Rectangle 26.svg` | Paper `#FAFAFA` swatch |
| `~/Downloads/LayiLabs/Rectangle 27.svg` | Signal Cyan `#00C7FF` swatch |
| `~/Downloads/LayiLabs/Rectangle 27-1.svg` | Mist `#D3F5FF` swatch |
| `~/Downloads/LayiLabs/Rectangle 28.svg` | Aqua `#64DCEC` swatch |
| `~/Downloads/LayiLabs/Rectangle 29.svg` | Ink `#05131C` swatch |

Still to make: the wordmark, the square app icon and favicon, the share image for link previews (1200 x 630), and the final typeface decision.
