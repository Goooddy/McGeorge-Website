(function () {
  "use strict";
  var S = window.MCG_SITE || {}, d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* addresses from site-settings.js */
  $$("[data-link]").forEach(function (a) {
    var u = (S.products || {})[a.getAttribute("data-link")];
    if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener"; a.hidden = false; }
    else if (a.hasAttribute("data-hide-empty")) a.hidden = true;
  });
  $$("[data-social]").forEach(function (a) {
    var u = (S.social || {})[a.getAttribute("data-social")];
    if (u) a.href = u; else a.hidden = true;
  });

  /* header */
  var hd = $(".site-header");
  if (hd) {
    var st = function () { hd.classList.toggle("stuck", window.scrollY > 4); }; st(); window.addEventListener("scroll", st, { passive: true });
    /* Odoo scrolls its own wrapper instead of the window */
    var ww = d.getElementById("wrapwrap"); if (ww) ww.addEventListener("scroll", function () { hd.classList.toggle("stuck", ww.scrollTop > 4 || window.scrollY > 4); }, { passive: true });
    /* on Odoo one header serves every page: the page says which menu item it belongs to */
    var sec = $("[data-menu]"); if (sec) $$(".nav > ul > li > a", hd).forEach(function (x) { if (x.textContent.trim() === sec.getAttribute("data-menu")) { x.classList.add("on"); if (x.pathname === location.pathname) x.setAttribute("aria-current", "page"); } });
    var closeAll = function (x) { $$(".has-mega.open", hd).forEach(function (l) { if (l !== x) { l.classList.remove("open"); $(".mega-t", l).setAttribute("aria-expanded", "false"); } }); };
    $$(".has-mega", hd).forEach(function (l) {
      var t, b = $(".mega-t", l), open = function (o) { closeAll(l); l.classList.toggle("open", o); b.setAttribute("aria-expanded", o ? "true" : "false"); if (!o) panel(l, ""); };
      l.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { clearTimeout(t); t = setTimeout(function () { open(true); }, 80); } });
      l.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { clearTimeout(t); t = setTimeout(function () { open(false); }, 200); } });
      b.addEventListener("click", function () { open(!l.classList.contains("open")); });
      l.addEventListener("keydown", function (e) { if (e.key === "Escape") { open(false); b.focus(); } });
      l.addEventListener("focusout", function (e) { if (!l.contains(e.relatedTarget) && e.relatedTarget) open(false); });
      $$("[data-open]", l).forEach(function (a) {
        var f = function () { panel(l, a.getAttribute("data-open")); };
        a.addEventListener("pointerenter", f); a.addEventListener("focus", f);
      });
    });
    d.addEventListener("click", function (e) { if (!hd.contains(e.target)) closeAll(); });
  }
  function panel(l, k) {
    if (!$("[data-open]", l)) return;
    $$(".mega-panel", l).forEach(function (p) { p.classList.toggle("is-on", p.getAttribute("data-panel") === k); });
    $$("[data-open]", l).forEach(function (a) { a.classList.toggle("is-on", !!k && a.getAttribute("data-open") === k); });
  }

  /* phone menu */
  var bg = $(".burger"), mm = $("#mobile-menu");
  if (bg && mm) {
    var show = function (k) { $$(".mm-panel", mm).forEach(function (p) { p.classList.toggle("is-on", p.getAttribute("data-mm") === k); }); $(".mm-body", mm).scrollTop = 0; };
    var tog = function (o) { mm.hidden = !o; bg.setAttribute("aria-expanded", o ? "true" : "false"); bg.setAttribute("aria-label", o ? "Close the menu" : "Open the menu"); d.body.classList.toggle("locked", o); if (o) show("main"); };
    bg.addEventListener("click", function () { tog(mm.hidden); });
    mm.addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) { show(b.getAttribute("data-go")); var f = $(".mm-panel.is-on a, .mm-panel.is-on button", mm); if (f) f.focus(); } else if (e.target.closest("a")) tog(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mm.hidden) { tog(false); bg.focus(); } });
    window.matchMedia("(min-width: 1100px)").addEventListener("change", function (m) { if (m.matches) tog(false); });
  }
  $$(".f-t").forEach(function (b) { b.addEventListener("click", function () { b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") === "true" ? "false" : "true"); }); });

  /* sliders: home (5 seconds, 8 on phones) and Insights (10 seconds) */
  $$("[data-slider]").forEach(function (r) {
    var s = $$(".slide", r), n = s.length, i = 0, t, dots = $$(".dots button", r), c = $(".count", r), stop = still;
    var wait = function () { return 1000 * (+(window.innerWidth < 768 ? r.getAttribute("data-phone") : 0) || +r.getAttribute("data-slider")); };
    var go = function (k) { i = (k + n) % n; s.forEach(function (x, j) { x.classList.toggle("is-on", j === i); x.setAttribute("aria-hidden", j === i ? "false" : "true"); }); dots.forEach(function (x, j) { x.classList.toggle("is-on", j === i); if (j === i) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); }); if (c) $("b", c).textContent = ("0" + (i + 1)).slice(-2); };
    var jump = function (k) { if (r.classList.contains("homehero")) r.classList.add("moved"); go(k); };
    var play = function () { clearTimeout(t); if (!stop) t = setTimeout(function () { jump(i + 1); play(); }, wait()); };
    $$("[data-step]", r).forEach(function (b) { b.addEventListener("click", function () { jump(i + +b.getAttribute("data-step")); play(); }); });
    dots.forEach(function (b, j) { b.addEventListener("click", function () { jump(j); play(); }); });
    r.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") clearTimeout(t); });
    r.addEventListener("pointerleave", play);
    r.addEventListener("focusin", function () { clearTimeout(t); });
    r.addEventListener("focusout", play);
    d.addEventListener("visibilitychange", function () { if (d.hidden) clearTimeout(t); else play(); });
    var x0 = null; r.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    r.addEventListener("touchend", function (e) { if (x0 === null) return; var m = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(m) > 50) { jump(i + (m < 0 ? 1 : -1)); play(); } });
    if (r.classList.contains("homehero")) d.addEventListener("keydown", function (e) { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === "ArrowLeft" || e.key === "ArrowRight") { jump(i + (e.key === "ArrowLeft" ? -1 : 1)); play(); } });
    go(0); play();
  });

  /* rows moved by previous and next buttons */
  $$("[data-scroll]").forEach(function (b) {
    var r = d.getElementById(b.getAttribute("data-row")); if (!r) return; var k = +b.getAttribute("data-scroll");
    var up = function () { b.disabled = k < 0 ? r.scrollLeft < 4 : r.scrollLeft + r.clientWidth > r.scrollWidth - 4; }; up();
    r.addEventListener("scroll", up, { passive: true }); window.addEventListener("resize", up);
    b.addEventListener("click", function () { r.scrollBy({ left: k * (r.firstElementChild.offsetWidth + 24), behavior: still ? "auto" : "smooth" }); });
  });

  /* tabs */
  $$("[role=tablist]").forEach(function (l) {
    var t = $$("[role=tab]", l), pick = function (b, f) { t.forEach(function (x) { var on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute("aria-controls")).hidden = !on; }); if (f) b.focus(); };
    t.forEach(function (b, i) { b.addEventListener("click", function () { pick(b); }); b.addEventListener("keydown", function (e) { var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick(t[(i + k + t.length) % t.length], true); } }); });
  });

  /* cookie notice: opens after 5 seconds, remembers the choice */
  var ck = $("#cookie-notice"), dl = $("#cookie-settings"), KEY = "mcg-cookies";
  if (ck && dl) {
    var get = function () { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
    /* Preview only: some browsers forget choices for pages opened from a folder, so links carry it to the next page */
    var pre = d.documentElement.hasAttribute("data-preview"), done = pre && /[?&]nocookie/.test(location.search);
    var carry = function (u) { var i = u.indexOf("#"), h = i < 0 ? "" : u.slice(i), p = i < 0 ? u : u.slice(0, i); return /[?&]nocookie/.test(p) ? u : p + (p.indexOf("?") < 0 ? "?" : "&") + "nocookie" + h; };
    if (pre) ["click", "auxclick"].forEach(function (n) { d.addEventListener(n, function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (a && (done || get()) && !/^(#|[a-z]+:)/i.test(a.getAttribute("href"))) a.setAttribute("href", carry(a.getAttribute("href"))); }, true); });
    if (pre) d.addEventListener("submit", function (e) { var f = e.target; if (!(done || get())) return; if (f.hasAttribute("data-next")) f.setAttribute("data-next", carry(f.getAttribute("data-next"))); else if (!f.elements.nocookie) { var h = d.createElement("input"); h.type = "hidden"; h.name = "nocookie"; h.value = "1"; f.appendChild(h); } }, true);
    var set = function (v) { v.necessary = true; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} done = pre; ck.hidden = true; if (dl.open) dl.close(); window.dispatchEvent(new CustomEvent("mcg:cookies", { detail: v })); };
    var box = $$("input", dl), all = function (o) { var v = {}; box.forEach(function (b) { v[b.name] = o === undefined ? b.checked : o; }); return v; };
    if (!get() && !/[?&]nocookie/.test(location.search)) setTimeout(function () { ck.hidden = false; }, 5000);
    d.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ck]"); if (!b) return; var a = b.getAttribute("data-ck");
      if (a === "accept") set(all(true)); else if (a === "reject") set(all(false)); else if (a === "save") set(all());
      else if (a === "close") dl.close();
      else if (a === "more") { var m = $(".ck-more", dl); m.hidden = !m.hidden; b.textContent = m.hidden ? "Show more" : "Show less"; b.setAttribute("aria-expanded", String(!m.hidden)); }
      else if (a === "customize") { var v = get() || {}; box.forEach(function (x) { x.checked = !!v[x.name]; }); dl.showModal(); }
    });
  }
  /* forms: checks, attached files, sending, "not sent" message */
  var PREVIEW = d.documentElement.hasAttribute("data-preview");

  /* When a form goes to Odoo's own form address (/website/form/crm.lead or /website/form/hr.applicant),
     rename the answers to Odoo's field names. Anything Odoo has no field for is added to the notes. */
  var forOdoo = function (body, to, f) {
    var get = function (k) { var v = body.get(k); body["delete"](k); return v ? String(v) : ""; }, who = (get("first_name") + " " + get("last_name")).trim();
    var r = f.elements.reason, about = r && r.options ? r.options[r.selectedIndex].text : f.getAttribute("data-form") === "training" ? "Training registration" : body.get("role") || "";
    var set = function (k, v) { if (v) body.set(k, v); };
    set("email_from", get("email"));
    if (/hr\.applicant/.test(to)) { set("partner_name", who); set("partner_phone", get("phone")); }
    else { set("name", about + (who ? ": " + who : "")); set("contact_name", who); set("partner_name", get("company")); set("description", get("message")); }
  };
  $$("form[data-form]").forEach(function (f) {
    var note = $(".fnote", f), btn = $("[type=submit]", f), label = $("span", btn), was = label.textContent, picked = {};
    /* parts of the form that depend on another answer */
    var when = function () { $$("[data-when]", f).forEach(function (w) {
      var a = w.getAttribute("data-when").split("="), n = a.length > 1 ? a[0] : "reason", v = a.length > 1 ? a[1] : a[0], c = f.elements[n], on = c && v.split(",").indexOf(c.value) > -1;
      w.hidden = !on; $$("input,select,textarea", w).forEach(function (x) { x.disabled = !on; }); }); };
    var q = new URLSearchParams(location.search);
    ["reason", "product", "level"].forEach(function (n) { var c = f.elements[n], v = q.get(n); if (c && v) { if (c.options) { for (var i = 0; i < c.options.length; i++) if (c.options[i].value === v) c.value = v; } else if (c.length) $$("[name=" + n + "]", f).forEach(function (x) { if (x.value === v) x.checked = true; }); } });
    when(); f.addEventListener("change", when);
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    $$("input[type=date]", f).forEach(function (x) { x.min = today.toISOString().slice(0, 10); });
    /* one message per question */
    var ctl = function (b) { return $("input:not([type=hidden]),select,textarea", b); };
    var show = function (b, m) { var p = $(".err", b), c = ctl(b); b.classList.toggle("is-bad", !!m); p.hidden = !m; p.textContent = m || ""; $$("input,select,textarea", b).forEach(function (x) { if (m) { x.setAttribute("aria-invalid", "true"); if (p.id) x.setAttribute("aria-describedby", p.id); } else x.removeAttribute("aria-invalid"); }); };
    var test = function (b) {
      var c = ctl(b); if (!c || c.disabled) return "";
      if (c.type === "file") return c.required && !(picked[c.name] || []).length ? c.getAttribute("data-msg") : "";
      if (c.type === "radio") return $$("input", b).some(function (x) { return x.checked; }) || !c.required ? "" : c.getAttribute("data-msg");
      if (c.type === "checkbox") return c.required && !c.checked ? c.getAttribute("data-msg") : "";
      var v = c.value.trim();
      if (c.required && !v) return c.getAttribute("data-msg");
      if (v && c.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return c.getAttribute("data-msg");
      if (v && c.type === "tel" && v.replace(/\D/g, "").length < 7) return c.getAttribute("data-msg");
      if (v && c.type === "number" && (+v < +(c.min || 0))) return c.getAttribute("data-msg");
      return "";
    };
    $$("[data-f]", f).forEach(function (b) { b.addEventListener("input", function () { if (b.classList.contains("is-bad") && !b.hasAttribute("data-files") && !test(b)) show(b, ""); }); });
    /* files */
    $$("[data-files]", f).forEach(function (b) {
      var c = $("input", b), box = $(".drop", b), ul = $(".drop-l", b), max = +b.getAttribute("data-max"), mb = +b.getAttribute("data-mb"), L = picked[c.name] = [];
      var draw = function () { ul.innerHTML = ""; box.classList.toggle("full", L.length >= max); c.hidden = L.length >= max;
        L.forEach(function (x, i) { var li = d.createElement("li"), s = x.size > 1048576 ? (x.size / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(x.size / 1024)) + " KB";
          li.innerHTML = '<i><svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6"/></svg></i><div><b></b><small></small></div><button type="button"><svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'; $("b", li).textContent = x.name; $("small", li).textContent = s + ", attached"; $("button", li).setAttribute("aria-label", "Remove " + x.name);
          $("button", li).addEventListener("click", function () { L.splice(i, 1); draw(); show(b, ""); }); ul.appendChild(li); }); };
      var ok = (c.accept || "").toLowerCase().split(",");
      var put = function (list) { var m = ""; Array.prototype.forEach.call(list, function (x) { var ext = "." + x.name.split(".").pop().toLowerCase();
          if (c.accept && ok.indexOf(ext) < 0) m = x.name + " is not a file type we can open. Use " + (max > 1 ? "PDF, Word, Excel, a drawing or a photo." : "PDF or Word.");
          else if (x.size > mb * 1048576) m = x.name + " is larger than " + mb + " MB. Attach a smaller file.";
          else if (L.length >= max) m = "You can attach up to " + max + (max > 1 ? " files." : " file.");
          else L.push(x); }); c.value = ""; draw(); show(b, m); };
      c.addEventListener("change", function () { put(c.files); });
      ["dragenter", "dragover"].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); box.classList.add("over"); }); });
      ["dragleave", "drop"].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); box.classList.remove("over"); if (n === "drop") put(e.dataTransfer.files); }); });
    });
    var tell = function (t, p) { $("b", note).textContent = t; $("p", note).textContent = p; note.hidden = false; note.focus({ preventScroll: true }); note.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" }); };
    var busy = function (o) { btn.disabled = o; label.textContent = o ? "Sending\u2026" : was; f.setAttribute("aria-busy", o); };
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (btn.disabled) return; note.hidden = true; var n = 0;
      $$("[data-f]", f).forEach(function (b) { var m = test(b); show(b, m); if (m) n++; });
      if (n) { tell(n === 1 ? "Check 1 answer" : "Check " + n + " answers", (n === 1 ? "It is" : "They are") + " marked in red below. Everything else you typed is still here."); return; }
      if (f.elements.website && f.elements.website.value) return;
      var to = (S.forms || {})[f.getAttribute("data-form")], body = new FormData(f), nf = 0; body.delete("website");
      Object.keys(picked).forEach(function (k) { var c = f.elements[k]; body.delete(k); if (!c.disabled) picked[k].forEach(function (x, i) { body.append(c.multiple ? k + "[" + i + "]" : k, x); nf++; }); });
      if (/\/website\/form\//.test(to || "")) forOdoo(body, to, f);
      busy(true);
      var good = function () { var r = f.elements.reason; try { sessionStorage.setItem("mcg-sent", JSON.stringify({ reason: r && r.options ? r.options[r.selectedIndex].text : "", files: nf || "", role: f.elements.role ? f.elements.role.value : "", cv: picked.cv && picked.cv[0] ? picked.cv[0].name : "" })); } catch (x) {} location.href = f.getAttribute("data-next"); };
      var fail = function () { busy(false); label.textContent = f.getAttribute("data-form") === "contact" ? "Try Again" : was; tell("Your " + f.getAttribute("data-what") + " was not sent", f.getAttribute("data-fail")); };
      if (!to) { setTimeout(PREVIEW && !/[?&]notsent/.test(location.search) ? good : fail, 900); return; }
      fetch(to, { method: "POST", body: body, headers: { Accept: "application/json" } }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (x) { var v; try { v = JSON.parse(x); } catch (e) { v = null; } if (v === false || (v && (v.error || v.error_fields)) || (/\/website\/form\//.test(to) && !(v && v.id))) throw 0; good(); }).catch(fail);
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) busy(false); });
  });
  $$("[data-sent]").forEach(function (l) {
    var v; try { v = JSON.parse(sessionStorage.getItem("mcg-sent")); } catch (e) {} if (!v) return; var any = false;
    $$("[data-k]", l).forEach(function (r) { var x = v[r.getAttribute("data-k")]; r.hidden = !x; if (x) { $("dd", r).textContent = x; any = true; } }); l.hidden = !any;
  });

  var ROOT = d.documentElement.hasAttribute("data-root") ? d.documentElement.getAttribute("data-root") : "/", EXT = d.documentElement.getAttribute("data-ext") || "";
  var FILES = PREVIEW ? ROOT : S.files || "/mcgeorge_website/static/"; /* where the images folder is */
  var page = function (u) { var i = u.search(/[?#]/); return ROOT + (i < 0 ? u + EXT : u.slice(0, i) + EXT + u.slice(i)); };

  /* Insights: "Load More" opens six more articles at a time */
  $$("[data-more]").forEach(function (g) {
    var b = $("[data-load]", g.parentNode), n = +g.getAttribute("data-more"); if (!b) return;
    b.addEventListener("click", function () { var h = $$(".ic[hidden]", g); h.slice(0, n).forEach(function (x) { x.hidden = false; }); if (h[0]) $("a", h[0]).focus({ preventScroll: true }); if (h.length <= n) b.parentNode.hidden = true; });
  });

  /* Insights search page */
  $$("[data-search]").forEach(function (r) {
    var L = window.MCG_INSIGHTS || [], q = (new URLSearchParams(location.search).get("q") || "").trim(), out = $("[data-out]", r), none = $("[data-none]", r), h = $("h1", r), chips = $(".chips", r), more = $("[data-load]", r), ind = $("[data-ind]"), cat = "", lim = 9;
    $("#q", r).value = q; if (ind) ind.hidden = true;
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var score = function (a) {
      var t = a.t.toLowerCase(), s = (a.s + " " + a.c + " " + a.i).toLowerCase(), x = a.x.toLowerCase(), n = 0;
      for (var i = 0; i < words.length; i++) { var w = words[i]; if (t.indexOf(w) > -1) n += 5; else if (s.indexOf(w) > -1) n += 3; else if (x.indexOf(w) > -1) n += 1; else return 0; }
      return n;
    };
    var all = words.length ? L.map(function (a) { return [score(a), a]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; }) : [];
    var esc = function (s) { var i = d.createElement("i"); i.textContent = s; return i.innerHTML; };
    var draw = function () {
      var v = all.filter(function (a) { return !cat || a.c === cat; });
      h.textContent = !q ? "Search insights" : all.length ? v.length + (v.length === 1 ? " result" : " results") + " for \u201c" + q + "\u201d" : "No results for \u201c" + q + "\u201d";
      if (q) d.title = h.textContent + " | McGeorge Consulting";
      chips.hidden = !all.length; none.hidden = !q || !!all.length; if (ind) ind.hidden = !!all.length; more.hidden = v.length <= lim;
      out.innerHTML = v.slice(0, lim).map(function (a) {
        return '<article class="card photo go ic"><img src="' + FILES + a.p + '" width="400" height="220" alt="" loading="lazy"><div class="cb"><div class="meta"><span class="badge">' + esc(a.k) + '</span><span class="rt"><svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>' + a.m + ' min read</span></div><h3><a href="' + page(a.u) + '">' + esc(a.t) + '</a></h3><p>' + esc(a.s) + '</p><span class="link" aria-hidden="true">' + (a.c === "Case Studies" ? "Read case study" : "Read article") + '<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span></div></article>';
      }).join("");
    };
    $$("[data-cat]", r).forEach(function (b) { b.addEventListener("click", function () { cat = b.getAttribute("data-cat"); lim = 9; $$("[data-cat]", r).forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); draw(); }); });
    more.addEventListener("click", function () { lim += 9; draw(); }); draw();
  });

  /* Careers: the list, the filters and the role page all read the same job list */
  var CAR = S.careers || {};
  $$("[data-platform]").forEach(function (a) { if (CAR.applyAddress) { a.href = CAR.applyAddress; a.target = "_blank"; a.rel = "noopener"; a.hidden = false; } });
  $$("[data-platform-text]").forEach(function (a) { a.hidden = !CAR.applyAddress; });
  $$("[data-jobs]").forEach(function (r) {
    var kind = r.getAttribute("data-jobs"), jobs = [], tpl = $("#job-row", r);
    var get = function () {
      if (PREVIEW && /[?&]jobs=fail/.test(location.search)) return Promise.reject();
      if (PREVIEW && /[?&]jobs=none/.test(location.search)) return Promise.resolve([]);
      if (CAR.jobsAddress) return fetch(CAR.jobsAddress, { headers: { Accept: "application/json" } }).then(function (x) { if (!x.ok) throw 0; return x.json(); });
      return Promise.resolve(PREVIEW ? window.MCG_SAMPLE_JOBS || [] : []);
    };
    var row = function (j) {
      var n = tpl.content.firstElementChild.cloneNode(true); n.href = page("career/role?job=" + encodeURIComponent(j.id)); $("h3", n).textContent = j.title; $("p", n).textContent = j.summary || "";
      [["d", "department"], ["l", "location"], ["v", "level"]].forEach(function (k) { var c = $("." + k[0], n); if (j[k[1]]) $("span", c).textContent = j[k[1]]; else c.remove(); });
      return n;
    };
    var fill = function (box, L) { box.innerHTML = ""; L.forEach(function (j) { box.appendChild(row(j)); }); };
    if (kind === "list") {
      var box = $(".joblist", r), sel = $$("[data-by]", r), bar = $(".jf", r), S3 = { m: $("[data-nomatch]", r), e: $("[data-empty]", r), f: $("[data-fail]", r) }, end = $(".jend", r), wait = $("[data-wait]", r), lead = $("[data-lead]", r), was = lead.textContent;
      var only = function (k) { Object.keys(S3).forEach(function (x) { S3[x].hidden = x !== k; }); };
      var draw = function () { var v = jobs.filter(function (j) { return sel.every(function (s) { return !s.value || j[s.getAttribute("data-by")] === s.value; }); }); fill(box, v); only(v.length ? "" : "m"); end.hidden = !v.length; };
      var load = function () {
        wait.hidden = false; only(""); bar.hidden = end.hidden = true;
        get().then(function (L) {
          jobs = L || []; wait.hidden = true;
          if (!jobs.length) { lead.textContent = lead.getAttribute("data-none"); box.innerHTML = ""; only("e"); return; }
          lead.textContent = was; bar.hidden = false;
          sel.forEach(function (s) { while (s.options.length > 1) s.remove(1); var k = s.getAttribute("data-by"), o = []; jobs.forEach(function (j) { if (j[k] && o.indexOf(j[k]) < 0) o.push(j[k]); }); o.sort().forEach(function (x) { s.add(new Option(x, x)); }); });
          draw();
        }).catch(function () { wait.hidden = true; box.innerHTML = ""; only("f"); });
      };
      sel.forEach(function (s) { s.addEventListener("change", draw); });
      $("[data-clear]", r).addEventListener("click", function () { sel.forEach(function (s) { s.value = ""; }); draw(); sel[0].focus(); });
      $("[data-retry]", r).addEventListener("click", load); load(); return;
    }
    var oth = $("[data-others]", r), rest = function (id) { var L = jobs.filter(function (j) { return j.id !== id; }).slice(0, 3); oth.hidden = !L.length; if (L.length) fill($(".joblist", oth), L); };
    get().catch(function () { return []; }).then(function (L) {
      jobs = L || []; if (kind === "open") { rest(""); return; }
      var id = new URLSearchParams(location.search).get("job"), j = jobs.filter(function (x) { return x.id === id; })[0] || (PREVIEW && !id ? jobs[0] : null);
      $("[data-gone]", r).hidden = !!j; $$("[data-role]", r).forEach(function (x) { x.hidden = !j; }); rest(j ? j.id : ""); if (!j) return;
      d.title = j.title + " | Careers | McGeorge Consulting";
      $$("[data-j]", r).forEach(function (x) {
        var k = x.getAttribute("data-j"), v = j[k];
        if (k === "duties" || k === "requirements") {
          x.innerHTML = "";
          (v || []).forEach(function (t) { var li = d.createElement("li"); if (k === "requirements") li.textContent = t; else { var w = d.createElement("div"), b = d.createElement("b"), p = d.createElement("p"); b.textContent = t.title; p.textContent = t.text; w.appendChild(b); w.appendChild(p); li.appendChild(w); } x.appendChild(li); });
          x.closest("section").hidden = !(v || []).length;
        } else { x.textContent = v || ""; if (x.tagName === "DD") x.parentNode.parentNode.hidden = !v; }
      });
      $$("[data-apply]", r).forEach(function (a) { var u = j.apply || CAR.applyAddress; if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener"; } });
    });
    var toc = $$(".toc a", r);
    if (toc.length && "IntersectionObserver" in window) {
      toc[0].classList.add("on");
      var ob = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) toc.forEach(function (a) { a.classList.toggle("on", a.hash === "#" + e.target.id); }); }); }, { rootMargin: "-20% 0px -60%" });
      $$(".jtext section", r).forEach(function (x) { ob.observe(x); });
    }
  });
})();
