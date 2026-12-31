(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "Lamp on" : "Lamp off"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("playerpiano-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["pe", "#people"], ["ma", "#machines"], ["nu", "#numbers"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* the spool box: paper slides over a brass bar, and a hole over the bar pulls a key down. Pump to play, tap the paper to punch or patch a hole. */
  (function () {
    var c = document.getElementById("pp-c"); if (!c) return;
    var g = c.getContext("2d"), W = 522, H = 372, N = 29, CW = W / N, SH = 21, BAR = 231, LOOP = 32, out = document.getElementById("pp-o"), pump = document.getElementById("pp-p"), wipe = document.getElementById("pp-w"), wild = document.getElementById("pp-x");
    /* Scott Joplin, The Entertainer (1902), a few bars of it, as [step, note, length]; note 0 is the C below middle C */
    var RAG = [[30, 14, 1], [31, 15, 1], [0, 16, 1], [1, 24, 2], [3, 16, 1], [4, 24, 2], [6, 16, 1], [7, 24, 5], [13, 24, 1], [14, 26, 1], [15, 27, 1], [16, 28, 1], [17, 24, 1], [18, 26, 1], [19, 28, 2], [21, 23, 1], [22, 26, 2], [24, 24, 4], [0, 0, 1], [2, 4, 1], [2, 7, 1], [4, 0, 1], [6, 4, 1], [6, 7, 1], [8, 5, 1], [10, 9, 1], [10, 12, 1], [12, 0, 1], [14, 4, 1], [14, 7, 1], [16, 0, 1], [18, 4, 1], [18, 7, 1], [20, 7, 1], [22, 5, 1], [22, 11, 1], [24, 0, 1], [26, 4, 1], [26, 7, 1], [28, 0, 1]];
    var holes = [], pos = 29.2, on = false, raf = 0, last = 0, ac = null, down = {}, BLACK = {1: 1, 3: 1, 6: 1, 8: 1, 10: 1}, css = {};
    function say(t) { out.textContent = t; }
    function count() { return holes.length; }
    function note(n, len) {
      if (!ac) return; var t = ac.currentTime, f = 130.813 * Math.pow(2, n / 12), v = .11 / Math.sqrt(Math.max(1, holes.length / 60));
      [[1, 1, "triangle"], [2.003, .32, "sine"], [3.01, .12, "sine"]].forEach(function (p) { var o = ac.createOscillator(), a = ac.createGain(), d = .35 + len * .16 + (28 - n) * .012; o.type = p[2]; o.frequency.value = f * p[0]; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v * p[1], t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d + .05); });
    }
    function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function draw() {
      g.fillStyle = "#e9dcbc"; g.fillRect(0, 0, W, 292);
      g.strokeStyle = "rgba(70,45,20,.13)"; g.lineWidth = 1; for (var i = 0; i <= N; i++) { g.beginPath(); g.moveTo(i * CW, 0); g.lineTo(i * CW, 292); g.stroke(); }
      for (var s = Math.floor(pos) - 4; s < pos + 13; s++) if (((s % 4) + 4) % 4 === 0) { var yy = BAR - (s - pos) * SH; g.strokeStyle = "rgba(70,45,20,.2)"; g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
      holes.forEach(function (h) { for (var k = -1; k < 2; k++) { var st = h[0] + (Math.floor(pos / LOOP) + k) * LOOP, y1 = BAR - (st - pos) * SH, y0 = y1 - h[2] * SH + 5; if (y1 < -4 || y0 > 292) continue; g.fillStyle = "#2a1410"; rr(h[1] * CW + 3.4, y0, CW - 6.8, y1 - y0, 5); g.fill(); } });
      var gr = g.createLinearGradient(0, 0, 0, 34); gr.addColorStop(0, "rgba(40,20,8,.6)"); gr.addColorStop(1, "rgba(40,20,8,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, 34);
      g.fillStyle = "#b98a2f"; g.fillRect(0, BAR - 7, W, 16); g.fillStyle = "#e9c777"; g.fillRect(0, BAR - 7, W, 3); g.fillStyle = "#7c5a17"; g.fillRect(0, BAR + 7, W, 2);
      for (i = 0; i < N; i++) { g.fillStyle = down[i] ? "#fff3cf" : "#2a1410"; g.beginPath(); g.arc((i + .5) * CW, BAR + 1, down[i] ? 4.4 : 3, 0, 7); g.fill(); }
      gr = g.createLinearGradient(0, 262, 0, 292); gr.addColorStop(0, "rgba(40,20,8,0)"); gr.addColorStop(1, "rgba(40,20,8,.75)"); g.fillStyle = gr; g.fillRect(0, 262, W, 30);
      g.fillStyle = "#120a08"; g.fillRect(0, 292, W, 80); g.fillStyle = "#8b1d22"; g.fillRect(0, 292, W, 4);
      var ww = W / 17, w = 0; for (i = 0; i < N; i++) if (!BLACK[i % 12]) { var d = down[i] ? 4 : 0; g.fillStyle = down[i] ? "#e7c163" : "#fbf6e8"; g.fillRect(w * ww + 1, 296, ww - 2, 70 + d); w++; }
      w = 0; for (i = 0; i < N; i++) { if (BLACK[i % 12]) { g.fillStyle = down[i] ? "#b98a2f" : "#17100e"; g.fillRect(w * ww - 8, 296, 16, 43 + (down[i] ? 4 : 0)); } else w++; }
    }
    function press() { down = {}; var p = ((pos % LOOP) + LOOP) % LOOP; holes.forEach(function (h) { var a = p - h[0]; if (a < 0) a += LOOP; if (a < h[2] - .25) down[h[1]] = 1; }); }
    function tick(now) {
      raf = 0; if (!on) return; var dt = Math.min(.06, (now - last) / 1000 || 0), a = pos; last = now; pos += dt / .148;
      for (var s = Math.ceil(a); s <= pos; s++) if (s > a) { var m = ((s % LOOP) + LOOP) % LOOP; holes.forEach(function (h) { if (h[0] === m) note(h[1], h[2]); }); }
      press(); draw(); raf = requestAnimationFrame(tick);
    }
    function stop() { on = false; pump.textContent = "Pump"; pump.setAttribute("aria-pressed", "false"); down = {}; draw(); }
    pump.addEventListener("click", function () {
      if (on) { stop(); say("You stopped pumping, so it stopped playing. Tap the paper to punch a hole."); return; }
      try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
      if (!count()) { say("Clean paper. Nothing opens, so nothing plays. Tap it to punch a hole."); return; }
      on = true; last = performance.now(); pump.textContent = "Stop"; pump.setAttribute("aria-pressed", "true"); say(holes.length > 150 ? count() + " holes. No pair of hands could do this. The paper doesn't care." : "A hole crosses the brass bar, air goes in, a key goes down."); raf = requestAnimationFrame(tick);
    });
    c.addEventListener("click", function (e) {
      var b = c.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * H / b.height; if (y > BAR - 9 && y < BAR + 9 || y > 290) return;
      var n = Math.max(0, Math.min(N - 1, Math.floor(x / CW))), st = Math.floor(pos + (BAR - y) / SH), m = ((st % LOOP) + LOOP) % LOOP, hit = -1;
      holes.forEach(function (h, i) { var a = m - h[0]; if (a < 0) a += LOOP; if (h[1] === n && a < h[2]) hit = i; });
      if (hit > -1) { holes.splice(hit, 1); say("Patched. " + count() + " holes left."); } else { holes.push([m, n, 1]); say("Punched. " + count() + (count() === 1 ? " hole" : " holes") + " in the roll."); }
      draw();
    });
    wipe.addEventListener("click", function () { if (holes.length) { holes = []; stop(); wipe.textContent = "Put the rag back"; say("Clean paper. Tap it to punch a hole, then pump."); } else { holes = RAG.map(function (h) { return h.slice(); }); wipe.textContent = "Clean paper"; draw(); say("Scott Joplin, 1902. Pump."); } });
    wild.addEventListener("click", function () { holes = []; for (var s = 0; s < LOOP; s++) for (var k = 0; k < 6; k++) { var n = k < 3 ? (s * (2 + k) + k * 7) % N : (N * 4 - s * (k - 1) - k * 5) % N; if (!holes.some(function (h) { return h[0] === s && h[1] === n; })) holes.push([s, n, 1]); } wipe.textContent = "Clean paper"; draw(); say(count() + " holes, up to six notes at once, in both directions. Pump."); });
    document.addEventListener("visibilitychange", function () { if (document.hidden && on) stop(); });
    holes = RAG.map(function (h) { return h.slice(); }); draw();
  })();

  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }

  /* search: built for people who can't name the thing. Loads its text on first use. */
  (function () {
    var q = $("fq"), out = $("fo"), wall = $("fn"), say = $("fs"), rnd = $("fr"), data = null, wait = null;
    if (!q) return;
    var STOP = {}; "a an the of in on at to is it its was were are be do does did and or that this there thing things what why how when who where which my i you they he she so with for from piano pianos player pianola some something one have has had like about because can".split(" ").forEach(function (w) { STOP[w] = 1; });
    function stem(w) { return w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, function (m) { return w.length - m.length > 2 ? "" : m; }); }
    function words(s) { return norm(s).replace(/[^a-z0-9']+/g, " ").trim().split(" ").filter(Boolean); }
    function load() {
      if (!wait) wait = fetch("/finds.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        d.forEach(function (x) { x.h = words(x.heading).map(stem); x.a = words(x.also).map(stem); x.t = words(x.text).map(stem); }); data = d; return d;
      }).catch(function (e) { wait = null; throw e; });
      return wait;
    }
    function hit(list, w) { var n = 0; for (var i = 0; i < list.length; i++) if (list[i] === w || (w.length > 3 && list[i].indexOf(w) === 0)) n++; return n; }
    function find(text) {
      var raw = words(text), ws = raw.filter(function (w) { return !STOP[w]; }); if (!ws.length) ws = raw; ws = ws.map(stem);
      if (!ws.length) return [];
      var df = ws.map(function (w) { return data.filter(function (x) { return hit(x.h, w) || hit(x.a, w) || hit(x.t, w); }).length; });
      return data.map(function (x) {
        var s = 0, got = 0;
        ws.forEach(function (w, i) { var v = 9 * Math.min(1, hit(x.h, w)) + 8 * Math.min(1, hit(x.a, w)) + Math.min(3, hit(x.t, w)); if (v) { got++; s += v * Math.log(1 + data.length / df[i]); } });
        return { x: x, s: s * Math.pow(got / ws.length, 1.5), ws: ws };
      }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).filter(function (r, i, l) { return i < 2 || r.s > l[0].s * 0.3; }).slice(0, 6);
    }
    window.playerpianoFind = function (t) { return load().then(function () { return find(t).map(function (r) { return { heading: r.x.heading, url: r.x.url }; }); }); };
    function snip(r) {
      var ss = r.x.text.match(/[^.?!]+[.?!]*/g) || [r.x.text], best = 0, top = -1;
      ss.forEach(function (t, i) { var ts = words(t).map(stem), n = r.ws.filter(function (w) { return hit(ts, w); }).length; if (n > top) { top = n; best = i; } });
      var t = ss.slice(best, best + 2).join("").trim(); return t.length > 190 ? t.slice(0, 187).replace(/\s\S*$/, "") + "..." : t;
    }
    function put(el, text, ws) { text.split(/(\s+)/).forEach(function (p) { var w = words(p).map(stem)[0]; if (w && ws.some(function (k) { return hit([w], k); })) { var m = document.createElement("mark"); m.textContent = p; el.appendChild(m); } else el.appendChild(document.createTextNode(p)); }); }
    function show() {
      var t = q.value.trim();
      if (!t) { out.hidden = true; wall.hidden = false; say.textContent = ""; return; }
      load().then(function () {
        if (q.value.trim() !== t) return;
        var rs = find(t); out.textContent = "";
        rs.forEach(function (r) { var li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"); a.href = r.x.url; b.textContent = r.x.heading; put(s, snip(r), r.ws); a.appendChild(b); a.appendChild(s); li.appendChild(a); out.appendChild(li); });
        if (!rs.length) { var li = document.createElement("li"); li.textContent = "Nothing matches that. Try one plain word for what you saw or heard."; li.style.padding = "1rem 0"; out.appendChild(li); }
        var l2 = document.createElement("li"), a2 = document.createElement("a"); a2.href = "https://deepdive.cold.fyi/#q-" + encodeURIComponent(t); a2.textContent = "Search every guide"; l2.appendChild(a2); out.appendChild(l2);
        out.hidden = false; wall.hidden = rs.length > 0; say.textContent = rs.length + " results";
      }).catch(function () { out.textContent = ""; var li = document.createElement("li"); li.textContent = "Search didn't load. Check your connection and type again."; li.style.padding = "1rem 0"; out.appendChild(li); out.hidden = false; });
    }
    q.addEventListener("input", show); q.addEventListener("focus", function () { load().catch(function () {}); });
    q.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = out.querySelector("a"); if (a && !out.hidden) location.href = a.href; } });
    rnd.addEventListener("click", function () { load().then(function (d) { location.href = d[Math.floor(Math.random() * d.length)].url; }).catch(function () { location.href = "/odd/"; }); });
    function jump() { if (location.hash === "#find") setTimeout(function () { q.focus(); }, 60); } jump(); window.addEventListener("hashchange", jump);
    if (q.value) show();
  })();
})();
