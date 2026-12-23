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
  const service = el.matches("a[href]") && !el.closest("nav, footer") && serviceOf(el);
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
/* Past the fold the header tucks away while reading down and returns
   on any upward scroll.                                                */
if (header) {
  let lastY = scrollY, busy = false;
  const tuck = () => {
    busy = false;
    const y = scrollY, d = y - lastY;
    if (Math.abs(d) > 6 || y < 160) { header.classList.toggle("tuck", d > 0 && y > 160); lastY = y; }
  };
  addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(tuck); } }, { passive: true });
}
if (header) {
  const fit = () => { if (!header.classList.contains("open")) root.style.setProperty("--top-h", `${header.offsetHeight}px`); };
  fit();
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(header); else addEventListener("resize", fit);
}

/* ---- Menu ---------------------------------------------------------- */
if (header && menu) {
  const nav = $("#nav");
  const toggle = open => {
    header.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.textContent = open ? "Close" : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
    if (open) nav?.querySelector("a")?.focus({ preventScroll: true });
  };
  menu.addEventListener("click", () => toggle(!header.classList.contains("open")));
  nav?.addEventListener("click", e => { if (e.target.closest("a")) toggle(false); });
  addEventListener("keydown", e => {
    if (!header.classList.contains("open")) return;
    if (e.key === "Escape") { toggle(false); menu.focus(); return; }
    if (e.key !== "Tab") return;
    /* focus stays inside the open sheet: brand, nav links, Close */
    const items = [$(".brand"), ...nav.querySelectorAll("a"), menu].filter(Boolean);
    const i = items.indexOf(document.activeElement), n = items.length;
    e.preventDefault();
    items[(i + (e.shiftKey ? -1 : 1) + n) % n].focus();
  });
  matchMedia("(min-width:1001px)").addEventListener("change", m => { if (m.matches) toggle(false); });
}

/* ---- Scenarios ----------------------------------------------------- */
/* Each scenario is one moment played two ways. today: [time or "", phrase,
   fails?] (a time only where the moment has one); todayOut: the cost;
   ours: [time, phrase]; oursOut: what changes; build; measure.          */
const areas = [
  { name: "Missed inquiries", line: "A new inquiry arrives on a Tuesday evening.",
    today: [["7:40 pm", "It lands in a shared inbox"], ["", "Everyone assumes someone else replied"], ["By Friday", "They chose another supplier", 1]],
    todayOut: "A good lead goes cold.",
    ours: [["7:41 pm", "A quick reply, and one person put in charge"], ["7:45 pm", "They book a call from your calendar"], ["Wednesday", "Your team joins knowing the details"]],
    oursOut: "Set up so each inquiry gets a reply, an owner and a follow-up.",
    build: "Automatic replies, one named person for each inquiry, and reminders and follow-ups sent for you.",
    measure: "How fast you reply, how many leads get followed up, and how many become customers." },
  { name: "Marketing spend", line: "Month end: did the marketing work?",
    today: [["", "Clicks and views spread across four different reports"], ["", "No one knows which became customers", 1], ["", "The same budget, renewed on a hunch"]],
    todayOut: "Money keeps going to marketing that doesn’t work.",
    ours: [["The numbers", "Each customer traced to where they found you"], ["The question", "Sales or just clicks: now you can tell"], ["The decision", "You move money to what brings customers"]],
    oursOut: "Spending decided by what brings customers, not by hunches.",
    build: "Tracking that links each customer to the campaign that brought them in, all in one view.",
    measure: "What each good lead costs, what each new customer costs from each source, and the sales marketing brings in." },
  { name: "Someone’s away", line: "The only person who knows the process is on leave.",
    today: [["", "An order stalls on steps nobody wrote down", 1], ["", "Colleagues call them on leave"], ["", "It goes out late, with an error"]],
    todayOut: "Mistakes creep in; growth stops at what one person can do.",
    ours: [["Morning", "Orders follow written-down steps, routine parts automated"], ["Midday", "An unusual order is flagged, with notes on what to do"], ["Evening", "Orders shipped. Nobody’s leave interrupted."]],
    oursOut: "Built so work keeps moving, with someone clearly in charge of each task.",
    build: "Processes written down and automated, with a clear owner for every task.",
    measure: "How long work takes, how often it’s redone, and how much runs without a call for help." },
  { name: "Customer service", line: "A long-standing customer has a problem.",
    today: [["", "Explained twice, to two people"], ["", "Their history dug out of email"], ["", "Sorted, yet they feel like just a number", 1]],
    todayOut: "Loyal customers put at risk.",
    ours: [["First", "Their history is ready as they call"], ["Next", "AI drafts simple replies; the rest reach a person"], ["Finally", "Your team has time for what matters"]],
    oursOut: "One history, consistent replies, a person when it matters.",
    build: "One history for each customer, AI help with routine replies, and a clear way to hand customers to your team.",
    measure: "How fast you first reply, how fast problems are solved, how often customers have to get back in touch, and how many stay." },
  { name: "Invoices and cash", line: "It’s the last day of the month.",
    today: [["", "Invoices typed by hand from job notes"], ["", "Late payments chased when someone remembers"], ["", "The report, weeks too late", 1]],
    todayOut: "Cash arrives late; reports come too late to decide.",
    ours: [["Invoices", "Prepared as jobs complete, ready to approve"], ["Late payments", "Polite reminders, sent on schedule"], ["The report", "Ready next morning, in plain language"]],
    oursOut: "Set up to invoice as jobs finish and report the next morning.",
    build: "Invoices prepared for approval, reminders for late payments, and month-end reports drafted automatically.",
    measure: "Time from finished job to invoice, how quickly customers pay, and how long month-end takes." },
  { name: "Knowing your numbers", line: "A simple question: how is the business doing?",
    today: [["", "Five systems, two spreadsheets, a group chat"], ["", "Three different answers", 1], ["", "Decided on gut feel, regretted later"]],
    todayOut: "Problems found only once they’re costly.",
    ours: [["Where you look", "One screen, fed by your tools"], ["What you find", "One answer, plus what changed this week"], ["What you do", "An alert, acted on while the problem is small"]],
    oursOut: "Built to catch problems while they’re small.",
    build: "One screen for your key numbers, fed by the tools you already use, with alerts when a number changes.",
    measure: "How quickly reports are ready, how accurate the numbers are, and how early problems are caught." },
];
/* <div class="picker"> renders all six scenarios; data-scenarios="2,4,0"
   limits and orders them. Each renders as two lanes: Today (breaks at the
   failure point, ends in its cost) and With Blue Odyssey (unbroken, ends
   in what changes), then what we would build and how we would measure.  */
const lane = (kind, tag, steps, out, id) => {
  const broke = steps.findIndex(s => s[2]);
  return `<div class="lane lane-${kind}"><p class="lane-tag" id="${id}">${tag}</p><ol aria-labelledby="${id}">${steps.map(([t, x, f], i) =>
    `<li style="--i:${i}"${f ? ' class="fail"' : broke > -1 && i > broke ? ' class="after"' : ""}>${t ? `<small>${t}</small>` : ""}<span>${x}</span>${f ? '<span class="visually-hidden"> (where it breaks)</span>' : ""}</li>`).join("")}</ol><p class="out">${out}</p></div>`;
};
const full = (a, id) => `<h3>${a.line}</h3><div class="lanes">${lane("today", "Today", a.today, a.todayOut, `${id}-t`)}${lane("ours", "With Blue Odyssey", a.ours, a.oursOut, `${id}-o`)}</div>`
  + `<dl class="build"><div><dt>What we’d build</dt><dd>${a.build}</dd></div><div><dt>How we’d measure it</dt><dd>${a.measure}</dd></div></dl>`;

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
    story.innerHTML = full(a, story.id);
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
    flowStatus.textContent = ai ? "Showing the order with AI." : "Showing the order before.";
  });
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
    challenge: "Please choose what’s frustrating you most, or “Something else”.",
  })[f.id] || "Please check this field.";
  const labelOf = f => words($(`label[for="${f.id}"]`, form) || f, 60).replace(/\s*\(optional\)$/, "").replace(/[?.]$/, "");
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
      note.textContent = "Thank you. We’ve received your inquiry and will reply by email to arrange a conversation."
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
