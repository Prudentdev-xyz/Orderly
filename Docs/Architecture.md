# Orderly: Architecture

Orderly runs as one Next.js app on Vercel, with Supabase for data, login and files and a licensed payment provider for money. Every seller's store is rows of data drawn by that one app, not a separate website.

## 1. Stack

One Next.js project holds the seller app, the buyer order page and every store page. Supabase holds the data, the logins and the files. A licensed payment provider holds the money.

| Layer | Choice | Why | Phase |
|---|---|---|---|
| App framework | Next.js (App Router), React, TypeScript | One project for all three surfaces; the server sends the page tags that WhatsApp and Instagram read for link previews | V0 |
| Styling and components | Tailwind CSS v4, Shadcn UI | Fast, consistent screens; colour themes become one set of variables per store | V0 |
| Animation | Motion for React (Framer Motion) | Small, interruptible interface transitions; GSAP is left out of V0 (section 9) | V0 |
| Database | Supabase Postgres | Sellers, stores, products, orders, customers and payments in one place, with row-level access rules | V0 |
| Login | Supabase Auth: Google, email code or link, phone code | The three methods chosen for V0; phone is the slowest to set up | V0 |
| File storage | Supabase Storage | Logos, cover photos and product photos, compressed in the browser before upload | V0 |
| Server logic | Next.js Server Actions and route handlers on Vercel | Creating orders, starting payments, receiving the provider's signed notification | V0 |
| Payments | A licensed provider in test mode (Paystack assumed), one subaccount per seller | Provider settles each seller's share to the seller's own bank account and sends the Orderly fee to the main account | V0 test, V1 live |
| Hosting | Vercel | One deployment serves every store; no server per seller | V0 |
| Store addresses | Path under the Orderly address; later one product domain with wildcard subdomains | Needs no domain work for the exhibition | V0, then V1 |
| Messages | Prefilled WhatsApp links | No integration needed | V0 |
| SMS and email campaigns | A messaging provider with credits | Needs sender approval and costs money | V1.5 |

## 2. System architecture

Everyone reaches one Next.js app; Supabase and the payment provider sit behind it.

```mermaid
flowchart LR
    subgraph People
        S["Seller<br/>manages the store on a phone"]
        V["Store visitor<br/>opens the store link from a bio or chat"]
        B["Buyer<br/>opens an order link from a chat message"]
    end

    subgraph App["Orderly app on Vercel (Next.js)"]
        SA["Seller app and CMS<br/>products, categories, themes,<br/>orders, POS, customers"]
        SP["Store pages<br/>public store, search, cart,<br/>tags for link previews"]
        BO["Buyer order page<br/>order summary and pay,<br/>no account needed"]
        SL["Server logic<br/>Server Actions, route handlers,<br/>orders, stock, payments,<br/>checks signed notifications"]
    end

    subgraph Supabase
        PG["Postgres<br/>sellers, stores, products, orders"]
        AU["Auth<br/>Google, email, phone code"]
        ST["Storage<br/>logos, covers, product photos"]
    end

    PP["Payment provider<br/>test mode first"]

    S --> SA
    V --> SP
    B --> BO
    App <-->|"data, login and files"| Supabase
    SL -->|"start payment"| PP
    PP -->|"signed notification"| SL

    style SL fill:#dbe7f5,stroke:#2f6fd0
```

Every surface is a route in the same app. Only the server logic (highlighted) talks to the payment provider, and an order is marked paid only from the provider's signed notification, never from the browser.

## 3. Users and roles

Only the seller signs in. Buyers and store visitors reach Orderly through links and never create an account.

| Role | Who | How they get in | What they can reach |
|---|---|---|---|
| Seller | A student or small shop owner | Google, email code or phone code | The seller app, limited to her own store, products, orders and customers |
| Buyer | Someone sent an order link in a chat | A link with a long random token | One order page, for that order only |
| Store visitor | Someone who opened a store link | The public store address | The public store page, cart and checkout |
| Orderly reviewer (V3) | Decides disputes when escrow arrives | Internal sign-in | The dispute queue |

## 4. User flows

Three kinds of people use Orderly. The seller works in the seller app, the buyer works from an order link, and a store visitor works from the store link. Neither the buyer nor the visitor ever creates an account.

### 4.1 Seller: set up the store

A seller goes from sign-in to a published store in six steps.

```mermaid
flowchart LR
    A["1. Sign in<br/>Google, email or phone code"] --> B["2. Business profile<br/>name, logo, WhatsApp number,<br/>bank account"]
    B --> C["3. Products<br/>categories, photos, price,<br/>stock and variants"]
    C --> D["4. Store look<br/>name, logo, cover photo,<br/>colour theme with preview"]
    D --> E["5. Preview and publish<br/>check it on a phone,<br/>then switch the store on"]
    E --> F["6. Share the link<br/>paste the store address<br/>in a bio or a chat"]
    style E fill:#dbe7f5,stroke:#2f6fd0
```

The seller does this once, then adds products and changes the look whenever she likes.

### 4.2 Seller: run a sale

Every sale ends with the seller seeing Paid, not a screenshot.

```mermaid
flowchart LR
    A["1. New order<br/>pick products, quantity,<br/>delivery fee, buyer name"] --> B["2. Share the order link<br/>paste it into WhatsApp,<br/>Instagram or SMS"]
    B --> C["3. Buyer pays<br/>the provider confirms with<br/>a signed notification"]
    C --> D["4. Order shows Paid<br/>stock drops once, receipt<br/>goes to the buyer"]
    D --> E["5. Hand over the goods<br/>mark the order shipped,<br/>then completed"]
    E --> F["6. Review the day<br/>sales summary, customers,<br/>WhatsApp reminders"]
    style D fill:#dbe7f5,stroke:#2f6fd0
```

A payment is trusted only when the provider's signed notification arrives. The seller never has to judge a screenshot.

### 4.3 Buyer: pay from an order link

A buyer pays from one link, with no account.

```mermaid
flowchart LR
    A["1. Open the order link<br/>from a chat message"] --> B["2. See the summary<br/>items, delivery fee, total<br/>and the seller's name"]
    B --> C["3. Choose how to pay<br/>bank transfer or card"]
    C --> D["4. Pay with the provider<br/>card details stay with<br/>the provider"]
    D --> E["5. See the receipt<br/>the order shows Paid once<br/>the provider confirms"]
    E --> F["6. Seller is told<br/>the seller sees Paid and<br/>stock updates"]
    style E fill:#dbe7f5,stroke:#2f6fd0
```

An unpaid order expires after a set time and its reserved stock is released. The buyer stays in the chat for the conversation and only taps the link to pay.

### 4.4 Store visitor: shop from the store link

A store visitor can browse, add to cart and pay without signing up.

```mermaid
flowchart LR
    A["1. Open the store link<br/>from a bio or a chat"] --> B["2. Browse<br/>category tabs, search<br/>and the product grid"]
    B --> C["3. Open a product<br/>photos, price, variants<br/>and stock status"]
    C --> D["4. Add to cart<br/>check items and quantities"]
    D --> E["5. Name and phone<br/>only the buyer's name and<br/>phone are collected"]
    E --> F["6. Pay on the order page<br/>the same payment flow<br/>as an order link"]
    style F fill:#dbe7f5,stroke:#2f6fd0
```

The WhatsApp button on every store page opens a chat with the seller. A visitor who checks out creates an order in the same way as an order link, so the seller's list, stock and customer records work the same either way.

## 5. Seller CMS

The seller manages everything the store shows from one place in the seller app. The seller app has eight areas, all reached from one sign-in.

```mermaid
flowchart LR
    SA["Seller app<br/>after sign-in"]
    SA --> H["Home and sales summary<br/>today and this week, unpaid orders, best sellers, low stock"]
    SA --> O["Orders<br/>list by state, new order, order detail, share link, shipped or completed"]
    SA --> P["Products<br/>add and edit, photos, variants, stock counts, low-stock alert"]
    SA --> C["Categories<br/>create and rename; each one becomes a tab on the store page"]
    SA --> ST["Store<br/>name, logo, cover photo, colour theme, about line, preview and publish"]
    SA --> POS["POS<br/>in-person sale: pick items, mark Paid in person or Paid by transfer"]
    SA --> CU["Customers<br/>list built from orders, order history, prefilled WhatsApp message"]
    SA --> SE["Settings<br/>business profile, WhatsApp number, bank account, store link"]
    style P fill:#dbe7f5,stroke:#2f6fd0
    style C fill:#dbe7f5,stroke:#2f6fd0
    style ST fill:#dbe7f5,stroke:#2f6fd0
```

Highlighted: the content the public store page is drawn from.

- **Data, not deployment.** Products, categories and store settings are rows in the database. Saving a change shows on the public store page the next time it loads; nothing is rebuilt or redeployed.
- **Photos.** Logos, cover photos and product photos are compressed in the browser, then stored in Supabase Storage.
- **Access.** A seller can read and change only her own rows. Database access rules enforce this, not just the screens.
- **Orders keep history.** A product that has past orders is hidden from the store, not deleted, so old orders stay correct.
- **One source for the store page.** The store page is drawn from the product list, the categories and the store settings, so there is no second place to update.

## 6. Order and payment sequence

Only the provider's signed notification can mark an order Paid.

```mermaid
sequenceDiagram
    participant Buyer
    participant Provider as Payment provider
    participant Server as Orderly server
    participant DB as Database

    Buyer->>Server: 1. open the order link
    Server->>DB: 2. load the order
    Server->>Provider: 3. create the payment
    Buyer->>Provider: 4. buyer pays
    Provider->>Server: 5. signed notification
    Server->>DB: 6. mark Paid and reduce stock once
    Server->>Buyer: 7. show the receipt; seller sees Paid
```

- **Step 3.** The payment is created with the seller's subaccount, so the provider settles her share to her own bank account and sends the Orderly fee to the main account.
- **Step 5.** The server checks the notification's signature and the amount before it trusts it. A browser redirect after payment never marks an order paid.
- **Step 6.** Marking Paid and reducing stock happen once, even if the provider sends the same notification twice.
- **Money amounts** are stored as whole numbers of kobo, never decimals.

## 7. Data model

These are the tables V0 needs. Prices are whole numbers of kobo, and every table that belongs to a seller carries her id so access rules can filter on it.

| Table | Holds | Key fields | Links to |
|---|---|---|---|
| sellers | One row per signed-in seller | login id, name, WhatsApp number | stores, payout accounts |
| stores | The public store's settings | name, address slug, logo, cover photo, colour theme, about line, published or not | sellers |
| categories | The tabs on the store page | name, display order | stores |
| products | What the store sells | name, price, photos, stock count, hidden flag | stores, categories |
| variants | Size or colour options | label, stock count | products |
| customers | People who ordered or subscribed | name, phone | sellers |
| orders | One sale, from a link, the store or POS | state, total, delivery fee, link token, expiry, source | sellers, customers |
| order items | What was bought | quantity, price at the time of sale | orders, products, variants |
| payments | Each provider payment attempt | provider reference, amount, state, notification id (unique) | orders |
| payout accounts | Where the seller is paid | bank, account number, confirmed account name, provider subaccount code | sellers |

The unique notification id on payments is what stops a repeated notification from being processed twice. Order states are unpaid, paid, shipped, completed, cancelled and expired, as in the product specification.

## 8. Routes and rendering

The paths are proposals. What matters is who sees each route and whether it is built on the server.

| Route | Who | Rendering | Notes |
|---|---|---|---|
| `/s/[store]` | Store visitor | Built on the server, cached briefly | Title, description and share image tags so chat previews work |
| `/s/[store]/[product]` | Store visitor | Built on the server | Photos, price, variants, stock status |
| `/s/[store]/checkout` | Store visitor | Server action creates the order | Then sends the visitor to the order page |
| `/o/[token]` | Buyer | Built on the server, never cached | Order summary and payment; token is long and random |
| `/app` and below | Seller | Signed in, mostly in the browser | The eight areas of the seller app |
| `/login` | Seller | Server and browser | Google, email code, phone code |
| `/api/webhooks/payments` | Provider only | Server only | Checks the signature and amount; safe to call twice |

## 9. Animation and front-end choices

Use Motion for React (the library formerly called Framer Motion) in V0, and leave GSAP out. Motion fits React components directly, so it handles screen transitions, cart and menu movement and the live theme preview with little code. GSAP is stronger for long timelines and scroll-driven effects, which a store page does not need, and running two animation systems adds code that every visitor downloads on mobile data.

- Animate opacity and transform only, and keep movements short.
- Respect the visitor's reduced-motion setting.
- Keep store pages light: a seller's cover photo and product photos matter more to load time than animation.
- Add GSAP later only for a marketing site or a scroll effect that Motion cannot do. If you use it commercially, check its current licence terms first.

## 10. Security and money rules

These rules must hold in every release.

- **Only a verified notification marks an order paid.** The server checks the provider's signature and the amount, and the notification id is stored so a repeat does nothing.
- **Totals are computed on the server from product rows.** The browser never sends a price that is trusted.
- **Sellers see only their own rows.** Database access rules enforce this on every seller-owned table.
- **Order links use long random tokens** and unpaid orders expire, which releases reserved stock.
- **Provider secret keys live only on the server.** They are never sent to the browser.
- **Bank details are checked before use.** The account name returned by the provider is shown to the seller and confirmed before a subaccount is created, because money sent to a wrong account is not recoverable by the provider.
- **Collect little personal data.** Buyers give a name and phone number. No card data is stored. The Nigeria Data Protection Act applies, as set out in the product specification.
- **Uploads are limited** by file type and size.

## 11. Build order for V0

Build in this order, so a working core exists before any extra.

1. Monday 7 December: project set up on Vercel and Supabase, Google sign-in first, then email and phone sign-in.
2. Monday: database tables and access rules, then products with photos and stock.
3. Monday: orders, the order link and the buyer order page.
4. Monday: payments in test mode: a subaccount per demo seller, the payment, and the signed-notification endpoint.
5. Tuesday 8 December, morning: categories, store settings, colour themes and the public store page with search and cart.
6. Tuesday afternoon: POS, sales summary, customers and WhatsApp messages.
7. Wednesday 9 December, morning: no new features. Set up two differently branded demo sellers and rehearse until the demo runs twice without a fault on the presenting phone.

If time runs short, cut WhatsApp messages first, then the sales summary, then POS. Keep all three sign-in methods, the core order flow and the one-template store page.

## 12. Open questions

- [ ] Which payment provider: Paystack or Flutterwave?
- [ ] Can a Starter (unregistered) business account use split payments for sellers, and does its collection limit count the sellers' shares?
- [ ] Do Supabase phone sign-in and test phone numbers work well enough for the demo?
- [ ] Is the name Orderly free as a domain, an app name and a trademark in Nigeria?
- [ ] Does the free plan carry a Powered by Orderly line, and what does a seller pay to remove it?
- [ ] When do unpaid orders expire, and how long is stock reserved?
