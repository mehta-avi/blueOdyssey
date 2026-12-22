const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)");

/* ---- Measurement --------------------------------------------------- */
/* Sends conversion events to Plausible and/or a GTM/GA4 dataLayer when
   either is on the page. Otherwise it does nothing, and it never throws. */
function track(name, props = {}) {
  try { window.plausible?.(name, { props }); } catch {}
  try { if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: name, ...props }); } catch {}
}
const fired = new Set(), first = key => !fired.has(key) && !!fired.add(key);
const words = (el, n = 80) => el.textContent.trim().replace(/\s+/g, " ").slice(0, n);

/* The service a link or block is about ("operations"), or null. */
const serviceOf = el => el.dataset.service || el.closest("[data-service]")?.dataset.service
  || (el.getAttribute("href") || "").match(/services\/([a-z-]+)\.html/)?.[1]?.replace(/^index$/, "") || null;

document.addEventListener("click", e => {
  const el = e.target.closest("[data-track], a[href], #faq summary");
  if (!el) return;
  if (el.matches("summary")) { if (!el.parentElement.open) track("FAQ Open", { question: words(el) }); return; }
  if (el.dataset.track) track("CTA Click", { cta: el.dataset.cta || el.dataset.track, text: words(el) });
  else if (el.matches("a[href$='contact.html'], a[href*='contact.html#']")) track("CTA Click", { cta: el.closest("nav, footer") ? "nav" : "link", text: words(el) });
  if (el.dataset.track === "booking") track("Booking Click");
  const service = el.matches("a[href]") && !el.closest("nav, footer, .crumbs") && serviceOf(el);
  if (service) track("Service Interest", { service, action: "click" });
});

/* Every section in main with an id reports once when it comes into view;
   anything marked data-service reports a service view instead.        */
if ("IntersectionObserver" in window) {
  const views = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target: el }) => {
    if (!isIntersecting) return;
    views.unobserve(el);
    if (el.dataset.service) track("Service Interest", { service: el.dataset.service, action: "view" });
    else track("Section View", { section: el.id });
  }), { rootMargin: "0px 0px -40% 0px" });
  $$("main section[id]:not([hidden]), main [data-service]").forEach(el => views.observe(el));
}

/* ---- Header -------------------------------------------------------- */
/* Over artwork (.hero or .page-hero first in main) the header starts
   transparent and turns solid after ~80px of scroll. Pages without
   artwork carry class="top solid" in their markup and stay that way.
   --top-h always holds the header's real height.                      */
const root = document.documentElement, header = $(".top"), menu = $(".menu");
const art = $("main")?.firstElementChild;
if (header && art?.matches(".hero, .page-hero")) {
  let ticking = false;
  const setSolid = () => { ticking = false; header.classList.toggle("solid", scrollY > 80); };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(setSolid); } }, { passive: true });
  setSolid();
}
if (header) {
  const fit = () => { if (!header.classList.contains("open")) root.style.setProperty("--top-h", `${header.offsetHeight}px`); };
  fit();
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(header); else addEventListener("resize", fit);
}

/* ---- Menu ---------------------------------------------------------- */
if (header && menu) {
  const toggle = open => { header.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.textContent = open ? "Close" : "Menu"; };
  menu.addEventListener("click", () => toggle(!header.classList.contains("open")));
  $("#nav")?.addEventListener("click", e => { if (e.target.closest("a")) toggle(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && header.classList.contains("open")) { toggle(false); menu.focus(); } });
}

/* ---- Scenarios ----------------------------------------------------- */
const areas = [
  { name: "Customer acquisition", line: "A new enquiry arrives on a Tuesday evening.",
    impact: "Enquiries aren’t followed up consistently, so qualified opportunities go cold.",
    intervention: "CRM setup, lead assignment, reminders and follow-up automation.",
    measure: "Response time, follow-up completion and conversion rate.",
    now: [["7:40 pm", "The enquiry lands in a shared inbox."], ["Wednesday", "Two colleagues each assume the other replied."], ["Friday", "A callback. The prospect chose another supplier."]],
    then: [["7:41 pm", "Acknowledged and assigned to a named owner."], ["7:45 pm", "The prospect books a call from your calendar."], ["Wednesday", "Your team joins the call already briefed."]] },
  { name: "Marketing performance", line: "Month end: did the marketing work?",
    impact: "Budget follows assumption, and underperforming channels keep receiving spend.",
    intervention: "Campaign tracking, CRM attribution and one view from channel to customer.",
    measure: "Cost per qualified lead, acquisition cost by channel, marketing-sourced revenue.",
    now: [["The numbers", "Clicks and impressions across four dashboards."], ["The question", "No one knows which became customers."], ["The decision", "The budget is renewed on assumption."]],
    then: [["The numbers", "One view tracing each customer to its channel."], ["The question", "Revenue or just attention: now you can tell."], ["The decision", "Budget moves toward what performs."]] },
  { name: "Operational continuity", line: "The only person who knows the process is on leave.",
    impact: "Work stalls without key people, errors rise, and growth stops at their capacity.",
    intervention: "Standardized processes, digital SOPs and workflow automation, with clear task ownership.",
    measure: "Cycle time, error and rework rates, processes running without escalation.",
    now: [["Morning", "An order stalls. Its steps are undocumented."], ["Midday", "Colleagues call them on leave for help."], ["Evening", "The order goes out late, with an error."]],
    then: [["Morning", "The order follows a documented, automated workflow."], ["Midday", "An exception is flagged, with handling guidance."], ["Evening", "Everything dispatched. Nobody’s leave interrupted."]] },
  { name: "Customer experience", line: "A long-standing customer gets in touch with a problem.",
    impact: "Scattered history and slow, inconsistent replies put loyal customers at risk.",
    intervention: "One customer history, AI-assisted routine replies, clear escalation to your team.",
    measure: "First response time, resolution time, repeat contacts and customer retention.",
    now: [["First", "They explain the issue twice, to two people."], ["Next", "Your team digs through email for their history."], ["Finally", "Resolved, but they feel like a ticket number."]],
    then: [["First", "Their history is ready the moment they call."], ["Next", "AI drafts routine replies; others reach a person."], ["Finally", "Your team has time for what matters."]] },
  { name: "Financial workflows", line: "It’s the last day of the month.",
    impact: "Cash arrives late, and month-end reporting comes too late to inform decisions.",
    intervention: "Automated invoicing and approvals, payment monitoring and follow-ups, automated reporting.",
    measure: "Job completion to invoice, days sales outstanding, time to close the month.",
    now: [["Invoices", "Typed by hand from job notes."], ["Late payments", "Chased when someone remembers."], ["The report", "Two weeks later, too late to act."]],
    then: [["Invoices", "Prepared as each job completes, ready to approve."], ["Late payments", "Followed up courteously, on schedule."], ["The report", "Ready next morning, in plain language."]] },
  { name: "Business intelligence", line: "A simple question: how is the business doing?",
    impact: "Disconnected data, decisions on intuition, and problems found only once costly.",
    intervention: "Executive dashboards fed by your existing tools, with alerts when indicators change.",
    measure: "Reporting lead time, data accuracy and how early issues are caught.",
    now: [["Where you look", "Five systems, two spreadsheets and a group chat."], ["What you find", "Three different answers."], ["What you do", "Rely on intuition, and find out later."]],
    then: [["Where you look", "One dashboard, fed by the tools you use."], ["What you find", "One answer, and what changed since last week."], ["What you do", "Act on an alert while it’s small."]] },
];
/* <div class="picker"> renders all six scenarios; data-scenarios="2,4,0"
   limits and orders them.                                              */
const side = (cls, title, rows) =>
  `<div class="lane ${cls}"><h4>${title}</h4><ol class="track">${rows.map(([t, x]) => `<li><small>${t}</small><span>${x}</span></li>`).join("")}</ol></div>`;
const frame = a => `<dl class="frame">${[["What it costs", a.impact], ["What we would build", a.intervention], ["How we would measure it", a.measure]]
  .map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>`;
const full = a => `<h3>${a.line}</h3><div class="lanes">${side("now", "Before", a.now)}${side("then", "With AI", a.then)}</div>${frame(a)}`;

$$(".picker").forEach((picker, p) => {
  const list = $(".areas", picker), story = $(".story", picker);
  if (!list || !story) return;
  const picks = (picker.dataset.scenarios || "").split(",").filter(s => s.trim() !== "").map(Number).filter(i => Number.isInteger(i) && areas[i]);
  const shown = picks.length ? picks : areas.map((_, i) => i);
  if (!story.id) story.id = `story-${p}`;
  list.innerHTML = shown.map((i, k) => `<button type="button" role="tab" id="${story.id}-tab-${k}" aria-controls="${story.id}">${areas[i].name}</button>`).join("");
  const tabs = [...list.children];
  const show = (k, animate) => {
    const a = areas[shown[k]];
    tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === k); t.tabIndex = j === k ? 0 : -1; });
    story.setAttribute("aria-labelledby", tabs[k].id);
    story.classList.toggle("swap", !!animate);
    story.innerHTML = full(a);
    if (animate) track("Scenario View", { scenario: a.name });
  };
  list.addEventListener("click", e => { const t = e.target.closest("button"); if (t) show(tabs.indexOf(t), true); });
  list.addEventListener("keydown", e => {
    const at = tabs.indexOf(document.activeElement), n = tabs.length;
    const i = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: n - 1 }[e.key];
    if (i === undefined || at < 0) return;
    e.preventDefault();
    const k = (i + n) % n;
    show(k, true); tabs[k].focus();
    tabs[k].scrollIntoView?.({ block: "nearest", inline: "nearest" });
  });
  show(0);
});

/* ---- Example: before / with AI ------------------------------------- */
const flowStatus = $("#flow-status");
/* The section holding the radios gets .is-ai (keep class="examples" on it for the styles). */
const flowSection = flowStatus && ($("input[name=flow-state]")?.closest("section") || $("#examples"));
if (flowSection) {
  const section = flowSection;
  section.addEventListener("change", e => {
    if (e.target.name !== "flow-state") return;
    const ai = e.target.value === "ai";
    section.classList.toggle("is-ai", ai);
    flowStatus.textContent = ai ? "Showing the workflow with AI." : "Showing the workflow before.";
  });
}

/* ---- Cost of repetitive work --------------------------------------- */
/* Money is shown in the visitor's own currency, chosen from the region of
   their browser language. Nothing here leaves the page.               */
// Repetitive-work cost: hours a year, their labor value and the share that might be recovered.
function figures(people, hours, rate, share) {
  const annual = people * hours * 52, value = annual * rate;
  return { hours: annual, value, recovered: value * share / 100 };
}
const euro = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK".split(" ");
const currencies = { US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", IN: "INR", SG: "SGD", AE: "AED", ZA: "ZAR", CH: "CHF",
  JP: "JPY", HK: "HKD", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", CZ: "CZK", IL: "ILS", MX: "MXN", BR: "BRL", SA: "SAR", MY: "MYR", PH: "PHP", CN: "CNY", KR: "KRW" };
function localCurrency() {
  try {
    const region = new Intl.Locale(navigator.language || "en-US").maximize().region;
    return euro.includes(region) ? "EUR" : currencies[region] || "USD";
  } catch { return "USD"; }
}
const calc = $("#calc");
if (calc) {
  const currency = localCurrency();
  const num = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
  let money;
  try { money = new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }); }
  catch { money = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }); }
  const cur = $("#calc-cur");
  if (cur) cur.textContent = `(${currency})`;
  const read = f => {
    const v = parseFloat(f?.value);
    return Number.isFinite(v) ? Math.min(Math.max(v, f.min === "" ? -Infinity : +f.min), f.max === "" ? Infinity : +f.max) : 0;
  };
  const put = (id, text) => { const el = $(id); if (el) el.textContent = text; };
  let calcTimer;
  const recalc = () => {
    const [people, hours, rate, share] = ["people", "hours", "rate", "share"].map(n => read(calc.elements[n]));
    const r = figures(people, hours, rate, share);
    put("#calc-hours", num.format(r.hours));
    put("#calc-value", money.format(r.value));
    put("#calc-recovered", money.format(r.recovered));
  };
  calc.addEventListener("input", () => {
    recalc();
    clearTimeout(calcTimer);
    calcTimer = setTimeout(() => { if (first("calc")) track("Calculator Use"); }, 1500);
  });
  calc.addEventListener("submit", e => e.preventDefault());
  recalc();
}

/* ---- Booking link -------------------------------------------------- */
const booking = $("#booking"), bookingUrl = booking?.dataset.bookingUrl?.trim();
if (bookingUrl) {
  const a = $("a", booking) || booking.appendChild(document.createElement("a"));
  a.href = bookingUrl; a.target = "_blank"; a.rel = "noopener";
  booking.hidden = false;
}

/* ---- Contact form -------------------------------------------------- */
const form = $("#form");
if (form) {
  const note = $("#status") || {}, website = $("#website"), challenge = $("#challenge");
  const withScheme = () => { if (!website) return; const v = website.value.trim(); if (v && !/^[a-z][a-z\d+.-]*:\/\//i.test(v)) website.value = `https://${v}`; };
  website?.addEventListener("blur", withScheme);
  const problem = f => ({
    name: "Please add your name.",
    email: f.value ? "That email doesn’t look quite right. Check it reads like name@company.com." : "Please add your business email.",
    company: "Please add your company name.",
    website: "That website address doesn’t look quite right. Try the form company.com.",
    challenge: "Please choose your main challenge, or “Something else”.",
  })[f.id] || "Please check this field.";
  const labelOf = f => words($(`label[for="${f.id}"]`, form) || f, 60).replace(/\s*\(optional\)$/, "");
  const setError = (f, message) => {
    const err = $(`#${f.id}-error`);
    const ids = (f.getAttribute("aria-describedby") || "").split(" ").filter(id => id && id !== err?.id);
    if (message) {
      f.setAttribute("aria-invalid", "true");
      if (err) { err.textContent = message; err.hidden = false; ids.push(err.id); }
    } else {
      f.removeAttribute("aria-invalid");
      if (err) { err.textContent = ""; err.hidden = true; }
    }
    if (ids.length) f.setAttribute("aria-describedby", ids.join(" ")); else f.removeAttribute("aria-describedby");
  };
  form.addEventListener("input", e => {
    const f = e.target;
    if (f.getAttribute("aria-invalid") === "true" && f.checkValidity()) setError(f, "");
    if (first("form")) track("Form Start");
  });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    withScheme();
    const fields = [...form.elements].filter(f => f.willValidate);
    const bad = fields.filter(f => !f.checkValidity());
    fields.forEach(f => setError(f, bad.includes(f) ? problem(f) : ""));
    if (bad.length) {
      note.textContent = bad.length === 1
        ? `Please check one field: ${labelOf(bad[0])}.`
        : `Please check ${bad.length} fields: ${bad.map(labelOf).join(", ")}.`;
      bad[0].focus();
      track("Form Error", { reason: "validation", field: bad[0].id });
      return;
    }
    const url = form.dataset.endpoint;
    if (!url) { note.textContent = "This is a preview, so nothing was sent. The form still needs to be connected."; return; }
    const button = $("button[type=submit]", form), topic = challenge?.value || "";
    if (button) button.disabled = true; note.textContent = "Sending…";
    try {
      const r = await fetch(url, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      note.textContent = "Thank you. We’ve received your enquiry and will reply by email to arrange a conversation."
        + (bookingUrl ? " If you’d prefer, you can also pick a time now using the booking link." : "");
      track("Form Submit", { challenge: topic });
    } catch (err) {
      note.textContent = "That didn’t go through. Your message is still here, so please try again.";
      track("Form Error", { reason: String(err?.message || "network") });
    }
    if (button) button.disabled = false;
  });
}

/* ---- Contact background: loaded only when near view ---------------- */
const contact = $(".contact");
if (contact) {
  if ("IntersectionObserver" in window) {
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { contact.classList.add("near"); near.disconnect(); } }, { rootMargin: "800px 0px" });
    near.observe(contact);
  } else contact.classList.add("near");
}

const year = $("#year");
if (year) year.textContent = new Date().getFullYear();

/* ---- The sea ------------------------------------------------------- */
/* Gently moves the water in the hero picture. If WebGL is missing or the
   visitor prefers less motion, the still picture underneath is shown.
   It pauses whenever the hero is off screen or the tab is hidden.     */
function sea() {
  const img = $(".scene img"), canvas = $(".scene canvas");
  if (!img || !canvas) return;
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  canvas.width = Math.min(img.naturalWidth, 2400);
  canvas.height = Math.round(canvas.width * img.naturalHeight / img.naturalWidth);
  const vs = "attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
  const fs = `precision highp float;varying vec2 u;uniform sampler2D t;uniform float s;
  void main(){
    const float h=.66;                                    // the horizon
    float d=max(0.,u.y-h)/(1.-h),z=1./(d+.07);
    float a=sin(z*9.+u.x*5.+s*.9)+sin(z*15.-u.x*9.+s*1.3)*.6+sin(z*4.3+u.x*17.-s*.7)*.5;
    float b=sin(z*6.+u.x*23.+s*.8)+sin(z*11.-u.x*13.-s*.6);
    vec2 q=(u-vec2(.655,.70))/vec2(.058,.115);            // leave the boat itself alone
    float k=smoothstep(0.,.06,d)*smoothstep(.8,1.4,length(q));
    vec2 o=vec2(b*.0011,a*.0021)*(.3+d*1.5)*k;
    vec3 c=texture2D(t,u+o).rgb;
    gl_FragColor=vec4(c*(1.+a*.016*k),1.);
  }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn("Sea shader:", gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const time = gl.getUniformLocation(prog, "s");
  let visible = false, frame = 0, last = 0;
  const running = () => visible && !document.hidden && !still.matches;
  const draw = now => {
    frame = 0;
    if (!running()) return;
    if (now - last > 30) { last = now; gl.uniform1f(time, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.classList.add("on"); }
    frame = requestAnimationFrame(draw);
  };
  const wake = () => {
    if (still.matches) { canvas.classList.remove("on"); return; }
    if (!running()) { if (frame) { cancelAnimationFrame(frame); frame = 0; } return; }
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  canvas.addEventListener("webglcontextlost", () => { watch.disconnect(); visible = false; canvas.classList.remove("on"); });
  watch.observe(canvas);
  still.addEventListener("change", wake);
  document.addEventListener("visibilitychange", wake);
}
const picture = $(".scene img");
if (picture && $(".scene canvas")) {
  if (picture.complete && picture.naturalWidth) sea(); else picture.addEventListener("load", sea, { once: true });
}
