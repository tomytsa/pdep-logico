/* PdeP Lógico: app de estudio.
   - Progreso en localStorage y, si se configura, en un repo de GitHub (progress.json).
   - Intérprete SWI-Prolog (WebAssembly) cargado bajo demanda.            */
(function () {
"use strict";

const LS_STATE = "pdep-logico-state-v1";
const LS_SYNC = "pdep-logico-sync-v1";
const EXAMEN = new Date("2026-12-05T09:00:00-03:00");
const SWIPL_CDN = "https://cdn.jsdelivr.net/npm/swipl-wasm@8.3.1/dist/swipl/";

// ---------- índices ----------
const PUNTOS = {};      // id -> {punto, parcial, idx}
PARCIALES.forEach(p => p.puntos.forEach((pt, i) => { PUNTOS[pt.id] = { punto: pt, parcial: p, idx: i }; }));
const MODELOS = {};
MODULOS.forEach(m => m.bloques.forEach(b => { if (b.t === "model") MODELOS[b.id] = b; }));

// ---------- estado ----------
let state = loadJSON(LS_STATE, { entries: {} });
if (!state.entries) state.entries = {};
function loadJSON(k, def) { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } }
function get(key, def) { const e = state.entries[key]; return e && e.v !== undefined && e.v !== null ? e.v : def; }
function set(key, v) {
  state.entries[key] = { v, ts: Date.now() };
  localStorage.setItem(LS_STATE, JSON.stringify(state));
  Sync.schedule();
  refreshProgress();
}
function mergeStates(a, b) {
  const out = { entries: Object.assign({}, a.entries) };
  for (const [k, e] of Object.entries(b.entries || {})) {
    if (!out.entries[k] || (e.ts || 0) > (out.entries[k].ts || 0)) out.entries[k] = e;
  }
  return out;
}

// ---------- sincronización con GitHub ----------
const Sync = {
  cfg: loadJSON(LS_SYNC, null),
  sha: null, timer: null, busy: false, pending: false,
  enabled() { return !!(this.cfg && this.cfg.token && this.cfg.repo); },
  api(path) { return `https://api.github.com/repos/${this.cfg.repo}/contents/${path || this.cfg.path || "progress.json"}`; },
  headers() { return { "Authorization": "Bearer " + this.cfg.token, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }; },
  status(txt, cls) { const el = document.getElementById("sync-status"); if (el) { el.textContent = txt; el.className = "sync-status " + (cls || ""); } },
  async pull() {
    const r = await fetch(this.api() + "?t=" + Date.now(), { headers: this.headers(), cache: "no-store" });
    if (r.status === 404) { this.sha = null; return null; }
    if (!r.ok) throw new Error("GitHub respondió " + r.status);
    const j = await r.json();
    this.sha = j.sha;
    const bytes = Uint8Array.from(atob(j.content.replace(/\n/g, "")), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  },
  async push() {
    const json = JSON.stringify(state, null, 1);
    const bytes = new TextEncoder().encode(json);
    let bin = ""; bytes.forEach(b => bin += String.fromCharCode(b));
    const body = { message: "Progreso " + new Date().toLocaleString("es-AR"), content: btoa(bin) };
    if (this.sha) body.sha = this.sha;
    const r = await fetch(this.api(), { method: "PUT", headers: this.headers(), body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) return false;   // sha viejo
    if (!r.ok) throw new Error("GitHub respondió " + r.status);
    this.sha = (await r.json()).content.sha;
    return true;
  },
  async syncNow() {
    if (!this.enabled()) { this.status("Guardado en este navegador", ""); return; }
    if (this.busy) { this.pending = true; return; }
    this.busy = true; this.status("Sincronizando…", "busy");
    try {
      for (let intento = 0; intento < 3; intento++) {
        const remoto = await this.pull();
        if (remoto) {
          const antes = JSON.stringify(state.entries);
          state = mergeStates(state, remoto);
          localStorage.setItem(LS_STATE, JSON.stringify(state));
          if (JSON.stringify(state.entries) !== antes) { refreshProgress(); rerenderIfNeeded(); }
          if (JSON.stringify(remoto.entries) === JSON.stringify(state.entries)) break;  // nada que subir
        }
        if (await this.push()) break;
      }
      this.status("Guardado en GitHub · " + new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }), "ok");
    } catch (e) {
      this.status("Sin sincronizar: " + e.message, "err");
    } finally {
      this.busy = false;
      if (this.pending) { this.pending = false; this.schedule(); }
    }
  },
  schedule() {
    if (!this.enabled()) { this.status("Guardado en este navegador", ""); return; }
    clearTimeout(this.timer);
    this.status("Cambios sin subir…", "busy");
    this.timer = setTimeout(() => this.syncNow(), 2500);
  },
  save(cfg) { this.cfg = cfg; this.sha = null; if (cfg) localStorage.setItem(LS_SYNC, JSON.stringify(cfg)); else localStorage.removeItem(LS_SYNC); }
};
let needsRerender = false;
function rerenderIfNeeded() { needsRerender = true; setTimeout(() => { if (needsRerender && !document.activeElement.matches("textarea, input")) { needsRerender = false; route(); } }, 50); }

// ---------- Prolog (SWI-Prolog WASM) ----------
const HELPER = String.raw`
:- dynamic pdep_msg/1.
:- multifile user:message_hook/3.
user:message_hook(_, Kind, Lines) :-
    nb_current(pdep_capture, true),
    ( Kind == error ; Kind = warning ),
    with_output_to(string(S), print_message_lines(current_output, kind(Kind), Lines)),
    assertz(pdep_msg(S)).

pdep_msgs(Out) :- findall(S, retract(pdep_msg(S)), Ss), atomic_list_concat(Ss, Out).

pdep_load(F0, Out) :-
    atom_string(File, F0),
    retractall(pdep_msg(_)),
    nb_setval(pdep_capture, true),
    catch(load_files(File, [if(true)]), E, print_message(error, E)),
    nb_setval(pdep_capture, false),
    pdep_msgs(Out).

pdep_run(QStr, Out) :-
    retractall(pdep_msg(_)),
    nb_setval(pdep_capture, true),
    with_output_to(string(O1), catch(pdep_run_(QStr), E, print_message(error, E))),
    nb_setval(pdep_capture, false),
    pdep_msgs(O2),
    string_concat(O1, O2, Out).

pdep_run_(QStr) :-
    term_string(T, QStr, [variable_names(Vs)]),
    findnsols(21, Vs-R, call_with_inference_limit(T, 30000000, R), Sols), !,
    pdep_print(Sols, Vs).

pdep_print([], _) :- !, format("false.~n").
pdep_print([_-R|_], _) :- R == inference_limit_exceeded, !, pdep_limite.
pdep_print(_, []) :- !, format("true.~n").
pdep_print(Sols, _) :- pdep_list(Sols, 0).

pdep_list([], _) :- !, format("false.~n").
pdep_list(_, 20) :- !, format("…  (hay más soluciones; se muestran las primeras 20)~n").
pdep_list([_-R|_], _) :- R == inference_limit_exceeded, !, pdep_limite.
pdep_list([Vs-_|Resto], N) :-
    pdep_bind(Vs), format(" ;~n"),
    N1 is N + 1,
    pdep_list(Resto, N1).

pdep_limite :-
    format("⚠ Se cortó la búsqueda: demasiadas inferencias (¿recursión infinita o una explosión combinatoria enorme?)~n").

pdep_bind([N=V]) :- !, format("~w = ~W", [N, V, [quoted(true), max_depth(0), portray(true)]]).
pdep_bind([N=V|Vs]) :- format("~w = ~W,  ", [N, V, [quoted(true), max_depth(0), portray(true)]]), pdep_bind(Vs).
`;
let swiplPromise = null;
function loadProlog() {
  if (swiplPromise) return swiplPromise;
  swiplPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SWIPL_CDN + "swipl-web.js";
    s.onload = async () => {
      try {
        const swipl = await window.SWIPL({ arguments: ["-q"], locateFile: p => SWIPL_CDN + p });
        swipl.FS.writeFile("/pdep_helper.pl", HELPER);
        swipl.prolog.query("consult('/pdep_helper.pl')").once();
        resolve(swipl);
      } catch (e) { reject(e); }
    };
    s.onerror = () => reject(new Error("No se pudo descargar SWI-Prolog (¿sin internet?)"));
    document.head.appendChild(s);
  });
  swiplPromise.catch(() => { swiplPromise = null; });
  return swiplPromise;
}
function str(v) { if (v == null) return ""; if (typeof v === "string") return v; if (v.v !== undefined) return String(v.v); return String(v); }
let fileCounter = 0;
async function runProlog(program, query) {
  const swipl = await loadProlog();
  // archivo nuevo por ejecución: así no quedan restos de un ejercicio en otro
  const prev = "/u" + fileCounter + ".pl";
  try { swipl.prolog.query("atom_string(A, F), unload_file(A)", { F: prev }).once(); } catch (e) { /* nada */ }
  fileCounter++;
  const file = "/u" + fileCounter + ".pl";
  // El código del usuario va primero para que los números de línea coincidan con el editor
  const userLines = program.user.split("\n").length;
  swipl.FS.writeFile(file, ":- encoding(utf8). :- style_check(-discontiguous).\n" + program.user + "\n\n" + program.resto + "\n");
  const lr = swipl.prolog.query("pdep_load(F, O)", { F: file }).once();
  const fixLines = t => t.replace(/\[Thread main\] /g, "").replace(/\/u\d+\.pl:(\d+):(\d+):?/g, (m, l) => {
    const n = +l - 1;
    return n >= 1 && n <= userLines ? `tu código, línea ${n}:` : "(en la base o en puntos anteriores):";
  });
  let out = fixLines(str(lr && lr.O)).trim();
  query = (query || "").trim().replace(/^\?-\s*/, "").replace(/\.\s*$/, "");
  if (!query) return (out ? out + "\n" : "") + "Programa cargado. Escribí una consulta.";
  const qr = swipl.prolog.query("pdep_run(Q, O)", { Q: query }).once();
  const res = fixLines(str(qr && qr.O));
  return (out ? out + "\n\n" : "") + "?- " + query + ".\n" + res;
}

// ---------- utilidades de render ----------
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function hl(code) {
  const re = /(%[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)*')|\b([A-Z_][A-Za-z0-9_]*)\b|\b(\d+(?:\.\d+)?)\b|(:-|\\=|\\\+|=<|>=|\bis\b|\bnot\b|\bforall\b|\bfindall\b|\bmaplist\b)/g;
  let out = "", last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const t = esc(m[0]);
    if (m[1]) out += `<span class="c">${t}</span>`;
    else if (m[2] || m[3]) out += `<span class="s">${t}</span>`;
    else if (m[4]) out += `<span class="v">${t}</span>`;
    else if (m[5]) out += `<span class="n">${t}</span>`;
    else out += `<span class="k">${t}</span>`;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
function codeBlock(c) { return `<pre class="code">${hl(c)}</pre>`; }
function el(html) { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; }

// ---------- progreso ----------
function itemsDeModulo(m) {
  const items = [];
  m.bloques.forEach(b => {
    if (b.t === "mc") items.push({ k: "mc", id: b.id, ok: get("mc:" + b.id) === b.a });
    if (b.t === "model") items.push({ k: "model", id: b.id, ok: !!get("done:" + b.id) });
    if (b.t === "exam") items.push({ k: "exam", id: b.ref, ok: !!get("done:" + b.ref) });
  });
  return items;
}
function pct(items) { return items.length ? Math.round(100 * items.filter(i => i.ok).length / items.length) : 0; }
function refreshProgress() {
  MODULOS.forEach(m => {
    const p = pct(itemsDeModulo(m));
    document.querySelectorAll(`[data-prog="${m.id}"]`).forEach(e => e.style.setProperty("--p", p + "%"));
    document.querySelectorAll(`[data-read="${m.id}"]`).forEach(e => e.classList.toggle("leido", !!get("read:" + m.id)));
  });
  PARCIALES.forEach(p => {
    const items = p.puntos.map(pt => ({ ok: !!get("done:" + pt.id) }));
    document.querySelectorAll(`[data-prog="${p.id}"]`).forEach(e => e.style.setProperty("--p", pct(items) + "%"));
  });
  const total = [];
  MODULOS.forEach(m => total.push(...itemsDeModulo(m).filter(i => i.k !== "exam")));
  PARCIALES.forEach(p => p.puntos.forEach(pt => total.push({ ok: !!get("done:" + pt.id) })));
  const g = document.getElementById("global-prog");
  if (g) { const p = pct(total); g.style.setProperty("--p", p + "%"); g.title = p + "% completado"; }
}

// ---------- componentes ----------
function renderMC(b) {
  const box = el(`<div class="card mc" id="${b.id}"><div class="tag">Pregunta rápida</div><div class="q">${b.q}</div><div class="opts"></div><div class="exp" hidden></div></div>`);
  const opts = box.querySelector(".opts"), exp = box.querySelector(".exp");
  function paint() {
    const ch = get("mc:" + b.id, null);
    opts.innerHTML = "";
    b.o.forEach((o, i) => {
      const btn = el(`<button class="opt">${o}</button>`);
      if (ch !== null) {
        btn.disabled = true;
        if (i === b.a) btn.classList.add("right");
        else if (i === ch) btn.classList.add("wrong");
      }
      btn.onclick = () => { set("mc:" + b.id, i); paint(); };
      opts.appendChild(btn);
    });
    if (ch !== null) {
      exp.hidden = false;
      exp.innerHTML = `<b>${ch === b.a ? "¡Bien!" : "No."}</b> ${b.e} <button class="link retry">Reintentar</button>`;
      exp.querySelector(".retry").onclick = () => { set("mc:" + b.id, null); paint(); };
    } else exp.hidden = true;
  }
  paint();
  return box;
}

// Ejercicio con código: modelado (b.t==="model") o punto de parcial
function renderEjercicio(cfg) {
  // cfg: {id, tag, titulo, enunciado, base, prueba, solucion, explicacion, teorico, programa(user)->string, extra}
  const box = el(`<div class="card ej ${cfg.clase || ""}" id="ej-${cfg.id}">
    <div class="ej-head"><span class="tag">${cfg.tag}</span><label class="done"><input type="checkbox"> Lo resolví</label></div>
    ${cfg.titulo ? `<h4>${cfg.titulo}</h4>` : ""}
    <div class="enun">${cfg.enunciado}</div>
    ${cfg.base ? `<details class="base"><summary>Base de conocimiento</summary>${codeBlock(cfg.base)}</details>` : ""}
    <textarea class="editor" spellcheck="false" placeholder="${cfg.teorico ? "Escribí tu respuesta…" : "Escribí tu solución en Prolog…"}"></textarea>
    ${cfg.teorico ? "" : `<div class="runbar"><span class="prompt">?-</span><input class="query" spellcheck="false" placeholder="consulta, ej: ${esc(cfg.prueba || "")}"><button class="btn run">Ejecutar</button></div>
    <div class="hint">Se carga la base${cfg.hintExtra || ""} y tu código. Ctrl+Enter ejecuta.</div>
    <pre class="out" hidden></pre>`}
    <div class="ej-actions"><button class="btn ghost sol-toggle">Ver solución</button></div>
    <div class="sol" hidden>${cfg.teorico ? `<pre class="code plain">${esc(cfg.solucion)}</pre>` : codeBlock(cfg.solucion)}
      <div class="exp">${cfg.explicacion || ""}</div>
      ${cfg.teorico ? "" : `<button class="btn ghost small run-sol">Ejecutar la solución con la consulta</button>`}
    </div>
  </div>`);
  const ta = box.querySelector(".editor"), chk = box.querySelector(".done input");
  ta.value = get("code:" + cfg.id, "");
  autosize(ta);
  ta.addEventListener("input", () => { autosize(ta); debounceSave("code:" + cfg.id, ta.value); });
  ta.addEventListener("keydown", e => {
    if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("    ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(false); }
  });
  chk.checked = !!get("done:" + cfg.id);
  chk.onchange = () => { set("done:" + cfg.id, chk.checked); box.classList.toggle("is-done", chk.checked); };
  box.classList.toggle("is-done", chk.checked);
  const sol = box.querySelector(".sol"), tog = box.querySelector(".sol-toggle");
  tog.onclick = () => { sol.hidden = !sol.hidden; tog.textContent = sol.hidden ? "Ver solución" : "Ocultar solución"; };
  if (!cfg.teorico) {
    const q = box.querySelector(".query"), out = box.querySelector(".out"), btn = box.querySelector(".run");
    q.value = get("query:" + cfg.id, cfg.prueba || "");
    q.addEventListener("input", () => debounceSave("query:" + cfg.id, q.value));
    q.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); run(false); } });
    btn.onclick = () => run(false);
    box.querySelector(".run-sol").onclick = () => run(true);
    async function run(conSolucion) {
      out.hidden = false; out.className = "out";
      out.textContent = swiplPromise ? "Ejecutando…" : "Cargando SWI-Prolog (unos MB, sólo la primera vez)…";
      btn.disabled = true;
      await new Promise(r => setTimeout(r, 30));
      try {
        const prog = cfg.programa(conSolucion ? cfg.solucion : ta.value);
        const res = await runProlog(prog, q.value);
        out.textContent = (conSolucion ? "[con la solución oficial]\n" : "") + res;
        if (/ERROR|Warning/.test(res)) out.classList.add("has-err");
      } catch (e) {
        out.textContent = "No se pudo ejecutar: " + (e && e.message ? e.message : e);
        out.classList.add("has-err");
      } finally { btn.disabled = false; }
    }
  }
  return box;
}
function renderPunto(id, enParcial) {
  const info = PUNTOS[id];
  if (!info) return el(`<div class="card">Falta el punto ${id}</div>`);
  const { punto, parcial, idx } = info;
  return renderEjercicio({
    id: punto.id, clase: "exam",
    tag: enParcial ? `Punto ${punto.n}` : `Ejercicio de parcial · ${parcial.titulo} · punto ${punto.n}`,
    enunciado: (enParcial ? "" : `<p class="ctx">${parcial.intro}</p>`) + punto.enunciado,
    base: parcial.base, prueba: punto.prueba, solucion: punto.solucion, explicacion: punto.explicacion, teorico: punto.teorico,
    hintExtra: idx > 0 ? ", tus respuestas de los puntos anteriores (o la solución si dejaste alguno vacío)" : "",
    programa: (codigo) => {
      const previos = parcial.puntos.slice(0, idx).filter(p => !p.teorico).map(p => {
        const suyo = (get("code:" + p.id, "") || "").trim();
        return `% ---- punto ${p.n} ${suyo ? "(tuyo)" : "(solución)"}\n` + (suyo || p.solucion);
      });
      return { user: codigo, resto: [parcial.base, ...previos].join("\n\n") };
    }
  });
}
function renderModelo(b) {
  return renderEjercicio({
    id: b.id, clase: "model", tag: "Ejercicio de modelado", titulo: b.titulo,
    enunciado: b.enunciado, base: b.base, prueba: b.prueba, solucion: b.solucion, explicacion: b.explicacion,
    programa: (codigo) => ({ user: codigo, resto: b.base })
  });
}
const saveTimers = {};
function debounceSave(key, v) { clearTimeout(saveTimers[key]); saveTimers[key] = setTimeout(() => set(key, v), 600); }
function autosize(ta) { ta.style.height = "auto"; ta.style.height = Math.max(110, ta.scrollHeight + 4) + "px"; }

// ---------- vistas ----------
const main = () => document.getElementById("main");
function setActive(hash) {
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === hash));
}
function viewHome() {
  const dias = Math.max(0, (EXAMEN - new Date()) / 86400000);
  const ultimo = localStorage.getItem("pdep-logico-last");
  const m = main();
  m.innerHTML = `
  <section class="hero">
    <h1>Paradigma Lógico con Prolog</h1>
    <p class="lead">Todo lo que se vio en la cursada de los Sábados a la mañana, para el parcial del <b>sábado 5/12 a las 9:00</b>.</p>
    <div class="count">${dias >= 1 ? `Faltan <b>${Math.floor(dias)}</b> días y ${Math.floor((dias % 1) * 24)} horas` : dias > 0 ? `Faltan <b>${Math.floor(dias * 24)}</b> horas` : "¡Éxitos!"}</div>
    ${ultimo ? `<a class="btn" href="${ultimo}">Seguir donde quedé →</a>` : `<a class="btn" href="#/m1">Empezar por el módulo 1 →</a>`}
  </section>
  <section>
    <h2>Cómo está armado</h2>
    <ol class="how">
      <li><b>7 módulos de lectura</b> basados en los apuntes de la cátedra. Entre párrafos hay <b>preguntas rápidas</b> de multiple choice para fijar conceptos (nada de escribir cláusulas sueltas).</li>
      <li>En cada módulo hay un <b>ejercicio de modelado</b> más completo, y apenas tenés las herramientas aparecen <b>puntos de parciales reales</b>.</li>
      <li>Al final, <b>6 parciales completos</b> divididos por punto: caja para escribir el código, <b>Prolog real en el navegador</b> para probarlo y la solución de la cátedra para comparar.</li>
      <li>Todo lo que respondés y escribís se guarda solo. Si conectás GitHub (botón de arriba a la derecha) queda guardado en tu repo y lo ves desde cualquier compu.</li>
    </ol>
  </section>
  <section><h2>Módulos</h2><div class="grid">${MODULOS.map(mo => `
    <a class="tile" href="#/${mo.id}" data-read="${mo.id}"><span class="num">${mo.n}</span><span class="tt">${mo.titulo}</span><span class="rs">${mo.resumen}</span><span class="bar" data-prog="${mo.id}"></span></a>`).join("")}
  </div></section>
  <section><h2>Parciales</h2><div class="grid">${PARCIALES.map(p => `
    <a class="tile" href="#/parcial/${p.id}"><span class="tt">${p.titulo}</span><span class="rs">${p.fecha} · ${p.puntos.length} puntos</span><span class="bar" data-prog="${p.id}"></span></a>`).join("")}
    <a class="tile" href="#/machete"><span class="tt">Machete</span><span class="rs">Checklist de inversibilidad y cómo traducir el enunciado a Prolog.</span></a>
  </div></section>
  <section class="fuentes"><h2>Fuentes</h2><p>Apuntes de Fernando Dodino, Carlos Lombardi, Nicolás Passerini, Daniel Solmirano y Matías Freyre (CC BY-SA), resúmenes de clase y soluciones publicadas por <a href="https://github.com/pdep-sm" target="_blank">pdep-sm</a>. Curso: <a href="https://www.pdep.com.ar/cursos/s%C3%A1bado-ma%C3%B1ana" target="_blank">pdep.com.ar · Sábado mañana</a>. Videos: <a href="https://www.youtube.com/@paradigmasdeprogramacion-j9977/courses" target="_blank">canal de la cátedra</a>.</p></section>`;
  refreshProgress();
}
function viewModulo(id) {
  const mo = MODULOS.find(x => x.id === id);
  if (!mo) return viewHome();
  localStorage.setItem("pdep-logico-last", "#/" + id);
  const m = main();
  m.innerHTML = `<header class="mod-head"><div class="kicker">Módulo ${mo.n} de ${MODULOS.length}</div><h1>${mo.titulo}</h1><p class="lead">${mo.resumen}</p></header><article class="reading"></article>`;
  const art = m.querySelector(".reading");
  mo.bloques.forEach(b => {
    if (b.t === "h") art.appendChild(el(`<h2>${b.x}</h2>`));
    else if (b.t === "p") art.appendChild(el(`<p>${b.x}</p>`));
    else if (b.t === "code") art.appendChild(el(codeBlock(b.c)));
    else if (b.t === "tip") art.appendChild(el(`<div class="tip">${b.x}</div>`));
    else if (b.t === "mc") art.appendChild(renderMC(b));
    else if (b.t === "model") art.appendChild(renderModelo(b));
    else if (b.t === "exam") art.appendChild(renderPunto(b.ref, false));
  });
  const i = MODULOS.indexOf(mo), sig = MODULOS[i + 1];
  const foot = el(`<div class="mod-foot"><label class="done big"><input type="checkbox"> Terminé de leer este módulo</label>
    ${sig ? `<a class="btn" href="#/${sig.id}">Siguiente: ${sig.titulo} →</a>` : `<a class="btn" href="#/parcial/${PARCIALES[0].id}">Ir a los parciales →</a>`}</div>`);
  const c = foot.querySelector("input"); c.checked = !!get("read:" + mo.id); c.onchange = () => set("read:" + mo.id, c.checked);
  art.appendChild(foot);
}
function viewParcial(id) {
  const p = PARCIALES.find(x => x.id === id);
  if (!p) return viewHome();
  localStorage.setItem("pdep-logico-last", "#/parcial/" + id);
  const m = main();
  m.innerHTML = `<header class="mod-head"><div class="kicker">${p.fecha}</div><h1>${p.titulo}</h1>
    <p class="links"><a href="${p.fuente}" target="_blank">Enunciado original</a>${p.solucionRepo ? ` · <a href="${p.solucionRepo}" target="_blank">Solución de la cátedra</a>` : ""}</p></header>
    <article class="reading"><div class="intro">${p.intro}</div><details class="base" open><summary>Base de conocimiento</summary>${codeBlock(p.base)}</details>
    <div class="tip">Cada punto tiene su caja. Al ejecutar, se cargan la base y tus respuestas de los puntos anteriores, así podés probar cada punto como en el parcial real. Hacelo con reloj: el parcial dura 2 horas.</div></article>`;
  const art = m.querySelector(".reading");
  p.puntos.forEach(pt => art.appendChild(renderPunto(pt.id, true)));
  const i = PARCIALES.indexOf(p), sig = PARCIALES[i + 1];
  art.appendChild(el(`<div class="mod-foot">${sig ? `<a class="btn" href="#/parcial/${sig.id}">Siguiente parcial: ${sig.titulo} →</a>` : `<a class="btn" href="#/machete">Ver el machete →</a>`}</div>`));
}
function viewMachete() {
  main().innerHTML = `<header class="mod-head"><div class="kicker">Para repasar antes de entrar</div><h1>Machete</h1></header><article class="reading machete">${MACHETE}</article>`;
}
function viewSync() {
  const c = Sync.cfg || { repo: "tomytsa/pdep-logico-progreso", path: "progress.json", token: "" };
  main().innerHTML = `<header class="mod-head"><div class="kicker">Ajustes</div><h1>Guardar el progreso en GitHub</h1></header>
  <article class="reading">
    <p>El progreso siempre se guarda en este navegador. Para que además quede en GitHub (y lo veas desde otra compu o el celular), la página escribe un <code>progress.json</code> en un repo privado tuyo. Necesita un token que sólo pueda tocar ese repo:</p>
    <ol>
      <li>Entrá a <a href="https://github.com/settings/personal-access-tokens/new" target="_blank">crear un fine-grained token</a>.</li>
      <li>Repository access: <b>Only select repositories</b> → <code>${esc(c.repo.split("/")[1] || "pdep-logico-progreso")}</code>.</li>
      <li>Permissions → Repository → <b>Contents: Read and write</b>. Expiración: la que quieras.</li>
      <li>Copiá el token y pegalo acá. Queda guardado sólo en este navegador.</li>
    </ol>
    <div class="form">
      <label>Repo <input id="s-repo" value="${esc(c.repo)}"></label>
      <label>Archivo <input id="s-path" value="${esc(c.path || "progress.json")}"></label>
      <label>Token <input id="s-token" type="password" value="${esc(c.token || "")}" placeholder="github_pat_…"></label>
      <div class="row"><button class="btn" id="s-save">Guardar y sincronizar</button> <button class="btn ghost" id="s-off">Desconectar</button></div>
      <p id="s-msg" class="hint"></p>
    </div>
    <h2>Copia de seguridad</h2>
    <p><button class="btn ghost" id="s-export">Descargar progreso (.json)</button> <label class="btn ghost">Importar .json <input type="file" id="s-import" accept=".json" hidden></label></p>
  </article>`;
  const msg = document.getElementById("s-msg");
  document.getElementById("s-save").onclick = async () => {
    Sync.save({ repo: document.getElementById("s-repo").value.trim(), path: document.getElementById("s-path").value.trim() || "progress.json", token: document.getElementById("s-token").value.trim() });
    msg.textContent = "Probando…";
    await Sync.syncNow();
    msg.textContent = document.getElementById("sync-status").textContent;
  };
  document.getElementById("s-off").onclick = () => { Sync.save(null); Sync.status("Guardado en este navegador", ""); msg.textContent = "Desconectado. El progreso sigue en este navegador."; };
  document.getElementById("s-export").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: "application/json" }));
    a.download = "pdep-logico-progreso.json"; a.click();
  };
  document.getElementById("s-import").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { state = mergeStates(state, JSON.parse(await f.text())); localStorage.setItem(LS_STATE, JSON.stringify(state)); Sync.schedule(); refreshProgress(); msg.textContent = "Importado."; }
    catch (err) { msg.textContent = "Archivo inválido."; }
  };
}

function buildNav() {
  document.getElementById("nav").innerHTML = `
    <a href="#/">Inicio</a>
    <div class="navsec">Módulos</div>
    ${MODULOS.map(m => `<a href="#/${m.id}" data-read="${m.id}"><span class="nn">${m.n}</span><span class="nt">${m.titulo}</span><span class="mini" data-prog="${m.id}"></span></a>`).join("")}
    <div class="navsec">Parciales</div>
    ${PARCIALES.map(p => `<a href="#/parcial/${p.id}"><span class="nt">${p.titulo}</span><span class="mini" data-prog="${p.id}"></span></a>`).join("")}
    <a href="#/machete"><span class="nt">Machete</span></a>`;
}
function route() {
  const h = location.hash || "#/";
  const parts = h.slice(2).split("/");
  if (!parts[0]) viewHome();
  else if (parts[0] === "parcial") viewParcial(parts[1]);
  else if (parts[0] === "machete") viewMachete();
  else if (parts[0] === "sync") viewSync();
  else viewModulo(parts[0]);
  setActive(h);
  document.body.classList.remove("nav-open");
  window.scrollTo(0, 0);
  refreshProgress();
}

window.addEventListener("hashchange", route);
document.addEventListener("DOMContentLoaded", () => {
  buildNav();
  document.getElementById("menu-btn").onclick = () => document.body.classList.toggle("nav-open");
  route();
  if (Sync.enabled()) Sync.syncNow(); else Sync.status("Guardado en este navegador", "");
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Sync.enabled()) Sync.syncNow(); });
});
})();
