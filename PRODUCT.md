# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Owners and decision-makers of businesses that want to grow revenue, run more efficiently and put AI and technology to practical use, without building large in-house teams. Company size is not a constraint: Blue Odyssey works with businesses of any size. The existing site copy addresses small and medium-sized businesses.

Visitors usually arrive knowing AI matters but not where it applies to their business. They often have no internal technical expertise. They are weighing whether an outside partner can deliver measurable value, and what it will cost.

Open: the typical buyer's role (owner, managing director, operations lead) and the target region or jurisdiction are not yet defined.

## Product Purpose

Blue Odyssey is an AI consultancy. It finds what is holding a business back, then designs and implements the systems, automation, AI and data tools to remove it. The marketing site's job is to turn a small-business owner into a booked free 30-minute call. Success means qualified leads and booked calls, not just raw form submissions (README).

## Positioning

An AI consultancy that implements, not just advises. AI and technology are the core lens, applied across four areas: growth and marketing, operations and efficiency, AI and technology implementation, and business intelligence. Blue Odyssey builds, integrates, tests and hands over what it recommends, as one partner rather than several vendors.

Decided (2026-12-22): the site leads with the AI consultancy identity. AI is the core story, and growth, operations, implementation and business intelligence are presented as what AI delivers for the business.

## Operating Context

- Engagement method (four steps, each with a deliverable): Discover & Diagnose → Prioritize & Strategize → Build & Integrate → Measure & Optimize.
- Engagement commitments stated on the site: scope and success measures agreed before work starts; price shown before work begins; software and third-party costs explained up front; testing and acceptance criteria; documentation, training and handover; support defined separately and only if wanted.
- Entry point: a free 30-minute call (owner decision, 2026-12-24). It has one name everywhere: every button reads "Book your free 30-minute call"; the old name "Growth Assessment" is retired. It is a conversation, not a sales pitch: we find where the business is losing leads, hours or money and point to the most valuable first fix. We reply to inquiries within one business day.
- Audience (owner decision, 2026-12-24): small businesses that know AI could help but don't know how to implement it. Plain words over consultant terms. All four services stay, to show range. No starting price is published (pricing is case by case); the price is agreed before work begins. Pricing is explained, never left silent: "Every business is different, so every price is too. We look at what you need, then give you one clear price before any work begins. You decide from there.", under "Big-company systems. Small-business price." Claims are phrased as what we build or aim for ("built to…"), never as guaranteed outcomes. Owner decision (2026-12-24): the site must not say "fixed price", "no retainer" or "no tech knowledge needed" anywhere.
- No on-page tools. The self-assessment checklist and the repetitive-work cost calculator were removed (owner, 2026-12-23: the calculator read as gimmicky). The Examples page shows scenarios and one demonstration workflow instead.

## Capabilities and Constraints

- Static site: plain HTML, CSS and JS in `site/`, no build step and no dependencies. `server.js` is a local preview server only. Deploy `site/` to any static host.
- Pages: homepage, four service pages (`site/services/`), and a draft privacy policy (noindex).
- `main.js` sends conversion events to Plausible and/or GA4 `dataLayer` when present. The event names are listed in the README.
- Not yet connected: form endpoint, booking URL, analytics, custom domain, canonical and OG URLs, sitemap, branded email and contact details.
- Service pages must list only services Blue Odyssey can deliver today. Developing capabilities are labeled as areas of focus (`TODO(scope)`).
- FAQs on project length, IP ownership, data handling, security, third-party subscriptions and support are withheld until policies exist (`TODO(policy)`).

## Brand Commitments

- Name: Blue Odyssey. Slogan in use: "Scale your business, not your overhead."
- Voice in the existing copy: plain, confident and commercially grounded. It speaks to outcomes (revenue, margins, efficiency), uses American spelling throughout ("inquiry", "labeled", "color"), and states limits honestly ("If not, we'll say so").
- Assets: `site/assets/mark.svg` (logo mark), self-hosted Hedvig Sans and Hedvig Serif fonts, Tenor Sans for the wordmark, hero and section photography (`hero.jpg`, `morning.jpg`, `passage.jpg`), and the hero animation. Do not change the logo mark without owner approval. Owner decision (2026-12-24): the logo is the "Midnight and brass" mark and wordmark: a brass sail (quarter-ellipse) over a hull (quarter-ellipse) forming a B, set beside "Blue Odyssey" in Tenor Sans, a flared sans used for the wordmark only (self-hosted, SIL Open Font License). Its colors are retuned to the site palette: `--ink` replaces Midnight, the brass is nudged toward taupe, and light backgrounds are porcelain. The favicon is the mark on an ink tile. Owner decision (2026-12-22): the sailboat artwork and hero animation may be replaced, but only by artwork with at least the same striking, memorable "wow" quality. A replacement must be a step up in impact, never a downgrade to generic visuals.
- Copy: may be rewritten, cut and merged freely, provided every factual commitment survives (price shown before work begins, the four-step method, honest labeling of illustrations) and no new claims are added.
- Money figures, if any return, display in the visitor's local currency.

## Color Palette

Scandinavian precision: cool misty grounds, deep maritime blues, one warm neutral and a single brass accent reserved for the logo. The owner's original eight remain the base. The site's tokens (in `site/styles.css` `:root`) shift some of them slightly cooler to match the artwork's sky, and add three blues, the logo's brass pair and one alert red. All of these are accepted. Use nothing outside this list without owner approval.

**Original eight (owner brief)**

| Name | Hex | Status |
|---|---|---|
| Porcelain | `#F5F3EF` | Accepted. Site uses a cooled variant `#F3F3F0` |
| Linen | `#EAE5DC` | Accepted. Site uses `#E6E7E3` |
| Pale Greige | `#D0CBC1` | Accepted. Site uses `#CFD1CC` |
| Dusty Blue | `#899BA9` | In use as is |
| Slate Blue | `#536B7B` | In use as is |
| Dark Graphite | `#30383D` | In use as is |
| Warm Taupe | `#B7A895` | In use as is |
| Muted Sage | `#6F7973` | Accepted. Site uses a deeper `#5A655F` so text passes contrast |

**Site tokens (the working palette)**

| Token | Hex | Role |
|---|---|---|
| `--porcelain` | `#F3F3F0` | Main page ground; text on dark sections |
| `--linen` | `#E6E7E3` | Secondary ground: forms, alternating sections |
| `--greige` | `#CFD1CC` | Dividers and borders |
| `--mist` | `#8E9EAB` | Ground behind hero and page artwork while it loads; matches the painted sky |
| `--dusty` | `#899BA9` | Decorative only: rules, markers, art accents (never text) |
| `--slate` | `#536B7B` | Secondary text and hairlines (`--hair` is slate at 24% opacity) |
| `--sage` | `#5A655F` | Quiet labels and inactive tabs |
| `--taupe` | `#B7A895` | The one warm accent; decorative only (never text) |
| `--navy` | `#34495A` | Buttons, key headings, links |
| `--graphite` | `#30383D` | Body text |
| `--ink` | `#1F2F3B` | Headlines, dark sections, focus rings |
| `--brass` | `#C4AD8B` | The logo's sail on ink (footer, favicon). Logo only |
| `--brass-deep` | `#977D58` | The logo's sail on light grounds (header). Logo only |
| `--alert` | `#8C3F2F` | Invalid form fields only |

Mists: `rgb(240 238 233 / .5–.72)` (`#F0EEE9`) as a soft veil over artwork behind titles, and porcelain or ink at low opacity for underlines and hairlines on dark or light grounds.

**Contrast (WCAG 2.2 AA, measured)**

- Ink on porcelain 12.4:1. Graphite 10.7:1. Navy 8.4:1. Sage 5.5:1. Slate 5.0:1. All are fine for body text on porcelain. On linen, slate is exactly 4.5:1, right at the AA line, so do not lighten it.
- Porcelain on ink 12.4:1, on navy 8.4:1, on slate 5.0:1.
- On greige, use ink, graphite or navy for text. Slate and sage drop below 4.5:1 there.
- Dusty, taupe, mist and the original Muted Sage `#6F7973` fall below 4.5:1 on light grounds. Keep them off text.

**Artwork** is mapped to this same ramp: misty greige, dusty and slate skies, with navy and ink for the night panel. The AI & Technology panel of the Quartet has a faint warm, rose-tinted sunrise. It is the one tone that sits outside the list. It reads as part of the taupe/linen family at a distance, but a strict regeneration would pull it toward taupe.

## Evidence on Hand

- Blue Odyssey is an established practice with paying clients (owner-confirmed).
- No client case studies, testimonials, metrics or team bios are in the repo yet. Do not invent any. Case studies go in only once verified and approved by the client (`TODO(proof)`), and preliminary results must be labeled as preliminary.
- The team section (`#about`) stays hidden until real names, photos and experience are supplied (`TODO(team)`).
- The scenarios and the manufacturer order-to-cash walkthrough are illustrations, labeled as not client stories. Keep that labeling.

## Product Principles

1. **Measurable over promised.** Tie every claim to a business result and how it would be measured, and never imply results that aren't evidenced.
2. **Implementation, not advice.** Show the work as built, integrated, tested and handed over.
3. **Honest limits.** Show the price before work starts, explain costs up front, and say plainly when it isn't a good fit. Leave out what the company can't yet support.
4. **Start small, expand on proven value.** No all-or-nothing transformation pitch.
5. **AI to strengthen teams.** AI reduces repetitive work and adds capability. It is not framed as a way to replace people.

## Accessibility & Inclusion

Not formally specified. The README's pre-launch checklist calls for keyboard navigation, visible focus states, color contrast and screen-reader labels, and for testing on mobile. Working assumption (inferred, unconfirmed): WCAG 2.2 AA.
