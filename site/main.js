const $ = (s, el = document) => el.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)");

/* ---- Where does it feel stuck? ------------------------------------ */
const areas = [
  { name: "Winning customers", line: "Someone new writes to you on a Tuesday evening.",
    now: [["7:40 pm", "The message lands in a shared inbox."], ["Wednesday", "Two people each think the other has replied."], ["Friday", "Someone calls. They’ve already gone elsewhere."]],
    then: [["7:41 pm", "They get a helpful reply that answers their question."], ["7:45 pm", "They pick a time to talk from your calendar."], ["Wednesday", "Your team opens the call already knowing what they need."]] },
  { name: "Marketing", line: "It’s the end of the month. Did the marketing work?",
    now: [["The numbers", "Plenty of clicks and views, from four different dashboards."], ["The question", "Nobody can say which of them became customers."], ["The decision", "Spend the same again and hope."]],
    then: [["The numbers", "One page that follows each customer back to what brought them."], ["The question", "You can see what earned money and what only got attention."], ["The decision", "Put more behind what works and stop what doesn’t."]] },
  { name: "Daily operations", line: "The one person who knows how it’s done is on vacation.",
    now: [["Morning", "An order is stuck. The steps are in someone’s head."], ["Midday", "Three people message them at the beach."], ["Evening", "It goes out late, with a mistake in it."]],
    then: [["Morning", "The order moves along by itself, step by step."], ["Midday", "One unusual case is flagged, with notes on what to do."], ["Evening", "Everything is out. Nobody’s vacation was interrupted."]] },
  { name: "Looking after customers", line: "A loyal customer writes in with a problem.",
    now: [["First", "They explain it. Then explain it again to someone else."], ["Next", "Your team digs through emails to find their history."], ["Finally", "It’s fixed, but they feel like a ticket number."]],
    then: [["First", "Their history is there the moment they write."], ["Next", "Simple questions are answered straight away, in your tone."], ["Finally", "A person handles what matters, with time to do it well."]] },
  { name: "Money and paperwork", line: "It’s the last day of the month.",
    now: [["Invoices", "Typed by hand from job notes and messages."], ["Late payments", "Chased when somebody remembers."], ["The report", "Ready in two weeks, when it’s too late to act on."]],
    then: [["Invoices", "Drafted as each job is finished, ready for your approval."], ["Late payments", "Followed up politely and on time, every time."], ["The report", "Waiting for you in the morning, in plain language."]] },
  { name: "Knowing what’s going on", line: "You ask a simple question: how are we doing?",
    now: [["Where you look", "Five tools, two spreadsheets and a group chat."], ["What you find", "Three different answers."], ["What you do", "Go with your gut, and find out later."]],
    then: [["Where you look", "One place, fed by the tools you already use."], ["What you find", "One answer, and what has changed since last week."], ["What you do", "Deal with the small problem before it’s a big one."]] },
];
const list = $(".areas"), story = $("#story"), sail = $(".brand svg").outerHTML;
const side = (cls, title, rows) =>
  `<div class="${cls}"><h4>${title}</h4><ul>${rows.map(([t, x]) => `<li><small>${t}</small>${x}</li>`).join("")}</ul></div>`;
list.innerHTML = areas.map((a, i) => `<button type="button" role="tab" id="area-${i}" aria-controls="story">${sail}${a.name}</button>`).join("");
const tabs = [...list.children];

function show(i, animate) {
  const a = areas[i];
  tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
  story.setAttribute("aria-labelledby", `area-${i}`);
  story.classList.toggle("swap", !!animate);
  story.innerHTML = `<h3>${a.line}</h3><div class="sides">${side("now", "How it often goes", a.now)}${side("then", "How it could go", a.then)}</div>`;
}
list.addEventListener("click", e => { const t = e.target.closest("button"); if (t) show(tabs.indexOf(t), true); });
list.addEventListener("keydown", e => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const i = (tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length;
  show(i, true); tabs[i].focus();
});
show(0);

/* ---- Menu ---------------------------------------------------------- */
const header = $(".top"), menu = $(".menu");
const toggle = open => { header.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.textContent = open ? "Close" : "Menu"; };
menu.addEventListener("click", () => toggle(!header.classList.contains("open")));
$("#nav").addEventListener("click", () => toggle(false));
addEventListener("keydown", e => { if (e.key === "Escape" && header.classList.contains("open")) { toggle(false); menu.focus(); } });

/* ---- Contact form -------------------------------------------------- */
const form = $("#form"), note = $("#status");
form.addEventListener("input", e => e.target.removeAttribute("aria-invalid"));
form.addEventListener("submit", async e => {
  e.preventDefault();
  const bad = [...form.elements].filter(f => f.willValidate && !f.checkValidity());
  bad.forEach(f => f.setAttribute("aria-invalid", true));
  if (bad.length) {
    note.textContent = bad[0].id === "email" && bad[0].value ? "That email doesn’t look quite right." : "Please add your name, your email and a line or two.";
    bad[0].focus(); return;
  }
  const url = form.dataset.endpoint;
  if (!url) { note.textContent = "This is a preview, so nothing was sent. The form still needs to be connected."; return; }
  const button = $("button", form);
  button.disabled = true; note.textContent = "Sending…";
  try {
    const r = await fetch(url, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
    if (!r.ok) throw new Error(r.status);
    form.reset(); note.textContent = "Thank you. We have it, and we’ll be in touch soon.";
  } catch { note.textContent = "That didn’t go through. Your message is still here, so please try again."; }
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
