# Blue Odyssey

The marketing site for Blue Odyssey, which helps small and medium-sized businesses increase revenue, improve operational efficiency and implement AI and technology. It is a static site: plain HTML, CSS and JavaScript, no build step and no dependencies.

## Run locally

```sh
npm run dev
```

Then open http://localhost:4321. Set `PORT` to use a different port (`PORT=4399 node server.js`).

`server.js` is a small preview server for local use only. Deploy the contents of `site/` to any static host.

## Layout

```
server.js                  Local preview server (no dependencies)
site/
  index.html               Homepage
  styles.css               All styles (homepage and sub-pages)
  main.js                  Homepage behavior: scenarios, assessment, calculator, form, analytics events, hero animation
  privacy.html             Privacy policy (draft, noindex)
  robots.txt
  services/
    growth-marketing.html
    operations.html
    ai-technology.html
    business-intelligence.html
  assets/                  Images, logo mark and self-hosted fonts
```

Sub-pages do not load `main.js` (it expects homepage elements). Each carries a small inline script for the mobile menu and footer year.

Open items in the code are marked `TODO(...)`. Search for `TODO(` to find them all.

## Before launch

**Conversion**
- [ ] Connect the contact form: set `data-endpoint` on `#form` in `index.html` to the form service URL, then send a test enquiry and confirm it arrives.
- [ ] Add the booking link: set `data-booking-url` on `#booking` to the scheduling page (for example Cal.com or Calendly).
- [ ] State whether the Growth Assessment is free, or its scope and price if paid (`TODO(offer)` in the contact section).

**Analytics**
- [ ] Add the analytics snippet in `<head>` of `index.html`, the service pages and the privacy page. `main.js` sends events to `window.plausible` and/or `window.dataLayer` (GTM/GA4) when either is present:
  `CTA Click`, `Section View`, `Service Interest`, `Scenario View`, `FAQ Open`, `Assessment Start`, `Assessment Complete`, `Calculator Use`, `Form Start`, `Form Submit`, `Form Error`, `Booking Click`.
- [ ] Sub-pages do not emit events yet. Their CTAs carry `data-track="cta"` and `data-cta="service-{slug}"` attributes ready for tracking.
- [ ] Measure qualified leads and booked calls, not only raw form submissions.

**Domain and search**
- [ ] Set up the custom domain.
- [ ] Add `<link rel="canonical">` and absolute `og:url` / `og:image` to every page.
- [ ] Create `sitemap.xml` and uncomment the `Sitemap:` line in `robots.txt`.

**Trust and contact**
- [ ] Set up branded email and add business contact details to the footer on every page.
- [ ] Add the founders and team section (`#about` in `index.html`, currently `hidden`). Publish only real names, photos and experience.
- [ ] Add verified case studies once pilot projects are complete and clients approve (`TODO(proof)`). Label preliminary results as preliminary.
- [ ] Add the remaining FAQs once policies exist: project length, ownership of what we build, client data handling, privacy and security approach, third-party subscriptions, ongoing support, working with existing providers (`TODO(policy)`).
- [ ] Confirm every service listed on the service pages can be delivered today; describe developing capabilities as areas of focus (`TODO(scope)`).

**Privacy and legal**
- [ ] Finalize `privacy.html`: entity and jurisdiction, analytics provider and cookies, form processor, hosting and booking providers, retention period, privacy contact email, applicable rights. Have it legally reviewed.
- [ ] Add a consent mechanism if the chosen analytics or booking tools require one.
- [ ] Once approved, remove the draft notice and the `noindex` meta tag from `privacy.html`.

**Quality**
- [ ] Test on mobile devices (navigation menu, tables on service pages, form).
- [ ] Test the form, all links and navigation, including the service and privacy pages.
- [ ] Review accessibility: keyboard navigation, focus states, color contrast, screen-reader labels.
- [ ] Optimize image sizes and loading.

## Artwork

The audit also recommends imagery changes (real business photography, product and workflow visuals). These are pending owner approval. Do not add, replace or edit images, the logo mark or the hero animation without that approval.
