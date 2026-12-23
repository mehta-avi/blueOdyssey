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
  index.html               Homepage: hero, the build-and-hand-over promise, three doors onward (Services, Examples, How we work), closing invitation
  examples.html            All six scenarios and the order-to-cash walkthrough
  how-we-work.html         The four steps and their deliverables, engagement commitments, FAQ
  contact.html             Growth Assessment form, what happens next, booking link
  privacy.html             Privacy policy (draft, noindex)
  styles.css               Shared styles: tokens, header, footer, page hero, closing band, all components
  pages.css                Sub-page layout styles, loaded after styles.css
  main.js                  Behavior for every page: header, menu, scenarios, example toggle, form, analytics events, hero animation
  robots.txt
  services/
    index.html             The four services in overview
    growth-marketing.html
    operations.html
    ai-technology.html
    business-intelligence.html
  assets/                  Images, logo mark and self-hosted fonts
```

Every page loads the same `main.js` (deferred, at the end of `<body>`); there are no inline scripts. Each feature runs only where its markup is present. Pages that open on artwork (`.hero` or `.page-hero` first in `<main>`) start with a transparent header that turns solid on scroll; the privacy page's header is solid from the start. The scenario picker (examples.html) shows all six scenarios in full.

Open items in the code are marked `TODO(...)`. Search for `TODO(` to find them all.

## Before launch

**Conversion**
- [ ] Connect the contact form: set `data-endpoint` on `#form` in `contact.html` to the form service URL, then send a test inquiry and confirm it arrives.
- [ ] Add the booking link: set `data-booking-url` on `#booking` to the scheduling page (for example Cal.com or Calendly).
- [x] State whether the Growth Assessment is free: it is a free 30-minute call (stated on `contact.html` and in the How we work FAQ). Reply time stated: within one business day.

**Analytics**
- [ ] Add the analytics snippet in `<head>` of every page. `main.js` sends events to `window.plausible` and/or `window.dataLayer` (GTM/GA4) when either is present, on every page:
  `CTA Click` (`cta` is the button's `data-cta`, named `<page>-<place>`), `Section View` (any `<section id>` in `<main>`), `Service Interest` (views of `[data-service]` blocks and clicks on links to a service page), `Scenario View` (`scenario`), `FAQ Open`, `Form Start`, `Form Submit`, `Form Error`, `Booking Click`.
- [ ] Measure qualified leads and booked calls, not only raw form submissions.

**Domain and search**
- [ ] Set up the custom domain.
- [ ] Add `<link rel="canonical">` and absolute `og:url` / `og:image` to every page.
- [ ] Create `sitemap.xml` and uncomment the `Sitemap:` line in `robots.txt`.

**Trust and contact**
- [ ] Set up branded email and add business contact details to the footer on every page.
- [ ] Add the founders and team section (`#about` in `how-we-work.html`, currently `hidden`). Publish only real names, photos and experience.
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

Where the current artwork comes from:

- `hero.jpg`, `morning.jpg`, `passage.jpg`: procedural paintings rendered by `tools/render_art.py` (numpy + Pillow), mapped to the palette ramp.
- `hero-*.webp`, `morning-*.webp`, `passage-*.webp`, `page-*.webp`: resized and cropped WebP versions of those three JPEGs (quality 92). The resize and crop scripts were one-off and are not in the repo.
- `quartet-*.webp` (Services overview and service pages): a separate 4800x2000 painted panorama (seed 7, horizon at 58%) split into four 1200px quarters: AI, Growth, Ops, BI. A second pass removed a dusk darkening on the right of the Ops panel. That generator is not in the repo yet either.
- `mark.svg`: the logo mark (SVG).
- The hero animation is a WebGL sea shader in `site/main.js`, drawn over `hero-*.webp`.

The audit also recommends imagery changes (real business photography, product and workflow visuals). These are pending owner approval. Do not add, replace or edit images, the logo mark or the hero animation without that approval.
