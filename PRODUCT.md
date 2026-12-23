# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Owners and decision-makers of businesses that want to grow revenue, run more efficiently and put AI and technology to practical use, without building large in-house teams. Company size is not a constraint: Blue Odyssey works with businesses of any size. The existing site copy addresses small and medium-sized businesses.

Visitors usually arrive knowing AI matters but not where it applies to their business. They often have no internal technical expertise. They are weighing whether an outside partner can deliver measurable value, and what it will cost.

Open: the typical buyer's role (owner, managing director, operations lead) and the target region or jurisdiction are not yet defined.

## Product Purpose

Blue Odyssey is an AI consultancy. It finds what is holding a business back, then designs and implements the systems, automation, AI and data tools to remove it. The marketing site's job is to turn a qualified visitor into a Growth Assessment enquiry or a booked call. Success means qualified leads and booked calls, not just raw form submissions (README).

## Positioning

An AI consultancy that implements, not just advises. AI and technology are the core lens, applied across four areas: growth and marketing, operations and efficiency, AI and technology implementation, and business intelligence. Blue Odyssey builds, integrates, tests and hands over what it recommends, as one partner rather than several vendors.

Decided (2026-12-22): the site leads with the AI consultancy identity. AI is the core story, and growth, operations, implementation and business intelligence are presented as what AI delivers for the business.

## Operating Context

- Engagement method (four steps, each with a deliverable): Discover & Diagnose → Prioritize & Strategize → Build & Integrate → Measure & Optimize.
- Engagement commitments stated on the site: scope and success measures agreed before work starts; price shown before work begins; software and third-party costs explained up front; testing and acceptance criteria; documentation, training and handover; support defined separately and only if wanted.
- Entry point: a Growth Assessment conversation. Whether it is free or paid, and its scope, is undecided (`TODO(offer)`).
- No on-page tools. The self-assessment checklist and the repetitive-work cost calculator were removed (owner, 2026-12-23: the calculator read as gimmicky). The Examples page shows scenarios and one demonstration workflow instead.

## Capabilities and Constraints

- Static site: plain HTML, CSS and JS in `site/`, no build step and no dependencies. `server.js` is a local preview server only. Deploy `site/` to any static host.
- Pages: homepage, four service pages (`site/services/`), and a draft privacy policy (noindex).
- `main.js` sends conversion events to Plausible and/or GA4 `dataLayer` when present. The event names are listed in the README.
- Not yet connected: form endpoint, booking URL, analytics, custom domain, canonical and OG URLs, sitemap, branded email and contact details.
- Service pages must list only services Blue Odyssey can deliver today. Developing capabilities are labelled as areas of focus (`TODO(scope)`).
- FAQs on project length, IP ownership, data handling, security, third-party subscriptions and support are withheld until policies exist (`TODO(policy)`).

## Brand Commitments

- Name: Blue Odyssey. Slogan in use: "Scale your business, not your overhead."
- Voice in the existing copy: plain, confident and commercially grounded. It speaks to outcomes (revenue, margins, efficiency), uses British spelling in places ("enquiry"), and states limits honestly ("If not, we'll say so").
- Assets: `site/assets/mark.svg` (logo mark), self-hosted Hedvig Sans and Hedvig Serif fonts, hero and section photography (`hero.jpg`, `morning.jpg`, `passage.jpg`), and the hero animation. Do not change the logo mark without owner approval. Owner decision (2026-12-22): the sailboat artwork and hero animation may be replaced, but only by artwork with at least the same striking, memorable "wow" quality. A replacement must be a step up in impact, never a downgrade to generic visuals.
- Copy: may be rewritten, cut and merged freely, provided every factual commitment survives (price shown before work begins, the four-step method, honest labelling of illustrations) and no new claims are added.
- Money figures, if any return, display in the visitor's local currency.

## Evidence on Hand

- Blue Odyssey is an established practice with paying clients (owner-confirmed).
- No client case studies, testimonials, metrics or team bios are in the repo yet. Do not invent any. Case studies go in only once verified and approved by the client (`TODO(proof)`), and preliminary results must be labelled as preliminary.
- The team section (`#about`) stays hidden until real names, photos and experience are supplied (`TODO(team)`).
- The scenarios and the manufacturer order-to-cash walkthrough are illustrations, labelled as not client stories. Keep that labelling.

## Product Principles

1. **Measurable over promised.** Tie every claim to a business result and how it would be measured, and never imply results that aren't evidenced.
2. **Implementation, not advice.** Show the work as built, integrated, tested and handed over.
3. **Honest limits.** Show the price before work starts, explain costs up front, and say plainly when it isn't a good fit. Leave out what the company can't yet support.
4. **Start small, expand on proven value.** No all-or-nothing transformation pitch.
5. **AI to strengthen teams.** AI reduces repetitive work and adds capability. It is not framed as a way to replace people.

## Accessibility & Inclusion

Not formally specified. The README's pre-launch checklist calls for keyboard navigation, visible focus states, colour contrast and screen-reader labels, and for testing on mobile. Working assumption (inferred, unconfirmed): WCAG 2.2 AA.
