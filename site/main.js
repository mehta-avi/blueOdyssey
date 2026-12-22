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

document.addEventListener("click", e => {
  const el = e.target.closest("[data-track], a[href='#contact'], .pillar .line, #faq summary");
  if (!el) return;
  if (el.matches("summary")) { if (!el.parentElement.open) track("FAQ Open", { question: words(el) }); return; }
  if (el.dataset.track) track("CTA Click", { cta: el.dataset.cta || el.dataset.track, text: words(el) });
  else if (el.matches("a[href='#contact']")) track("CTA Click", { cta: el.closest("nav") ? "nav" : "link", text: words(el) });
  if (el.dataset.track === "booking") track("Booking Click");
  if (el.matches(".pillar .line")) track("Service Interest", { service: el.closest(".pillar").id, action: "click" });
});

const views = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target: el }) => {
  if (!isIntersecting) return;
  views.unobserve(el);
  if (el.matches(".pillar")) track("Service Interest", { service: el.id, action: "view" });
  else track("Section View", { section: el.id });
}), { rootMargin: "0px 0px -40% 0px" });
$$("#solutions, #challenges, #assessment, #examples, #approach, #faq, #contact, .pillar").forEach(el => views.observe(el));

/* ---- Logic (no page access, so it can be checked on its own) ------- */
const pillars = {
  growth: "Business Growth & Marketing", operations: "Operations & Business Efficiency",
  ai: "AI & Technology Implementation", intelligence: "Business Intelligence & Decision-Making",
};
const weights = {
  sales: { growth: 2 }, marketing: { growth: 2, intelligence: 1 }, manual: { operations: 2 }, ai: { ai: 2 },
  visibility: { intelligence: 2 }, people: { operations: 2 }, costs: { operations: 2, intelligence: 1 }, scaling: { operations: 2, growth: 1 },
};
const phrases = {
  sales: "inconsistent sales and lead generation", marketing: "marketing spend without clear returns",
  manual: "manual, repetitive work", ai: "difficulty implementing AI", visibility: "limited visibility of performance",
  people: "dependence on key employees", costs: "rising operating costs", scaling: "difficulty scaling",
};
const because = {
  growth: "a need to review how leads are generated, followed up and traced back to the marketing that produced them",
  operations: "processes that rely on manual effort or particular people, which standardization and automation are designed to address",
  ai: "a need to identify a few practical uses for AI and integrate them into the way your business already works",
  intelligence: "information spread across separate systems, which connected reporting brings into one view",
};
// Ranks the pillars by weighted count; the second is shown only if it has real support.
function rank(picked) {
  const score = {}, order = Object.keys(pillars);
  picked.forEach(c => Object.entries(weights[c] || {}).forEach(([p, w]) => score[p] = (score[p] || 0) + w));
  const top = Object.keys(score).sort((a, b) => score[b] - score[a] || order.indexOf(a) - order.indexOf(b));
  return top.slice(0, top.length > 1 && score[top[1]] >= 2 ? 2 : 1);
}
function reason(pillar, picked) {
  const own = picked.filter(c => weights[c]?.[pillar]).map(c => phrases[c]);
  const list = own.length > 1 ? `${own.slice(0, -1).join(", ")} and ${own.at(-1)}` : own[0];
  return `${list[0].toUpperCase()}${list.slice(1)} often ${own.length > 1 ? "point" : "points"} to ${because[pillar]}.`;
}
// Repetitive-work cost: hours a year, their labor value and the share that might be recovered.
function figures(people, hours, rate, share) {
  const annual = people * hours * 52, value = annual * rate;
  return { hours: annual, value, recovered: value * share / 100 };
}
const amp = s => s.replace(/&/g, "&amp;");

/* ---- Scenarios ----------------------------------------------------- */
const areas = [
  { name: "Customer acquisition", line: "A new enquiry arrives on a Tuesday evening.",
    problem: "Sales enquiries are not followed up consistently.",
    impact: "Qualified opportunities go cold.",
    intervention: "CRM setup, lead assignment, reminders and follow-up automation.",
    measure: "Response time, follow-up completion and conversion rate.",
    now: [["7:40 pm", "The enquiry lands in a shared inbox."], ["Wednesday", "Two colleagues each assume the other has replied."], ["Friday", "Someone calls back. The prospect has already chosen another supplier."]],
    then: [["7:41 pm", "The enquiry is acknowledged and assigned to a named owner."], ["7:45 pm", "The prospect chooses a time to talk from your calendar."], ["Wednesday", "Your team joins the call already knowing what they need."]] },
  { name: "Marketing performance", line: "It’s the end of the month, and someone asks whether the marketing worked.",
    problem: "Marketing activity cannot be traced through to customers and revenue.",
    impact: "Budget is allocated on assumption, and underperforming channels keep receiving spend.",
    intervention: "Campaign tracking, CRM attribution and a single view from channel to customer.",
    measure: "Cost per qualified lead, acquisition cost by channel and marketing-sourced revenue.",
    now: [["The numbers", "Clicks and impressions, spread across four different dashboards."], ["The question", "No one can say which of them became customers."], ["The decision", "The budget is renewed on assumption."]],
    then: [["The numbers", "One view that traces each customer back to the channel that brought them."], ["The question", "You can see which activity produced revenue and which only produced attention."], ["The decision", "Budget moves toward what performs and away from what doesn’t."]] },
  { name: "Operational continuity", line: "The one person who knows how a process works is on leave.",
    problem: "Critical processes depend on the owner or a few key employees.",
    impact: "Work stalls when those people are unavailable, errors increase and the business cannot grow beyond their capacity.",
    intervention: "Process standardization, digital SOPs and workflow automation, with clear task ownership.",
    measure: "Cycle time, error and rework rates, and the number of processes that run without escalation.",
    now: [["Morning", "An order stalls. The steps exist only in one person’s head."], ["Midday", "Colleagues contact them on leave to ask what to do."], ["Evening", "The order goes out late, with an error."]],
    then: [["Morning", "The order moves through a documented, automated workflow."], ["Midday", "An exception is flagged, with guidance on how to handle it."], ["Evening", "Everything is dispatched, and nobody’s leave was interrupted."]] },
  { name: "Customer experience", line: "A long-standing customer gets in touch with a problem.",
    problem: "Customer history is scattered across inboxes, phones and individual memory.",
    impact: "Responses are slow and inconsistent, and loyal customers are put at risk.",
    intervention: "A unified customer history, with AI-assisted responses to routine questions and clear escalation to your team.",
    measure: "First response time, resolution time, repeat contacts and customer retention.",
    now: [["First", "They explain the issue, then explain it again to someone else."], ["Next", "Your team searches through email threads to find their history."], ["Finally", "It is resolved, but the customer feels like a ticket number."]],
    then: [["First", "Their history is available the moment they get in touch."], ["Next", "Routine questions receive a prompt, AI-assisted reply in your tone; anything else goes to a person."], ["Finally", "Your team handles what matters, with the time to do it well."]] },
  { name: "Financial workflows", line: "It’s the last day of the month.",
    problem: "Invoicing, approvals and payment follow-up rely on manual effort.",
    impact: "Cash arrives later than it should, and month-end reporting comes too late to inform decisions.",
    intervention: "Automated invoice preparation and approvals, payment monitoring and follow-ups, and automated reporting.",
    measure: "Time from job completion to invoice, days sales outstanding and time to close the month.",
    now: [["Invoices", "Typed by hand from job notes and messages."], ["Late payments", "Followed up when someone remembers."], ["The report", "Ready two weeks later, too late to act on."]],
    then: [["Invoices", "Prepared as each job is completed, ready for approval."], ["Late payments", "Followed up courteously and on schedule."], ["The report", "Ready the next morning, in plain language."]] },
  { name: "Business intelligence", line: "You ask a straightforward question: how is the business performing?",
    problem: "Performance data is spread across disconnected tools and spreadsheets.",
    impact: "Decisions rely on intuition, and problems surface only once they have become costly.",
    intervention: "Executive dashboards fed by your existing tools, with proactive alerts when key indicators change.",
    measure: "Reporting lead time, data accuracy and how early issues are identified and acted on.",
    now: [["Where you look", "Five systems, two spreadsheets and a group chat."], ["What you find", "Three different answers."], ["What you do", "Rely on intuition, and find out later."]],
    then: [["Where you look", "One executive dashboard, fed by the tools you already use."], ["What you find", "One answer, and what has changed since last week."], ["What you do", "Act on an alert while the issue is still small."]] },
];
const list = $(".areas"), story = $("#story"), sail = $(".brand svg").outerHTML;
const side = (cls, title, rows) =>
  `<div class="${cls}"><h4>${title}</h4><ul>${rows.map(([t, x]) => `<li><small>${t}</small>${x}</li>`).join("")}</ul></div>`;
const frame = a => `<dl class="frame">${[["Problem", a.problem], ["Business impact", a.impact], ["Our intervention", a.intervention], ["How we measure it", a.measure]]
  .map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>`;
list.innerHTML = areas.map((a, i) => `<button type="button" role="tab" id="area-${i}" aria-controls="story">${sail}${a.name}</button>`).join("");
const tabs = [...list.children];

function show(i, animate) {
  const a = areas[i];
  tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
  story.setAttribute("aria-labelledby", `area-${i}`);
  story.classList.toggle("swap", !!animate);
  story.innerHTML = `<h3>${a.line}</h3>${frame(a)}<div class="sides">${side("now", "How it often goes", a.now)}${side("then", "How it could go", a.then)}</div>`;
  if (animate) track("Scenario View", { scenario: a.name });
}
list.addEventListener("click", e => { const t = e.target.closest("button"); if (t) show(tabs.indexOf(t), true); });
list.addEventListener("keydown", e => {
  const at = tabs.indexOf(document.activeElement), n = tabs.length;
  const i = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: n - 1 }[e.key];
  if (i === undefined || at < 0) return;
  e.preventDefault();
  const k = (i + n) % n;
  show(k, true); tabs[k].focus();
});
show(0);

/* ---- Menu ---------------------------------------------------------- */
const header = $(".top"), menu = $(".menu");
const toggle = open => { header.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.textContent = open ? "Close" : "Menu"; };
menu.addEventListener("click", () => toggle(!header.classList.contains("open")));
$("#nav").addEventListener("click", e => { if (e.target.closest("a")) toggle(false); });
addEventListener("keydown", e => { if (e.key === "Escape" && header.classList.contains("open")) { toggle(false); menu.focus(); } });

/* ---- Growth & Efficiency Assessment -------------------------------- */
const quiz = $("#quiz"), result = $("#quiz-result"), challenge = $("#challenge");
quiz.addEventListener("change", () => { if (first("quiz")) track("Assessment Start"); });
quiz.addEventListener("submit", e => {
  e.preventDefault();
  const boxes = $$("input[name=challenge]:checked", quiz), picked = boxes.map(b => b.value);
  if (!picked.length) { result.innerHTML = "<p>Please choose at least one statement that feels familiar, then try again.</p>"; return; }
  const top = rank(picked);
  result.innerHTML = `<h4 tabindex="-1">Where we would suggest looking first</h4>
    <p>This is a preliminary pointer based on what you selected, not a diagnosis. A Growth Assessment is where we look at your business properly.</p>
    <ul class="picks">${top.map(p => `<li><a href="#${p}">${amp(pillars[p])}</a><span>${reason(p, picked)}</span></li>`).join("")}</ul>
    <a class="button" href="#contact" data-track="cta" data-cta="assessment">Book a Growth Assessment</a>`;
  $("h4", result).focus();
  track("Assessment Complete", { pillars: top.join(","), selected: picked.join(",") });
  // Carry the first selection into the contact form, unless the visitor has already chosen one there.
  const label = boxes[0].parentElement.textContent.trim(), match = [...challenge.options].find(o => o.text.trim() === label);
  if (match && (!challenge.value || challenge.dataset.auto)) { challenge.value = match.value; challenge.dataset.auto = "1"; challenge.removeAttribute("aria-invalid"); }
});
challenge.addEventListener("change", () => delete challenge.dataset.auto);

/* ---- Cost of repetitive work --------------------------------------- */
const calc = $("#calc"), fmt = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
const read = f => {
  const v = parseFloat(f.value);
  return Number.isFinite(v) ? Math.min(Math.max(v, f.min === "" ? -Infinity : +f.min), f.max === "" ? Infinity : +f.max) : 0;
};
let calcTimer;
function recalc() {
  const [people, hours, rate, share] = ["people", "hours", "rate", "share"].map(n => read(calc.elements[n]));
  const r = figures(people, hours, rate, share);
  $("#calc-hours").textContent = fmt.format(r.hours);
  $("#calc-value").textContent = fmt.format(r.value);
  $("#calc-recovered").textContent = fmt.format(r.recovered);
}
calc.addEventListener("input", () => {
  recalc();
  clearTimeout(calcTimer);
  calcTimer = setTimeout(() => { if (first("calc")) track("Calculator Use"); }, 1500);
});
calc.addEventListener("submit", e => e.preventDefault());
recalc();

/* ---- Booking link -------------------------------------------------- */
const booking = $("#booking"), bookingUrl = booking?.dataset.bookingUrl?.trim();
if (bookingUrl) {
  const a = $("a", booking);
  a.href = bookingUrl; a.target = "_blank"; a.rel = "noopener";
  booking.hidden = false;
}

/* ---- Contact form -------------------------------------------------- */
const form = $("#form"), note = $("#status"), website = $("#website");
const withScheme = () => { const v = website.value.trim(); if (v && !/^[a-z][a-z\d+.-]*:\/\//i.test(v)) website.value = `https://${v}`; };
website.addEventListener("blur", withScheme);
const problem = f => ({
  name: "Please add your name.",
  email: f.value ? "That email doesn’t look quite right." : "Please add your business email.",
  company: "Please add your company name.",
  website: "That website address doesn’t look quite right.",
  challenge: "Please choose your main challenge.",
})[f.id] || "Please check the highlighted field.";
form.addEventListener("input", e => { e.target.removeAttribute("aria-invalid"); if (first("form")) track("Form Start"); });
form.addEventListener("submit", async e => {
  e.preventDefault();
  withScheme();
  const bad = [...form.elements].filter(f => f.willValidate && !f.checkValidity());
  form.querySelectorAll("[aria-invalid]").forEach(f => f.removeAttribute("aria-invalid"));
  bad.forEach(f => f.setAttribute("aria-invalid", true));
  if (bad.length) {
    note.textContent = problem(bad[0]);
    bad[0].focus();
    track("Form Error", { reason: "validation", field: bad[0].id });
    return;
  }
  const url = form.dataset.endpoint;
  if (!url) { note.textContent = "This is a preview, so nothing was sent. The form still needs to be connected."; return; }
  const button = $("button[type=submit]", form), topic = challenge.value;
  button.disabled = true; note.textContent = "Sending…";
  try {
    const r = await fetch(url, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
    if (!r.ok) throw new Error(r.status);
    form.reset(); delete challenge.dataset.auto;
    note.textContent = "Thank you. We’ve received your enquiry and will reply by email to arrange a conversation."
      + (bookingUrl ? " If you’d prefer, you can also pick a time now using the booking link." : "");
    track("Form Submit", { challenge: topic });
  } catch (err) {
    note.textContent = "That didn’t go through. Your message is still here, so please try again.";
    track("Form Error", { reason: String(err?.message || "network") });
  }
  button.disabled = false;
});
$("#year").textContent = new Date().getFullYear();

/* ---- The sea ------------------------------------------------------- */
/* Gently moves the water in the hero picture. If WebGL is missing or the
   visitor prefers less motion, the still picture underneath is shown.   */
function sea() {
  const img = $(".scene img"), canvas = $(".scene canvas");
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
  const draw = now => {
    frame = 0;
    if (!visible || still.matches) return;
    if (now - last > 30) { last = now; gl.uniform1f(time, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.classList.add("on"); }
    frame = requestAnimationFrame(draw);
  };
  const wake = () => { if (still.matches) canvas.classList.remove("on"); else if (visible && !frame) frame = requestAnimationFrame(draw); };
  const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  canvas.addEventListener("webglcontextlost", () => { watch.disconnect(); visible = false; canvas.classList.remove("on"); });
  watch.observe(canvas);
  still.addEventListener("change", wake);
}
const picture = $(".scene img");
if (picture.complete && picture.naturalWidth) sea(); else picture.addEventListener("load", sea, { once: true });
