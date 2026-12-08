# Orderly: Brand

How Orderly looks, sounds and behaves, everywhere the Orderly name appears. This covers the seller app, the login screens, the buyer order page, the "Powered by Orderly" line, the exhibition stand and anything we post.

> Status: v1.0, December 2026. Logo, colour, type, pattern and usage rules are final, from the brand identity guide in [`brand-identity/`](brand-identity/) (open `Orderly Brand Identity.dc.html`). Where this doc and that guide differ, the guide wins. The name is still a placeholder until trademark and domain checks are done (see the [Product Specification](Product%20Description.md), section 18).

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

## 3. Logo and wordmark

### The name

- In running text write it **Orderly**: capital O, one word, no space and no symbols.
- Do not write ORDERLY in running text, or "Order-ly" or "OrderLy".
- The name is a placeholder until checks are done. Keep it out of anything that is hard to change (printed banners, paid domains) until it is confirmed.

### Logo mark: the Awning Check

A cyan tile that is also a small shopfront. Every seller on Orderly gets their own shop, and every order in it is checked before it counts as Paid.

| Part | What it is |
|---|---|
| Awning | Four scallops across the top. The seller's own shop, without a cart or bag |
| Check | One bold stroke with round ends. The order is verified and Paid |
| Floor | A curved Navy Black and Deep Blue base that grounds the shop and rises to the right |
| Construction | 64-unit grid. Corner radius 22.5% (14.4 units). Check stroke 8 units. Cyan tile, Navy details |

In code: `src/components/brand/orderly-logo.tsx` (`<OrderlyMark>` and `<OrderlyLogo>`). Never redraw it by hand.

### Wordmark

Set in **Geist SemiBold (600), tracking −3.5%**. Lowercase **orderly** is the primary wordmark: approachable without being casual. The capitalised **Orderly** is for legal lines, invoices and running text.

### Lockups and colour variants

Horizontal (mark left of the word) is the default. Stacked (mark above the word) is for square spaces.

| Variant | Tile, details, word | Use on |
|---|---|---|
| `color-light` (full colour) | Cyan tile, Navy details, Navy word | Off-white and other light grounds. **Default** |
| `color-dark` (full colour) | Cyan tile, Navy details, Off-white word | Navy Black and other dark grounds |
| `dark` (all-dark) | Navy tile, details cut out, Navy word | Light grounds only, and on Cyan |
| `white` (all-white) | Off-white tile, details cut out, Off-white word | Dark grounds only, and on Deep Blue |
| `cyan` (single-cyan) | Cyan tile, Navy details, Cyan word | Navy Black |
| `cyan-light` (single-cyan) | Cyan tile, details cut out, Cyan word | Off-white. Never on light blues |

### App icon, favicon and social avatar

- **The mark is the icon.** It is already a rounded tile, so the app icon and favicon use it unchanged at every size (512, 180, 64, 32 and 16 px). In code: `src/app/icon.svg` and `src/app/apple-icon.png` (180 px, square, iOS rounds it).
- **Social avatar** (WhatsApp, Instagram): export at 640 × 640 in the round crop. Primary is Cyan (`color-light`), alternate is Navy (`navy`: Navy tile, Cyan details, Sky Blue band). The round crop keeps the middle scallops, the check and the floor.
- **Cover banner** (social pages): 1500 × 500 on Navy Black. Logo and line in the left half, the swoosh on the right, clear of the avatar overlap at bottom left. Line: "Turn chats into paid orders." Sub-line: "Orders, payments, stock and your store in one app."

### Clear space and minimum size

- Clear space: **x = half the mark height** on all sides. Keep it free of text, edges and other logos.
- Minimum size: horizontal 24 px mark height (25 mm wide in print); stacked 40 px mark height (15 mm in print); mark alone 16 px.

### Logo don'ts

- Don't stretch or squash it.
- Don't rotate or tilt it.
- Don't put the cyan logo on light blues (Sky Blue, Pale Cyan).
- Don't put white text on Cyan (1.9:1).

---

## 4. Colour

### 4.1 Colour roles

Eight colours, named as in the brand identity guide. The Tailwind token names in code are in brackets.

| Swatch | Name | Hex | Role | Use |
|---|---|---|---|---|
| ![#00C7FF](https://placehold.co/24x24/00C7FF/00C7FF.png) | **Bright Cyan** (`signal`) | `#00C7FF` | Primary | Primary buttons, the logo tile, active states, links on dark. Text on it is always Navy Black |
| ![#05131C](https://placehold.co/24x24/05131C/05131C.png) | **Navy Black** (`ink`) | `#05131C` | Primary dark | Body text on light, dark surfaces, headers, app icon background |
| ![#003657](https://placehold.co/24x24/003657/003657.png) | **Deep Blue** (`deep-sea`) | `#003657` | Secondary | Floor band in the mark, headings, secondary surfaces, selected navigation, links on light |
| ![#FAFAFA](https://placehold.co/24x24/FAFAFA/FAFAFA.png) | **Off-white** (`paper`) | `#FAFAFA` | Base | Main light background. Text and logo colour on dark surfaces |
| ![#D3F5FF](https://placehold.co/24x24/D3F5FF/D3F5FF.png) | **Pale Cyan** (`mist`) | `#D3F5FF` | Tint | Info banners, selected rows, illustration base, quiet panels |
| ![#8DDCFF](https://placehold.co/24x24/8DDCFF/8DDCFF.png) | **Sky Blue** (`sky`) | `#8DDCFF` | Support | Pattern bands, charts, secondary text on Navy |
| ![#64DCEC](https://placehold.co/24x24/64DCEC/64DCEC.png) | **Soft Aqua** (`aqua`) | `#64DCEC` | Status | Paid and verified status chips, positive chart values |
| ![#161718](https://placehold.co/24x24/161718/161718.png) | **Neutral Black** (`graphite`) | `#161718` | Neutral | Pattern depth, dark UI chrome, neutral body copy on light |

### 4.2 Readability rules (checked)

Contrast ratios were measured with the WCAG formula. Body text needs at least 4.5:1 (AA) and large text or icons at least 3:1.

| Pair | Ratio | Use it for |
|---|---|---|
| Ink on Paper | 18.0 : 1 | Body text on light screens ✅ |
| Paper on Ink | 18.0 : 1 | Body text on dark screens ✅ |
| **Ink on Signal Cyan** | **9.5 : 1** | **Primary button text** ✅ |
| Signal Cyan on Ink | 9.5 : 1 | Links and accents in dark mode ✅ |
| Signal Cyan on Graphite | 9.1 : 1 | Accents on dark cards ✅ |
| Navy on Soft Aqua | 11.6 : 1 | Text on Paid chips ✅ |
| Navy on Sky Blue | 12.4 : 1 | Text on Sky Blue ✅ |
| Off-white on Deep Blue | 12.1 : 1 | Text on Deep Blue surfaces ✅ |
| Bright Cyan on Deep Blue | 6.4 : 1 | Accents on Deep Blue ✅ |
| Ink on Mist | 16.4 : 1 | Text on tinted banners ✅ |
| Deep Sea on Paper | 12.1 : 1 | Text links on light screens ✅ |
| Deep Sea on Mist | 11.0 : 1 | Links inside info banners ✅ |
| White on Signal Cyan | 2.0 : 1 | ❌ Never. White text on the cyan button is unreadable |
| Signal Cyan on Paper | 1.9 : 1 | ❌ Never for text. Use Deep Sea for links on light screens |
| Aqua or Sky on Paper | 1.5 : 1 | ❌ Never for text. Decoration only |

**The rule to remember:** Signal Cyan is a *background*, never a text colour on light screens. Buttons are cyan with **Ink** text. On light screens, links and cyan-feeling text use **Deep Sea**.

### 4.3 Proportions

Most of any screen is Paper (or Ink in dark mode). Cyan is the signal, so it stays rare.

- About **70%** neutral background (Paper or Ink)
- About **20%** text and surfaces (Ink, Graphite, Mist)
- About **10%** Signal Cyan and Aqua, saved for the one action and the good news

If a screen has three cyan buttons, two of them are wrong. One primary action per screen.

### 4.4 Order status colours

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
- **Paid chips** use a Soft Aqua fill with Navy Black text (11.6:1), as in the brand guide. Paid text on its own (no chip) stays green `#0E7A4E`.
- **Paid** is the most important moment in the product. A short Bright Cyan flash or check animation marks the moment it lands.

### 4.5 Test mode

Payments run in Paystack test mode during the exhibition, but the app shows **no** test mode bar or banner anywhere. Do not add one.

---

## 5. Typography

### Typefaces

- **Geist** for headings and body. Headings use negative tracking; body stays at 0.
- **Geist Mono** for order numbers, amounts in tables, codes and labels.
- Both are free (Open Font License) and self-hosted through `next/font`, so there are no extra requests on slow data.
- Weights loaded: Geist 400, 500, 600, 700; Geist Mono 400, 500.

### Type scale

| Style | Size / line height | Weight | Tracking | Use |
|---|---|---|---|---|
| Display | 56 / 60 | 600 | −3% | Marketing and the exhibition. On phones, 40 / 44 |
| Heading 1 | 40 / 44 | 600 | −2.5% | Big headlines, the Paid total |
| Heading 2 | 28 / 34 | 600 | −2% | Screen titles in the app |
| Heading 3 | 20 / 28 | 600 | −1% | Section and card titles |
| Body | 16 / 24 | 400 | 0 | Default text. Never smaller on inputs (stops iPhone zoom) |
| Small | 14 / 20 | 400 | 0 | Helper text, timestamps |
| Mono label | Geist Mono 13 / 18 | 500 | 0 | `ORDER #1042 · ₦24,500.00` |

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

- **Corner radius:** 12 px on cards and buttons, 999 px (full pill) on status badges and chips, 20 px on sheets and modals. The rounded corners echo the logo tile.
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

### Pattern: the swoosh

Four curved bands fanning out from one corner, each a flat fill in brand colour. Anchor it to a corner or edge, let it bleed off the frame, and keep text on the plain side. In code: `src/components/brand/swoosh.tsx`.

| Tone | Bands, back to front | Ground |
|---|---|---|
| Dark | Neutral Black, Deep Blue, Sky Blue, Bright Cyan | Navy Black |
| Light | Pale Cyan, Sky Blue, Deep Blue, Bright Cyan | Off-white |

Use it on Orderly's own surfaces: the login header, the home page, social covers, the exhibition backdrop and slide covers. **Never** on a seller's store page or behind order details.

### Empty states and illustration

- Build illustrations only from swoosh bands and the mark. No people, products, carts or bags.
- Two or three colours per scene: Pale Cyan base, Sky Blue and Deep Blue bands, Bright Cyan for one focus point.
- Flat fills only. No outlines, gradients, shadows or texture.
- Keep the illustration small, about 160 × 120 in-app, so the message leads.
- Title says what is empty. One sentence says what to do next. One primary button. Example: **No orders yet** / "Share your order link in a chat. New orders will appear here." / **Copy order link**.

In code: `src/components/brand/empty-state.tsx`.

### Photos

- **Real products, real sellers.** In marketing, show phones in hands, sneakers, fabric, bags and hostel corridors. No stock photos of people in suits.
- **Product photos** are the seller's, compressed before upload. Neutral placeholders only (Pale Cyan background with a Lucide image icon in Navy at 40%).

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

### "Powered by Orderly" badge (store footer)

A **28 px pill with its own background**, so it stays readable on any store colour.

- Inside: the 14 px mark, then "Powered by **Orderly**" at 12 px ("Orderly" in 600).
- **Light badge by default** (Off-white pill, Navy text, 1 px Navy 12% outline). **Dark badge on white or very light stores** (Navy pill, Off-white text, 1 px Off-white 16% outline).
- Examples: white or cream store, dark badge; terracotta, green or black store, light badge.
- Links to the Orderly home page. Free plan only; removing it is a possible paid add-on (an open question in the spec).

In code: `src/components/brand/powered-by.tsx`.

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

  /* Type: set by next/font in app/layout.tsx */
  /* --font-sans is Geist, --font-mono is Geist Mono */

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
| Keep Orderly colours out of seller store pages | Put the swoosh or cyan inside a store |
| Say "test mode" out loud in the demo script | Add a test mode bar or banner to the app |
| Plain words: order, link, paid, stock | Jargon: transaction, SKU, settlement |

---

## 13. Brand files

| File | What it is |
|---|---|
| `Docs/brand-identity/Orderly Brand Identity.dc.html` | The brand identity guide v1.0 (logo, colour, type, pattern, usage). Opens in a browser next to `support.js` |
| `Docs/brand-identity/OrderlyLogo.dc.html` | The logo component, with every variant, layout and shape |
| `Docs/brand-identity/uploads/concept-j-awning-check-chosen.png` | The chosen concept: J, Awning Check |
| `Docs/brand-identity/uploads/concept-h-swoosh-check.png` | The other shortlisted concept: H, Swoosh Check (not used) |
| `src/components/brand/` | The logo, swoosh, empty state and "Powered by" badge as React components |
| `src/app/icon.svg`, `src/app/apple-icon.png` | Favicon and Apple touch icon |
| `~/Downloads/Pallette.svg` | The original palette artwork |

Still to make: the share image for link previews (1200 x 630) and the 640 x 640 social avatar exports.
