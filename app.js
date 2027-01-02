var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
{
  let loadCss2 = function(href) {
    if (document.querySelector(`link[href="${href}"]`)) return;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    document.head.append(l);
  }, loadLib2 = function(src) {
    return LIBS[src] || (LIBS[src] = new Promise((res, rej) => {
      const x = document.createElement("script");
      x.src = src;
      x.onload = res;
      x.onerror = () => {
        delete LIBS[src];
        rej(new Error("load"));
      };
      document.head.append(x);
    }));
  }, toast2 = function(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.textContent = msg;
    document.body.append(t);
    setTimeout(() => t.remove(), 3200);
  }, put2 = function(path, data) {
    const w = W[path] || (W[path] = { busy: false, next: null });
    w.next = data;
    if (db && !w.busy) flush(path);
  }, saveColl2 = function(name, id, data) {
    S[name][id] = data;
    lsSet(name, S[name]);
    put2(`${name}/${id}`, data);
  }, saveDoc2 = function(name, data) {
    S[name] = data;
    lsSet(name, data);
    put2(`${name}/main`, data);
  }, onData2 = function(fn) {
    live.add(fn);
    return () => live.delete(fn);
  }, changed2 = function() {
    clearTimeout(rerenderT);
    rerenderT = setTimeout(() => live.forEach((f) => {
      try {
        f();
      } catch (e) {
        console.error(e);
      }
    }), 120);
  }, studyStart2 = function(kind) {
    studyStop2();
    tick = { kind, last: performance.now(), acc: tick.acc };
  }, studyPulse2 = function() {
    if (!tick.kind || document.hidden) {
      tick.last = performance.now();
      return;
    }
    const n = performance.now();
    const dt = Math.min(60, (n - tick.last) / 1e3);
    tick.last = n;
    tick.acc[tick.kind] += dt;
  }, studyStop2 = function() {
    studyPulse2();
    tick.kind = null;
    flushStudy2();
  }, flushStudy2 = function() {
    const a = tick.acc;
    if (a.v + a.p < 5) return;
    const d = today(), cur = S.daily[d] || { v: 0, p: 0 };
    saveColl2("daily", d, { v: Math.round((cur.v || 0) + a.v), p: Math.round((cur.p || 0) + a.p), t: Date.now() });
    tick.acc = { v: 0, p: 0 };
  }, examDate2 = function() {
    return S.settings.exam || C && C.exam || "2027-05-20";
  }, TR2 = function() {
    const a = S.tracker, b = C && C.trackerSnap;
    if (!a) return b || null;
    if (!b) return a;
    return (a.mod || a.at || 0) >= (b.mod || 0) ? a : __spreadProps(__spreadValues({}, b), { errs: a.errs, qlog: a.qlog, dates: a.dates });
  }, trackMod2 = function(m) {
    const t = TR2();
    if (!t || !t.mods) return null;
    return t.mods.find((x) => x.module === m.name) || null;
  }, statusOf2 = function(m) {
    const t = trackMod2(m);
    if (!t) return null;
    if (t.revised === "Yes") return ["Revised", "ok"];
    if (t.practised === "Yes") return ["Practised", "ok"];
    if (t.learnt === "Yes") return ["Learnt", "acc"];
    if (t.status && t.status !== "Not started") return [t.status, "warn"];
    return ["Not started", ""];
  }, ext2 = function(t, hash) {
    return hereT(t) ? "#" + hash : (siteOf(t) || HUB()) + "#" + hash;
  }, topicHref2 = function(t) {
    if (C.scope === t) return "#home";
    if (hereT(t)) return "#t-" + t;
    return siteOf(t) ? siteOf(t) + "#home" : HUB() + "#t-" + t;
  }, redirectFor2 = function(h) {
    const [k, id] = [h.slice(0, 2), h.slice(2)];
    if (k === "m-" || k === "f-") {
      const m = MOD[id];
      return m && !hereT(m.topic) ? ext2(m.topic, h) : null;
    }
    if (k === "v-") {
      const v = VID[id];
      return v && !hereT(topicOfMod(v.mod)) ? ext2(topicOfMod(v.mod), h) : null;
    }
    if (k === "p-") {
      const p = PAGE[id];
      return p && !hereT(pageTopic(p)) ? ext2(pageTopic(p), h) : null;
    }
    if (k === "t-") return TOP[id] && !hereT(id) ? topicHref2(id) : null;
    if (C.scope && (h === "tracker" || h === "next")) return HUB() + "#" + h;
    return null;
  }, vidProgress2 = function(v) {
    const w = S.watch[v.id];
    if (!w) return 0;
    if (w.done) return 1;
    return Math.min(1, (w.pos || 0) / (v.dur || w.dur || 1));
  }, modProgress2 = function(m) {
    const vs = (m.videos || []).filter((v) => v.ready);
    const done = vs.filter((v) => S.watch[v.id] && S.watch[v.id].done).length;
    return { done, total: (m.videos || []).length, ready: vs.length };
  }, attemptsFor2 = function(key) {
    return Object.values(S.attempts).filter((a) => a.key === key).sort((a, b) => b.t - a.t);
  }, bestPct2 = function(key) {
    const as = attemptsFor2(key);
    return as.length ? Math.max(...as.map((a) => Math.round(100 * a.c / a.n))) : null;
  }, go2 = function(h) {
    if (location.hash === "#" + h) route2();
    else location.hash = h;
  }, route2 = function() {
    if (leave) {
      try {
        leave();
      } catch (e) {
      }
      leave = null;
    }
    live.clear();
    let h = decodeURIComponent(location.hash.slice(1)) || "home";
    const red = redirectFor2(h);
    if (red) {
      location.replace(red);
      return;
    }
    if (C.scope && h === "t-" + C.scope) h = "home";
    const top = h.startsWith("m-") || h.startsWith("t-") || h === "next" ? "study" : h.startsWith("v-") ? "study" : h.startsWith("p-") ? "practice" : h.startsWith("f-") ? "formulas" : h;
    $$(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.n === top));
    try {
      if (h === "study") study2();
      else if (h.startsWith("t-")) topicView2(h.slice(2));
      else if (h.startsWith("m-")) moduleView2(h.slice(2));
      else if (h.startsWith("v-")) watch2(h.slice(2));
      else if (h.startsWith("p-")) pageView(h.slice(2));
      else if (h === "practice") practice2();
      else if (h === "formulas") formulas2(null);
      else if (h.startsWith("f-")) formulas2(h.slice(2));
      else if (h === "tracker") tracker2();
      else if (h === "next") nextView2();
      else home2();
    } catch (e) {
      console.error(e);
      V.innerHTML = `<p style="padding:40px 0">Something went wrong drawing this page. <a href="#home">Back to home</a></p>`;
    }
    window.scrollTo(0, 0);
  }, thisWeekRow2 = function() {
    const t = TR2();
    if (!t || !t.weeks) return null;
    const ws = weekStart(today());
    return t.weeks.find((w) => w.wk === ws) || t.weeks.find((w) => w.wk <= today() && addDays(w.wk, 7) > today()) || null;
  }, siteWeekSecs2 = function(ws) {
    let s = 0;
    for (const [d, v] of Object.entries(S.daily)) if (d >= ws && d < addDays(ws, 7)) s += (v.v || 0) + (v.p || 0);
    return s;
  }, nextModule2 = function() {
    for (const m of C.modules) {
      const t = trackMod2(m);
      if (TR2() ? !(t && t.learnt === "Yes") : m.week && m.week >= weekStart(today())) return m;
    }
    return C.modules[0];
  }, continueVideo2 = function() {
    const ws = Object.entries(S.watch).filter(([id, w]) => VID[id] && !w.done && (w.pos || 0) > 15).sort((a, b) => b[1].t - a[1].t);
    return ws.length ? VID[ws[0][0]] : null;
  }, home2 = function() {
    if (C.scope) return topicView2(C.scope);
    const days = Math.max(0, daysBetween(today(), examDate2()));
    const wk = thisWeekRow2(), tr = TR2(), nm = nextModule2(), cv = continueVideo2();
    const kpi = tr && tr.kpi || {};
    const recent = Object.values(S.attempts).sort((a, b) => b.t - a.t).slice(0, 4);
    const due = reviewsDue2();
    V.innerHTML = `
<style>
.hero{padding:28px 0 22px;border-bottom:1px solid var(--line)}
.hero .wrap{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(18px,4vw,40px);align-items:end;padding:0}
.big{font-weight:700;font-size:clamp(64px,11vw,112px);line-height:.9;color:var(--ink)}
.hero h1{margin:.1em 0 0}.hero p{margin:.4em 0 0;color:var(--mute)}
.hero .wk{border:1px solid var(--line);border-radius:10px;padding:18px}
.kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px;margin:22px 0}
.kp div{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px}.kp b{display:block;font-size:30px;line-height:1}.kp span{font-size:14px;color:var(--mute)}
@media(max-width:760px){.hero .wrap{grid-template-columns:minmax(0,1fr)}}
</style>
<section class="hero"><div class="wrap">
 <div><div class="big">${days}</div><h1>days to Level II</h1><p>Exam window from ${esc(fmtDate(examDate2()))}. ${tr ? `You've logged <b>${esc(fmtNum2(kpi["Hours logged"]))} hours</b> in your tracker.` : "Import your tracker to see your hours here."}</p></div>
 <div class="wk">${wk ? `<p class="small mute" style="margin:0 0 4px">This week, from ${esc(fmtShort(wk.wk))}</p><h3>${esc(wk.what || "No module planned")}</h3>
  <p class="small">Target ${esc(fmtNum2(wk.tgt))} h \xB7 logged ${esc(fmtNum2(wk.act))} h \xB7 on the site ${hrs(siteWeekSecs2(weekStart(today())))} h</p>${wk.dates ? `<p class="small">${esc(wk.dates)}</p>` : ""}` : `<h3>${tr ? "Nothing planned this week" : "Bring in your tracker"}</h3><p class="small">${tr ? "Your weekly plan has no row for this week." : "Upload your Excel tracker once and this page shows your plan, hours and reviews due, on your phone too."}</p>`}
  <div class="row" style="margin-top:12px">${cv ? `<a class="btn solid" href="${esc(ext2(topicOfMod(cv.mod), "v-" + cv.id))}">Resume ${esc(shortTitle2(cv))}</a>` : ""}<a class="btn" href="#tracker">${tr ? "Tracker" : "Import tracker"}</a></div></div>
</div></section>
${whereCard2()}
${tr ? `<div class="kp">${[["Hours logged", fmtNum2(kpi["Hours logged"])], ["Behind plan by", kpi["Behind plan by"]], ["This week's target", kpi["This week's target"]], ["Modules learnt", kpi["Modules learnt"]], ["Reviews due", due.length], ["Still stuck", stuckList2().length]].map(([a, b]) => `<div><b>${esc(b != null ? b : "\u2013")}</b><span>${esc(a)}</span></div>`).join("")}</div>` : '<div style="height:22px"></div>'}
<div class="grid">
 <div class="card"><h3>Next up</h3>${modCardBody2(nm)}</div>
 <div class="card"><h3>Latest scores</h3>${recent.length ? `<div class="list">${recent.map((a) => `<div class="row"><span class="sp">${esc(a.title)}<br><span class="tiny mute">${esc(fmtDate(isoOf(new Date(a.t))))}</span></span><b>${a.c}/${a.n}</b></div>`).join("")}</div>` : '<p class="mute">Submit a QBank and your score lands here, on every device.</p>'}<a class="btn sm" href="#practice">All practice</a></div>
 <div class="card"><h3>Reviews due</h3>${due.length ? `<div class="list">${due.slice(0, 5).map((e) => `<div><b class="small">${esc(e.due < today() ? "Overdue" : fmtShort(e.due))}</b> <span class="small">${esc(e.wrong)}</span><br><span class="tiny mute">${esc(e.rule || "")}</span></div>`).join("")}</div>` : `<p class="mute">${tr ? "Nothing due in the next seven days." : "Your error log reviews show here once your tracker is in."}</p>`}</div>
 <div class="card"><h3>Formula bank</h3><p class="mute">Every formula with its letters, steps, trick and calculator keys. Search it, or hide the formulas and test yourself.</p><a class="btn sm" href="#formulas">Open formulas</a></div>
</div>
<section style="margin:30px 0 0"><div class="row"><h2 class="sp">Topics</h2><a class="btn sm" href="#study">Curriculum</a></div>${topicCards2()}</section>
<p class="tiny mute" style="margin:28px 0">Materials updated ${esc(fmtDate(C.updated))}. Your progress saves as you go and follows you between phone and desktop.</p>`;
    onData2(home2);
  }, fmtNum2 = function(x) {
    if (x == null || x === "") return "\u2013";
    const n = Number(x);
    return isFinite(n) ? (Math.round(n * 100) / 100).toString() : String(x);
  }, shortTitle2 = function(v) {
    return v.title.length > 34 ? v.title.slice(0, 32) + "\u2026" : v.title;
  }, modCardBody2 = function(m) {
    if (!m) return "";
    const built = !!m.videos, p = built ? modProgress2(m) : null;
    return `<p style="margin-bottom:4px"><span class="tag">${esc(topicName(m.topic))}</span> ${STAT(m)}</p><p><b>${esc(m.name)}</b><br><span class="small mute">${m.los.length} LOS${m.week ? " \xB7 planned " + esc(fmtShort(m.week)) : ""}</span></p>
  ${built ? `<div class="bar" aria-hidden="true"><i style="width:${p.total ? Math.round(100 * p.done / p.total) : 0}%"></i></div><p class="tiny mute" style="margin-top:6px">${p.done} of ${p.total} videos watched</p><a class="btn sm solid" href="${esc(ext2(m.topic, "m-" + m.id))}">Open module</a>` : `<p class="small mute">Not built yet. Copy the prompt, paste it into a chat with Claude, and the full set lands here.</p><button class="btn sm solid" data-prompt="${esc(m.id)}">Copy the prompt</button> <a class="btn sm" href="${esc(ext2(m.topic, "m-" + m.id))}">See the LOS</a>`}`;
  }, whereNow2 = function() {
    const t = TR2();
    if (!t || !t.mods) return null;
    const main = C.modules.filter((m) => m.topic !== "ethics"), eth = C.modules.filter((m) => m.topic === "ethics");
    const cur = main.find((m) => !learntM(m)) || null, ecur = eth.find((m) => !learntM(m)) || null;
    const nxt = cur ? main.slice(main.indexOf(cur) + 1).find((m) => !learntM(m)) || null : null;
    return { t, cur, ecur, nxt, done: C.modules.filter(learntM).length, total: C.modules.length };
  }, planNote2 = function(m) {
    if (!m || !m.week) return "";
    const d = daysBetween(weekStart(today()), m.week), w = Math.round(Math.abs(d) / 7);
    return d < 0 ? `planned for the week of ${fmtShort(m.week)}: ${w} week${w === 1 ? "" : "s"} behind plan` : d === 0 ? "planned for this week: on plan" : `planned for the week of ${fmtShort(m.week)}: ${w} week${w === 1 ? "" : "s"} ahead of plan`;
  }, untilNote2 = function(m) {
    if (!m || !m.week) return "";
    const d = daysBetween(today(), m.week);
    return d > 0 ? `starts ${fmtShort(m.week)}, in ${d} day${d === 1 ? "" : "s"}` : d === 0 ? "starts today" : `was planned from ${fmtShort(m.week)}`;
  }, journey2 = function(scope) {
    const tops = C.topics.filter((t) => !scope || t.id === scope);
    const w = whereNow2();
    return `<div class="jmap">${tops.map((t) => {
      const ms = C.modules.filter((m) => m.topic === t.id);
      if (!ms.length) return "";
      const dn = ms.filter(learntM).length;
      return `<div class="jrow"><a class="jt" href="${esc(ext2(t.id, "t-" + t.id))}">${esc(t.name)}</a><span class="jd">${ms.map((m) => {
        const tm = trackMod2(m), cls = tm && (tm.practised === "Yes" || tm.revised === "Yes") ? "p" : learntM(m) ? "l" : w && (m === w.cur || m === w.ecur) ? "c" : m.videos ? "b" : "";
        return `<a class="jq ${cls}" href="${esc(ext2(m.topic, "m-" + m.id))}" title="${esc(m.name)}${STATtxt(m)}" aria-label="${esc(m.name)}"></a>`;
      }).join("")}</span><span class="tiny mute">${dn} of ${ms.length}</span></div>`;
    }).join("")}
  <p class="tiny mute jkey"><i class="jq p"></i> practised <i class="jq l"></i> learnt <i class="jq c"></i> you are here <i class="jq b"></i> ready on the site <i class="jq"></i> not built yet</p></div>`;
  }, whereCard2 = function(scope) {
    const w = whereNow2();
    const css = `<style>.where{margin:22px 0 0;border:2px solid var(--acc);border-radius:12px;padding:18px 20px;background:#fff}.where h2{margin:.15em 0 .2em}
.jmap{margin:16px 0 0}.jrow{display:grid;grid-template-columns:minmax(90px,150px) 1fr auto;gap:10px;align-items:center;padding:4px 0}.jt{font-size:14px;font-weight:600;color:var(--ink);text-decoration:none}
.jd{display:flex;flex-wrap:wrap;gap:4px}.jq{display:inline-block;width:16px;height:16px;border-radius:4px;background:#e6e8ec;border:1px solid #d5d8de;vertical-align:middle}
.jq.b{background:#fff;border:2px solid #1f4e8c}.jq.l{background:#8fc79f;border-color:#8fc79f}.jq.p{background:#1e6b3b;border-color:#1e6b3b}
.jq.c{background:#bf5a12;border-color:#bf5a12;box-shadow:0 0 0 3px rgba(191,90,18,.25)}.jkey{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.jkey .jq{margin-right:4px}</style>`;
    if (!w) return `${css}<section class="where"><span class="tag acc">Where you are</span><h2>Bring in your tracker</h2><p class="small">Import your Excel tracker and every page opens on where you are and what's next.</p><a class="btn sm solid" href="${esc(C.scope ? HUB() + "#tracker" : "#tracker")}">Import tracker</a></section>`;
    const src = w.t.built ? `from ${w.t.file}` : `from ${w.t.file}, imported ${fmtShort(isoOf(new Date(w.t.at)))}`;
    const cur = w.cur, here = !scope || cur && cur.topic === scope;
    let body;
    if (!cur) body = `<h2>Every module learnt</h2><p>Revision and mocks from here.</p>`;
    else if (here) {
      const inT = C.modules.filter((m) => m.topic === cur.topic && m.topic !== "ethics"), pos = inT.indexOf(cur) + 1;
      body = `<p class="small mute" style="margin:0">You are here</p><h2>${esc(topicName(cur.topic))} \xB7 ${esc(cur.short || cur.name)}</h2>
<p class="small">Module ${pos} of ${inT.length} in ${esc(topicName(cur.topic))} \xB7 ${w.done} of ${w.total} modules learnt overall \xB7 ${esc(planNote2(cur))}</p>
<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><a class="btn solid" href="${esc(ext2(cur.topic, "m-" + cur.id))}">Open ${esc(cur.short || cur.name)}</a>
${w.nxt ? `<a class="btn" href="${esc(ext2(w.nxt.topic, "m-" + w.nxt.id))}">Next: ${esc(topicName(w.nxt.topic))} \xB7 ${esc(w.nxt.short || w.nxt.name)}${w.nxt.week ? " (" + esc(untilNote2(w.nxt)) + ")" : ""}</a>` : ""}</div>`;
    } else {
      const first = C.modules.find((m) => m.topic === scope && !learntM(m));
      body = `<p class="small mute" style="margin:0">You are on</p><h2>${esc(topicName(cur.topic))} \xB7 ${esc(cur.short || cur.name)}</h2>
<p class="small">${first ? `${esc(topicName(scope))} comes next with ${esc(first.short || first.name)}, which ${esc(untilNote2(first))}.` : `Everything in ${esc(topicName(scope))} is learnt.`} ${w.done} of ${w.total} modules learnt overall.</p>
<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><a class="btn solid" href="${esc(ext2(cur.topic, "m-" + cur.id))}">Go to ${esc(cur.short || cur.name)}</a>${first ? `<a class="btn" href="#m-${esc(first.id)}">Look ahead: ${esc(first.short || first.name)}</a>` : ""}</div>`;
    }
    const ep = w.ecur && (w.ecur.practice || [])[0];
    const eth = w.ecur ? `<p class="small" style="margin:12px 0 0">On the train: <a href="${esc(ext2("ethics", "m-" + w.ecur.id))}">Ethics \xB7 ${esc(w.ecur.short || w.ecur.name)}</a>${ep ? ` \xB7 <a href="${esc(ext2("ethics", "p-" + ep.id))}">its item sets</a>` : ""}</p>` : "";
    return `${css}<section class="where"><div class="row"><span class="tag acc">Where you are</span><span class="tiny mute sp" style="text-align:right">${esc(src)} \xB7 <a href="${esc(C.scope ? HUB() + "#tracker" : "#tracker")}">update</a></span></div>${body}${eth}${journey2(scope)}</section>`;
  }, study2 = function() {
    const tops = C.topics.filter((t) => !C.scope || t.id === C.scope).map((t) => __spreadProps(__spreadValues({}, t), { mods: C.modules.filter((m) => m.topic === t.id) }));
    const nb = C.modules.filter((m) => m.videos && (!C.scope || m.topic === C.scope)).length;
    if (C.scope) studyTopic = "all";
    V.innerHTML = `<style>.mrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 14px;align-items:center;padding:14px;border-radius:8px;background:#fff;border:1px solid var(--line);text-decoration:none;color:var(--ink)}.mrow:hover{background:var(--card2)}.mrow .n{font-weight:600}.mrow .x{grid-column:1/-1}.tsec{margin:28px 0}</style>
${C.scope ? `<div style="padding:28px 0 8px"><h1>Modules</h1><p class="mute">${esc(TOP[C.scope].full)}: ${tops[0].mods.length} modules, in your tracker's order. ${nb} built so far. <a href="${esc(HUB())}#study">The whole curriculum</a> is on the hub.</p>` : `<div style="padding:28px 0 8px"><h1>Curriculum</h1><p class="mute">All 10 topics and ${C.modules.length} modules, in your tracker's order. ${nb} modules have full sets so far; the rest have a ready-made prompt to build them.</p>
<div class="chips" role="group" aria-label="Topic">${[["all", "All"]].concat(C.topics.map((t) => [t.id, t.name])).map(([id, n]) => `<button class="chip${studyTopic === id ? " on" : ""}" data-topic="${id}">${esc(n)}</button>`).join("")}</div>
`}
${C.scope ? "" : '<p style="margin-top:14px"><a class="btn sm" href="#next">Prompts for the next modules</a></p>'}</div>
${tops.filter((t) => studyTopic === "all" || t.id === studyTopic).map((t) => `<section class="tsec"><div class="row"><h2 class="sp"><a class="tlink" href="${esc(topicHref2(t.id))}">${esc(t.full)}</a></h2><span class="tag">${esc(t.weight)} of the exam</span></div><div class="list">${t.mods.map(modRow2).join("")}</div></section>`).join("")}`;
    $$("[data-topic]").forEach((b) => b.addEventListener("click", () => {
      studyTopic = b.dataset.topic;
      study2();
    }));
    onData2(study2);
  }, modRow2 = function(m) {
    const built = !!m.videos, p = built ? modProgress2(m) : null, qb = built ? (m.practice || []).find((x) => x.kind === "qbank") : null, best = qb ? bestPct2(qb.key) : null;
    return `<a class="mrow" href="${esc(ext2(m.topic, "m-" + m.id))}"><span><span class="n">${esc(m.name)}</span><br><span class="small mute">${m.los.length} LOS${m.week ? " \xB7 week of " + esc(fmtShort(m.week)) : ""}${built ? ` \xB7 ${p.done}/${p.total} videos` : ""}${best != null ? ` \xB7 QBank best ${best}%` : ""}</span></span>
  <span class="row" style="gap:6px;justify-content:flex-end">${STAT(m)}${built ? '<span class="tag acc">Full set</span>' : ethSets(m) ? '<span class="tag">Practice sets</span>' : '<span class="tag">To build</span>'}</span>
  ${built ? `<span class="x bar" aria-hidden="true"><i style="width:${p.total ? Math.round(100 * p.done / p.total) : 0}%"></i></span>` : ""}</a>`;
  }, topicSets2 = function(tid) {
    const mods = C.modules.filter((m) => m.topic === tid && (m.practice || []).length);
    const mocks = (C.mixed || []).filter((x) => (x.topic || "fi") === tid);
    const eth = tid === "ethics" ? C.ethics || [] : [];
    const exams = C.modules.filter((m) => m.topic === tid && m.videos).flatMap((m) => m.videos.filter((v) => v.ready && /-xm$/.test(v.id)));
    return { mods, mocks, eth, exams, all: mods.flatMap((m) => m.practice).concat(eth, mocks) };
  }, topicStats2 = function(t) {
    const mods = C.modules.filter((m) => m.topic === t.id), built = mods.filter((m) => m.videos);
    const vids = built.flatMap((m) => m.videos.filter((v) => v.ready)), watched = vids.filter((v) => S.watch[v.id] && S.watch[v.id].done).length;
    const sets = topicSets2(t.id), tried = sets.all.filter((p) => p.key && attemptsFor2(p.key).length).length;
    return { mods, built, vids, watched, sets, tried };
  }, topicCards2 = function() {
    return `<div class="tgrid">${C.topics.map((t) => {
      const s = topicStats2(t), pct = s.vids.length ? Math.round(100 * s.watched / s.vids.length) : 0;
      const what = s.built.length ? `${s.built.length} of ${s.mods.length} modules built` : s.sets.all.length ? `${s.sets.all.length} practice sets` : "Not built yet";
      return `<a class="tcard" href="${esc(topicHref2(t.id))}"><b>${esc(t.name)}</b><span class="small mute">${esc(t.weight)} \xB7 ${esc(what)}</span>${s.vids.length ? `<span class="bar" aria-label="${pct}% of videos watched"><i style="width:${pct}%"></i></span>` : ""}</a>`;
    }).join("")}</div>`;
  }, topicView2 = function(id) {
    const t = TOP[id];
    if (!t) return study2();
    curTopic = id;
    const s = topicStats2(t), g = s.sets;
    const own = C.scope === id, cvAll = continueVideo2(), cvT = cvAll && topicOfMod(cvAll.mod) === id ? cvAll : null;
    V.innerHTML = `<div style="padding:26px 0 0"><p class="small">${own ? `<a href="${esc(HUB())}#home">All topics</a> \xB7 CFA Level II` : '<a href="#study">Curriculum</a>'}</p><h1>${esc(t.full)}</h1>
<p class="mute">${esc(t.weight)} of the exam \xB7 ${s.built.length} of ${s.mods.length} modules built${s.vids.length ? ` \xB7 ${s.watched} of ${s.vids.length} videos watched` : ""}${g.all.length ? ` \xB7 ${s.tried} of ${g.all.length} practice sets tried` : ""}</p>${cvT ? `<p><a class="btn solid sm" href="#v-${esc(cvT.id)}">Resume ${esc(shortTitle2(cvT))}</a></p>` : ""}</div>
${whereCard2(own ? id : null)}
<section class="tsec"><h2>Modules</h2><div class="list">${s.mods.map(modRow2).join("")}</div></section>
<section class="tsec"><h2>Practice</h2>${g.mods.length || g.eth.length ? `<div class="grid" style="align-items:start">${g.mods.map((m) => pcard(m.short, m.practice)).join("")}${g.eth.length ? pcard("Mixed-Standard mocks", g.eth) : ""}</div>` : `<p class="mute">Nothing yet. Each module's QBank, item sets and drills land here as it is built.</p>`}</section>
<section class="tsec"><h2>Mocks</h2>${g.mocks.length || g.exams.length ? `<div class="grid" style="align-items:start">${g.mocks.length ? pcard(`Mixed ${t.name} QBanks`, g.mocks) : ""}${g.exams.length ? `<section class="card"><h3>End-of-module exam videos</h3><div class="list">${g.exams.map((v) => videoItem2(__spreadProps(__spreadValues({}, v), { title: (MOD[v.mod] || {}).short || v.title }))).join("")}</div></section>` : ""}</div>` : '<p class="mute">Mocks for this topic, mixing its modules, come once two or more modules are built.</p>'}</section>
${s.built.some((m) => m.formulas) ? `<section class="tsec"><h2>Formulas</h2><div class="row" style="flex-wrap:wrap;gap:8px">${s.built.filter((m) => m.formulas).map((m) => `<a class="btn sm" href="${esc(ext2(m.topic, "f-" + m.id))}">${esc(m.short)}</a>`).join("")}</div></section>` : ""}`;
    onData2(topicRender);
  }, moduleView2 = function(id) {
    const m = MOD[id];
    if (!m) return home2();
    const built = !!m.videos;
    const es = ethSets(m);
    const tab = modTab[id] || (built ? "videos" : es ? "practice" : "los");
    const tabs = built ? [["videos", "Videos"], ["practice", "Practice"], ["formulas", "Formulas"], ["los", "LOS and notes"]] : es ? [["practice", "Practice sets"], ["los", "LOS"]] : [["los", "LOS"]];
    V.innerHTML = `<style>.tabs{display:flex;gap:6px;flex-wrap:wrap;margin:18px 0 22px;border-bottom:1px solid var(--line);padding-bottom:12px}.vcat{margin:0 0 26px}.vi .s{display:flex;gap:10px;align-items:center}.vi .bar{flex:1;max-width:160px}.tick{width:22px;height:22px;border-radius:50%;border:2px solid var(--line);flex:none;display:grid;place-items:center;font-size:13px;font-weight:800}.tick.on{background:var(--acc);border-color:var(--acc);color:#fff}.los li{margin:0 0 10px}</style>
<div style="padding:26px 0 0"><p class="small"><a href="#study">Curriculum</a> \xB7 ${esc(topicName(m.topic))}</p><h1>${esc(m.short || m.name)}</h1>
<p class="mute">${esc(m.name)} \xB7 ${m.los.length} LOS${m.week ? " \xB7 week of " + esc(fmtShort(m.week)) : ""} ${STAT(m)}</p>
${built ? "" : es ? `<div class="card" style="margin:18px 0"><h3>Videos</h3><p class="small">Not made for Ethics yet. When you want them, copy this prompt into a new chat with Claude and they land here, next to the sets.</p><button class="btn sm" data-prompt="${esc(m.id)}">Copy the prompt</button></div>` : `<div class="card" style="margin:18px 0"><h3>Build this module</h3><p>Copy this prompt into a new chat with Claude. It asks for the same full set as Fixed Income, then tells Claude to add it all to this site.</p><button class="btn solid" data-prompt="${esc(m.id)}">Copy the prompt</button></div>`}

<div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button class="chip${tab === k ? " on" : ""}" role="tab" aria-selected="${tab === k}" data-tab="${k}">${n}</button>`).join("")}</div></div>
<div id="tabbody"></div>`;
    $$("[data-tab]").forEach((b) => b.addEventListener("click", () => {
      modTab[id] = b.dataset.tab;
      moduleView2(id);
    }));
    const body = $("#tabbody");
    if (tab === "videos") {
      body.innerHTML = videoLists2(m);
      onData2(() => {
        body.innerHTML = videoLists2(m);
      });
    } else if (tab === "practice") {
      const pl = () => es && !built ? ethPractice2(m) : practiceList2(m.practice);
      body.innerHTML = pl();
      onData2(() => {
        body.innerHTML = pl();
      });
    } else if (tab === "formulas") renderFormulas(body, m.id, "");
    else body.innerHTML = losList2(m);
  }, videoLists2 = function(m) {
    return CAT.map(([k, name]) => {
      const vs = m.videos.filter((v) => v.cat === k);
      if (!vs.length) return "";
      const tot = vs.reduce((a, v) => a + v.dur, 0);
      return `<section class="vcat"><div class="row"><h2 class="sp">${name}</h2><span class="small mute">${vs.length} videos \xB7 ${mins(tot)}</span></div><div class="list">${vs.map((v) => videoItem2(v)).join("")}</div></section>`;
    }).join("");
  }, videoItem2 = function(v) {
    const p = vidProgress2(v), w = S.watch[v.id], done = w && w.done;
    if (!v.ready) return `<div class="item vi" aria-disabled="true"><span class="tick"></span><span class="sp"><span class="t">${esc(v.title)}</span><br><span class="s">${mins(v.dur)} \xB7 being added</span></span></div>`;
    return `<a class="item vi" href="${esc(ext2(topicOfMod(v.mod), "v-" + v.id))}"><span class="tick${done ? " on" : ""}" aria-label="${done ? "Watched" : "Not watched"}">${done ? "\u2713" : ""}</span><span class="sp"><span class="t">${esc(v.title)}</span><span class="s"><span>${mins(v.dur)}${v.ch.length ? " \xB7 " + v.ch.length + " chapters" : ""}</span>${p > 0 && !done ? `<span class="bar"><i style="width:${Math.round(p * 100)}%"></i></span>` : ""}</span></span></a>`;
  }, ethPractice2 = function(m) {
    const own = m.practice || [], nm = esc(m.short || m.name);
    const app = /application/.test(m.id), code = /code-of-ethics/.test(m.id);
    return `${own.length ? (app ? `<h3 style="margin:0 0 6px">Application case studies</h3><p class="small mute" style="margin:0 0 10px">Like the Application reading, each case mixes several Standards. Every question is tagged by sub-Standard, so the key shows which Standard each one tests.</p>` : code ? `<h3 style="margin:0 0 6px">The Code and the Professional Conduct Program</h3><p class="small mute" style="margin:0 0 10px">Every question is on the Code of Ethics or the Professional Conduct Program, so you can practise them the week you learn them.</p>` : `<h3 style="margin:0 0 6px">${nm} only</h3><p class="small mute" style="margin:0 0 10px">Every question in these sets is on ${nm}, tagged by sub-Standard, so you can practise it the week you learn it.</p>`) + practiceList2(own) : `<p class="small mute" style="margin:0 0 12px">Sets with every question on ${nm} land here before its week in your plan.</p>`}
  <h3 style="margin:24px 0 6px">Mixed-Standard mocks</h3><p class="small mute" style="margin:0 0 10px">Like the exam, these mix the Standards. Each shows Ready once your tracker says you have learnt every Standard it covers.</p>${practiceList2(C.ethics || [])}`;
  }, readyTag2 = function(p) {
    if (!p.needs || !p.needs.length || !TR2()) return "";
    const ms = p.needs.map((id) => MOD[id]).filter(Boolean);
    if (!ms.length) return "";
    const todo = ms.filter((m) => !learntM(m)).sort((a, b) => C.modules.indexOf(a) - C.modules.indexOf(b));
    return todo.length ? `<span class="tag">Ready after ${esc(todo[todo.length - 1].short || todo[todo.length - 1].name)}</span>` : '<span class="tag ok">Ready</span>';
  }, practiceList2 = function(list) {
    return `<div class="list">${list.map((p) => {
      const as = p.key ? attemptsFor2(p.key) : [], last = as[0], best = p.key ? bestPct2(p.key) : null, st = pstateT(p.key);
      return `<a class="item" href="${esc(ext2(pageTopic(p), "p-" + p.id))}"><span class="sp"><span class="t">${esc(p.title)}</span><br><span class="s">${esc(p.sub || KIND[p.kind] || "")}${last ? ` \xB7 last ${last.c}/${last.n} on ${esc(fmtShort(isoOf(new Date(last.t))))}` : st ? ` \xB7 worked on ${esc(fmtShort(isoOf(new Date(st))))}` : ""}</span></span>${readyTag2(p)}${best != null ? `<span class="tag ${best >= 70 ? "ok" : "warn"}">Best ${best}%</span>` : ""}</a>`;
    }).join("")}</div>`;
  }, losList2 = function(m) {
    const vs = m.videos || [];
    const find = (cat, n) => vs.filter((v) => v.ready && v.cat === cat && new RegExp("^LOS " + n + "[a-z]?:").test(v.title));
    return `<ol class="los">${m.los.map((l, i) => {
      const lv = find("lesson", i + 1), xv = find("exam", i + 1);
      return `<li><span>${esc(l.charAt(0).toUpperCase() + l.slice(1))}</span>${lv.length || xv.length ? `<br><span class="small">${lv.map((v) => `<a href="#v-${esc(v.id)}">Lesson ${esc(v.title.split(":")[0].replace("LOS ", ""))}</a>`).join(" \xB7 ")}${lv.length && xv.length ? " \xB7 " : ""}${xv.map((v) => `<a href="#v-${esc(v.id)}">Exam cases</a>`).join("")}</span>` : ""}</li>`;
    }).join("")}</ol>${(m.links || []).length ? `<section class="tsec"><h2>Notes</h2><div class="list">${m.links.map((l) => `<a class="item" href="${esc(l.url)}" target="_blank" rel="noopener"><span class="sp"><span class="t">${esc(l.title)}</span><br><span class="s">Opens on claude.ai</span></span></a>`).join("")}</div></section>` : ""}`;
  }, watch2 = function(id) {
    const v = VID[id];
    if (!v) return home2();
    const m = MOD[v.mod], list = m.videos.filter((x) => x.ready), i = list.indexOf(v), prev = list[i - 1], next = list[i + 1];
    const w = S.watch[id] || {};
    const rate = +(lsGet("rate") || 1), ccOn = !!lsGet("cc");
    V.innerHTML = `<style>.player{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:22px;padding:18px 0 30px}
.vbox{background:#000;border-radius:14px;overflow:hidden;aspect-ratio:16/9}.vbox video{width:100%;height:100%;display:block}
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}
.chap{max-height:min(70vh,640px);overflow:auto;display:grid;gap:4px;align-content:start}
.chap button{display:flex;gap:10px;text-align:left;background:transparent;border:0;border-radius:10px;padding:9px 10px;color:var(--ink);min-height:44px;align-items:baseline}
.chap button:hover{background:var(--card2)}.chap button.on{background:var(--card2);font-weight:600}.chap time{color:var(--mute);font-size:13px;min-width:44px;font-variant-numeric:tabular-nums}
@media(max-width:900px){.player{grid-template-columns:minmax(0,1fr)}.chap{max-height:none}}</style>
<div style="padding-top:20px"><p class="small"><a href="${esc(ext2(m.topic, "m-" + m.id))}">${esc(m.short)}</a> \xB7 ${esc((CAT.find((c) => c[0] === v.cat) || [])[1] || "")}</p><h2>${esc(v.title)}</h2></div>
<div class="player"><div>
 <div class="vbox"><video id="vp" controls playsinline preload="metadata" src="${esc(vurl(v, ".mp4"))}">${v.cc ? '<track kind="subtitles" srclang="en" label="English" id="trk">' : ""}</video></div>
 <div class="ctl" role="group" aria-label="Playback"><span class="small mute">Speed</span>${[1, 1.25, 1.5, 1.75, 2].map((r) => `<button class="chip${r === rate ? " on" : ""}" data-rate="${r}">${r}\xD7</button>`).join("")}
  ${v.cc ? `<button class="chip${ccOn ? " on" : ""}" id="ccb">Subtitles</button>` : ""}<span class="sp"></span><button class="chip${w.done ? " on" : ""}" id="doneb">${w.done ? "Watched \u2713" : "Mark as watched"}</button></div>
 <p id="resume" class="small mute" aria-live="polite"></p>
 <div class="row">${prev ? `<a class="btn sm" href="#v-${esc(prev.id)}">\u2190 ${esc(shortTitle2(prev))}</a>` : ""}<span class="sp"></span>${next ? `<a class="btn sm solid" href="#v-${esc(next.id)}">${esc(shortTitle2(next))} \u2192</a>` : ""}</div>
 <p id="vmsg" class="small" role="status"></p>
</div>
<aside><h3>Chapters</h3>${v.ch.length ? `<div class="chap" id="chap">${v.ch.map((c, k) => `<button data-t="${c.t}" data-k="${k}"><time>${mmss(c.t)}</time><span>${esc(c.title)}</span></button>`).join("")}</div>` : '<p class="mute small">This video has no chapters.</p>'}</aside></div>`;
    const vp = $("#vp"), chapEl = $("#chap");
    vp.playbackRate = rate;
    if (v.cc) fetch(vurl(v, ".vtt.txt")).then((r) => r.ok ? r.text() : "").then((t) => {
      const tr = $("#trk");
      if (!t || !tr) return;
      tr.src = URL.createObjectURL(new Blob([t], { type: "text/vtt" }));
      tr.track.mode = lsGet("cc") ? "showing" : "hidden";
    }).catch(() => {
    });
    let lastSave = 0, resumed = false;
    const save = (force) => {
      if (!vp.duration || !isFinite(vp.duration)) return;
      const now = Date.now();
      if (!force && now - lastSave < 15e3) return;
      lastSave = now;
      const cur = S.watch[id] || {}, pos = vp.currentTime, done = cur.done || pos >= vp.duration * 0.92;
      if (Math.abs((cur.pos || 0) - pos) < 2 && cur.done === done && !force) return;
      saveColl2("watch", id, { pos: Math.round(pos), dur: Math.round(vp.duration), done, t: now });
      if (done && !cur.done) {
        $("#doneb").textContent = "Watched \u2713";
        $("#doneb").classList.add("on");
      }
    };
    vp.addEventListener("loadedmetadata", () => {
      if (resumed) return;
      resumed = true;
      const p = (S.watch[id] || {}).pos || 0;
      if (p > 15 && p < vp.duration - 20) {
        vp.currentTime = p;
        $("#resume").innerHTML = `Picked up where you left off, at ${mmss(p)}. <button class="chip" id="startover">Start from the beginning</button>`;
        $("#startover").addEventListener("click", () => {
          vp.currentTime = 0;
          vp.play().catch(() => {
          });
          $("#resume").textContent = "";
        });
      }
      vp.playbackRate = +(lsGet("rate") || 1);
      if (v.cc && vp.textTracks[0]) vp.textTracks[0].mode = lsGet("cc") ? "showing" : "hidden";
    });
    vp.addEventListener("play", () => studyStart2("v"));
    vp.addEventListener("pause", () => {
      studyStop2();
      save(true);
    });
    vp.addEventListener("ended", () => {
      studyStop2();
      const cur = S.watch[id] || {};
      saveColl2("watch", id, { pos: 0, dur: Math.round(vp.duration), done: true, t: Date.now() });
      $("#doneb").textContent = "Watched \u2713";
      $("#doneb").classList.add("on");
      if (next) $("#vmsg").innerHTML = `Done. Next up: <a href="#v-${esc(next.id)}">${esc(next.title)}</a>`;
    });
    let lastK = -1;
    vp.addEventListener("timeupdate", () => {
      save(false);
      if (chapEl) {
        let k = -1;
        v.ch.forEach((c, j) => {
          if (vp.currentTime + 0.3 >= c.t) k = j;
        });
        if (k !== lastK) {
          lastK = k;
          $$("button", chapEl).forEach((b, j) => b.classList.toggle("on", j === k));
        }
      }
    });
    vp.addEventListener("error", () => {
      $("#vmsg").innerHTML = 'This video would not stream. <button class="chip" id="full">Load it in full</button>';
      $("#full").addEventListener("click", () => loadWhole(vp, id));
    });
    if (chapEl) chapEl.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      vp.currentTime = +b.dataset.t;
      vp.play().catch(() => {
      });
    });
    $$("[data-rate]").forEach((b) => b.addEventListener("click", () => {
      const r = +b.dataset.rate;
      vp.playbackRate = r;
      lsSet("rate", r);
      $$("[data-rate]").forEach((x) => x.classList.toggle("on", x === b));
    }));
    const ccb = $("#ccb");
    if (ccb) ccb.addEventListener("click", () => {
      const on = !lsGet("cc");
      lsSet("cc", on);
      ccb.classList.toggle("on", on);
      if (vp.textTracks[0]) vp.textTracks[0].mode = on ? "showing" : "hidden";
    });
    $("#doneb").addEventListener("click", () => {
      const cur = S.watch[id] || {};
      const done = !cur.done;
      saveColl2("watch", id, { pos: Math.round(vp.currentTime || cur.pos || 0), dur: Math.round(vp.duration || v.dur), done, t: Date.now() });
      $("#doneb").textContent = done ? "Watched \u2713" : "Mark as watched";
      $("#doneb").classList.toggle("on", done);
    });
    leave = () => {
      save(true);
      studyStop2();
      vp.pause();
    };
  }, practice2 = function() {
    const groups = C.topics.filter((t) => !C.scope || t.id === C.scope).map((t) => __spreadValues({ t }, topicSets2(t.id))).filter((gr) => gr.all.length), empty = C.scope ? [] : C.topics.filter((t) => !groups.some((gr) => gr.t.id === t.id));
    const all = Object.values(S.attempts).filter((a) => !C.scope || KEY2PAGE[a.key] && pageTopic(KEY2PAGE[a.key]) === C.scope).sort((a, b) => b.t - a.t);
    const tags = {};
    all.forEach((a) => (a.qs || []).forEach((q) => {
      if (!q.tag) return;
      const t = tags[q.tag] || (tags[q.tag] = { r: 0, n: 0 });
      t.n++;
      if (q.ok) t.r++;
    }));
    const weak = Object.entries(tags).filter(([, t]) => t.n >= 2).map(([k, t]) => [k, t.r / t.n, t]).sort((a, b) => a[1] - b[1]).slice(0, 8);
    V.innerHTML = `<div style="padding:28px 0 10px"><h1>Practice</h1><p class="mute">QBanks in the official item-set layout, item sets with highlighting, and drills. Answers save as you go; scores save when you submit, on every device.</p></div>
${groups.length > 1 ? `<div class="chips" role="group" aria-label="Jump to a topic">${groups.map((gr) => `<button class="chip" data-jump="pt-${esc(gr.t.id)}">${esc(gr.t.name)}</button>`).join("")}</div>` : ""}
${groups.map((gr) => `<section class="tsec" id="pt-${esc(gr.t.id)}"><div class="row"><h2 class="sp"><a class="tlink" href="${esc(topicHref2(gr.t.id))}">${esc(gr.t.name)}</a></h2><span class="tag">${esc(gr.t.weight)} of the exam</span></div>
<div class="grid" style="align-items:start">${gr.mods.map((m) => pcard(m.short, m.practice)).join("")}${gr.eth.length ? pcard("Mixed-Standard mocks", gr.eth) : ""}${gr.mocks.length ? pcard(`${gr.t.name} mocks`, gr.mocks) : ""}</div></section>`).join("")}
${empty.length ? `<p class="small mute">Not built yet: ${empty.map((t) => `<a href="${esc(topicHref2(t.id))}">${esc(t.name)}</a>`).join(", ")}. Each topic gets its own section here as its sets are made.</p>` : ""}
<section style="margin:34px 0"><div class="row"><h2 class="sp">Your attempts</h2>${all.some((a) => !a.logged) ? '<a class="btn sm" href="#tracker">Copy new scores for your tracker</a>' : ""}</div>
${all.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>QBank</th><th>Score</th><th>By item set</th><th></th></tr></thead><tbody>${all.slice(0, 60).map((a) => `<tr><td>${esc(fmtShort(isoOf(new Date(a.t))))}</td><td>${esc(a.title)}</td><td><b>${a.c}/${a.n}</b> (${Math.round(100 * a.c / a.n)}%)</td><td class="small">${(a.sets || []).map((s) => `${esc(s.name)} ${s.c}/${s.n}`).join(" \xB7 ")}</td><td>${a.summary ? `<button class="chip" data-copy="${esc(Object.keys(S.attempts).find((k) => S.attempts[k] === a))}">Copy for Claude</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<p class="mute">No attempts yet. Submit a QBank and it appears here.</p>'}</section>
${weak.length ? `<section style="margin:0 0 40px"><h2>Weak spots</h2><p class="mute">The question patterns you miss most across your attempts.</p><div class="list">${weak.map(([k, r, t]) => `<div class="row"><span class="sp small">${esc(k)}</span><span class="small mute">${t.r}/${t.n}</span><span class="bar" style="width:120px"><i style="width:${Math.round(r * 100)}%"></i></span></div>`).join("")}</div></section>` : ""}`;
    $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copyText(S.attempts[b.dataset.copy].summary, b)));
    $$("[data-jump]").forEach((b) => b.addEventListener("click", () => {
      const el = document.getElementById(b.dataset.jump);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    onData2(practice2);
  }, blockHtml2 = function(b) {
    if (b.m != null) return `<div class="fx">${km(b.m, true)}</div>`;
    if (b.p) return `<p>${runsHtml(b.p)}</p>`;
    if (b.li) return `<ul>${b.li.map((r) => `<li>${runsHtml(r)}</li>`).join("")}</ul>`;
    if (b.ol) return `<ol>${b.ol.map((r) => `<li>${runsHtml(r)}</li>`).join("")}</ol>`;
    if (b.tb) return `<div class="scroll"><table class="stack"><thead><tr>${b.tb.h.map((c) => `<th>${runsHtml(c)}</th>`).join("")}</tr></thead><tbody>${b.tb.r.map((r) => `<tr>${r.map((c) => `<td>${runsHtml(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    return "";
  }, blockText2 = function(b) {
    return b.m || (b.p ? runsText(b.p) : b.li ? b.li.map(runsText).join(" ") : b.ol ? b.ol.map(runsText).join(" ") : b.tb ? b.tb.r.map((r) => r.map(runsText).join(" ")).join(" ") : "");
  }, formulas2 = function(mod) {
    const mods = C.modules.filter((m) => m.formulas && hereT(m.topic));
    if (!mods.length) {
      const away = C.modules.filter((m) => m.formulas);
      V.innerHTML = `<div style="padding:28px 0 6px"><h1>Formula bank</h1><p class="mute">Each topic's formula bank lives in that topic's own site.</p></div>${C.topics.map((t) => {
        const ms = away.filter((m) => m.topic === t.id);
        return ms.length ? `<section class="tsec"><h2>${esc(t.full)}</h2><div class="row" style="flex-wrap:wrap;gap:8px">${ms.map((m) => `<a class="btn sm" href="${esc(ext2(m.topic, "f-" + m.id))}">${esc(m.short)}</a>`).join("")}</div></section>` : "";
      }).join("") || '<p class="mute">No formula banks yet.</p>'}`;
      return;
    }
    mod = mod && MOD[mod] && MOD[mod].formulas ? mod : lsGet("fmod") || mods[mods.length - 1].id;
    if (!MOD[mod] || !MOD[mod].formulas) mod = mods[0].id;
    lsSet("fmod", mod);
    V.innerHTML = `<div style="padding:28px 0 6px"><h1>Formula bank</h1><p class="mute">Every formula from each end-of-topic notebook: the letters, the steps, a Level II trick and an example with BA II Plus keys.</p>
<div class="chips" role="group" aria-label="Module">${mods.map((m) => `<button class="chip${m.id === mod ? " on" : ""}" data-fm="${esc(m.id)}">${esc(m.short)}</button>`).join("")}${C.modules.filter((m) => !m.formulas).length ? '<span class="chip" aria-disabled="true" style="opacity:.55">More as each topic is built</span>' : ""}</div>
<div class="row" style="margin:16px 0 22px"><input id="fq" type="search" placeholder="Search formulas, e.g. forward, CVA, hazard" value="${esc(fstate.q)}" style="flex:1;min-width:220px;min-height:44px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);font-size:16px">
<button class="chip${fstate.flash ? " on" : ""}" id="flash">Test me: hide the formulas</button></div></div><div id="fbody"></div>`;
    const body = $("#fbody");
    renderFormulas(body, mod, fstate.q);
    $$("[data-fm]").forEach((b) => b.addEventListener("click", () => go2("f-" + b.dataset.fm)));
    let qt;
    $("#fq").addEventListener("input", (e) => {
      fstate.q = e.target.value;
      clearTimeout(qt);
      qt = setTimeout(() => renderFormulas(body, mod, fstate.q), 180);
    });
    $("#flash").addEventListener("click", (e) => {
      fstate.flash = !fstate.flash;
      e.target.classList.toggle("on", fstate.flash);
      renderFormulas(body, mod, fstate.q);
    });
  }, tableRows2 = function(rows, must) {
    const hi = rows.findIndex((r) => r && r.some((c) => txt(c) === must));
    if (hi < 0) return [];
    const h = rows[hi].map(txt);
    return rows.slice(hi + 1).map((r) => {
      const o = {};
      h.forEach((k, i) => {
        if (k) o[k] = r ? r[i] : null;
      });
      return o;
    });
  }, stuckList2 = function() {
    const t = TR2();
    return t && t.errs ? t.errs.filter((e) => e.r2 !== "Yes" && isStuck(e)) : [];
  }, reviewsDue2 = function() {
    const t = TR2();
    if (!t || !t.errs) return [];
    const lim = addDays(today(), 7), out = [];
    t.errs.forEach((e) => {
      if (e.r2 === "Yes" || isStuck(e)) return;
      const due = e.r1 === "Yes" ? e.d2 : e.d1;
      if (due && due <= lim) out.push(__spreadProps(__spreadValues({}, e), { due }));
    });
    return out.sort((a, b) => a.due < b.due ? -1 : 1);
  }, tracker2 = function() {
    const t = S.tracker;
    const unlogged = Object.entries(S.attempts).filter(([, a]) => !a.logged).sort((a, b) => a[1].t - b[1].t);
    const ws = weekStart(today());
    const weeksSite = [];
    for (let k = 5; k >= 0; k--) {
      const w = addDays(ws, -7 * k);
      weeksSite.push([w, siteWeekSecs2(w)]);
    }
    const maxW = Math.max(1, ...weeksSite.map((x) => x[1]));
    V.innerHTML = `<style>.wkbars{display:grid;gap:8px}.wkb{display:grid;grid-template-columns:72px minmax(0,1fr) 64px;gap:10px;align-items:center;font-size:14px}.wkb .tr{height:12px;background:var(--card2);border-radius:9px;position:relative;overflow:hidden}.wkb .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:9px}.wkb .tr .a{background:var(--acc)}.wkb .tr .g{background:color-mix(in srgb,var(--ink) 22%,transparent)}</style>
<div style="padding:28px 0 6px"><h1>Tracker</h1><p class="mute">This page reads your Excel tracker. It never changes the file: you keep updating it yourself, and bring the new copy in here when you want the site to catch up.${C.trackerSnap ? ` The site also carries ${esc(C.trackerSnap.file)}, and uses whichever copy is newer to show where you are.` : ""}</p>
<div class="card" style="margin:16px 0"><div class="row"><span class="sp">${t ? `<b>Last imported:</b> ${esc(t.file)} on ${esc(fmtDate(isoOf(new Date(t.at))))}` : "<b>No tracker yet.</b> Choose your Excel copy of the study tracker."}</span>
<label class="btn solid" style="position:relative">${t ? "Import a newer copy" : "Import my tracker"}<input id="tfile" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
<a class="btn sm" href="${esc(C.tracker)}" target="_blank" rel="noopener">Tracker sheet \u2197</a></div><p id="tmsg" class="small" role="status"></p>
<div class="row small"><label for="exam">Exam date</label><input id="exam" type="date" value="${esc(examDate2())}" style="min-height:40px;border:1.5px solid var(--line);border-radius:10px;padding:0 10px;background:var(--bg);font-size:16px"></div></div></div>
${t ? trackerBody2(t) : ""}
<section style="margin:30px 0"><h2>Time on this site</h2><p class="mute">Counted while a video plays or a practice page is open. Add it to <b>Actual hrs</b> in your weekly plan if you want it there.</p>
<div class="wkbars">${weeksSite.map(([w, s]) => `<div class="wkb"><span>${esc(fmtShort(w))}</span><span class="tr"><i class="a" style="width:${Math.round(100 * s / maxW)}%"></i></span><b>${hrs(s)} h</b></div>`).join("")}</div></section>
<section style="margin:30px 0 44px"><h2>Scores to add to your QBank log</h2>${unlogged.length ? `<p class="mute">${unlogged.length} attempt${unlogged.length > 1 ? "s" : ""} not copied yet. Copy, click cell A in the first empty row of your <b>QBank log</b> tab and paste. It fills Date, Module, Source, Questions and Correct; your Score column works itself out.</p>
<div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Module</th><th>Source</th><th>Questions</th><th>Correct</th></tr></thead><tbody>${unlogged.map(([, a]) => `<tr><td>${esc(isoOf(new Date(a.t)))}</td><td>${esc(logModule2(a))}</td><td>In-house</td><td>${a.n}</td><td>${a.c}</td></tr>`).join("")}</tbody></table></div>
<div class="row" style="margin-top:12px"><button class="btn solid" id="cprows">Copy these rows</button><button class="btn" id="markrows">Mark as added</button></div>` : '<p class="mute">Nothing new. Scores from QBanks you submit here show up ready to paste.</p>'}</section>
${moveSection2()}`;
    bindMove2();
    $("#tfile").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const msg = $("#tmsg");
      msg.textContent = "Reading your tracker\u2026";
      try {
        const d = await importTracker(f);
        saveDoc2("tracker", d);
        tracker2();
        toast2(`Tracker in: ${d.mods.length} modules, ${d.weeks.length} weeks, ${d.errs.length} error-log rows`);
      } catch (err) {
        msg.textContent = err.message || "Could not read that file.";
      }
    });
    const cs = $("#cpstuck");
    if (cs) cs.addEventListener("click", () => copyText("These are the things in my error log I am still stuck on. Please explain each one simply, with an example, and tell me the rule to remember:\n\n" + stuckList2().map((e, i) => `${i + 1}. ${e.module}: ${e.wrong}${e.rule ? " (my note: " + e.rule + ")" : ""}`).join("\n"), cs));
    $("#exam").addEventListener("change", (e) => {
      if (e.target.value) saveDoc2("settings", __spreadProps(__spreadValues({}, S.settings), { exam: e.target.value }));
    });
    const cp = $("#cprows");
    if (cp) cp.addEventListener("click", () => copyText(unlogged.map(([, a]) => [isoOf(new Date(a.t)), logModule2(a), "In-house", a.n, a.c].join("	")).join("\n"), cp));
    const mk = $("#markrows");
    if (mk) mk.addEventListener("click", () => {
      unlogged.forEach(([k, a]) => saveColl2("attempts", k, __spreadProps(__spreadValues({}, a), { logged: true })));
      tracker2();
    });
    onData2(tracker2);
  }, logModule2 = function(a) {
    const p = KEY2PAGE[a.key];
    const m = p && MOD[p.mod];
    return m ? `${topicName(m.topic)} \xB7 ${m.name}` : p && p.eth ? `Ethics \xB7 ${a.title}` : `Fixed Income \xB7 ${a.title}`;
  }, trackerBody2 = function(t) {
    const k = t.kpi || {}, due = reviewsDue2();
    const weeks = (t.weeks || []).filter((w) => w.wk <= addDays(today(), 28)).slice(-10);
    const mx = Math.max(1, ...weeks.map((w) => Math.max(+w.tgt || 0, +w.act || 0)));
    const up = (t.dates || []).filter((d) => d.date >= today()).slice(0, 6);
    return `<div class="kp" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px;margin:18px 0">${[["Hours logged", fmtNum2(k["Hours logged"])], ["Behind plan by", k["Behind plan by"]], ["This week's target", k["This week's target"]], ["Modules learnt", k["Modules learnt"]], ["Latest mock", k["Latest mock"]], ["Reviews due", due.length], ["Still stuck", k["Still stuck"]], ["Needed per week", fmtNum2(k["Needed per week"])]].map(([a, b]) => `<div class="card" style="padding:14px"><b style="display:block;font-size:30px;line-height:1">${esc(b != null ? b : "\u2013")}</b><span class="small mute">${esc(a)}</span></div>`).join("")}</div>
${t.thisWeek ? `<div class="card"><b>This week:</b> ${esc(t.thisWeek)}${t.focus ? `<p class="small mute" style="margin:8px 0 0"><b>Focus next:</b> ${esc(t.focus)}</p>` : ""}</div>` : ""}
<section style="margin:30px 0"><h2>Hours by week</h2><p class="small mute"><span class="tag">grey</span> target \xB7 <span class="tag acc">red</span> logged</p><div class="wkbars">${weeks.map((w) => `<div class="wkb"><span>${esc(fmtShort(w.wk))}</span><span class="tr"><i class="g" style="width:${Math.round(100 * (+w.tgt || 0) / mx)}%"></i><i class="a" style="width:${Math.round(100 * (+w.act || 0) / mx)}%"></i></span><b>${esc(fmtNum2(w.act))}/${esc(fmtNum2(w.tgt))}</b></div>`).join("")}</div></section>
${stuckList2().length ? `<section style="margin:30px 0"><h2>Still stuck</h2><p class="mute">Your tracker sends these to Claude. Tap to copy them and paste into a chat.</p><div class="list">${stuckList2().map((e) => `<div class="card" style="padding:14px"><p class="small" style="margin:0 0 4px">${esc(e.module)}</p><p style="margin:0">${esc(e.wrong)}</p></div>`).join("")}</div><p style="margin-top:12px"><button class="btn sm solid" id="cpstuck">Copy them for Claude</button></p></section>` : ""}
<section style="margin:30px 0"><h2>Reviews due in the next week</h2>${due.length ? `<div class="list">${due.map((e) => `<div class="card" style="padding:14px"><p class="small" style="margin:0 0 4px"><b>${esc(e.due < today() ? "Overdue since " + fmtShort(e.due) : fmtDate(e.due))}</b> \xB7 ${esc(e.module)}</p><p style="margin:0 0 4px">${esc(e.wrong)}</p>${e.rule ? `<p class="small mute" style="margin:0">Rule: ${esc(e.rule)}</p>` : ""}</div>`).join("")}</div>` : '<p class="mute">Nothing due. Nice.</p>'}</section>
${up.length ? `<section style="margin:30px 0"><h2>Key dates</h2><div class="list">${up.map((d) => `<div class="row"><b style="min-width:110px">${esc(fmtShort(d.date))}</b><span class="sp">${esc(d.what)}</span><span class="small mute">${daysBetween(today(), d.date)} days</span></div>`).join("")}</div></section>` : ""}`;
  }, mergeProgress2 = function(d) {
    let n = 0;
    for (const [k, w] of Object.entries(d.watch || {})) {
      const cur = S.watch[k];
      if (!cur || (w.t || 0) > (cur.t || 0)) {
        saveColl2("watch", k, w);
        n++;
      }
    }
    for (const [k, a] of Object.entries(d.attempts || {})) if (!S.attempts[k]) {
      saveColl2("attempts", k, a);
      n++;
    }
    for (const [k, x] of Object.entries(d.daily || {})) {
      const cur = S.daily[k] || { v: 0, p: 0 };
      if ((x.v || 0) > (cur.v || 0) || (x.p || 0) > (cur.p || 0)) {
        saveColl2("daily", k, { v: Math.max(cur.v || 0, x.v || 0), p: Math.max(cur.p || 0, x.p || 0), t: Date.now() });
        n++;
      }
    }
    if (d.tracker && (!S.tracker || (d.tracker.at || 0) > (S.tracker.at || 0))) {
      saveDoc2("tracker", d.tracker);
      n++;
    }
    if (d.settings && d.settings.exam && !S.settings.exam) saveDoc2("settings", __spreadProps(__spreadValues({}, S.settings), { exam: d.settings.exam }));
    const pst = lsGet("pst") || {};
    for (const [k, v] of Object.entries(d.prac || {})) {
      const t = (d.pst || {})[k] || 0;
      if (t > (pst[k] || 0)) {
        try {
          localStorage.setItem(k, v);
        } catch (e) {
        }
        pst[k] = t;
        n++;
      }
    }
    lsSet("pst", pst);
    return n;
  }, moveSection2 = function() {
    return `<section style="margin:30px 0 44px"><h2>Move your progress to another device</h2><p class="mute">${db ? "Your progress already syncs between devices here. This is only for moving it to another copy of the site." : "Progress saves in this browser. To carry it to your phone or laptop, copy your progress code here, send it to yourself, and paste it on the other device. Nothing is lost: it merges, keeping the newer of each."}</p>
<div class="row"><button class="btn solid" id="mvcopy">Copy my progress code</button></div>
<textarea id="mvin" placeholder="Paste a progress code from your other device" style="width:100%;min-height:96px;margin-top:14px;padding:12px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);font:14px/1.4 var(--body)"></textarea>
<div class="row" style="margin-top:10px"><button class="btn" id="mvgo">Add that progress here</button><span id="mvmsg" class="small" role="status"></span></div></section>`;
  }, bindMove2 = function() {
    const c = $("#mvcopy");
    if (!c) return;
    c.addEventListener("click", async () => {
      try {
        copyText(await packProgress(), c);
      } catch (e) {
        toast2("Could not make the code.");
      }
    });
    $("#mvgo").addEventListener("click", async () => {
      const msg = $("#mvmsg");
      try {
        const d = await unpackProgress($("#mvin").value);
        const n = mergeProgress2(d);
        msg.textContent = n ? `Added ${n} items of progress.` : "Nothing new in that code.";
        $("#mvin").value = "";
      } catch (e) {
        msg.textContent = e.message || "That code did not work.";
      }
    });
  }, promptFor2 = function(m) {
    const T = (TOP[m.topic] || {}).full || topicName(m.topic);
    const nm = C.modules.filter((x) => x.topic === m.topic && x.videos).length;
    return `Please build my CFA Level II study set for ${T}: ${m.name} (${m.los.length} LOS), the same way you built my Fixed Income sets.

What I need:
1. A study guide in plain English, with a quick sense-check question after each idea, real examples, and a closing section on the hardest parts: the point, how Level II asks it, worked examples, then step-by-step.
2. Narrated videos: one lesson per LOS (about 5 minutes), end-of-chapter videos, practice videos, LOS exam-case videos (two or three full Level II item sets per LOS) and a long end-of-topic exam. Keep the case on screen, show the BA II Plus keys, let me try first, pull out the numbers with where they come from, and keep the narration natural.
3. A module QBank in the official Level II item-set layout, with results only after I submit, and a new midpoint QBank across everything so far.
4. A formula notebook I can copy by hand, plus must-remember and calculation drills.

When it's done, add all of it to my study site${C.repo ? `: the GitHub repo ${C.repo}, live at ${C.site}. Attach the repo, read about/adding-content.txt in it first, then add the files, update content.json and push to main` : `: ${C.site || "(my CFA study site artifact)"}. Open it with your artifact tools and read about/adding-content.txt first. Then upload the files and update content.json`} so it shows under ${topicName(m.topic)}${nm ? "" : " (the first built module for this topic)"}.

The LOS:
${m.los.map((l, i) => `${i + 1}. ${l.charAt(0).toUpperCase() + l.slice(1)}`).join("\n")}`;
  }, nextView2 = function() {
    const todo = C.modules.filter((m) => !m.videos);
    V.innerHTML = `<div style="padding:28px 0 6px"><h1>Build the next modules</h1><p class="mute">Each button copies a prompt that asks Claude for the full set (study guide, videos, QBank, formula notebook, drills) and tells it to add everything to this site. Paste it into a new chat. The order follows your tracker.</p></div>
<div class="list" style="margin:16px 0 40px">${todo.map((m) => `<div class="item"><span class="sp"><span class="t">${esc(m.name)}</span><br><span class="s">${esc(topicName(m.topic))} \xB7 ${m.los.length} LOS${m.week ? " \xB7 week of " + esc(fmtShort(m.week)) : ""}</span></span>${STAT(m)}<button class="btn sm solid" data-prompt="${esc(m.id)}">Copy prompt</button></div>`).join("")}</div>`;
  };
  var loadCss = loadCss2, loadLib = loadLib2, toast = toast2, put = put2, saveColl = saveColl2, saveDoc = saveDoc2, onData = onData2, changed = changed2, studyStart = studyStart2, studyPulse = studyPulse2, studyStop = studyStop2, flushStudy = flushStudy2, examDate = examDate2, TR = TR2, trackMod = trackMod2, statusOf = statusOf2, ext = ext2, topicHref = topicHref2, redirectFor = redirectFor2, vidProgress = vidProgress2, modProgress = modProgress2, attemptsFor = attemptsFor2, bestPct = bestPct2, go = go2, route = route2, thisWeekRow = thisWeekRow2, siteWeekSecs = siteWeekSecs2, nextModule = nextModule2, continueVideo = continueVideo2, home = home2, fmtNum = fmtNum2, shortTitle = shortTitle2, modCardBody = modCardBody2, whereNow = whereNow2, planNote = planNote2, untilNote = untilNote2, journey = journey2, whereCard = whereCard2, study = study2, modRow = modRow2, topicSets = topicSets2, topicStats = topicStats2, topicCards = topicCards2, topicView = topicView2, moduleView = moduleView2, videoLists = videoLists2, videoItem = videoItem2, ethPractice = ethPractice2, readyTag = readyTag2, practiceList = practiceList2, losList = losList2, watch = watch2, practice = practice2, blockHtml = blockHtml2, blockText = blockText2, formulas = formulas2, tableRows = tableRows2, stuckList = stuckList2, reviewsDue = reviewsDue2, tracker = tracker2, logModule = logModule2, trackerBody = trackerBody2, mergeProgress = mergeProgress2, moveSection = moveSection2, bindMove = bindMove2, promptFor = promptFor2, nextView = nextView2;
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s != null ? s : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const V = $("#view");
  const pad = (n) => String(n).padStart(2, "0");
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => isoOf(/* @__PURE__ */ new Date());
  const parseIso = (s) => {
    const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  };
  const addDays = (s, n) => {
    const d = parseIso(s);
    d.setDate(d.getDate() + n);
    return isoOf(d);
  };
  const daysBetween = (a, b) => Math.round((parseIso(b) - parseIso(a)) / 864e5);
  const fmtDate = (s) => s ? parseIso(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "";
  const fmtShort = (s) => s ? parseIso(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  const mmss = (t) => {
    t = Math.max(0, Math.round(t || 0));
    const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60;
    return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  };
  const mins = (t) => {
    const m = Math.round((t || 0) / 60);
    return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + " min" : ""}`.trim() : `${m} min`;
  };
  const hrs = (t) => (Math.round((t || 0) / 360) / 10).toFixed(1);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const LIBS = {};
  const KATEX = "https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js", SHEETJS = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
  const timeout = (p, ms) => Promise.race([p, sleep(ms).then(() => {
    throw { code: "timeout" };
  })]);
  const weekStart = (s) => {
    const d = parseIso(s);
    const k = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - k);
    return isoOf(d);
  };
  const LS = "cfa2:";
  const lsGet = (k) => {
    try {
      return JSON.parse(localStorage.getItem(LS + k));
    } catch (e) {
      return null;
    }
  };
  const lsSet = (k, v) => {
    try {
      localStorage.setItem(LS + k, JSON.stringify(v));
    } catch (e) {
    }
  };
  const S = { watch: lsGet("watch") || {}, attempts: lsGet("attempts") || {}, daily: lsGet("daily") || {}, tracker: lsGet("tracker"), settings: lsGet("settings") || {} };
  let db = null;
  const syncEl = $("#sync");
  const setSync = (t) => {
    syncEl.textContent = t;
  };
  const W = {};
  async function flush(path) {
    const w = W[path];
    if (!db || !w || w.next == null) return;
    w.busy = true;
    const d = w.next;
    w.next = null;
    setSync("Saving\u2026");
    try {
      await db.doc(path).set(d);
      setSync("Saved");
    } catch (e) {
      const c = e && e.code;
      if (c === "unavailable") {
        await sleep(700 + Math.random() * 900);
        if (w.next == null) w.next = d;
      } else if (c === "quota_exceeded") setSync("Storage full: not saved");
      else setSync("Saved on this device");
    }
    w.busy = false;
    if (w.next != null) flush(path);
  }
  const live = /* @__PURE__ */ new Set();
  let rerenderT = 0;
  (async () => {
    setSync("Connecting\u2026");
    const t = setTimeout(() => {
      if (!db) setSync("Saved on this device");
    }, 1e4);
    try {
      db = window.claude && window.claude.use ? await window.claude.use("db") : null;
    } catch (e) {
      db = null;
    }
    clearTimeout(t);
    if (!db) {
      setSync("Saved on this device");
      return;
    }
    setSync("Synced");
    for (const k of Object.keys(W)) flush(k);
    const sub = (name, coll) => db.collection(coll).onSnapshot((q) => {
      if (q.empty && q.metadata.fromCache) return;
      const o = {};
      q.docs.forEach((d) => {
        o[d.id] = d.data();
      });
      for (const [k, v] of Object.entries(S[name])) if (!(k in o) && W[`${name}/${k}`]) o[k] = v;
      S[name] = o;
      lsSet(name, o);
      changed2();
    }, () => setSync("Saved on this device"));
    sub("watch", "watch");
    sub("attempts", "attempts");
    sub("daily", "daily");
    const one = (name) => db.doc(`${name}/main`).onSnapshot((s) => {
      if (!s.exists) {
        if (!s.metadata.fromCache && S[name] && !W[`${name}/main`]) put2(`${name}/main`, S[name]);
        return;
      }
      S[name] = s.data();
      lsSet(name, S[name]);
      changed2();
    }, () => {
    });
    one("tracker");
    one("settings");
  })();
  let tick = { kind: null, last: 0, acc: { v: 0, p: 0 } };
  setInterval(() => {
    studyPulse2();
    if (tick.acc.v + tick.acc.p >= 60) flushStudy2();
  }, 15e3);
  document.addEventListener("visibilitychange", () => {
    studyPulse2();
    if (document.hidden) flushStudy2();
  });
  let C = null;
  const MOD = {}, VID = {}, PAGE = {}, KEY2PAGE = {};
  const TOP = {};
  const topicName = (id) => (TOP[id] || {}).name || id;
  const STAT = (m) => {
    const s = statusOf2(m);
    return s ? `<span class="tag ${s[1]}">${esc(s[0])}</span>` : "";
  };
  const vurl = (v, ext3) => (v.vb || "v/") + v.id + ext3;
  const HUB = () => C && C.hub || "/cfa-l2-study/";
  const siteOf = (t) => (C && C.sites || {})[t] || null;
  const hereT = (t) => C.scope ? t === C.scope : !siteOf(t);
  const topicOfMod = (id) => (MOD[id] || {}).topic;
  const pageTopic = (p) => p.topic || topicOfMod(p.mod) || "fi";
  const KIND = { qbank: "QBank \xB7 24 questions \xB7 official layout", itemsets: "Item sets \xB7 20 questions \xB7 official layout", eoc: "Questions by LOS", drill: "Quick-fire recall" };
  const CAT = [["lesson", "Lessons"], ["eoc", "End of chapter"], ["practice", "Practice videos"], ["exam", "LOS exam cases"]];
  let leave = null;
  addEventListener("hashchange", route2);
  const learntM = (m) => {
    const t = trackMod2(m);
    return !!(t && (t.learnt === "Yes" || t.practised === "Yes" || t.revised === "Yes"));
  };
  const STATtxt = (m) => {
    const s = statusOf2(m);
    return s ? ": " + s[0] : "";
  };
  let studyTopic = "all";
  const pcard = (title, list) => `<section class="card"><h3>${esc(title)}</h3>${practiceList2(list)}</section>`;
  let curTopic = null;
  const topicRender = () => topicView2(curTopic);
  const modTab = {};
  const ethSets = (m) => m.topic === "ethics" && ((m.practice || []).length > 0 || (C.ethics || []).length > 0);
  async function loadWhole(vp, id) {
    const msg = $("#vmsg");
    try {
      const r = await fetch(vurl(VID[id], ".mp4"));
      const total = +r.headers.get("content-length") || 0;
      const rd = r.body.getReader();
      const parts = [];
      let got = 0;
      for (; ; ) {
        const { done, value } = await rd.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        msg.textContent = `Loading ${Math.round(got / 1048576)}${total ? " of " + Math.round(total / 1048576) : ""} MB\u2026`;
      }
      const t = vp.currentTime;
      vp.src = URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
      vp.currentTime = t;
      msg.textContent = "Loaded. Press play.";
    } catch (e) {
      msg.textContent = "Could not load the video. Check your connection and try again.";
    }
  }
  const pstateT = (key) => key ? (lsGet("pst") || {})[key] || 0 : 0;
  const markLocal = (key, t) => {
    const m = lsGet("pst") || {};
    m[key] = t;
    lsSet("pst", m);
  };
  async function syncIn(key) {
    if (!db || !key) return;
    try {
      const snap = await timeout(db.doc("pstate/" + key).get(), 5e3);
      if (snap.exists) {
        const d = snap.data();
        if (typeof d.v === "string" && d.t > pstateT(key)) {
          try {
            localStorage.setItem(key, d.v);
          } catch (e) {
          }
          markLocal(key, d.t);
        }
      }
    } catch (e) {
    }
  }
  const outT = {};
  addEventListener("storage", (e) => {
    if (!e.key || !KEY2PAGE[e.key] || e.newValue == null) return;
    clearTimeout(outT[e.key]);
    outT[e.key] = setTimeout(() => {
      const t = Date.now();
      markLocal(e.key, t);
      put2("pstate/" + e.key, { v: e.newValue, t });
    }, 1200);
  });
  addEventListener("message", (e) => {
    if (e.origin !== location.origin) return;
    const d = e.data;
    if (!d || d.kind !== "cfa-result" || typeof d.c !== "number") return;
    const p = KEY2PAGE[d.key] || {};
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    saveColl2("attempts", id, { key: String(d.key), page: p.id || "", mod: p.mod || "", title: String(d.title || p.title || "QBank"), c: d.c, n: d.n, sets: Array.isArray(d.sets) ? d.sets.slice(0, 20) : [], qs: Array.isArray(d.qs) ? d.qs.slice(0, 120) : [], summary: String(d.summary || "").slice(0, 2e4), t: Date.now(), logged: false });
    toast2(`Score saved: ${d.c}/${d.n}`);
  });
  async function pageView(id) {
    const p = PAGE[id];
    if (!p) return practice2();
    const m = MOD[p.mod];
    const back = m ? ["#m-" + m.id, m.short] : p.topic && TOP[p.topic] ? ["#t-" + p.topic, TOP[p.topic].name] : ["#practice", "Practice"];
    V.innerHTML = `<style>.pbar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px 0}.pf{width:100%;height:calc(100vh - 140px);height:calc(100dvh - 140px);border:1px solid var(--line);border-radius:8px;background:#fff}@media(max-width:860px){.pf{height:calc(100dvh - 210px)}.pbar>.small{flex-basis:100%}}</style>
<div class="pbar"><a class="btn sm" href="${esc(back[0])}">\u2190 ${esc(back[1])}</a><b class="sp">${esc(p.title)}</b><span class="small mute">${p.kind === "qbank" ? "Answers sync as you go; your score saves when you submit." : "Your answers save as you go, on every device."}</span></div>
<iframe class="pf" id="pf" title="${esc(p.title)}"></iframe>`;
    await syncIn(p.key);
    if (location.hash !== "#p-" + id) return;
    $("#pf").src = p.file;
    studyStart2("p");
    leave = () => studyStop2();
  }
  const FB = {};
  async function getFB(mod) {
    if (FB[mod]) return FB[mod];
    const r = await fetch(`fb/${mod}.json`);
    FB[mod] = await r.json();
    return FB[mod];
  }
  const kbd = (h) => h.replace(/\[([^\[\]]{1,14})\]/g, "<kbd>$1</kbd>");
  const km = (tex, disp) => {
    try {
      return window.katex ? katex.renderToString(tex, { displayMode: disp, throwOnError: false, output: "html" }) : `<code>${esc(tex)}</code>`;
    } catch (e) {
      return `<code>${esc(tex)}</code>`;
    }
  };
  const runsHtml = (rs) => (rs || []).map(([t, s]) => t === "m" ? km(s, false) : t === "b" ? `<strong>${kbd(esc(s))}</strong>` : t === "i" ? `<em>${kbd(esc(s))}</em>` : t === "c" ? `<code>${esc(s)}</code>` : t === "sub" ? `<sub>${esc(s)}</sub>` : t === "sup" ? `<sup>${esc(s)}</sup>` : kbd(esc(s))).join("");
  const runsText = (rs) => (rs || []).map((r) => r[1]).join("");
  const fstate = { q: "", flash: false };
  async function renderFormulas(el, mod, q) {
    el.innerHTML = '<p class="mute">Loading formulas\u2026</p>';
    loadCss2(KATEX.replace(/\.js$/, ".css"));
    try {
      await timeout(loadLib2(KATEX), 15e3);
    } catch (e) {
    }
    let D;
    try {
      D = await getFB(mod);
    } catch (e) {
      el.innerHTML = "<p>Could not load the formulas. Check your connection.</p>";
      return;
    }
    const ql = (q || "").trim().toLowerCase();
    const secs = D.sections.filter((s) => !/^how to use/i.test(s.title)).map((s) => __spreadProps(__spreadValues({}, s), { cards: s.cards.filter((c) => !ql || (c.title + " " + c.los + " " + c.body.map(blockText2).join(" ")).toLowerCase().includes(ql)) })).filter((s) => s.cards.length);
    el.innerHTML = `<style>.fcard{background:#fff;border:1px solid var(--line);border-radius:10px;padding:18px;break-inside:avoid;margin:0 0 16px}.fcard h3{display:flex;gap:10px;align-items:baseline}.fcard h3 .n{color:var(--acc)}.fcard ul,.fcard ol{padding-left:20px;margin:0 0 .6em}.fcard li{margin:0 0 .45em}.fx{overflow-x:auto;overflow-y:hidden;padding:6px 0 10px;font-size:1.08em}kbd{font:600 13px/1 var(--body);border:1.5px solid var(--line);border-bottom-width:3px;border-radius:6px;padding:2px 5px;background:var(--bg);white-space:nowrap}.fcols{columns:2 420px;column-gap:16px}.fcard.hid .fb{display:none}.fcard .rv{display:none}.fcard.hid .rv{display:inline-flex}</style>
${secs.length ? secs.map((s) => `<section style="margin:0 0 26px"><h2>${esc(s.title)}</h2><div class="fcols">${s.cards.map((c) => `<article class="fcard${fstate.flash && c.kind === "formula" ? " hid" : ""}"><h3>${c.n ? `<span class="n">${c.n}</span>` : ""}<span class="sp">${esc(c.title)}</span>${c.los ? `<span class="tag">${esc(c.los)}</span>` : ""}</h3><button class="btn sm rv">Show it</button><div class="fb">${c.body.map(blockHtml2).join("")}</div></article>`).join("")}</div></section>`).join("") : '<p class="mute">Nothing matches that search.</p>'}`;
    $$(".rv", el).forEach((b) => b.addEventListener("click", () => b.closest(".fcard").classList.remove("hid")));
  }
  const serial = (v) => {
    if (typeof v === "number" && v > 2e4 && v < 8e4) {
      const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5);
      return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
    }
    if (v instanceof Date) return isoOf(v);
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
    return null;
  };
  const txt = (v) => v == null ? "" : String(v).trim();
  async function importTracker(file) {
    try {
      await loadLib2(SHEETJS);
    } catch (e) {
    }
    if (!window.XLSX) throw new Error("The spreadsheet reader did not load. Check your connection and try again.");
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const rows = (n) => wb.Sheets[n] ? XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false }) : [];
    const ov = rows("Overview"), kpi = {};
    if (ov[0]) ov[0].forEach((h, i) => {
      if (txt(h)) kpi[txt(h)] = ov[1] ? ov[1][i] : null;
    });
    const lab = (l) => {
      const r = ov.find((x) => x && txt(x[0]) === l);
      return r ? txt(r[1]) : "";
    };
    const weeks = tableRows2(rows("Weekly plan"), "Week of").filter((r) => serial(r["Week of"])).map((r) => ({ wk: serial(r["Week of"]), what: txt(r["What to study"]), tgt: r["Target hrs"], act: r["Actual hrs"], learnt: txt(r["Modules learnt"]), status: txt(r["Status"]), phase: txt(r["Phase"]), notes: txt(r["Notes"]).slice(0, 400), dates: txt(r["Key dates this week"]), ctgt: r["Cum. target"], cact: r["Cum. actual"] }));
    const mods = tableRows2(rows("Modules"), "Module").filter((r) => txt(r["Module"])).map((r) => ({ topic: txt(r["Topic"]), module: txt(r["Module"]), los: r["LOS"], week: serial(r["Planned week"]), learnt: txt(r["Learnt"]), practised: txt(r["Practised"]), qbank: r["QBank % (all)"], revised: txt(r["Revised"]), status: txt(r["Status"]), errors: r["Errors logged"], open: r["Open errors"], notes: txt(r["Notes"]).slice(0, 300) }));
    const errs = tableRows2(rows("Error log"), "What I got wrong").filter((r) => txt(r["What I got wrong"])).map((r) => ({ date: serial(r["Date"]), module: txt(r["Module"]), wrong: txt(r["What I got wrong"]).slice(0, 400), why: txt(r["Why"]), rule: txt(r["Rule to remember"]).slice(0, 400), source: txt(r["Source"]), d1: serial(r["1st review due"]), r1: txt(r["1st review done"]), d2: serial(r["2nd review due"]), r2: txt(r["2nd review done"]), status: txt(r["Review status"]) }));
    const qlog = tableRows2(rows("QBank log"), "Questions").filter((r) => r["Questions"]).map((r) => ({ date: serial(r["Date"]), module: txt(r["Module"]), source: txt(r["Source"]), n: r["Questions"], c: r["Correct"] }));
    const dates = tableRows2(rows("Key dates"), "What").filter((r) => serial(r["Date"])).map((r) => ({ date: serial(r["Date"]), what: txt(r["What"]), done: txt(r["Done"]) }));
    if (!mods.length && !weeks.length) throw new Error("That file does not look like your study tracker: no Weekly plan or Modules tab.");
    return { file: file.name, at: Date.now(), mod: file.lastModified || Date.now(), kpi, thisWeek: lab("This week"), focus: lab("Focus next"), relearn: lab("Relearn"), weeks, mods, errs: errs.slice(0, 300), qlog: qlog.slice(-300), dates };
  }
  const isStuck = (e) => e.r1 === "Still stuck" || e.r2 === "Still stuck";
  const b64 = (buf) => {
    let s = "";
    const b = new Uint8Array(buf);
    for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
    return btoa(s);
  };
  const unb64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  async function packProgress() {
    const prac = {};
    Object.values(PAGE).forEach((p) => {
      if (p.key) {
        try {
          const v = localStorage.getItem(p.key);
          if (v != null) prac[p.key] = v;
        } catch (e) {
        }
      }
    });
    const json = JSON.stringify({ v: 1, at: Date.now(), watch: S.watch, attempts: S.attempts, daily: S.daily, settings: S.settings, tracker: S.tracker, pst: lsGet("pst") || {}, prac });
    if (window.CompressionStream) {
      const buf = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
      return "L2G" + b64(buf);
    }
    return "L2J" + b64(new TextEncoder().encode(json));
  }
  async function unpackProgress(code) {
    code = code.replace(/\s+/g, "");
    if (code.startsWith("L2G")) {
      if (!window.DecompressionStream) throw new Error("This browser cannot open that code.");
      return JSON.parse(await new Response(new Blob([unb64(code.slice(3))]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
    }
    if (code.startsWith("L2J")) return JSON.parse(new TextDecoder().decode(unb64(code.slice(3))));
    throw new Error("That is not a progress code from this site.");
  }
  async function copyText(t, btn) {
    const ok = () => {
      if (btn) {
        const o = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = o;
        }, 1800);
      }
      toast2("Copied. Paste it into a chat with Claude.");
    };
    try {
      await navigator.clipboard.writeText(t);
      ok();
    } catch (e) {
      const d = document.createElement("div");
      d.className = "card";
      d.style.cssText = "position:fixed;inset:10% 5% auto;z-index:70;max-width:760px;margin:auto;box-shadow:0 10px 40px rgba(0,0,0,.3)";
      d.innerHTML = '<p><b>Copy this text</b> (select it and copy):</p><textarea style="width:100%;height:50vh;font:14px/1.5 var(--body);padding:10px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg)"></textarea><p style="margin-top:10px"><button class="btn solid">Close</button></p>';
      $("textarea", d).value = t;
      document.body.append(d);
      $("textarea", d).select();
      $("button", d).addEventListener("click", () => d.remove());
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-prompt]");
    if (!b) return;
    const m = MOD[b.dataset.prompt];
    if (m) copyText(promptFor2(m), b);
  });
  (async () => {
    try {
      const r = await fetch("content.json", { cache: "no-cache" });
      C = await r.json();
    } catch (e) {
      V.innerHTML = `<p style="padding:40px 0">Could not load the site's contents. Check your connection and reload.</p>`;
      return;
    }
    C.topics.forEach((t) => {
      TOP[t.id] = t;
    });
    if (C.scope && TOP[C.scope]) {
      const t = TOP[C.scope];
      document.title = `${t.full} \xB7 CFA Level II`;
      const bs = $(".brand span");
      if (bs) bs.textContent = t.name;
      const tr = $('.nav a[data-n="tracker"]');
      if (tr) {
        tr.href = HUB() + "#home";
        tr.dataset.n = "hub";
        tr.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>All topics';
      }
    }
    C.modules.forEach((m) => {
      MOD[m.id] = m;
      (m.videos || []).forEach((v) => {
        v.mod = m.id;
        VID[v.id] = v;
      });
      (m.practice || []).forEach((p) => {
        p.mod = m.id;
        PAGE[p.id] = p;
        if (p.key) KEY2PAGE[p.key] = p;
      });
    });
    (C.mixed || []).forEach((p) => {
      p.mod = "";
      PAGE[p.id] = p;
      if (p.key) KEY2PAGE[p.key] = p;
    });
    (C.ethics || []).forEach((p) => {
      p.mod = "";
      p.eth = true;
      p.topic = "ethics";
      PAGE[p.id] = p;
      if (p.key) KEY2PAGE[p.key] = p;
    });
    route2();
    window.__siteReady = true;
  })();
}
