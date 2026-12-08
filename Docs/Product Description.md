# Orderly: Product Specification

> Version 0.1 · December 2026 · Status: draft for review. The product name is a placeholder until naming, trademark and domain checks are done.

## 1. Overview

Orderly gives a social seller a full shop in one phone and makes sure the seller gets paid safely. The seller builds a simple store page, takes orders from any chat with one payment link, tracks stock, takes in-person sales, and sees a sales summary. The buyer needs no account. It has three parts: a seller app with a website builder, POS, stock, analytics and customer tools; a buyer order page and store page that need no account; and a trust layer (verified payment first, then delivery confirmation and held funds).

**One-line pitch:** Take the order in the chat, get paid safely, and let stock keep itself.

**The problem.** Sellers who run their shop from Instagram and WhatsApp lose track of orders, stock counts and unpaid invoices inside message threads. Buyers send fake transfer screenshots, sellers ship before money lands, and buyers pay strangers with no protection. The best-known tool in this space, Bumpa, asks the seller to build a website and move customers onto it, but customers keep buying inside the chat.

**The solution.** One app that:

- Builds a store page from a template in minutes, with products, prices and an order button
- Creates an order in under a minute and returns a single shareable link
- Confirms payment automatically, so screenshots stop mattering
- Reduces stock the moment an order is paid and warns when stock runs low
- Records in-person sales on a POS screen
- Shows a sales summary: sales, unpaid orders, best sellers and low stock
- Keeps a customer list and sends WhatsApp reminders and campaign messages
- Sends the buyer an automatic receipt
- Adds a delivery code so both sides can prove the order was delivered (Version 2)
- Holds the buyer's money until delivery is confirmed, through a licensed partner (Version 3)
- Accepts dollar and stablecoin payments for buyers abroad (Version 4)

**Why chat-first.** The conversation stays where the buyer already is. Orderly sits behind the chat on the seller's side, and the buyer only taps a link to pay. This is not a marketplace: sellers bring their own buyers, and Orderly never lists products for strangers to browse.

## 2. The problem in detail

These pain points come from how chat-based selling works and from Bumpa's public pages. They must be confirmed in seller interviews before launch.

| Problem | What happens today | Impact |
|---|---|---|
| Orders live in chat threads | The seller scrolls back through DMs to find who ordered what | Missed or duplicated orders |
| Payment cannot be trusted | Buyers send transfer screenshots that can be edited or faked | Seller ships and never gets paid |
| Stock is kept in memory or notes | Items sell out without the seller noticing | Overselling and refunds |
| Unpaid orders are forgotten | No list of who still owes and for what | Lost sales and awkward follow-ups |
| Buyer has no protection | The buyer pays a stranger first and hopes for delivery | Buyers hesitate or demand cash on delivery |
| Existing tools expect a website | Bumpa's core is a website builder with inventory, POS and invoices | Sellers keep chatting and run two systems |
| Quarterly upfront pricing | Bumpa's entry plan is billed quarterly, not monthly | A seller with irregular income may not pay three months at once |
| Delivery is unproven | No record that the item reached the buyer | Disputes with no evidence |

## 3. Target users and personas

The launch market is Nigeria, starting with university students who run small businesses and sell through Instagram and WhatsApp, and the students who buy from them. Most use no business software today. Five personas drive the scenarios in this spec. Names and details are illustrative until interviews confirm them.

| Persona | Who they are | Main need | Key features |
|---|---|---|---|
| Tola, the sneaker seller | 22, 300-level student, sells sneakers and thrift on Instagram, 30 to 50 DMs a day | Turn DMs into orders and know who has paid | Order link, store page, verified payment, stock count |
| Bisi, the fabric and thrift reseller | 23, student, sells fabric and thrift on WhatsApp status and groups, restocks every few weeks | Track stock and unpaid customers | Stock alerts, unpaid list, customer list, WhatsApp reminders |
| Ada, the bag maker | 21, student, sells handmade bags, ships to buyers in other cities and abroad | Get paid safely by buyers she has never met | Delivery code, held funds, dollar payments (later) |
| Femi, the student buyer | 20, student, buys from campus sellers and has been scammed before | Pay without fear of losing money | Clean order page, receipt, delivery or pick-up confirmation |
| Segun, the diaspora buyer | 35, lives in Houston, buys gifts and goods from Nigerian sellers | Pay in dollars and know the item was delivered | Stablecoin or card payment, order tracking |

**Secondary users:** small shops with one or two helpers, delivery riders who confirm drop-off, and developers who may later build on the order and payment API.

**Not the first target:** sellers who already run a full Bumpa store with staff and several locations. Those users need the trust layer later, not a thinner copy of what they have.

## 4. Goals, non-goals and principles

### Goals for Version 1

- A student seller signs up, builds a store page and sends a first order link within 15 minutes.
- Creating an order for a returning product takes under one minute.
- A buyer opens the link or store page and pays without creating an account.
- A paid order is confirmed automatically, with no screenshot checking by the seller.
- Stock reduces by itself when an order is paid, and the seller sees low-stock alerts.
- A seller can record an in-person sale and see the day's sales in under a minute.

### Non-goals for Version 1

- No marketplace or product discovery for strangers
- No holding of buyer funds in V1 (planned for Version 3 through a licensed partner)
- No custom domains, multiple templates or bulk SMS and email in V1 (planned for Version 1.5)
- No staff accounts, multiple locations or loyalty programmes in V1
- No advanced website tools such as blogs, extra pages or search-engine tools in V1

### Product principles

- **Stay in the chat.** The conversation remains in WhatsApp or Instagram; Orderly only supplies the link.
- **Verified, not claimed.** Payment status comes from the payment system, never from a screenshot.
- **Simple before complete.** Every screen must work for a seller with one phone and little time.
- **No account for buyers.** A buyer needs only a phone number and a way to pay.
- **Never touch money we are not licensed to hold.** Funds move through licensed partners.
- **Trust is a feature, built in steps.** Proof of delivery comes before held funds.

## 5. Product components

| Component | What it is | Phase |
|---|---|---|
| Seller app | Mobile-first app for products, orders, stock, customers and the sales summary | V0 |
| Website builder | One template the seller edits (name, logo, colours, banner), generated from the product list and published at a store address | V0 |
| Store page | Public page where buyers browse products and place an order with no account | V0 |
| Order link | A shareable link for one order, built to paste into WhatsApp, Instagram or SMS | V0 |
| Buyer order page | Clean order summary and payment screen, no account needed | V0 |
| Payment confirmation service | Connects to a payment provider and marks orders paid automatically (test mode at the exhibition) | V0 |
| Stock engine | Reduces stock on paid orders and raises low-stock alerts | V0 |
| POS | In-person sale screen: pick items, mark paid in person, stock drops | V0 |
| Sales summary and analytics | Today's and this week's sales, unpaid orders, best sellers, low stock | V0 |
| Customers and campaigns | Automatic customer list and prefilled WhatsApp messages for reminders and announcements | V0 |
| Receipts and invoices | Automatic receipt to the buyer, downloadable invoice, expense log and discount codes | V1 |
| Parity tools | More templates, custom domain, search-engine tools, bulk SMS and email, abandoned-cart reminders, loyalty points, staff accounts, multiple locations, barcode scanning | V1.5 |
| Delivery confirmation | Delivery or pick-up code, shipped status, buyer confirmation, problem report | V2 |
| Seller reputation | Completed and confirmed orders shown to buyers | V2 |
| Escrow and wallet | Held funds through a licensed partner, release rules, dispute review, payouts | V3 |
| Dollar and stablecoin payments | Pay in stablecoin or dollars, hold or convert to naira | V4 |
| Chat integration | Create orders inside WhatsApp Business and Instagram conversations | V5 |
| Advanced growth tools | Back-in-stock messages, deeper analytics, team controls | V5 |

**Version labels:** V0 = the exhibition prototype (9 December 2026), where each item is shown in its simple form; V1 = the first real release, which finishes and hardens everything marked V0 with live payments; V1.5 = depth that closes the gap with Bumpa; V2 to V5 = later releases described in section 16.

## 6. Functional requirements

| ID | Area | Requirement | Phase |
|---|---|---|---|
| FR-01 | Account | Sign up with a phone number and a one-time code | V0 |
| FR-02 | Account | Business profile with name, logo and payout bank account | V0 |
| FR-03 | Products | Create products with name, price, photo and stock count | V0 |
| FR-04 | Products | Support variants such as size or colour, each with its own stock | V0 |
| FR-05 | Orders | Create an order by picking products, quantity, delivery fee, buyer name and phone | V0 |
| FR-06 | Orders | Generate one unique shareable link per order | V0 |
| FR-07 | Orders | Order states: unpaid, paid, shipped, completed, cancelled, expired | V0 |
| FR-08 | Orders | Let the seller record a sale made outside the link (cash or direct transfer) | V0 |
| FR-09 | Buyer page | Show a clean order summary and payment options without requiring an account | V0 |
| FR-10 | Payments | Accept bank transfer and card through a licensed payment provider | V0 |
| FR-11 | Payments | Confirm payment automatically from the provider's signed notification | V0 |
| FR-12 | Payments | Handle underpayment, overpayment and duplicate notifications safely | V1 |
| FR-13 | Stock | Reduce stock when an order is paid and restore it when an unpaid order expires | V0 |
| FR-14 | Stock | Alert the seller when a product falls below a threshold | V0 |
| FR-15 | Receipts | Send the buyer a receipt and keep a copy for the seller | V0 |
| FR-16 | Website builder | Seller adds only a logo, a cover photo and the store name (shown over the cover), then picks a colour theme and writes an about line; everything else on the page builds itself from the product list | V0 |
| FR-17 | Website builder | Generate the public store page from the product list: header with the logo on the left and a search box, currency label (NGN) and cart icon on the right; the cover photo; category tabs; and a product grid showing photo, name, price, variants and stock status. Search filters products by name | V0 |
| FR-18 | Website builder | Buyer can add items to a cart and check out through the same payment flow, with no account | V0 |
| FR-19 | Website builder | Seller can preview, publish, unpublish and share the store link | V0 |
| FR-20 | Website builder | Store page is mobile-first, loads fast and carries a title, description and share image | V0 |
| FR-20a | Website builder | Seller creates categories and assigns products to them; the store page shows All first, then each category as a tab, with the rest under More. An empty category shows a friendly 'No products found' message | V0 |
| FR-20b | Website builder | Store footer shows the seller's phone number and address and a sign-up box for phone or email that adds the visitor to the customer list; a small 'Powered by' line carries the Orderly name on the free plan | V0 |
| FR-20c | Website builder | A floating WhatsApp button on every store page opens a small chat card with the store logo, the store name and a greeting such as 'Hi, welcome to [store], how can we help you today?'; the buyer's message opens in the seller's WhatsApp with the text prefilled | V0 |
| FR-20d | Website builder | Colour themes: the seller picks one of 8 to 10 ready-made themes (for example black and white, cream and brown, deep green, navy, and a dark mode). Each theme sets background, text, buttons and accents together, and the store preview changes live with the seller's own logo and cover photo. Text stays readable on every theme, and the theme is one setting on the store record | V0 |
| FR-21 | POS | In-person sale screen: pick items, mark Paid in person or Paid by transfer, stock drops | V0 |
| FR-22 | Analytics | Sales summary: today's and this week's sales, unpaid orders, best sellers, low stock | V0 |
| FR-23 | Customers | Build a customer list automatically from orders, with order history | V0 |
| FR-24 | Campaigns | Open a prefilled WhatsApp message to one customer or a short list, for reminders and announcements | V0 |
| FR-25 | Invoices | Generate a downloadable invoice and receipt with the business name | V1 |
| FR-26 | Records | Log expenses and show profit alongside sales | V1 |
| FR-27 | Discounts | Create discount codes with a limit on use | V1 |
| FR-28 | Website builder | More templates, extra pages and a blog | V1.5 |
| FR-29 | Website builder | Custom domain with automatic security certificate, a custom brand colour (the seller picks one colour and readable text is chosen automatically), and search-engine tools | V1.5 |
| FR-30 | Campaigns | Bulk SMS and email with credits, and abandoned-cart reminders | V1.5 |
| FR-31 | Growth | Loyalty points, staff accounts, multiple locations and barcode scanning | V1.5 |
| FR-32 | Delivery | Generate a delivery or pick-up code per order and send it to the buyer | V2 |
| FR-33 | Delivery | Seller marks an order shipped with rider or tracking note | V2 |
| FR-34 | Delivery | Buyer confirms receipt with the code or a confirm button | V2 |
| FR-35 | Delivery | Buyer can report a problem: not delivered, wrong item, damaged | V2 |
| FR-36 | Reputation | Show completed and confirmed order counts on the order page | V2 |
| FR-37 | Escrow | Hold buyer payment with a licensed partner until release conditions are met | V3 |
| FR-38 | Escrow | Release funds on delivery confirmation or after an agreed window | V3 |
| FR-39 | Escrow | Refund the buyer if the seller does not ship in time | V3 |
| FR-40 | Disputes | Both sides submit evidence; a reviewer decides the outcome | V3 |
| FR-41 | Wallet | Seller balance split into pending, available and paid out, with bank payout | V3 |
| FR-42 | Dollar payments | Accept stablecoin or dollar payments and let the seller hold or convert them | V4 |
| FR-43 | Chat | Create orders from inside WhatsApp Business and Instagram conversations | V5 |
| FR-44 | Growth | Back-in-stock messages and deeper analytics | V5 |

### 6.1 Store colour themes

A seller picks one of ten ready-made themes (FR-20d). Each theme sets background, text, button and accent together. Button and text pairs are chosen to be easy to read and must be checked with a contrast tool before release. The Sold out label and the cart button keep a fixed readable style on every theme.

| Theme | Suits | Background | Text | Button (button text) | Accent |
|---|---|---|---|---|---|
| Black and White | Streetwear, sneakers, general | `#FFFFFF` | `#111111` | `#111111` (white) | `#6B6B6B` |
| Dark Mode | Streetwear, tech, luxury | `#121212` | `#F5F5F5` | `#FFFFFF` (`#111111`) | `#A3A3A3` |
| Cream and Brown | Thrift, bags, home, natural | `#FAF5EC` | `#2B1D14` | `#5C3A21` (white) | `#C69C6D` |
| Deep Green | Fashion, food, wellness | `#FFFFFF` | `#12261C` | `#0F5132` (white) | `#A7D7B8` |
| Navy | Corporate, electronics, fabrics | `#FFFFFF` | `#0B1B33` | `#0B2E5C` (white) | `#5B8DEF` |
| Royal Blue | General, tech, services | `#F8FAFF` | `#0F172A` | `#1D4ED8` (white) | `#93B4FF` |
| Soft Pink | Beauty, bags, gifts, women's fashion | `#FFF5F7` | `#3A1F29` | `#C2255C` (white) | `#F4A6BD` |
| Warm Red | Food, bold fashion, sales | `#FFFFFF` | `#1A1A1A` | `#C62828` (white) | `#FFB4A9` |
| Sunset Orange | Food, snacks, drinks | `#FFF8F1` | `#2A1608` | `#C2410C` (white; was `#D9480F`, 4.3:1, too low) | `#FFC078` |
| Gold and Black | Luxury, jewellery, premium fabrics | `#0F0F0F` | `#F7F1E3` | `#C9A227` (`#111111`) | `#C9A227` |

For the exhibition, build the first five (Black and White, Dark Mode, Cream and Brown, Deep Green, Soft Pink) if time is short. The custom brand colour comes in V1.5 (FR-29).

## 7. Non-functional requirements

Targets are starting guesses to revisit after the first real orders.

| Category | Requirement | Target |
|---|---|---|
| Speed | Create an order from a saved product | Under 60 seconds for the seller |
| Speed | Buyer order page and store page load on a mobile connection | Under 3 seconds on a typical 4G phone |
| Store pages | Product photos compressed on upload so store pages stay light | Each photo shown at a small file size on the store page |
| Store pages | Publishing a store page needs no deployment | Live within seconds of tapping Publish |
| Payment accuracy | Payment confirmed only from the provider's signed notification | Zero orders marked paid by hand-entered proof |
| Reliability | Duplicate or late payment notifications handled once | No double stock reduction |
| Availability | Order links, store pages and payment confirmation during beta | 99.5% uptime |
| Security | Phone sign-in with one-time codes; sessions expire; payout bank details changeable only after re-verification | No unauthorised payout changes |
| Privacy | Collect only the buyer's name and phone; no card data stored by Orderly | Card data handled only by the payment provider |
| Data protection | Retention policy and deletion on request, in line with the Nigeria Data Protection Act | Reviewed by counsel before launch |
| Low-bandwidth use | Seller and buyer screens work on slow connections and small phones | Core screens usable on 3G |
| Accessibility | Large touch targets, readable text, clear errors | Meets WCAG AA on the order page and store page |
| Offline tolerance | Seller can open recent orders and products with a weak connection | Last synced data viewable offline |
| Maintainability | Automated tests on payment, stock and state rules | Core money and stock logic fully tested |
| Observability | Logs, alerts for failed confirmations and a status page | Alert on any unmatched payment within 5 minutes |

## 8. Use-case scenarios

### Scenario 1: Tola takes her first order from an Instagram DM (V1)

**Story.** A buyer messages Tola asking if white size 43 sneakers are available and what delivery to Ibadan costs.

**Flow**
1. Tola opens Orderly and taps New order.
2. She picks the sneaker, size 43, quantity 1, adds a delivery fee and the buyer's name and phone.
3. Orderly creates the order and shows a link. She taps Share and pastes it into the chat.
4. The order appears in her list as Unpaid.

**Behind the scenes.** Orderly saves the order with a unique link, holds the stock as reserved for a set time, and creates a payment reference with the payment provider.

**Edge cases.** The product is out of stock (Orderly blocks the order and offers to edit quantity). Tola has no signal (the order is saved on the phone and created when she reconnects). She sends the wrong link (she can cancel the order and the link stops working).

### Scenario 2: Femi pays through the link (V1)

**Story.** Femi is wary of paying strangers. He opens Tola's link.

**Flow**
1. The page shows the item, size, price, delivery fee, total and Tola's business name.
2. Femi picks bank transfer or card and pays.
3. The page shows Paid within seconds and offers a receipt.
4. Tola's phone shows a notification: Order paid.

**Behind the scenes.** The payment provider sends a signed notification to Orderly. Orderly checks the signature and the amount, marks the order paid and reduces stock once.

**Edge cases.** Femi underpays (the order stays Unpaid with a note showing the balance). He pays twice (the second payment is flagged for refund). The provider's notification arrives late (the page keeps checking and the status updates when it lands).

### Scenario 3: A fake screenshot stops working (V1)

**Story.** A buyer sends Tola an edited transfer screenshot and demands the item.

**Flow**
1. Tola checks the order in Orderly. It still says Unpaid.
2. She replies in the chat that payment has not arrived and resends the link.
3. The buyer either pays through the link or drops out.

**Behind the scenes.** Only the provider's confirmation changes an order to Paid. A screenshot has no effect on the system.

**Edge cases.** The buyer paid by direct transfer outside the link (Tola can record it as an outside sale after checking her bank).

### Scenario 4: Bisi keeps track of fabric and unpaid customers (V1)

**Story.** Bisi sells fabric by the yard and often forgets who still owes her.

**Flow**
1. Bisi opens the Unpaid list and sees four orders older than two days.
2. She taps Remind on one. WhatsApp opens with a prefilled message and the order link.
3. A low-stock alert tells her that her best ankara print is down to three yards.

**Behind the scenes.** The reminder uses a standard WhatsApp message link, so no message-sending approval is needed. Stock alerts compare the count with her threshold after every paid order.

**Edge cases.** The buyer's phone has no WhatsApp (Bisi copies the link and sends an SMS instead).

### Scenario 5: Ada ships a bag to another city with a delivery code (V2)

**Story.** A buyer in Abuja orders a bag from Ada in Ibadan.

**Flow**
1. The buyer pays through the link and receives a delivery code.
2. Ada marks the order Shipped and adds the rider's name and phone.
3. The rider hands over the bag. The buyer gives the code to the rider or taps Confirm.
4. The order moves to Completed and Ada's confirmed order count goes up.

**Behind the scenes.** The code is checked against the order. If the buyer does nothing for an agreed number of days after shipping, the order completes automatically unless a problem is reported.

**Edge cases.** The buyer loses the code (it can be resent to their phone). The rider cannot reach the buyer (Ada updates the note and the window pauses).

### Scenario 6: A parcel never arrives and funds stay held (V3)

**Story.** A buyer pays N400,000 for a phone and the seller goes silent.

**Flow**
1. The buyer's payment goes into held funds, not to the seller.
2. The seller does not ship within the agreed time.
3. The buyer taps Report a problem and the system refunds automatically for no-shipping.
4. If the seller shipped but the buyer disputes the item, both submit photos and messages and a reviewer decides.

**Behind the scenes.** Funds sit with a licensed partner. Orderly instructs release or refund; it does not hold the money itself.

**Edge cases.** The dispute reviewer needs more evidence (both sides get a request and a deadline). The seller wins after the buyer's refund request (funds release and the buyer's claim is logged).

### Scenario 7: Segun pays from Houston in dollars (V4)

**Story.** Segun wants to buy three bags for relatives and card payments to Nigerian sellers often fail.

**Flow**
1. Ada sends Segun an order link priced in naira with a dollar equivalent.
2. Segun picks stablecoin payment and pays from his wallet or an exchange.
3. The order shows Paid and the funds are held until delivery is confirmed.
4. After delivery Ada chooses to keep the balance in dollars or cash out to naira.

**Behind the scenes.** A licensed partner receives the stablecoin and handles conversion. The rate and fees are shown before Segun confirms.

**Edge cases.** The wrong network is used (the page warns clearly before payment). The rate moves while Segun is paying (the quote expires and refreshes).

### Scenario 8: Tola records a walk-in sale (V1)

**Story.** A customer at a pop-up market pays Tola in cash.

**Flow**
1. Tola taps Record sale, picks the item and marks it Paid in person.
2. Stock reduces and the sale appears in her totals.

**Edge cases.** She records the wrong item (she can edit within a set period, and the change is logged).

### Scenario 9: Tola builds her store page in minutes (V0)

**Story.** Tola is tired of answering the same price questions in DMs. She wants one page she can put in her Instagram bio.

**Flow**
1. Tola opens Store in Orderly and picks the template.
2. She uploads her logo and a cover photo, types her store name (it appears over the cover) and picks a colour theme, such as black and white, watching the live preview change. Her categories become tabs and her products fill the grid by themselves, and the footer shows her phone number and address.
3. She taps Preview, then Publish, and gets her store address.
4. She pastes the address in her bio. A buyer opens it, adds two items to the cart and checks out through the normal payment page.
5. The order shows up in her list as Unpaid, then Paid.

**Behind the scenes.** The store page is not a separate website. One app reads the seller's products and settings by store name and draws the page, so publishing needs no deployment.

**Edge cases.** A product has no photo (the page shows a neutral placeholder). A product sells out (the page marks it Sold out and blocks checkout). The store name is taken (Orderly suggests another).

### Scenario 10: A hostel pick-up with a code (V2)

**Story.** A buyer in another hall orders a pair of shoes from Tola, and they agree to meet at the hostel gate.

**Flow**
1. The buyer pays through the link and receives a pick-up code.
2. Tola chooses Pick-up instead of delivery and sets the meeting point.
3. At the meeting, the buyer checks the item and gives Tola the code.
4. The order moves to Completed.

**Edge cases.** The buyer does not show up (Tola marks it, and the order stays open for a set window). The buyer rejects the item at the meeting (Tola and the buyer both record it, and the order moves to a problem state).

## 9. How it works: architecture

The seller app and the buyer order page both talk to one API service. Payment partners sit behind it, so the chat apps never touch money or stock. One order link carries a sale from chat to confirmed payment. Dashed boxes arrive in later versions (V3 and V4).

```mermaid
flowchart TB
    SA["Seller app<br/>Products, orders, stock"] -->|"pastes link"| CH["WhatsApp, Instagram<br/>Where buyers already are"]
    CH -->|"buyer taps"| BO["Buyer order page<br/>No account needed"]

    subgraph Backend["Backend services"]
        API["API service<br/>Orders, products, stock, order links, receipts"]
        PC["Payment confirmation<br/>Checks signed notices, updates the order"]
        PC -->|"marks order paid"| API
    end

    SA -->|"creates the order"| API
    API -->|"shows the order"| BO

    PP["Payment provider<br/>Cards, bank transfer"] -->|"signed notice"| PC
    API -.->|"instructs release"| EP["Escrow partner<br/>Licensed, holds funds"]
    SC["Stablecoin partner<br/>Dollar payments"] -.->|"pays in dollars"| API

    style API fill:#dbe7f5,stroke:#2f6fd0
    style EP stroke-dasharray: 5 5
    style SC stroke-dasharray: 5 5
```

The seller creates an order and pastes the link into chat. The buyer opens it and pays on the payment provider's checkout. The provider sends a signed notice to payment confirmation, which marks the order paid and reduces stock.

### 9.1 Payment flow (V1)

1. The seller creates an order. The API saves it, reserves the stock and creates a payment reference with the provider.
2. The seller shares the order link in WhatsApp, Instagram or SMS.
3. The buyer opens the order page and chooses bank transfer or card.
4. The provider takes the payment and sends a signed notice.
5. Payment confirmation checks the signature, the amount and the reference, and ignores repeats.
6. The order becomes Paid, stock reduces once, and both sides get a notification and a receipt.

### 9.2 Components and candidate tools

| Layer | Component | Role | Candidate tools |
|---|---|---|---|
| Client | Seller app | Orders, products, stock, summary, store settings | Installable web app (React, Vite, Tailwind) first; native later |
| Client | Buyer order page and store page | Order summary, payment and the public store | Same web codebase, mobile-first, pages drawn from data by store name |
| Backend | API service | Accounts, orders, links, stock, customers, store settings | Supabase (Postgres, auth, functions) or a Node or Django API |
| Backend | Payment confirmation | Verifies signed notices and updates orders | Serverless functions with a queue for retries |
| Backend | Notifications | Seller alerts, buyer receipts, reminder links | Push, SMS provider, WhatsApp message links |
| Cloud | Web hosting | Serves the seller app, order pages and all store pages from one deployment | Vercel or similar |
| Cloud | File storage | Product photos, logos and banners, resized on upload | Supabase Storage or similar |
| Cloud | Domain and DNS | App address and store addresses; custom domains in V1.5 | One owned domain with wildcard subdomains |
| Partner | Payment provider | Cards and bank transfer collection | To select (V0 test mode, V1 live) |
| Partner | Escrow partner | Held funds, release and refund | To select (V3) |
| Partner | Stablecoin partner | Dollar payments and conversion | To select (V4) |

### 9.3 Core data

Seller, store (name, address, template settings, published flag), product, variant, order, order item, payment, customer, receipt, expense, discount code, notification. Later: delivery record (V2), dispute and wallet entry (V3).

### 9.4 Hosting and cloud services for store pages

The website builder does need cloud services, but not one server per seller. Store pages are drawn from data by one deployed app, so a seller's store is a row of settings plus products, and publishing means switching it on.

- **Web hosting:** one deployment serves the seller app, order pages and every store page.
- **Database and sign-in:** stores, products, orders, customers and settings live in one hosted database with phone sign-in.
- **File storage:** product photos, logos and banners are stored in cloud storage and compressed on upload, so store pages stay fast on mobile data.
- **Store address:** at the exhibition and in early V1 each store lives at a path of Orderly's own address (for example app address/store name), which needs no extra domain work. Later, each store can get its own subdomain through wildcard DNS.
- **Custom domains (V1.5):** the seller adds a DNS record, the hosting platform checks it and issues the security certificate automatically.
- **Other services:** the payment provider, a service for receipts and notifications, and later an SMS provider.

Free tiers should cover the exhibition and a small beta. Costs grow with images, traffic and messages, so photo compression and caching matter from day one.

## 10. Trust layer: delivery confirmation and escrow

Trust is built in three steps so that Orderly learns what disputes look like before it holds anyone's money.

| Step | Version | What it adds | What it needs |
|---|---|---|---|
| Verified payment | V1 | The system, not a screenshot, says an order is paid | A licensed payment provider |
| Proof of delivery | V2 | Delivery code, shipped status, buyer confirmation, problem report, seller reputation | No extra licence; Orderly only records events |
| Held funds | V3 | Buyer's money held until delivery is confirmed, refund if the seller never ships, dispute review | A licensed partner that can hold funds, a dispute process, counsel review |

### Release rules for V3 (starting proposal)

- Release on delivery code or buyer confirmation.
- Release automatically after an agreed number of days with no reported problem.
- Refund automatically if the seller does not mark the order shipped within the agreed time.
- Hold funds for review when either side opens a dispute.
- Apply escrow by order value, so small orders can stay on instant release if sellers prefer.

**Dispute flow.** Both sides submit photos and a short statement within a deadline. A reviewer decides to release, refund or split. Every decision is logged and visible to both sides.

**Boundary.** Orderly instructs the partner; it never holds buyer funds in its own account. Which partner can hold funds, and under whose licence, is an open question in section 18.

## 11. Screens and advanced topics

| Surface | Purpose | Key screens and states |
|---|---|---|
| Seller app | Run orders, stock and records from one phone | Home, Products, New order, Order detail, Unpaid list, Customers, Sales summary, Settings |
| Store builder | Build and publish the store page | Template editor, Preview, Publish, Store link |
| POS | Record in-person sales | Pick items, Paid in person or by transfer, Day total |
| Store page (public) | Let buyers browse and order with no account | Product grid, Product detail, Cart, Checkout, Sold out |
| Buyer order page | Let a buyer review and pay | Order summary, Payment, Paid, Expired, Problem report (V2) |
| Delivery screens (V2) | Prove delivery or pick-up | Delivery or pick-up code, Shipped note, Confirm receipt |
| Wallet screens (V3) | Show held and available money | Pending, Available, Paid out, Dispute detail |

### Advanced topics

- **Payment confirmation:** signed notifications, duplicate handling, partial and late payments, and daily reconciliation against the provider's records.
- **Stock integrity:** reserving stock for unpaid orders, releasing it on expiry, and preventing two buyers from taking the last item.
- **Delivery proof and dispute handling:** codes, auto-complete windows and reviewer tooling.
- **Escrow through a licensed partner:** release rules, refunds and payouts.
- **Dollar and stablecoin payments:** partner choice, rate quotes and conversion to naira.
- **WhatsApp Business and Instagram integration:** approval requirements, message costs and policy limits.

This product needs no smart contract in V1 to V3. If stablecoin payments are added in V4, any on-chain element would sit with the licensed partner or a separate module, not in the core order flow.

## 12. Compliance and legal

This section lists the questions to settle with a Nigerian lawyer before launch. It is not legal advice.

- **Payments:** V1 and V2 route all money through a licensed payment provider, so Orderly should not need its own licence for collecting payments. Confirm this with counsel and with the provider.
- **Holding funds (V3):** holding buyer money for a period before release may need a licence or a licensed partner. Settle who holds the funds and under what authority before building V3.
- **Dollar and stablecoin payments (V4):** check the current rules on digital assets in Nigeria and the partner's licences before building.
- **Data protection:** Orderly stores names, phone numbers, addresses and order history, so the Nigeria Data Protection Act applies. Publish a privacy policy, keep data minimal and set a retention period.
- **Consumer protection:** sellers stay responsible for describing goods accurately and honouring returns. Orderly should show seller terms on the order page.
- **Know-your-customer for payouts:** payout to a bank account will need the seller's identity checked, probably by the payment partner.
- **Messaging:** WhatsApp and Instagram have their own business policies. V1 uses plain shareable links and prefilled message links, which avoids approval requirements; V5 integration must follow Meta's rules.
- **Prohibited goods:** write an acceptable-use policy that bans illegal items and fraud, with a process to suspend sellers.

## 13. Risk register

| Risk | Impact | Defence |
|---|---|---|
| First release too large (website builder, POS, analytics and campaigns together) | Late or buggy launch | Build simple versions on shared data; fixed cut order; core flow first |
| Sellers do not switch from chat habits | Low adoption | Keep the link flow to under a minute; test with 10 student sellers before building more |
| Payment provider fails or delays notifications | Orders stuck as Unpaid | Poll the provider as a backup; daily reconciliation; clear status on both screens |
| Duplicate or fake payment notifications | Stock reduced or orders paid wrongly | Verify signatures; make processing idempotent |
| Overselling the last item | Refunds and angry buyers | Reserve stock on order creation; release on expiry |
| Fake or abusive store pages | Buyers scammed, reputation damage | Report button, seller checks, suspension process, acceptable-use policy |
| Slow store pages on mobile data | Buyers leave | Compress photos on upload, keep pages light, test on 3G |
| Hosting and storage cost grows with photos and traffic | Margins shrink | Free tiers first, usage alerts, image limits |
| Seller disappears with held funds (V3) | Buyer loses money | Hold funds with a licensed partner; refund on no shipment |
| Buyer lies about non-delivery (V3) | Seller loses goods | Delivery code, rider details, photo evidence, reviewer decision |
| Dispute workload grows (V3) | Slow decisions | Start with escrow on high-value orders only; clear evidence rules |
| Regulatory change on holding funds or stablecoins | Features blocked | Use licensed partners; get counsel review before V3 and V4 |
| Platform policy limits (V5) | Chat integration blocked or costly | Keep the link-based flow as the main path |
| Bumpa or another tool adds escrow or matches the trust layer | Differentiation weakens | Move fast on trust, and watch Bumpa's updates page |
| Student sellers have low order values and seasonal sales | Low revenue per seller | Free to start, fee per order, later paid tools for growing sellers |
| Data breach | Loss of customer data | Minimal data, encryption, no card storage, access controls |

## 14. Business model

Orderly is free to start and earns when sellers get paid, so it fits sellers who cannot pay a quarter of fees upfront. All fees are shown before a seller or buyer confirms. Prices are to be set after interviews and after comparing payment provider costs.

| Revenue stream | How it works | Phase |
|---|---|---|
| Transaction fee | A small percentage on each order paid through a link or store page, passed on or absorbed by the seller | V1 |
| Paid tools | Custom domain, extra templates, bulk SMS and email credits, staff accounts and multiple locations as add-ons or a monthly plan | V1.5 |
| Escrow fee | A small fee on orders that use held funds | V3 |
| Payout fee | A small fee for instant payout to a bank account | V3 |
| Dollar and conversion margin | A spread on stablecoin or dollar payments converted to naira | V4 |
| Premium plan | Monthly plan for chat integration, deeper analytics and team controls | V5 |

**Main cost:** payment provider fees, partner fees for held funds, dispute review time and messaging costs once chat integration arrives. The fee must cover these before Orderly earns anything.

## 15. Competition and differentiation

The closest competitor is Bumpa. The table below uses only what Bumpa's homepage and pricing page show as of 6 December 2026. Anything marked unconfirmed must be checked inside the Bumpa app and on its updates page before it is quoted.

| Area | What Bumpa shows publicly | This product |
|---|---|---|
| Core product | Website builder with inventory, POS, invoices, expenses, analytics, customer records and campaigns | Same core tools, built simple, plus a chat-first order link |
| Website builder | Templates, custom domain, blog and extra pages on higher plans | One template in V0 and V1; more templates and custom domain in V1.5 |
| Feature depth | Staff accounts, multiple locations, barcode scanning, loyalty points, automated shipping on higher plans | Planned for V1.5; Bumpa is ahead here today |
| Customers | The FAQ says Bumpa does not bring customers and is not a marketplace | Same position; this product also stays out of discovery |
| Pricing | Starter is N15,000 billed quarterly (N5,000 a month); Pro is N30,000 billed quarterly; monthly billing is not offered | Free to start, with a small fee per paid order |
| Currencies | Dollar and other currencies on the Growth plan and above | Dollar and stablecoin payments for small sellers (V4) |
| Payments | Payment gateway, terminal, wallet with interest, reconciliation and a capital product | Verified payment from the order link, then held funds (V3) |
| Buyer protection | No escrow, held funds or dispute process found on the pages opened (unconfirmed) | Delivery code, held funds and dispute review (V2 and V3) |
| Chat | Order links can be shared out; no tool that lives inside the conversation was found (unconfirmed) | Link-first flow now, chat integration later (V5) |
| Complexity | Long feature list with an academy to teach it | One simple job done well, for a seller with one phone |
| Free option | A separate free product, Paperless by Bumpa, is linked from the site | Check what it covers before launch |

Other competitors to check: marketplaces such as Jiji and Jumia (different model: they bring buyers), payment providers that offer payment links, and any local tool offering escrow for social sellers.

### Differentiators

- Chat-first order link, with a simple store page, POS and stock in the same free-to-start app.
- Payment confirmed by the system, not by screenshots.
- Proof of delivery or pick-up and, later, held funds with dispute review.
- Free to start, paid per transaction.
- Built for student and campus sellers: WhatsApp-first, pick-up codes, small orders.
- Dollar and stablecoin payments for small sellers.

**Positioning sentence:** Bumpa helps a seller run the business; Orderly makes sure the seller gets paid safely by a stranger in a chat.

## 16. Roadmap

The roadmap runs in seven phases. Only V0 has dates, because the exhibition is fixed for Wednesday 9 December 2026; the other dates are set after the V0 gate. V0 shows the order flow, the website builder, POS, the sales summary and WhatsApp messages in simple form, and V1 finishes them with live payments. Add a later version only when sellers using the last one ask for it.

Each version ships only after the gate before it is passed. Phases run top to bottom; the exhibition prototype is the current phase.

```mermaid
flowchart TB
    V0["<b>V0 · Exhibition prototype</b> (7 to 9 December 2026)<br/>Order link, website builder, POS, sales summary, customers<br/>and WhatsApp messages, on test-mode payments"]
    G1{{"Gate: the demo runs twice without a fault on the presenting phone"}}
    V1["<b>V1 · First real release</b> (after V0; date to set)<br/>Live payments, receipts and invoices, expenses, discount codes,<br/>and every V0 tool finished and hardened"]
    G2{{"Gate: 50 active sellers and zero wrongly confirmed payments"}}
    V15["<b>V1.5 · Closing the gap</b> (date to set)<br/>More templates, custom domain, bulk SMS and email, loyalty,<br/>staff accounts, multiple locations, barcode scanning"]
    G3{{"Gate: sellers use the new tools every week"}}
    V2["<b>V2 · Delivery and trust</b> (date to set)<br/>Delivery or pick-up code, shipped status, buyer confirmation,<br/>problem report and seller reputation"]
    G4{{"Gate: 70% of shipped orders confirmed by buyers"}}
    V3["<b>V3 · Escrow and wallet</b> (date to set)<br/>Held funds with a licensed partner, refunds, dispute review,<br/>seller wallet and bank payouts"]
    G5{{"Gate: partner signed and counsel sign-off before launch"}}
    V4["<b>V4 · Dollar payments</b> (date to set)<br/>Stablecoin or dollar payment on the same order link,<br/>hold in dollars or cash out to naira"]
    G6{{"Gate: partner licences and Nigerian rules confirmed"}}
    V5["<b>V5 · Chat and growth</b> (date to set)<br/>Orders created inside WhatsApp Business and Instagram,<br/>back-in-stock messages, deeper analytics"]

    V0 --> G1 --> V1 --> G2 --> V15 --> G3 --> V2 --> G4 --> V3 --> G5 --> V4 --> G6 --> V5
    style V0 fill:#dbe7f5,stroke:#2f6fd0
```

Each gate is a test of real use, not of features built.

### 16.1 Exhibition plan (V0)

| Day | Focus | Deliverable |
|---|---|---|
| Monday 7 December | Core flow: sign up, products with variants, create an order, share link, buyer pays in test mode, payment confirmed, stock reduces | One full order working end to end on a phone |
| Tuesday 8 December (morning) | Website builder: one template with colour themes, logo, cover photo, category tabs, search, cart, WhatsApp chat button and footer, published at a store address, buyer checks out from the store page | A published store page that takes an order |
| Tuesday 8 December (afternoon and evening) | POS, sales summary, customer list, WhatsApp messages, demo data for two sellers | Every demo screen reachable and filled with believable data |
| Wednesday 9 December (morning) | No new features; two full test runs on the presenting phone; backup screen recording | A rehearsed three-minute demo |

**Cut order if time runs short:** WhatsApp messages first, then the sales summary, then POS. Keep the core flow and the website builder, and keep the builder to one template.

**Demo story (about three minutes).** Show a store page built from a seller's product list. A buyer messages the seller on Instagram; the seller creates the order and pastes the link; the buyer pays and the seller sees Paid with stock updated. The seller records a walk-in sale on POS, opens the sales summary and sends a WhatsApp reminder. Close with the pitch: Bumpa helps run the business, Orderly gives you the shop tools free to start and makes sure you get paid safely from a stranger in a chat, with delivery confirmation and held funds next. Say clearly that payments are in test mode.

**What not to claim.** Do not show escrow, dollar payments, chat integration, custom domains or bulk SMS as working. Present them as the next versions.

## 17. Success metrics

The north-star metric is **paid orders per month across active sellers**. Signups alone do not count as success. Targets are starting guesses for the first three months after V1 launch.

| Metric | What it shows | Target |
|---|---|---|
| Time to first order link | Onboarding speed | Under 10 minutes median |
| Stores published within 24 hours of signup | Website builder adoption | 60% or more |
| Time to create a repeat order | Daily usability | Under 60 seconds |
| Seller activation | Sellers who send a link within 7 days of signing up | 50% or more |
| Active sellers | Sellers with at least one paid order in the month | 50 |
| Paid orders per month | Real usage | 500 |
| Orders from store pages | Whether the store page earns its place | Tracked monthly |
| Link-to-paid rate | Whether buyers complete payment | 60% or more |
| Payment confirmation time | Reliability | Under 30 seconds after payment |
| Unmatched or wrongly confirmed payments | Core promise | Zero |
| Sellers active in week 4 | Retention | 40% or more |
| Delivery confirmation rate (V2) | Trust layer adoption | 70% of shipped orders |
| Disputes per 100 orders (V3) | Trust and fraud level | Tracked, reviewed weekly |

## 18. Open questions

- [ ] Product name, trademark and domain checks.
- [ ] Which licensed payment provider is used for V1 collections, and what are its fees and settlement times?
- [ ] Which partner can hold buyer funds for V3, and under whose licence?
- [ ] Do sellers want escrow on every order, or only above a set order value?
- [ ] How long should the auto-complete window be after shipping?
- [ ] Who reviews disputes in V3: the team, a partner, or a mix?
- [ ] Does Bumpa already offer any buyer protection inside its app (check Bumpa's own app and its updates page)?
- [ ] What does Paperless by Bumpa cover, and does it overlap with V1?
- [ ] Mobile stack: installable web app first, or a native app?
- [ ] Which stablecoin partner and which network for V4, and what do Nigerian rules require?
- [ ] Meta approval path, message costs and policy limits for V5 chat integration.
- [ ] Seller verification: how much identity checking is needed before payout?
- [ ] Pricing: transaction fee level that covers provider costs and still beats Bumpa's quarterly plans for a small seller.
- [ ] Website builder: should the free plan carry a 'Powered by' line, and what does a seller pay to remove it?
- [ ] Store address: path under Orderly's address for V0 and V1, and when to buy a domain for subdomains.
- [ ] Hosting and storage cost per store once photos and traffic grow.
- [ ] Which campuses to start with, and how many student sellers to interview before V1 is built?
- [ ] Can students pay a per-order fee, or does the fee need to sit on the buyer?
