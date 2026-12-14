window.__ModuleLoader__.load({
	id: "dsh-engram",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// client/src/entry.tsx
var entry_exports = {};
__export(entry_exports, {
  apply: () => apply,
  en: () => en,
  inject: () => inject,
  zh: () => zh
});
module.exports = __toCommonJS(entry_exports);

// client/src/i18n/index.ts
var DEFAULT_LOCALE = "en-US";
var translate = (key) => key;
var localeTag = DEFAULT_LOCALE;
function installTranslator(fn, locale) {
  translate = fn;
  if (locale !== void 0 && locale !== "") localeTag = locale;
}
function activeLocale() {
  return localeTag;
}
function format(text, params) {
  return text.replace(
    /\{(\w+)\}/g,
    (match, name) => Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  );
}
function stringParams(params) {
  const out = {};
  for (const [name, value] of Object.entries(params)) out[name] = String(value);
  return out;
}
function tr(key, params) {
  const text = params === void 0 ? translate(key) : translate(key, stringParams(params));
  return params === void 0 ? text : format(text, params);
}

// client/src/api.ts
var API_PREFIX = "/api/dsh-engram";
var EngramApiError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "EngramApiError";
  }
};
async function readJson(response) {
  let body;
  try {
    body = await response.json();
  } catch {
    throw new EngramApiError(`HTTP ${response.status}: invalid JSON response`);
  }
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && typeof body.error === "string" ? body.error : `HTTP ${response.status}`;
    throw new EngramApiError(message);
  }
  return body;
}
function query(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== void 0 && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text === "" ? "" : `?${text}`;
}
var EngramApi = class {
  async overview() {
    return readJson(await fetch(`${API_PREFIX}/overview`));
  }
  async memories(opts = {}) {
    return readJson(
      await fetch(`${API_PREFIX}/memories${query({ workspace: opts.workspace, q: opts.q, kind: opts.kind, status: opts.status, limit: opts.limit })}`)
    );
  }
  async tasks(workspace, includeStable = false) {
    return readJson(await fetch(`${API_PREFIX}/tasks${query({ workspace, includeStable: includeStable ? "1" : void 0 })}`));
  }
  /**
   * v0.8-D approvals: evidence-passed procedures the exporter would write, split
   * into approved/pending. The server recomputes it from the same planner the
   * CLI uses, so a click here can never approve something `skill export` skips.
   */
  async approvals(workspace) {
    return readJson(await fetch(`${API_PREFIX}/approvals${query({ workspace })}`));
  }
  async setApproval(workspace, id, action, note) {
    return readJson(
      await fetch(`${API_PREFIX}/approvals`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workspace, id, action, note })
      })
    );
  }
  /** Real tool-call rollup over recent session logs (host /toolstats). */
  async toolStats(days = 14) {
    return readJson(await fetch(`${API_PREFIX}/toolstats?days=${days}`));
  }
  async createTask(workspace, name, description = "") {
    return readJson(
      await fetch(`${API_PREFIX}/tasks`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workspace, name, description })
      })
    );
  }
  async closeTask(workspace, id, evidence) {
    return readJson(
      await fetch(`${API_PREFIX}/tasks/close`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          workspace,
          id,
          artifact: evidence.artifact ?? "",
          evaluation: evidence.evaluation ?? "",
          memory_refs: evidence.memoryRefs ?? []
        })
      })
    );
  }
  async dropTask(workspace, id, force = false) {
    return readJson(
      await fetch(`${API_PREFIX}/tasks/drop`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workspace, id, force })
      })
    );
  }
  async links(workspace) {
    return readJson(await fetch(`${API_PREFIX}/links${query({ workspace })}`));
  }
  async nodes(workspace) {
    return readJson(await fetch(`${API_PREFIX}/nodes${query({ workspace })}`));
  }
  async observations(workspace) {
    return readJson(await fetch(`${API_PREFIX}/observations${query({ workspace })}`));
  }
  async model(workspace = "") {
    const lang = activeLocale().toLowerCase().startsWith("ru") ? "ru" : "zh";
    return readJson(await fetch(`${API_PREFIX}/model${query({ workspace, lang })}`));
  }
  async stats(workspace) {
    return readJson(await fetch(`${API_PREFIX}/stats${query({ workspace })}`));
  }
  async config() {
    return readJson(await fetch(`${API_PREFIX}/config`));
  }
  async preview(workspace) {
    return readJson(await fetch(`${API_PREFIX}/preview${query({ workspace })}`));
  }
  async archive(id, workspace) {
    await readJson(
      await fetch(`${API_PREFIX}/memories/archive`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, workspace })
      })
    );
  }
  async confirm(id, workspace) {
    await readJson(
      await fetch(`${API_PREFIX}/memories/confirm`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, workspace })
      })
    );
  }
  async remove(id, workspace) {
    await readJson(
      await fetch(`${API_PREFIX}/memories/delete`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, workspace })
      })
    );
  }
  async gc(workspace, dryRun) {
    return readJson(
      await fetch(`${API_PREFIX}/gc`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...workspace ? { workspace } : {},
          dryRun
        })
      })
    );
  }
  /**
   * Data contract (issue #3) — dump the selected workspace, or every
   * workspace when omitted, as a `dsh-engram/export` v1 payload. The same
   * format `POST /import` restores, so the dump is a portable backup.
   */
  async exportData(workspace) {
    return readJson(await fetch(`${API_PREFIX}/export${query({ workspace })}`));
  }
  /**
   * Data contract (issue #3) — restore a dump. `merge` adds missing rows
   * (idempotent), `replace` wipes the target workspace first (the host then
   * requires `confirm: "restore"`). `dryRun` plans without writing.
   */
  async importData(body) {
    return readJson(
      await fetch(`${API_PREFIX}/import`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      })
    );
  }
  /** Settings card transport — read the `dsh-engram` namespace through our
   *  own HTTP API instead of the host connection/remote RPC. */
  async getSettings() {
    return readJson(await fetch(`${API_PREFIX}/settings`));
  }
  /** Settings card transport — persist one or more path ops into the
   *  `dsh-engram` namespace. Non-2xx surfaces the server's message. */
  async updateSettings(ops, expectedRevision) {
    const response = await fetch(`${API_PREFIX}/settings`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ops,
        ...expectedRevision !== void 0 ? { expectedRevision } : {}
      })
    });
    let body = null;
    try {
      body = await response.json();
    } catch {
    }
    if (!response.ok) {
      const err = body;
      const message = typeof err?.error === "string" ? err.error : typeof err?.error === "object" && err.error !== null && typeof err.error.message === "string" ? err.error.message : `HTTP ${response.status}`;
      throw new EngramApiError(message);
    }
    return body ?? { ok: true };
  }
};

// client/src/EngramTaskDock.tsx
var import_react2 = require("react");

// client/src/theme.ts
var import_react = require("react");
var LIGHT = {
  text: "#111827",
  surface: "#ffffff",
  border: "#e5e7eb",
  muted: "#6b7280",
  mutedStrong: "#4b5563",
  mutedWeak: "#9ca3af",
  hoverBg: "#f3f4f6",
  primary: "#2563eb"
};
var DARK = {
  text: "#e6e9ef",
  surface: "#1c222b",
  border: "#37404e",
  muted: "#9aa4b5",
  mutedStrong: "#c9d0dc",
  mutedWeak: "#7d8796",
  hoverBg: "rgba(255,255,255,0.07)",
  primary: "#5b8cff"
};
function detectDark() {
  if (typeof window === "undefined") return false;
  const cs = getComputedStyle(document.documentElement).colorScheme;
  if (cs === "dark") return true;
  if (cs === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function useEngramTheme() {
  const [dark, setDark] = (0, import_react.useState)(detectDark);
  (0, import_react.useEffect)(() => {
    const apply2 = () => setDark(detectDark());
    const mo = new MutationObserver(apply2);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class", "data-theme"]
    });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener?.("change", apply2);
    apply2();
    return () => {
      mo.disconnect();
      mq.removeEventListener?.("change", apply2);
    };
  }, []);
  const p = dark ? DARK : LIGHT;
  const vars = {
    color: p.text,
    "--dsh-color-surface": p.surface,
    "--dsh-color-border": p.border,
    "--dsh-color-muted": p.muted,
    "--dsh-color-muted-strong": p.mutedStrong,
    "--dsh-color-muted-weak": p.mutedWeak,
    "--dsh-color-hover-bg": p.hoverBg,
    "--dsh-color-primary": p.primary
  };
  return { dark, vars };
}

// client/src/esrModel.ts
function taskGaps(t) {
  const gaps = [];
  if (!t.artifact) gaps.push("artifact");
  if (!t.evaluation) gaps.push("evaluation");
  if (!t.memoryRefs || t.memoryRefs.length === 0) gaps.push("memory_ref");
  return gaps;
}
function shortId(id) {
  return id.length > 12 ? `${id.slice(0, 6)}\u2026${id.slice(-4)}` : id;
}
function blockedBy(t, all) {
  if (t.state === "stable") return 0;
  const open = new Set(all.filter((x) => x.state !== "stable").map((x) => x.id));
  return (t.deps ?? []).filter((d) => d.kind !== "relates-to" && open.has(d.id)).length;
}
function shortAgent(a) {
  if (!a) return "";
  const bare = a.split(/[@#/:\\]+/).pop();
  return bare.replace(/^session[-_]/i, "").replace(/^agent[-_]/i, "").slice(0, 14);
}
function fmtDateShort(ts) {
  return ts ? new Date(ts).toLocaleDateString(activeLocale(), { month: "short", day: "numeric" }) : "\u2013";
}
function buildTasksMarkdown(tasks) {
  const esc = (s4) => String(s4 ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
  const rows = tasks.slice().sort((a, b) => a.state.localeCompare(b.state) || (a.createdAt ?? 0) - (b.createdAt ?? 0)).map((t) => {
    const ev = `${t.artifact ? "artifact\u2713" : "artifact\u2717"} \xB7 ${t.evaluation ? "eval\u2713" : "eval\u2717"} \xB7 ${(t.memoryRefs?.length ?? 0) > 0 ? "ref\u2713" : "ref\u2717"}`;
    return `| ${t.state} | ${esc(t.name)} | ${esc(t.workspace.replace(/^.*[\\/]/, ""))} | ${esc(taskGaps(t).join(", ") || "\u2014")} | ${ev} | ${fmtDateShort(t.createdAt ?? 0)} |`;
  });
  return tr("# ESR \u4EFB\u52A1\u5BFC\u51FA \xB7 {0}\n\n| \u72B6\u6001 | \u4EFB\u52A1 | \u5DE5\u4F5C\u533A | \u8BC1\u636E\u7F3A\u53E3 | \u8BC1\u636E | \u521B\u5EFA |\n|---|---|---|---|---|---|\n{1}", { "0": (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), "1": rows.join("\n") || tr("(\u65E0\u4EFB\u52A1)") });
}
var POLL_MS = 2e4;

// client/src/EngramTaskDock.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var EMPTY = { tasks: [], links: [], nodes: [], denied: false, error: null, loading: true };
function normalizeWs(cwd) {
  if (!cwd) return "";
  return cwd.replace(/[\\/]+$/, "") || cwd;
}
function shortIdS(id) {
  const bare = id.replace(/[^a-z0-9]/gi, "");
  return (bare.length >= 8 ? bare.slice(0, 8) : id.slice(0, 8)) || "?";
}
function fmtD(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
var STATUS = {
  gap: { bg: "var(--dsw-alias-state-warn-secondary, rgba(245,158,11,.14))", fg: "var(--dsw-alias-state-warn-label, #b45309)" },
  ready: { bg: "rgba(59,130,246,.13)", fg: "var(--dsw-alias-label-primary-bluish, #1d4ed8)" },
  stable: { bg: "rgba(16,185,129,.14)", fg: "var(--dsw-alias-state-success-primary, #047857)" }
};
function IconChecklist({ size = 14 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "2", y: "2.5", width: "12", height: "11", rx: "2.5", stroke: "currentColor", strokeWidth: "1.3" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.2 8.1l1.8 1.8 3.8-4", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" })
  ] });
}
function IconChevron({ down }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "svg",
    {
      width: 14,
      height: 14,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
      style: { transform: down ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform .18s ease" },
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 6l4 4 4-4", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" })
    }
  );
}
function IconPlus({ size = 13 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 3.2v9.6M3.2 8h9.6", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }) });
}
function IconRefresh({ size = 13 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.2 5.2A5.4 5.4 0 1 0 13.4 10", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.2 2.6v2.6h-2.6", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" })
  ] });
}
var ESR_TOOLS = ["esr_task", "esr_node", "esr_link", "esr_close", "esr_gc"];
var MEM_TOOLS = ["engram_store", "engram_recall", "engram_detail", "loom_store", "loom_recall", "loom_detail"];
function esrToolSum(s4) {
  return ESR_TOOLS.reduce((acc, k) => acc + (s4.tools[k] ?? 0), 0);
}
function memToolSum(s4) {
  return MEM_TOOLS.reduce((acc, k) => acc + (s4.tools[k] ?? 0), 0);
}
function PlanGlyph({ status }) {
  if (status === "completed") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none", "aria-hidden": "true", style: { color: "var(--dsw-alias-state-success-primary, #059669)", flex: "none" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "7", cy: "7", r: "6.4", stroke: "currentColor", strokeWidth: "1.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.96 5.71L7.7 8.98c-.22.22-.42.42-.6.57-.2.16-.43.3-.73.35a1.5 1.5 0 0 1-.74 0c-.3-.05-.53-.2-.73-.35a7 7 0 0 1-.6-.57L3.04 7.46l.93-.93 1.51 1.51 4.55-4.55.93.92z", fill: "currentColor" })
    ] });
  }
  if (status === "in_progress") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none", "aria-hidden": "true", style: { color: "var(--dsw-alias-label-primary-bluish, #3b82f6)", flex: "none" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "7", cy: "7", r: "6.4", stroke: "currentColor", strokeWidth: "1.2", opacity: ".45" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 3v4l2.6 1.6", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none", "aria-hidden": "true", style: { color: "var(--dsw-alias-label-tertiary, #9ca3af)", flex: "none" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "7", cy: "7", r: "6.4", stroke: "currentColor", strokeWidth: "1.2", strokeDasharray: "2.4 2.4" }) });
}
var DOCK_STYLE_ID = "engram-dock-styles";
function ensureDockStyles() {
  if (typeof document === "undefined" || document.getElementById(DOCK_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = DOCK_STYLE_ID;
  style.textContent = `
[data-engram-dock] { --ed-accent-a: #6366f1; --ed-accent-b: #8b5cf6; --ed-accent-c: #22d3ee; }
[data-engram-dock] .ed-header { transition: background .16s ease; }
[data-engram-dock] .ed-header:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(120,130,150,.08)); }
[data-engram-dock] .ed-btn { transition: background .15s ease, border-color .15s ease, color .15s ease, transform .1s ease; }
[data-engram-dock] .ed-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(120,130,150,.10)); }
[data-engram-dock] .ed-btn:active:not(:disabled) { transform: translateY(1px); }
[data-engram-dock] .ed-task { transition: border-color .15s ease, box-shadow .15s ease, background .15s ease; }
[data-engram-dock] .ed-task:hover { border-color: var(--dsw-alias-border-l3, #c7d2fe); box-shadow: 0 1px 6px rgba(76,84,191,.08); }
@keyframes ed-rise { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
[data-engram-dock] .ed-anim { animation: ed-rise .18s ease; }
@media (prefers-reduced-motion: reduce) { [data-engram-dock] .ed-anim { animation: none; } }
`;
  document.head.appendChild(style);
}
function EngramTaskDock({ sessionId, useSessions, useWorkspaces, useProjection, api }) {
  ensureDockStyles();
  const { vars } = useEngramTheme();
  const [collapsed, setCollapsed] = (0, import_react2.useState)(true);
  const [data, setData] = (0, import_react2.useState)(EMPTY);
  const [creating, setCreating] = (0, import_react2.useState)(false);
  const [newName, setNewName] = (0, import_react2.useState)("");
  const [newDesc, setNewDesc] = (0, import_react2.useState)("");
  const [closingFor, setClosingFor] = (0, import_react2.useState)(null);
  const [expandedId, setExpandedId] = (0, import_react2.useState)(null);
  const [taskPage, setTaskPage] = (0, import_react2.useState)(0);
  const [promoted, setPromoted] = (0, import_react2.useState)(/* @__PURE__ */ new Set());
  const [promoteNote, setPromoteNote] = (0, import_react2.useState)(null);
  const [promoteBusy, setPromoteBusy] = (0, import_react2.useState)(false);
  const [toolStats, setToolStats] = (0, import_react2.useState)(null);
  const [closeArtifact, setCloseArtifact] = (0, import_react2.useState)("");
  const [closeEval, setCloseEval] = (0, import_react2.useState)("");
  const [closeRefs, setCloseRefs] = (0, import_react2.useState)("");
  const [actionBusy, setActionBusy] = (0, import_react2.useState)(false);
  const [touched, setTouched] = (0, import_react2.useState)(false);
  const [focusWs, setFocusWs] = (0, import_react2.useState)("");
  const [wsOpen, setWsOpen] = (0, import_react2.useState)(false);
  const wsMenuRef = (0, import_react2.useRef)(null);
  const pollRef = (0, import_react2.useRef)(null);
  const sessionsState = useSessions?.call ? useSessions((s4) => s4) : void 0;
  const workspacesState = useWorkspaces?.call ? useWorkspaces((s4) => s4) : void 0;
  const planRaw = useProjection ? useProjection("todos") : void 0;
  const planItems = (0, import_react2.useMemo)(() => {
    if (!Array.isArray(planRaw)) return [];
    return planRaw.filter(
      (x) => typeof x === "object" && x !== null && typeof x.content === "string"
    );
  }, [planRaw]);
  const cwd = (0, import_react2.useMemo)(() => {
    if (!sessionId) return "";
    const fromSession = sessionsState?.byId?.[sessionId]?.cwd;
    if (fromSession) return normalizeWs(fromSession);
    const ws = workspacesState?.items?.find((w) => w.sessionIds.includes(sessionId));
    return ws ? normalizeWs(ws.path) : "";
  }, [sessionId, sessionsState, workspacesState]);
  const effWs = focusWs || cwd;
  const wsOptions = (0, import_react2.useMemo)(() => {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const w of workspacesState?.items ?? []) {
      const p = normalizeWs(w.path);
      if (!p || seen.has(p)) continue;
      seen.add(p);
      out.push({ path: p, label: p.split(/[/\\]/).filter(Boolean).pop() ?? p });
    }
    return out.sort((a, b) => a.label.localeCompare(b.label));
  }, [workspacesState]);
  const load = (0, import_react2.useCallback)(async () => {
    if (!effWs) {
      setData({ ...EMPTY, loading: false });
      setTouched(true);
      return;
    }
    setData((prev) => ({ ...prev, loading: true }));
    try {
      const [tasks] = await Promise.all([api.tasks(effWs, true)]);
      setData({ tasks: tasks.items, links: [], nodes: [], denied: false, error: null, loading: false });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      const denied = /403|loopback/i.test(message);
      setData((prev) => ({ ...prev, denied, error: message, loading: false }));
    } finally {
      setTouched(true);
    }
  }, [effWs, api]);
  (0, import_react2.useEffect)(() => {
    setTouched(false);
    void load();
    return () => {
      if (pollRef.current !== null) window.clearInterval(pollRef.current);
      pollRef.current = null;
    };
  }, [load]);
  (0, import_react2.useEffect)(() => {
    if (!effWs || data.denied) return;
    if (pollRef.current !== null) window.clearInterval(pollRef.current);
    pollRef.current = window.setInterval(() => void load(), POLL_MS);
    return () => {
      if (pollRef.current !== null) window.clearInterval(pollRef.current);
      pollRef.current = null;
    };
  }, [effWs, data.denied, load]);
  (0, import_react2.useEffect)(() => {
    if (!wsOpen) return;
    const onDoc = (e) => {
      if (wsMenuRef.current && !wsMenuRef.current.contains(e.target)) setWsOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [wsOpen]);
  (0, import_react2.useEffect)(() => {
    let live = true;
    api.toolStats(14).then((r) => {
      if (live) setToolStats(r);
    }).catch(() => {
    });
    return () => {
      live = false;
    };
  }, [api]);
  const activeTasks = (0, import_react2.useMemo)(() => data.tasks.filter((t) => t.state !== "stable"), [data.tasks]);
  const readyTasks = activeTasks.filter((t) => taskGaps(t).length === 0);
  const gappedTasks = activeTasks.filter((t) => taskGaps(t).length > 0);
  const TASK_PAGE_SIZE = 9;
  const totalPages = Math.max(1, Math.ceil(data.tasks.length / TASK_PAGE_SIZE));
  (0, import_react2.useEffect)(() => {
    setTaskPage((p) => Math.min(p, totalPages - 1));
  }, [totalPages]);
  const pagedTasks = data.tasks.slice(taskPage * TASK_PAGE_SIZE, taskPage * TASK_PAGE_SIZE + TASK_PAGE_SIZE);
  const stableCount = data.tasks.length - activeTasks.length;
  const planVisible = planItems.length > 0;
  const esrVisible = touched && !data.loading && !data.denied && activeTasks.length > 0;
  if (!effWs || !planVisible && !esrVisible) return null;
  const refreshNow = () => void load();
  const toggle = () => setCollapsed((v) => !v);
  const submitCreate = async () => {
    const name = newName.trim();
    if (!name) return;
    setActionBusy(true);
    try {
      await api.createTask(effWs, name, newDesc);
      setNewName("");
      setNewDesc("");
      setCreating(false);
      await load();
    } catch (e) {
      setData((prev) => ({ ...prev, error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setActionBusy(false);
    }
  };
  const toPromote = planItems.filter((p) => p.status !== "completed" && !promoted.has(p.content));
  const promoteAll = async () => {
    if (!effWs || promoteBusy || toPromote.length === 0) return;
    setPromoteBusy(true);
    setPromoteNote(null);
    const done = [];
    const failed = [];
    for (const it of toPromote) {
      try {
        await api.createTask(effWs, it.content, tr("\u6E90\u81EA\u4F1A\u8BDD\u8BA1\u5212\uFF08todo_write \u4E00\u952E\u6C89\u6DC0\uFF09"));
        done.push(it.content);
      } catch {
        failed.push(it.content);
      }
    }
    if (done.length > 0) {
      setPromoted((prev) => /* @__PURE__ */ new Set([...prev, ...done]));
      void load();
    }
    if (failed.length > 0) {
      setPromoteNote(
        failed.length === done.length ? tr("\u6C89\u6DC0\u5931\u8D25\uFF1A{0} \u9879\u672A\u80FD\u521B\u5EFA\uFF08\u5DE5\u4F5C\u533A\u5DF2\u6EE1\u6216\u670D\u52A1\u4E0D\u53EF\u8FBE\uFF09\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5", { "0": failed.length }) : tr("\u90E8\u5206\u5931\u8D25\uFF1A{0}/{1} \u9879\u672A\u80FD\u521B\u5EFA", { "0": failed.length, "1": toPromote.length })
      );
    }
    setPromoteBusy(false);
  };
  const submitClose = async (task) => {
    setActionBusy(true);
    setData((prev) => ({ ...prev, error: null }));
    try {
      const refs = closeRefs.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
      const out = await api.closeTask(task.workspace, task.id, {
        artifact: closeArtifact,
        evaluation: closeEval,
        memoryRefs: refs
      });
      if (out.state === "active") {
        setData((prev) => ({
          ...prev,
          error: tr("\u8BC1\u636E\u4ECD\u6709\u7F3A\u53E3\uFF1A{0}{1} \u2014 \u4EFB\u52A1\u4FDD\u6301 ACTIVE", { "0": (out.gaps ?? []).join(", "), "1": out.artifactReason ? `\uFF08${out.artifactReason}\uFF09` : "" })
        }));
      } else {
        setClosingFor(null);
        setCloseArtifact("");
        setCloseEval("");
        setCloseRefs("");
      }
      await load();
    } catch (e) {
      setData((prev) => ({ ...prev, error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setActionBusy(false);
    }
  };
  const wsBasename = cwd.split(/[/\\]/).filter(Boolean).pop() ?? cwd;
  const following = focusWs === "";
  const effLabel = (effWs.split(/[/\\]/).filter(Boolean).pop() ?? effWs) || "\u2014";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "div",
    {
      "data-engram-dock": true,
      style: {
        boxSizing: "border-box",
        flex: "none",
        margin: "0 auto",
        width: "calc(100% - var(--dsh-composer-side-clearance, 8px) * 2 - var(--dsh-composer-dock-inset, 6px) * 4)",
        maxWidth: "calc(var(--dsh-composer-card-max-width, 760px) - var(--dsh-composer-dock-inset, 6px) * 4)",
        border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
        borderRadius: 12,
        background: "var(--dsw-specific-tip, var(--dsh-color-surface, #ffffff))",
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 1px 2px rgba(15,23,42,.05), 0 2px 10px rgba(15,23,42,.04)",
        ...vars
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "span",
          {
            "aria-hidden": true,
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 3,
              background: "linear-gradient(180deg, var(--ed-accent-a) 0%, var(--ed-accent-b) 55%, var(--ed-accent-c) 100%)"
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            className: "ed-header",
            onClick: toggle,
            "aria-expanded": !collapsed,
            style: {
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: "100%",
              padding: "9px 12px 9px 15px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              textAlign: "left",
              color: "inherit",
              font: "inherit"
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "span",
                {
                  style: {
                    display: "grid",
                    flex: "none",
                    placeItems: "center",
                    width: 22,
                    height: 22,
                    borderRadius: 7,
                    color: "var(--dsw-alias-label-primary-bluish, #4338ca)",
                    background: "var(--dsw-alias-state-business-tertiary, rgba(99,102,241,.12))"
                  },
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconChecklist, {})
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { flex: "none", fontSize: 13, fontWeight: 600, lineHeight: "20px", color: "var(--dsw-alias-label-primary, inherit)", display: "inline-flex", alignItems: "center", gap: 5 }, children: [
                tr("\u4EFB\u52A1"),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { ...chip, ...chipNeutral, fontSize: 9.5, padding: "0 6px", lineHeight: "15px", fontWeight: 700, letterSpacing: ".02em" }, children: "ESR" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { ref: wsMenuRef, onClick: (e) => e.stopPropagation(), style: { position: "relative", display: "inline-flex", flex: "none", alignItems: "center" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "span",
                  {
                    role: "button",
                    tabIndex: 0,
                    title: following ? tr("\u8DDF\u968F\u5F53\u524D\u4F1A\u8BDD \xB7 \u5DE5\u4F5C\u533A {0}\uFF08\u70B9\u51FB\u5207\u6362 ESR \u4EFB\u52A1\u6765\u6E90\uFF09", { "0": wsBasename || "\u2014" }) : tr("\u5DF2\u56FA\u5B9A\u5230 {0}\uFF08\u70B9\u51FB\u5207\u6362\uFF09", { "0": effLabel }),
                    onClick: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setWsOpen((v) => !v);
                    },
                    onKeyDown: (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        setWsOpen((v) => !v);
                      }
                    },
                    style: wsChip,
                    children: [
                      effLabel,
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 8, opacity: 0.75, marginLeft: 3 }, children: wsOpen ? "\u25B2" : "\u25BC" })
                    ]
                  }
                ),
                !following && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "span",
                  {
                    role: "button",
                    tabIndex: 0,
                    title: tr("\u6062\u590D\u8DDF\u968F\u5F53\u524D\u4F1A\u8BDD"),
                    onClick: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setFocusWs("");
                      setWsOpen(false);
                    },
                    onKeyDown: (e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation();
                        setFocusWs("");
                        setWsOpen(false);
                      }
                    },
                    style: wsClear,
                    children: "\xD7"
                  }
                ),
                wsOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: wsMenu, role: "menu", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { role: "menuitem", style: wsItem(following), onClick: () => {
                    setFocusWs("");
                    setWsOpen(false);
                  }, children: tr("\u8DDF\u968F\u4F1A\u8BDD \xB7 {0}{1}", { "0": wsBasename || "\u2014", "1": following ? " \u2713" : "" }) }),
                  wsOptions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { ...wsItem(false), cursor: "default", color: "var(--dsh-color-muted-weak, #9ca3af)" }, children: tr("\u6682\u65E0\u5176\u4ED6\u5DE5\u4F5C\u533A") }),
                  wsOptions.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { role: "menuitem", style: wsItem(effWs === o.path && !following), onClick: () => {
                    setFocusWs(o.path);
                    setWsOpen(false);
                  }, children: [
                    o.label,
                    effWs === o.path && !following ? " \u2713" : ""
                  ] }, o.path)),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { marginTop: 4, paddingTop: 4, borderTop: "1px solid var(--dsh-color-border, #e5e7eb)", fontSize: 10.5, color: "var(--dsh-color-muted-weak, #9ca3af)", padding: "3px 9px" }, children: tr("\u4EC5\u5207\u6362 ESR \u4EFB\u52A1/\u5173\u7CFB\u6765\u6E90\uFF1B\u5185\u7F6E todo \u4ECD\u5C5E\u672C\u4F1A\u8BDD") })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "span",
                {
                  style: {
                    flex: "1 1 auto",
                    minWidth: 0,
                    display: "flex",
                    gap: 6,
                    justifyContent: "flex-end",
                    flexWrap: "wrap"
                  },
                  children: [
                    planItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { ...chip, ...chipNeutral }, children: tr("\u672C\u8F6E\u8BA1\u5212 {0}", { "0": planItems.length }) }),
                    gappedTasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { ...chip, ...STATUS.gap }, children: tr("\u8FDB\u884C\u4E2D {0}", { "0": gappedTasks.length }) }),
                    readyTasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { ...chip, ...STATUS.ready }, children: tr("\u5C31\u7EEA {0}", { "0": readyTasks.length }) }),
                    stableCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { ...chip, ...STATUS.stable }, children: tr("\u5DF2\u95ED\u73AF {0}", { "0": stableCount }) }),
                    data.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { ...chip, ...chipError }, title: data.error, children: tr("API \u5931\u8D25") })
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { display: "grid", placeItems: "center", flex: "none", color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconChevron, { down: !collapsed }) })
            ]
          }
        ),
        !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ed-anim", style: { padding: "2px 12px 12px 15px", display: "flex", flexDirection: "column", gap: 8 }, children: [
          data.error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, color: "#dc2626", lineHeight: 1.4 }, role: "alert", children: [
            "\u26A0 ",
            data.error
          ] }),
          data.denied && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11.5, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))", lineHeight: 1.5 }, children: tr("ESR \u5DE5\u4F5C\u533A\u6570\u636E\u4E0D\u53EF\u8FBE\uFF08loopback-only \u5B88\u536B\uFF09\u2014 \u672C\u8F6E\u8BA1\u5212\u7167\u5E38\u5C55\u793A\uFF1B\u5B8C\u6574\u4EFB\u52A1\u4E0E\u5173\u7CFB\u89C1 \u8BBE\u7F6E \u2192 Engram \u8BB0\u5FC6\u3002") }),
          toolStats && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: statsRow, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
              tr("\u8FD1 {0} \u5929 \xB7 todo ", { "0": toolStats.days }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: toolStats.tools.todo_write ?? 0 }),
              " \xB7 ",
              "ESR ",
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: esrToolSum(toolStats) }),
              " \xB7 ",
              tr("\u8BB0\u5FC6 "),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: memToolSum(toolStats) }),
              " \xB7 ",
              tr("\u8C03\u7528 {0}", { "0": toolStats.events })
            ] }),
            esrToolSum(toolStats) === 0 && toolStats.tools.todo_write > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 10.5, color: "var(--dsw-alias-label-dimmed, var(--dsh-color-muted-weak, #9ca3af))" }, children: tr("\u2014 ESR \u4E3A\u96F6\uFF0Ctodo \u53EF\u7528\u300C\u6C89\u6DC0\u5230 ESR\u300D\u8F6C\u8349\u7A3F") })
          ] }),
          planItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: planBox, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 12, fontWeight: 600, color: "var(--dsw-alias-label-secondary, var(--dsh-color-muted-strong, #4b5563))" }, children: tr("\u672C\u8F6E\u8BA1\u5212") }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: badgeTodo, children: tr("\u539F\u751F todo \xB7 \u4F1A\u8BDD\u5185") })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: 10.5, color: "var(--dsw-alias-label-dimmed, var(--dsh-color-muted-weak, #9ca3af))" }, children: [
                planItems.filter((p) => p.status === "completed").length,
                "/",
                planItems.length,
                " ",
                tr(" \u5B8C\u6210 \xB7 \u8DDF\u968F\u4F1A\u8BDD\u81EA\u52A8\u66F4\u65B0")
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { style: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 3 }, children: planItems.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { style: { display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12.5, lineHeight: "20px", color: item.status === "completed" ? "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))" : "var(--dsw-alias-label-secondary, var(--dsh-color-muted-strong, #4b5563))" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { marginTop: 3 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanGlyph, { status: item.status }) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { textDecoration: item.status === "completed" ? "line-through" : "none", overflowWrap: "anywhere" }, children: item.content })
            ] }, `${item.content}-${i}`)) }),
            (toPromote.length > 0 || promoted.size > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6, alignItems: "center", marginTop: 1 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "ed-btn", style: { ...btn, ...btnSolid, padding: "3px 9px", fontSize: 11.5 }, disabled: promoteBusy || toPromote.length === 0, onClick: () => void promoteAll(), title: tr("\u628A\u672C\u8F6E\u5F85\u529E\u8F6C\u6210 ESR \u4EFB\u52A1\u8349\u7A3F\uFF08\u8DE8\u4F1A\u8BDD\u4FDD\u7559\uFF09"), children: promoteBusy ? "\u2026" : promoted.size > 0 ? toPromote.length > 0 ? tr("\u5DF2\u6C89\u6DC0 {0} \u9879 \xB7 \u518D\u6C89\u6DC0 {1} \u9879", { "0": promoted.size, "1": toPromote.length }) : tr("\u5DF2\u6C89\u6DC0 {0} \u9879", { "0": promoted.size }) : tr("\u6C89\u6DC0\u5230 ESR\uFF08{0} \u9879\uFF09", { "0": toPromote.length }) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 10.5, color: "var(--dsw-alias-label-dimmed, var(--dsh-color-muted-weak, #9ca3af))" }, children: tr("\u8F6C\u8349\u7A3F \xB7 \u8DE8\u4F1A\u8BDD\u95ED\u73AF") })
            ] }),
            promoteNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 11, color: "#dc2626", lineHeight: 1.4 }, role: "alert", children: [
              "\u26A0 ",
              promoteNote
            ] }),
            activeTasks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6, alignItems: "flex-start", fontSize: 11.5, lineHeight: 1.5, color: "var(--dsw-alias-label-dimmed, var(--dsh-color-muted, #6b7280))", paddingTop: 2 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": true, style: { color: badgeEsr.color }, children: "\u21B3" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                tr("\u672C\u8F6E\u8BA1\u5212\u662F"),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: tr("\u4F1A\u8BDD\u5185") }),
                tr("\u539F\u751F todo\uFF0C\u968F\u4F1A\u8BDD\u7ED3\u675F\uFF1B\u591A\u6B65/\u9700\u957F\u671F\u4FDD\u7559\u7684\u5DE5\u4F5C\u5EFA\u8BAE"),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: tr("\u7528 esr_task \u5EFA ESR \u4EFB\u52A1") }),
                tr("\uFF08\u8DE8\u4F1A\u8BDD\u95ED\u73AF\uFF0C\u5E26\u8BC1\u636E\u95E8\uFF09\u6C89\u6DC0\u4E0B\u6765\u3002")
              ] })
            ] })
          ] }),
          !data.denied && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 12, fontWeight: 600, color: "var(--dsw-alias-label-secondary, var(--dsh-color-muted-strong, #4b5563))" }, children: tr("\u5DE5\u4F5C\u533A ESR \u4EFB\u52A1 \xB7 {0} \u8FDB\u884C\u4E2D", { "0": activeTasks.length }) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: badgeEsr, children: tr("ESR \xB7 \u8DE8\u4F1A\u8BDD\u95ED\u73AF") }),
                planItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 10.5, color: "var(--dsw-alias-label-dimmed, var(--dsh-color-muted-weak, #9ca3af))" }, children: tr("\u8BA1\u5212 {0} \u6761 todo", { "0": planItems.length }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { flex: "1 1 auto" } }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "button",
                {
                  type: "button",
                  className: "ed-btn",
                  style: { ...btn },
                  onClick: () => {
                    setCreating((v) => !v);
                    setClosingFor(null);
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconPlus, {}),
                    " ",
                    tr(" \u65B0\u5EFA")
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "ed-btn", style: { ...btn }, onClick: refreshNow, disabled: data.loading, title: tr("\u5237\u65B0"), children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconRefresh, {}),
                " ",
                data.loading ? "\u2026" : tr("\u5237\u65B0")
              ] })
            ] }),
            creating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { border: "1px dashed var(--dsw-alias-border-l3, #c7d2fe)", borderRadius: 10, padding: 8, display: "flex", flexDirection: "column", gap: 6, background: "var(--dsw-alias-bg-multi-select, transparent)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  autoFocus: true,
                  style: input,
                  placeholder: tr("\u4EFB\u52A1\u540D\u2026"),
                  value: newName,
                  onChange: (e) => setNewName(e.target.value),
                  onKeyDown: (e) => {
                    if (e.key === "Enter") void submitCreate();
                    if (e.key === "Escape") setCreating(false);
                  }
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  style: { ...input, fontSize: 12 },
                  placeholder: tr("\u8981\u4EA7\u51FA / \u6EE1\u8DB3\u4EC0\u4E48\uFF08\u53EF\u9009\uFF09"),
                  value: newDesc,
                  onChange: (e) => setNewDesc(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "ed-btn", style: { ...btn, ...btnSolid }, disabled: actionBusy || !newName.trim(), onClick: () => void submitCreate(), children: actionBusy ? "\u2026" : tr("\u521B\u5EFA") }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "ed-btn", style: btn, onClick: () => setCreating(false), children: tr("\u53D6\u6D88") })
              ] })
            ] }),
            activeTasks.length === 0 && data.tasks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))", padding: "2px 0" }, children: tr("\u6682\u65E0\u6D3B\u52A8\u4EFB\u52A1 \u2014 \u70B9\u300C\u65B0\u5EFA\u300D\u6216\u5728\u5BF9\u8BDD\u4E2D\u8BA9 agent \u7528 esr_task \u5EFA\u4EFB\u52A1") }),
            data.tasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: taskGrid, children: pagedTasks.map((task) => {
              const gaps = taskGaps(task);
              const isStable = task.state === "stable";
              const statusColor = isStable ? STATUS.stable : gaps.length === 0 ? STATUS.ready : STATUS.gap;
              const label = isStable ? "STABLE" : gaps.length === 0 ? "READY" : "ACTIVE";
              const open = closingFor === task.id;
              const expanded = expandedId === task.id;
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ed-task", style: taskCard, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": true, style: { width: 3, borderRadius: 2, alignSelf: "stretch", background: statusColor.fg } }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "button",
                    {
                      type: "button",
                      className: "ed-task-row",
                      style: { flex: "1 1 auto", minWidth: 0, display: "flex", alignItems: "center", gap: 6, textAlign: "left", border: "none", background: "transparent", cursor: "pointer", padding: "1px 0", color: "var(--dsw-alias-label-primary, inherit)", fontSize: 12.5, fontWeight: 600, lineHeight: "20px", overflowWrap: "anywhere" },
                      onClick: () => setExpandedId(expanded ? null : task.id),
                      title: expanded ? tr("\u6536\u8D77\u8BE6\u60C5") : tr("\u5C55\u5F00\u8BE6\u60C5"),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 10, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))", flex: "none" }, children: expanded ? "\u25BE" : "\u25B8" }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: isStable ? "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))" : "inherit", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: task.name }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                          "span",
                          {
                            style: { flex: "none", width: 7, height: 7, borderRadius: "50%", background: statusColor.fg },
                            title: gaps.length > 0 ? tr("{0} \xB7 \u8BC1\u636E\u7F3A\u53E3: {1}", { "0": label, "1": gaps.join(", ") }) : label
                          }
                        )
                      ]
                    }
                  ) }),
                  expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                    task.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12, lineHeight: 1.5, color: "var(--dsw-alias-label-secondary, var(--dsh-color-muted-strong, #4b5563))", overflowWrap: "anywhere" }, children: task.description }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 5, alignItems: "center", flexWrap: "wrap" }, children: [
                      gaps.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { ...chip, ...chipGap }, title: tr("\u8BC1\u636E\u7F3A\u53E3"), children: [
                        g,
                        " \u2717"
                      ] }, g)),
                      task.memoryRefs.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { ...chip, ...chipRef }, title: `memory_ref ${r}`, children: [
                        "#",
                        r.slice(0, 8)
                      ] }, r)),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: 10.5, color: "var(--dsw-alias-label-dimmed, var(--dsh-color-muted-weak, #9ca3af))" }, children: [
                        shortIdS(task.id),
                        " \xB7 ",
                        fmtD(task.createdAt)
                      ] })
                    ] }),
                    !isStable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "ed-btn",
                        style: { ...btn, padding: "3px 8px", fontSize: 11.5 },
                        onClick: () => {
                          setClosingFor(open ? null : task.id);
                          if (!open) setExpandedId(task.id);
                          else if (expandedId === task.id) setExpandedId(null);
                          setCreating(false);
                        },
                        children: open ? tr("\u6536\u8D77") : tr("\u8865\u9F50\u8BC1\u636E")
                      }
                    ) })
                  ] }),
                  open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { border: "1px dashed var(--dsw-alias-border-l2, #e5e7eb)", borderRadius: 8, padding: 7, display: "flex", flexDirection: "column", gap: 5, marginTop: 2 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 10.5, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))" }, children: tr("\u63D0\u4F9B\u4E09\u9879\u8BC1\u636E\u540E\u8F6C STABLE\uFF08artifact \xB7 evaluation \xB7 memory_ref\uFF09") }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 5, flexWrap: "wrap" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { style: { ...input, width: "auto", flex: "1 1 130px" }, placeholder: tr("artifact \u8DEF\u5F84/URL"), value: closeArtifact, onChange: (e) => setCloseArtifact(e.target.value) }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { style: { ...input, width: "auto", flex: "1 1 130px" }, placeholder: tr("evaluation \u8BC1\u636E"), value: closeEval, onChange: (e) => setCloseEval(e.target.value) }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { style: { ...input, width: "auto", flex: "1 1 130px" }, placeholder: tr("memory_refs \u9017\u53F7\u5206\u9694"), value: closeRefs, onChange: (e) => setCloseRefs(e.target.value) }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "ed-btn", style: { ...btn, ...btnSolid }, disabled: actionBusy, onClick: () => void submitClose(task), children: actionBusy ? "\u2026" : tr("\u63D0\u4EA4\u5173\u95ED") })
                    ] })
                  ] })
                ] })
              ] }, task.id);
            }) }),
            data.tasks.length > TASK_PAGE_SIZE && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end", fontSize: 11.5, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tr("\u5171 {0} \xB7 {1}/{2}", { "0": data.tasks.length, "1": taskPage + 1, "2": totalPages }) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "ed-btn", style: { ...btn, padding: "2px 8px", fontSize: 11.5 }, disabled: taskPage === 0, onClick: () => setTaskPage((v) => Math.max(0, v - 1)), children: tr("\u2039 \u4E0A\u4E00\u9875") }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "ed-btn", style: { ...btn, padding: "2px 8px", fontSize: 11.5 }, disabled: taskPage >= totalPages - 1, onClick: () => setTaskPage((v) => Math.min(totalPages - 1, v + 1)), children: tr("\u4E0B\u4E00\u9875 \u203A") })
            ] })
          ] })
        ] })
      ]
    }
  );
}
var taskGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, 220px)",
  gap: "6px 8px",
  alignItems: "start"
};
var chip = {
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  borderRadius: 999,
  padding: "1px 8px",
  fontSize: 11,
  lineHeight: "18px",
  fontWeight: 600,
  whiteSpace: "nowrap"
};
var chipNeutral = {
  background: "var(--dsw-alias-bg-layer-2, var(--dsh-color-hover-bg, #f3f4f6))",
  color: "var(--dsw-alias-label-secondary, var(--dsh-color-muted-strong, #4b5563))"
};
var wsChip = {
  display: "inline-flex",
  alignItems: "center",
  gap: 2,
  fontSize: 11,
  lineHeight: "18px",
  fontWeight: 600,
  cursor: "pointer",
  padding: "1px 7px",
  borderRadius: 999,
  color: "var(--dsw-alias-label-secondary, var(--dsh-color-muted-strong, #4b5563))",
  background: "var(--dsw-alias-bg-layer-2, var(--dsh-color-hover-bg, #f3f4f6))",
  border: "1px solid var(--dsh-color-border, #e5e7eb)",
  maxWidth: 150,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap"
};
var wsClear = {
  cursor: "pointer",
  marginLeft: 2,
  padding: "0 4px",
  fontSize: 12,
  lineHeight: "16px",
  color: "var(--dsh-color-muted, #6b7280)",
  borderRadius: 6,
  userSelect: "none"
};
var wsMenu = {
  position: "absolute",
  top: "calc(100% + 6px)",
  left: 0,
  zIndex: 60,
  minWidth: 190,
  maxHeight: 260,
  overflowY: "auto",
  background: "var(--dsw-specific-tip, var(--dsh-color-surface, #ffffff))",
  border: "1px solid var(--dsh-color-border, #d1d5db)",
  borderRadius: 10,
  boxShadow: "0 8px 24px rgba(15,23,42,.14)",
  padding: 4
};
var wsItem = (active) => ({
  fontSize: 12,
  padding: "5px 9px",
  borderRadius: 7,
  cursor: "pointer",
  color: active ? "var(--dsh-color-primary, #2563eb)" : "var(--dsh-color-muted-strong, #374151)",
  background: active ? "rgba(37,99,235,.08)" : "transparent",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis"
});
var chipError = {
  background: "rgba(220,38,38,.10)",
  color: "#dc2626"
};
var chipGap = {
  background: "var(--dsw-alias-state-warn-secondary, rgba(245,158,11,.14))",
  color: "var(--dsw-alias-state-warn-label, #b45309)",
  fontWeight: 500
};
var chipRef = {
  background: "var(--dsw-alias-bg-layer-2, var(--dsh-color-hover-bg, #f3f4f6))",
  color: "var(--dsw-alias-label-primary-bluish, #4338ca)",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
  fontWeight: 500
};
var taskCard = {
  display: "flex",
  gap: 8,
  border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
  borderRadius: 10,
  padding: "6px 9px",
  minHeight: 34,
  background: "var(--dsw-alias-bg-layer-1, transparent)"
};
var statsRow = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  flexWrap: "wrap",
  fontSize: 11,
  lineHeight: 1.5,
  color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))",
  paddingBottom: 6,
  borderBottom: "1px dashed var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))"
};
var planBox = {
  border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
  borderRadius: 10,
  padding: "7px 10px",
  background: "var(--dsw-alias-bg-layer-1, transparent)",
  display: "flex",
  flexDirection: "column",
  gap: 5
};
var srcBadge = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  fontSize: 10,
  fontWeight: 700,
  lineHeight: "16px",
  padding: "0 7px",
  borderRadius: 999,
  whiteSpace: "nowrap"
};
var badgeTodo = {
  ...srcBadge,
  color: "var(--dsw-alias-label-amber, #b45309)",
  background: "var(--dsw-alias-bg-amber, rgba(217,119,6,.12))"
};
var badgeEsr = {
  ...srcBadge,
  color: "var(--dsw-alias-label-primary-bluish, #4338ca)",
  background: "var(--dsw-alias-bg-bluish, rgba(99,102,241,.14))"
};
var btn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  border: "1px solid var(--dsw-alias-border-l2, var(--dsh-color-border, #d1d5db))",
  borderRadius: 8,
  padding: "3px 9px",
  fontSize: 11.5,
  fontWeight: 600,
  cursor: "pointer",
  color: "var(--dsw-alias-label-secondary, var(--dsh-color-muted-strong, #4b5563))",
  background: "transparent"
};
var btnSolid = {
  color: "#fff",
  borderColor: "transparent",
  background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)"
};
var input = {
  border: "1px solid var(--dsw-alias-border-l2, var(--dsh-color-border, #d1d5db))",
  borderRadius: 8,
  padding: "4px 8px",
  fontSize: 12,
  background: "var(--dsw-alias-bg-base, var(--dsh-color-surface, #fff))",
  color: "inherit",
  outline: "none",
  minWidth: 0
};

// client/src/EngramSection.tsx
var import_react8 = require("react");

// client/src/EngramGraph.tsx
var import_react3 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
var W = 640;
var H = 420;
var REL_LABEL = {
  depends_on: tr("\u4F9D\u8D56"),
  implements: tr("\u5B9E\u73B0"),
  refines: tr("\u7EC6\u5316"),
  contradicts: tr("\u77DB\u76FE"),
  tracks: tr("\u8FFD\u8E2A"),
  relates_to: tr("\u5173\u8054")
};
var relLabel = (rel) => tr(REL_LABEL[rel] ?? rel);
var REL_COLOR = {
  depends_on: "#f59e0b",
  implements: "#10b981",
  refines: "#38bdf8",
  contradicts: "#ef4444",
  tracks: "#8b5cf6",
  relates_to: "#64748b"
};
var REL_DEFAULT = "#94a3b8";
var KIND_COLOR = {
  package: "#6366f1",
  service: "#0ea5e9",
  repo: "#10b981",
  doc: "#f59e0b",
  person: "#ec4899",
  bug: "#ef4444",
  module: "#14b8a6",
  concept: "#8b5cf6"
};
var NODE_DEFAULT = "#6366f1";
var TASK_COLOR = "#0f766e";
function relColor(relation) {
  return REL_COLOR[relation] ?? REL_DEFAULT;
}
function truncate(s4, n) {
  return s4.length > n ? `${s4.slice(0, n - 1)}\u2026` : s4;
}
function simulate(pos, edges) {
  const arr = [...pos.values()];
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      const a = arr[i];
      const b = arr[j];
      let dx = a.x - b.x;
      let dy = a.y - b.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        dx = Math.random() - 0.5;
        dy = Math.random() - 0.5;
        d2 = dx * dx + dy * dy;
      }
      const d = Math.sqrt(d2) || 1;
      const f = 9e3 / (d2 + 1);
      const fx = dx / d * f;
      const fy = dy / d * f;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    }
  }
  for (const [s4, t] of edges) {
    const a = pos.get(s4);
    const b = pos.get(t);
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const f = (d - 100) * 0.045;
    const fx = dx / d * f;
    const fy = dy / d * f;
    a.vx += fx;
    a.vy += fy;
    b.vx -= fx;
    b.vy -= fy;
  }
  let maxSpeed = 0;
  for (const p of arr) {
    if (p.fx !== null && p.fy !== null) {
      p.x = p.fx;
      p.y = p.fy;
      p.vx = 0;
      p.vy = 0;
      continue;
    }
    p.vx += (W / 2 - p.x) * 4e-3;
    p.vy += (H / 2 - p.y) * 4e-3;
    p.vx *= 0.85;
    p.vy *= 0.85;
    if (p.vx > 2.5) p.vx = 2.5;
    else if (p.vx < -2.5) p.vx = -2.5;
    if (p.vy > 2.5) p.vy = 2.5;
    else if (p.vy < -2.5) p.vy = -2.5;
    p.x += p.vx;
    p.y += p.vy;
    p.x = Math.max(15, Math.min(W - 15, p.x));
    p.y = Math.max(15, Math.min(H - 15, p.y));
    maxSpeed = Math.max(maxSpeed, Math.abs(p.vx), Math.abs(p.vy));
  }
  return maxSpeed;
}
function EngramGraph({ workspace, entities, tasks, links, nameOf }) {
  const uid = (0, import_react3.useMemo)(() => `eg${Date.now().toString(36)}${Math.floor(Math.random() * 1e5).toString(36)}`, []);
  const svgRef = (0, import_react3.useRef)(null);
  const graph = (0, import_react3.useMemo)(() => {
    const keep = (ws) => workspace === "" || ws === workspace;
    const entitiesF = entities.filter((e) => keep(e.workspace));
    const tasksF = tasks.filter((t) => keep(t.workspace));
    const linksF = links.filter((l) => keep(l.workspace));
    const nodesRaw = [
      ...entitiesF.map((e) => ({
        id: e.id,
        name: e.name,
        kind: e.kind ?? "entity",
        description: e.description,
        kindType: "entity",
        state: "",
        degree: 0
      })),
      ...tasksF.map((t) => ({
        id: t.id,
        name: t.name,
        kind: t.state,
        description: t.description,
        kindType: "task",
        state: t.state,
        degree: 0
      }))
    ];
    const byId2 = new Map(nodesRaw.map((n) => [n.id, n]));
    const edges = [];
    const keptLinks = [];
    let dangling = 0;
    for (const l of linksF) {
      if (byId2.has(l.source) && byId2.has(l.target)) {
        edges.push([l.source, l.target]);
        keptLinks.push(l);
      } else {
        dangling++;
      }
    }
    for (const [s4, t] of edges) {
      byId2.get(s4).degree++;
      byId2.get(t).degree++;
    }
    const nodes = [...byId2.values()].sort((a, b) => b.degree - a.degree);
    return { nodes, edges, keptLinks, dangling };
  }, [workspace, entities, tasks, links]);
  const posRef = (0, import_react3.useRef)(/* @__PURE__ */ new Map());
  const [, setTick] = (0, import_react3.useState)(0);
  const dragging = (0, import_react3.useRef)(null);
  const [hover, setHover] = (0, import_react3.useState)(null);
  const [selected, setSelected] = (0, import_react3.useState)(null);
  const [hoverEdge, setHoverEdge] = (0, import_react3.useState)(null);
  const [simRound, setSimRound] = (0, import_react3.useState)(0);
  const [view, setView] = (0, import_react3.useState)({ x: 0, y: 0, k: 1 });
  const pan = (0, import_react3.useRef)(null);
  const graphKey = (0, import_react3.useMemo)(
    () => graph.nodes.map((n) => n.id).join(",") + "|" + graph.edges.map(([s4, t]) => `${s4}>${t}`).join(","),
    [graph]
  );
  (0, import_react3.useEffect)(() => {
    const pos = /* @__PURE__ */ new Map();
    const n = graph.nodes.length;
    graph.nodes.forEach((node, i) => {
      const ang = n > 1 ? i / n * Math.PI * 2 : 0;
      const ring = 190 - i / Math.max(1, n) * 120;
      pos.set(node.id, {
        x: W / 2 + Math.cos(ang) * ring,
        y: H / 2 + Math.sin(ang) * ring * 0.8,
        vx: 0,
        vy: 0,
        fx: null,
        fy: null
      });
    });
    posRef.current = pos;
    setSelected(null);
    setHover(null);
    setView({ x: 0, y: 0, k: 1 });
  }, [graphKey]);
  (0, import_react3.useEffect)(() => {
    let raf = 0;
    let alive = true;
    const loop = () => {
      if (!alive) return;
      simulate(posRef.current, graph.edges);
      setTick((t) => t + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [graphKey, simRound]);
  (0, import_react3.useEffect)(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e) => {
      e.preventDefault();
      setView((v) => {
        const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
        return { ...v, k: Math.max(0.35, Math.min(3, v.k * factor)) };
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, []);
  const toGraph = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const sx = (clientX - rect.left) / Math.max(1, rect.width) * W;
    const sy = (clientY - rect.top) / Math.max(1, rect.height) * H;
    return { x: (sx - view.x) / view.k, y: (sy - view.y) / view.k };
  };
  const onPointerDown = (e) => {
    const nodeEl = e.target.closest?.("[data-node-id]");
    if (nodeEl) {
      const id = nodeEl.getAttribute("data-node-id");
      dragging.current = { id };
      const g = toGraph(e.clientX, e.clientY);
      const p = posRef.current.get(id);
      if (p) {
        p.fx = g.x;
        p.fy = g.y;
      }
      setSelected(id);
      e.target.setPointerCapture?.(e.pointerId);
      e.stopPropagation();
      return;
    }
    pan.current = { sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
  };
  const onPointerMove = (e) => {
    if (dragging.current) {
      const g = toGraph(e.clientX, e.clientY);
      const p = posRef.current.get(dragging.current.id);
      if (p) {
        p.fx = g.x;
        p.fy = g.y;
      }
      return;
    }
    if (pan.current) {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const dx = (e.clientX - pan.current.sx) / Math.max(1, rect.width) * W;
      const dy = (e.clientY - pan.current.sy) / Math.max(1, rect.height) * H;
      setView({ x: pan.current.vx + dx, y: pan.current.vy + dy, k: view.k });
    }
  };
  const endPointer = () => {
    if (dragging.current) {
      const p = posRef.current.get(dragging.current.id);
      if (p) {
        p.fx = null;
        p.fy = null;
      }
      dragging.current = null;
    }
    pan.current = null;
  };
  const reLayout = () => {
    setSimRound((r) => r + 1);
    for (const p of posRef.current.values()) {
      p.x = W / 2 + (Math.random() - 0.5) * 320;
      p.y = H / 2 + (Math.random() - 0.5) * 220;
      p.vx = (Math.random() - 0.5) * 2;
      p.vy = (Math.random() - 0.5) * 2;
    }
  };
  const byId = (0, import_react3.useMemo)(() => new Map(graph.nodes.map((n) => [n.id, n])), [graph.nodes]);
  const neighbors = (0, import_react3.useMemo)(() => {
    const m = /* @__PURE__ */ new Map();
    for (const [s4, t] of graph.edges) {
      if (!m.has(s4)) m.set(s4, /* @__PURE__ */ new Set());
      if (!m.has(t)) m.set(t, /* @__PURE__ */ new Set());
      m.get(s4).add(t);
      m.get(t).add(s4);
    }
    return m;
  }, [graph.edges]);
  const focusSet = (0, import_react3.useMemo)(() => {
    if (hover !== null) {
      const s4 = /* @__PURE__ */ new Set([hover]);
      (neighbors.get(hover) ?? /* @__PURE__ */ new Set()).forEach((x) => s4.add(x));
      return s4;
    }
    if (selected !== null) {
      const s4 = /* @__PURE__ */ new Set([selected]);
      (neighbors.get(selected) ?? /* @__PURE__ */ new Set()).forEach((x) => s4.add(x));
      return s4;
    }
    return null;
  }, [hover, selected, neighbors]);
  const selNode = selected ? byId.get(selected) : null;
  const selEdges = (0, import_react3.useMemo)(
    () => selected ? graph.keptLinks.filter((l) => l.source === selected || l.target === selected) : [],
    [selected, graph.keptLinks]
  );
  const incidentKinds = /* @__PURE__ */ new Set();
  for (const rel of graph.keptLinks) incidentKinds.add(rel.relation);
  const zoom = (factor) => setView((v) => ({ ...v, k: Math.max(0.35, Math.min(3, v.k * factor)) }));
  if (graph.nodes.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: "var(--dsh-color-muted, #6b7280)", padding: "8px 0" }, children: tr("\u6682\u65E0\u8282\u70B9/\u5173\u7CFB\u53EF\u7ED8\u5236 \u2014 \u6A21\u578B\u7528 esr_node / esr_link \u767B\u8BB0\u9886\u57DF\u5BF9\u8C61\u5E76\u4E92\u8FDE\u540E\uFF0C\u8FD9\u91CC\u4F1A\u51FA\u73B0\u529B\u5BFC\u5411\u5173\u7CFB\u56FE\u3002") });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { ...s.chip }, children: [
        graph.nodes.length,
        " ",
        tr(" \u8282\u70B9")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { ...s.chip }, children: [
        graph.keptLinks.length,
        " ",
        tr(" \u5173\u7CFB")
      ] }),
      graph.dangling > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { ...s.chipWarn }, children: [
        graph.dangling,
        " ",
        tr(" \u60AC\u7A7A\u94FE\u63A5\uFF08\u7AEF\u70B9\u7F3A\u5931\uFF0C\u672A\u7ED8\u5236\uFF09")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { flex: "1 1 auto" } }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: s.hint, children: tr("\u62D6\u62FD\u8282\u70B9 \xB7 \u6EDA\u8F6E\u7F29\u653E \xB7 \u7A7A\u767D\u5904\u62D6\u62FD\u53EF\u5E73\u79FB") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", style: s.btn, onClick: () => zoom(1.2), children: "\uFF0B" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", style: s.btn, onClick: () => zoom(1 / 1.2), children: "\uFF0D" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", style: s.btn, onClick: reLayout, children: tr("\u91CD\u7EC4") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { position: "relative", border: "1px solid var(--dsh-color-border, #e5e7eb)", borderRadius: 12, overflow: "hidden", background: "var(--dsh-color-surface, #fff)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "svg",
        {
          ref: svgRef,
          viewBox: `0 0 ${W} ${H}`,
          style: { display: "block", width: "100%", height: 380, cursor: pan.current ? "grabbing" : "grab", touchAction: "none" },
          onPointerDown,
          onPointerMove,
          onPointerUp: endPointer,
          onPointerLeave: endPointer,
          onDoubleClick: reLayout,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("marker", { id: `${uid}-arrow`, viewBox: "0 0 8 8", refX: "7", refY: "4", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M0 0 L8 4 L0 8 z", fill: REL_DEFAULT }) }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: 0, y: 0, width: W, height: H, fill: "transparent" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { transform: `translate(${view.x},${view.y}) scale(${view.k})`, children: [
              graph.keptLinks.map((l) => {
                const a = posRef.current.get(l.source);
                const b = posRef.current.get(l.target);
                if (!a || !b) return null;
                const activeEdge = hoverEdge === l.id || selected !== null && (l.source === selected || l.target === selected) || hover !== null && (l.source === hover || l.target === hover);
                const faded = focusSet !== null && !activeEdge && !(focusSet.has(l.source) && focusSet.has(l.target));
                const color = relColor(l.relation);
                return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { "data-edge-id": l.id, onPointerEnter: () => setHoverEdge(l.id), onPointerLeave: () => setHoverEdge(null), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "line",
                    {
                      x1: a.x,
                      y1: a.y,
                      x2: b.x,
                      y2: b.y,
                      stroke: color,
                      strokeWidth: activeEdge ? 2.2 : 1.1,
                      strokeOpacity: faded ? 0.12 : activeEdge ? 0.95 : 0.55,
                      markerEnd: `url(#${uid}-arrow)`
                    }
                  ),
                  (activeEdge || hoverEdge === l.id) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 5, fontSize: 9.5, fill: color, textAnchor: "middle", style: { pointerEvents: "none" }, children: relLabel(l.relation) })
                ] }, l.id);
              }),
              graph.nodes.map((node) => {
                const p = posRef.current.get(node.id);
                if (!p) return null;
                const isHover = hover === node.id;
                const isSel = selected === node.id;
                const faded = focusSet !== null && !focusSet.has(node.id);
                const color = node.kindType === "task" ? TASK_COLOR : KIND_COLOR[node.kind] ?? NODE_DEFAULT;
                return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "g",
                  {
                    "data-node-id": node.id,
                    transform: `translate(${p.x},${p.y})`,
                    opacity: faded ? 0.18 : 1,
                    onPointerEnter: () => setHover(node.id),
                    onPointerLeave: () => setHover(null),
                    style: { cursor: "grab" },
                    children: [
                      node.kindType === "entity" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { r: 10, fill: color, fillOpacity: isSel ? 1 : 0.9, stroke: isSel || isHover ? "#0f172a" : color, strokeWidth: isSel ? 2.5 : 1 }),
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { r: 10, fill: "none", stroke: color, strokeOpacity: 0.25, strokeWidth: 5 })
                      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: -11, y: -9, width: 22, height: 18, rx: 6, fill: color, stroke: isSel ? "#0f172a" : "transparent", strokeWidth: isSel ? 2.2 : 0 }),
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M-5.5 -1.5 l3.4 3.4 l6.5 -6.5", stroke: "#fff", strokeWidth: 1.8, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { y: 18, textAnchor: "middle", fontSize: 10, fill: "var(--dsh-color-muted-strong, #334155)", style: { pointerEvents: "none", fontWeight: isHover || isSel ? 700 : 500 }, children: truncate(nameOf(node.id), 12) })
                    ]
                  },
                  node.id
                );
              })
            ] })
          ]
        }
      ),
      selNode && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: s.infoPanel, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { ...s.badge, background: selNode.kindType === "task" ? TASK_COLOR : KIND_COLOR[selNode.kind] ?? NODE_DEFAULT }, children: selNode.kindType === "task" ? selNode.state : selNode.kind }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontWeight: 700, fontSize: 13, flex: 1, overflowWrap: "anywhere" }, children: selNode.name }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", style: s.closeBtn, onClick: () => setSelected(null), "aria-label": tr("\u5173\u95ED"), children: "\u2715" })
        ] }),
        selNode.description && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12, color: "var(--dsh-color-muted, #6b7280)", marginTop: 4 }, children: selNode.description }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { ...s.mono, marginTop: 4, fontSize: 11 }, children: selNode.id }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 11.5, color: "var(--dsh-color-muted-weak, #9ca3af)", marginTop: 2 }, children: [
          selNode.degree,
          " ",
          tr(" \u6761\u5173\u8054 \xB7 {0} \u6761\u5173\u7CFB", { "0": selEdges.length })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }, children: [
          selEdges.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11.5, color: "var(--dsh-color-muted-weak, #9ca3af)" }, children: tr("\u6682\u65E0\u5173\u7CFB") }),
          selEdges.slice(0, 8).map((l) => {
            const out = l.source === selNode.id;
            const other = out ? l.target : l.source;
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 5, fontSize: 11.5 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { ...s.relChip, color: relColor(l.relation), borderColor: relColor(l.relation) }, children: relLabel(l.relation) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--dsh-color-muted, #6b7280)" }, children: out ? "\u2192" : "\u2190" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 150 }, children: nameOf(other) })
            ] }, l.id);
          }),
          selEdges.length > 8 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 11, color: "var(--dsh-color-muted-weak, #9ca3af)" }, children: [
            "+",
            selEdges.length - 8,
            " ",
            tr(" \u6761\u66F4\u591A\u2026")
          ] })
        ] })
      ] })
    ] }),
    incidentKinds.size > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, alignItems: "center" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 11.5, color: "var(--dsh-color-muted-weak, #9ca3af)" }, children: tr("\u56FE\u4F8B\uFF1A") }),
      [...incidentKinds].sort().map((rel) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { ...s.relChip, color: relColor(rel), borderColor: relColor(rel) }, children: relLabel(rel) }, rel)),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { marginLeft: 10, display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { r: 5, fill: TASK_COLOR }),
        " ",
        tr(" \u4EFB\u52A1")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { r: 5, fill: NODE_DEFAULT }),
        " ",
        tr(" \u5B9E\u4F53")
      ] })
    ] })
  ] });
}
var s = {
  chip: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    padding: "2px 9px",
    fontSize: 11.5,
    fontWeight: 600,
    background: "rgba(99,102,241,.10)",
    color: "var(--dsh-color-primary, #4338ca)"
  },
  chipWarn: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    padding: "2px 9px",
    fontSize: 11.5,
    fontWeight: 600,
    background: "#fef3c7",
    color: "#b45309"
  },
  hint: { fontSize: 11.5, color: "var(--dsh-color-muted-weak, #9ca3af)" },
  btn: {
    border: "1px solid var(--dsh-color-border, #d1d5db)",
    borderRadius: 8,
    padding: "3px 9px",
    fontSize: 12,
    cursor: "pointer",
    background: "var(--dsh-color-surface, #fff)"
  },
  closeBtn: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "var(--dsh-color-muted, #6b7280)",
    fontSize: 12,
    padding: 0
  },
  badge: {
    borderRadius: 6,
    padding: "1px 7px",
    fontSize: 10.5,
    fontWeight: 700,
    color: "#fff",
    letterSpacing: "0.02em"
  },
  mono: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: "var(--dsh-color-muted, #6b7280)" },
  relChip: {
    display: "inline-flex",
    alignItems: "center",
    border: "1px dashed",
    borderRadius: 999,
    padding: "1px 7px",
    fontSize: 10.5,
    fontWeight: 600,
    background: "transparent"
  },
  infoPanel: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 250,
    maxHeight: 300,
    overflow: "auto",
    borderRadius: 12,
    padding: 10,
    background: "var(--dsh-color-surface, #ffffff)",
    border: "1px solid var(--dsh-color-border, #e5e7eb)",
    boxShadow: "0 4px 16px rgba(15,23,42,.12)"
  }
};

// client/src/EngramPreview.tsx
var import_react4 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
function lineColor(line, dark) {
  if (line.startsWith("[ENGRAM]") || line.startsWith("[ESR]")) {
    return { color: dark ? "#7aa2ff" : "#3b5bdb", fontWeight: 700 };
  }
  if (line.startsWith("escalate:")) {
    return { color: "#d97706", fontWeight: 600 };
  }
  return { color: dark ? "#cbd2de" : "#374151" };
}
function EngramPreview({ api, workspace, defaultWorkspace, workspaces }) {
  const { dark, vars } = useEngramTheme();
  const [ws, setWs] = (0, import_react4.useState)(workspace || defaultWorkspace || workspaces[0] || "");
  const [data, setData] = (0, import_react4.useState)(null);
  const [loading, setLoading] = (0, import_react4.useState)(false);
  const [error, setError] = (0, import_react4.useState)(null);
  const [copied, setCopied] = (0, import_react4.useState)(null);
  (0, import_react4.useEffect)(() => {
    if (workspace !== "") setWs(workspace);
  }, [workspace]);
  const refresh = (0, import_react4.useMemo)(
    () => async () => {
      const target2 = ws || workspaces[0] || "";
      if (!target2) {
        setData(null);
        return;
      }
      setLoading(true);
      try {
        const res = await api.preview(target2);
        setData(res);
        setError(null);
      } catch (e) {
        setError(String(e instanceof Error ? e.message : e));
      } finally {
        setLoading(false);
      }
    },
    [api, ws, workspaces]
  );
  (0, import_react4.useEffect)(() => {
    void refresh();
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);
  const copy = (which) => {
    const text = data ? which === "engram" ? data.engram : data.esr : "";
    if (!text) return;
    const done = () => {
      setCopied(which);
      setTimeout(() => setCopied(null), 1200);
    };
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      done();
    }
  };
  const hb2 = {
    root: { display: "flex", flexDirection: "column", gap: 10, ...vars },
    head: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" },
    title: { fontWeight: 700, fontSize: 13 },
    sub: { fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)" },
    meta: { display: "flex", gap: 6, flexWrap: "wrap" },
    chip: {
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      fontSize: 10.5,
      fontWeight: 600,
      padding: "2px 8px",
      borderRadius: 999,
      border: "1px solid var(--dsh-color-border, #d1d5db)",
      color: "var(--dsh-color-muted-strong, #374151)",
      background: "var(--dsh-color-hover-bg, rgba(127,127,127,.08))"
    },
    panes: { display: "flex", gap: 10, flexWrap: "wrap" },
    pane: {
      flex: "1 1 340px",
      minWidth: 260,
      border: "1px solid var(--dsh-color-border, #d1d5db)",
      borderRadius: 10,
      overflow: "hidden",
      background: dark ? "rgba(10,14,22,.4)" : "rgba(15,23,42,.04)",
      display: "flex",
      flexDirection: "column"
    },
    paneHead: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "8px 12px",
      borderBottom: "1px solid var(--dsh-color-border, #d1d5db)",
      fontSize: 12,
      fontWeight: 700
    },
    badge: {
      fontSize: 10,
      fontWeight: 700,
      padding: "1px 7px",
      borderRadius: 999,
      color: "#fff"
    },
    orderChip: {
      fontSize: 10.5,
      fontWeight: 600,
      padding: "1px 7px",
      borderRadius: 999,
      border: "1px solid var(--dsh-color-border, #d1d5db)",
      color: "var(--dsh-color-muted, #6b7280)"
    },
    copyBtn: {
      marginLeft: "auto",
      fontSize: 11,
      fontWeight: 600,
      padding: "2px 9px",
      borderRadius: 7,
      cursor: "pointer",
      border: "1px solid var(--dsh-color-border, #d1d5db)",
      background: "transparent",
      color: "var(--dsh-color-muted-strong, #374151)"
    },
    pre: {
      margin: 0,
      padding: "12px 14px",
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      fontSize: 11.5,
      lineHeight: 1.65,
      color: "var(--dsh-color-text, #1f2937)",
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
      overflow: "auto",
      maxHeight: 340
    },
    empty: {
      padding: "14px 16px",
      fontSize: 12,
      color: "var(--dsh-color-muted, #6b7280)",
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      fontStyle: "italic"
    },
    paneCost: { display: "flex", gap: 5, padding: "0 12px 10px", flexWrap: "wrap" }
  };
  const target = ws || workspaces[0] || "";
  if (!target) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { ...hb2.root, color: "var(--dsh-color-muted, #6b7280)" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: tr("\u8FD8\u6CA1\u6709\u53EF\u7528\u5DE5\u4F5C\u533A \u2014 \u5148\u521B\u5EFA/\u6253\u5F00\u4E00\u4E2A\u5DE5\u4F5C\u533A\uFF0C[ENGRAM] \u6CE8\u5165\u5757\u4F1A\u6309\u5DE5\u4F5C\u533A\u72EC\u7ACB\u6E32\u67D3\u3002") }) });
  }
  const esrLines = data ? data.esr.split("\n") : [];
  const engramLines = data ? data.engram.split("\n") : [];
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: hb2.root, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: hb2.head, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.title, children: tr("\u6CE8\u5165\u9884\u89C8\uFF08[ENGRAM] \xB7 [ESR]\uFF09") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.sub, children: tr("\u6BCF\u4E2A\u4F1A\u8BDD\u5B9E\u9645\u6CE8\u5165\u7684\u63D0\u793A\u5757 \xB7 \u4F1A\u8BDD\u5185\u51BB\u7ED3\u4E00\u6B21\uFF08order 40/41\uFF0C\u524D\u7F00\u7A33\u5B9A\u590D\u7528 KV \u7F13\u5B58\uFF09") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: hb2.meta, children: [
      data && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.chip, children: tr("\u8BB0\u5FC6 {0}", { "0": data.meta.counts.memories }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.chip, children: tr("\u4EFB\u52A1 {0} active", { "0": data.meta.counts.tasks }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.chip, children: tr("\u5173\u7CFB {0}", { "0": data.meta.counts.links }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.chip, children: tr("\u8282\u70B9 {0}", { "0": data.meta.counts.nodes }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.chip, children: tr("\u5171 ~{0} tokens", { "0": data.meta.engram.tokens + data.meta.esr.tokens }) })
      ] }),
      !data && !error && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.chip, children: loading ? tr("\u8BFB\u53D6\u4E2D\u2026") : "\u2026" }),
      error && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.chip, children: error })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: hb2.panes, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: hb2.pane, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: hb2.paneHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { ...hb2.badge, background: dark ? "#3b5bdb" : "#4f46e5" }, children: "ENGRAM" }),
          tr("\u7D22\u5F15\u5757"),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.orderChip, children: "order 40" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: hb2.copyBtn, onClick: () => copy("engram"), children: copied === "engram" ? tr("\u5DF2\u590D\u5236 \u2713") : tr("\u590D\u5236") })
        ] }),
        !data && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: hb2.empty, children: loading ? tr("\u6E32\u67D3\u4E2D\u2026") : "\u2013" }),
        data && data.engram === "" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: hb2.empty, children: tr("\u8BE5\u5DE5\u4F5C\u533A\u6CA1\u6709\u53EF\u6CE8\u5165\u7684\u8BB0\u5FC6/\u4EFB\u52A1/\u5173\u7CFB ([ENGRAM] \u5757\u4E3A\u7A7A)\u3002") }),
        data && data.engram !== "" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("pre", { style: hb2.pre, children: engramLines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: lineColor(line, dark), children: line || "\xA0" }, i)) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: hb2.paneCost, children: data && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: hb2.chip, children: [
            data.meta.engram.lines,
            " ",
            tr(" \u884C")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: hb2.chip, children: [
            data.meta.engram.chars,
            " ",
            tr(" \u5B57\u7B26")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: hb2.chip, children: [
            "~",
            data.meta.engram.tokens,
            " tokens"
          ] })
        ] }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: hb2.pane, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: hb2.paneHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { ...hb2.badge, background: dark ? "#6d28d9" : "#7c3aed" }, children: "ESR" }),
          tr("\u4EFB\u52A1 \xB7 \u95ED\u73AF\u5757"),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: hb2.orderChip, children: "order 41" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { style: hb2.copyBtn, onClick: () => copy("esr"), children: copied === "esr" ? tr("\u5DF2\u590D\u5236 \u2713") : tr("\u590D\u5236") })
        ] }),
        !data && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: hb2.empty, children: loading ? tr("\u6E32\u67D3\u4E2D\u2026") : "\u2013" }),
        data && data.esr === "" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: hb2.empty, children: tr("\u8BE5\u5DE5\u4F5C\u533A\u6CA1\u6709\u4EFB\u52A1 ([ESR] \u5757\u4E3A\u7A7A)\u3002") }),
        data && data.esr !== "" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("pre", { style: hb2.pre, children: esrLines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: lineColor(line, dark), children: line || "\xA0" }, i)) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: hb2.paneCost, children: data && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: hb2.chip, children: [
            data.meta.esr.lines,
            " ",
            tr(" \u884C")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: hb2.chip, children: [
            data.meta.esr.chars,
            " ",
            tr(" \u5B57\u7B26")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: hb2.chip, children: [
            "~",
            data.meta.esr.tokens,
            " tokens"
          ] })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: hb2.sub, children: tr("\u8BF4\u660E\uFF1A\u5757\u7531\u4E0E\u7CFB\u7EDF\u63D0\u793A\u76F8\u540C\u7684\u7EAF\u51FD\u6570\u5B9E\u65F6\u6E32\u67D3\uFF08\u6BCF 20s \u5237\u65B0\uFF09\uFF1B\u300Cescalate:\u300D\u884C\u662F\u6700\u8FD1 14 \u5929 mem/esr \u8C03\u7528\u5931\u8861\u65F6\u81EA\u52A8\u9644\u52A0\u7684\u6570\u636E\u9A71\u52A8\u63D0\u9192\uFF0C\u884C\u4E3A\u6539\u5584\u540E\u81EA\u52A8\u6D88\u5931\u3002\u590D\u5236\u6309\u94AE\u53EF\u76F4\u63A5\u628A\u6CE8\u5165\u5757 \u8D34\u8FDB\u63D0\u793A\u8BCD\u5BA1\u8BA1\u3002") })
  ] });
}

// client/src/EvidenceRing.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function EvidenceRing({ artifact, evaluation, refs, size = 24, showLabel = true, title, fraction, labelText }) {
  const filled = Number(artifact) + Number(evaluation) + Number(refs);
  const complete = fraction !== void 0 ? fraction >= 1 : filled === 3;
  const partial = fraction !== void 0 ? fraction > 0 : filled > 0 && filled < 3;
  const color = complete ? "#10b981" : partial ? "#f59e0b" : "#94a3b8";
  const track = "rgba(148,163,184,.22)";
  const sw = Math.max(2.5, Math.round(size * 0.16));
  const r = (size - sw) / 2 - 0.5;
  const c = 2 * Math.PI * r;
  const gap = c * 0.05;
  const arc = (c - gap * 3) / 3;
  const cx = size / 2;
  const cy = size / 2;
  const isFraction = fraction !== void 0;
  const label = showLabel && size >= 28;
  const centerText = labelText ?? (isFraction ? `${Math.round(fraction * 100)}%` : `${filled}/3`);
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
    "span",
    {
      title: title ?? (isFraction ? tr("\u8BC1\u636E\u5B8C\u5907\u5EA6 {0}%", { "0": Math.round(fraction * 100) }) : tr("\u8BC1\u636E\u95ED\u73AF\uFF1Aartifact{0} \xB7 evaluation{1} \xB7 memory_ref{2} ({3}/3)", { "0": artifact ? "\u2713" : "\u2717", "1": evaluation ? "\u2713" : "\u2717", "2": refs ? "\u2713" : "\u2717", "3": filled })),
      style: { position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto", width: size, height: size, lineHeight: 1 },
      children: [
        isFraction ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx, cy, r, fill: "none", stroke: track, strokeWidth: sw }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "circle",
            {
              cx,
              cy,
              r,
              fill: "none",
              stroke: color,
              strokeWidth: sw,
              strokeDasharray: `${Math.max(0, Math.min(1, fraction)) * c} ${c}`,
              transform: `rotate(-90 ${cx} ${cy})`,
              strokeLinecap: "round"
            }
          )
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, "aria-hidden": "true", children: gates().map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "circle",
          {
            cx,
            cy,
            r,
            fill: "none",
            stroke: g.on ? color : track,
            strokeWidth: sw,
            strokeDasharray: `${arc} ${c - arc}`,
            transform: `rotate(${i * 120 - 90} ${cx} ${cy})`,
            strokeLinecap: "round"
          },
          g.name
        )) }),
        label && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "span",
          {
            style: {
              position: "absolute",
              color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-strong, #374151))",
              fontSize: isFraction ? Math.max(8, Math.round(size * 0.26)) : Math.max(8, Math.round(size * 0.3)),
              fontWeight: 700
            },
            children: centerText
          }
        )
      ]
    }
  );
  function gates() {
    return [
      { on: Boolean(artifact), name: "artifact" },
      { on: Boolean(evaluation), name: "evaluation" },
      { on: Boolean(refs), name: "memory_ref" }
    ];
  }
}

// client/src/EngramTelemetry.tsx
var import_react5 = require("react");
var import_jsx_runtime5 = require("react/jsx-runtime");
var MEM_TOOLS2 = ["engram_store", "engram_recall", "engram_detail", "loom_store", "loom_recall", "loom_detail"];
var ESR_TOOLS2 = ["esr_task", "esr_node", "esr_close", "esr_link", "esr_gc"];
var COLOR_MEM = "#3b5bdb";
var COLOR_ESR = "#7c3aed";
var COLOR_MUTED = "#94a3b8";
function pct(v) {
  if (v === null || v === void 0) return "\u2013";
  return `${Math.round(v * 100)}%`;
}
function tokenCount(n) {
  const sign = n > 0 ? "+" : n < 0 ? "\u2212" : "";
  const abs = Math.abs(n);
  return abs >= 1e3 ? `${sign}${(abs / 1e3).toFixed(1)}k` : `${sign}${abs}`;
}
function EngramTelemetry({ api, workspace }) {
  const { dark, vars } = useEngramTheme();
  const [stats, setStats] = (0, import_react5.useState)(null);
  const [loading, setLoading] = (0, import_react5.useState)(false);
  const [error, setError] = (0, import_react5.useState)(null);
  const refresh = (0, import_react5.useMemo)(
    () => async () => {
      setLoading(true);
      try {
        const res = await api.stats(workspace || void 0);
        setStats(res);
        setError(null);
      } catch (e) {
        setError(String(e instanceof Error ? e.message : e));
      } finally {
        setLoading(false);
      }
    },
    [api, workspace]
  );
  (0, import_react5.useEffect)(() => {
    void refresh();
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);
  const toolRows = (0, import_react5.useMemo)(() => {
    if (!stats) return [];
    const entries = Object.entries(stats.totals.counts ?? {}).sort((a, b) => b[1] - a[1]);
    return entries.slice(0, 8).map(([name, count]) => ({
      name,
      count,
      esc: ESR_TOOLS2.includes(name) ? "esr" : MEM_TOOLS2.includes(name) ? "mem" : "other"
    }));
  }, [stats]);
  const daily = (0, import_react5.useMemo)(() => {
    if (!stats) return { rows: [], max: 1 };
    const rows = [...stats.byDay ?? []].reverse().slice(-14);
    const max = Math.max(1, ...rows.map((d) => Object.values(d.counts ?? {}).reduce((a, b) => a + b, 0)));
    return { rows, max };
  }, [stats]);
  const dose = stats && stats.ratios ? stats.ratios : null;
  const sampleText = stats && stats.ratios && stats.ratios.calls < 10 ? tr("\u6837\u672C\u4E0D\u8DB3\uFF08{0} \u6B21\uFF09\uFF0C\u6BD4\u4F8B\u4EC5\u4F9B\u53C2\u8003", { "0": stats.ratios.calls }) : null;
  const ledger = stats?.ledger ?? null;
  const ledgerBucket = ledger === null ? null : workspace === "" ? ledger.totals : ledger.byWorkspace?.[workspace] ?? null;
  const ledgerDays = ledger === null || workspace !== "" ? [] : [...ledger.byDay ?? []].slice(0, 14).reverse();
  const ledgerMax = Math.max(1, ...ledgerDays.map((d) => Math.abs(d.netTokens)));
  const hb2 = {
    root: { display: "flex", flexDirection: "column", gap: 12, ...vars },
    head: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" },
    title: { fontWeight: 700, fontSize: 13 },
    sub: { fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 },
    gaugeCard: {
      border: "1px solid var(--dsh-color-border, #d1d5db)",
      borderRadius: 10,
      padding: "10px 12px",
      display: "flex",
      alignItems: "center",
      gap: 10,
      background: dark ? "rgba(10,14,22,.35)" : "rgba(15,23,42,.03)"
    },
    gaugeLabel: { fontSize: 11.5, fontWeight: 600, lineHeight: 1.35 },
    gaugeSub: { fontSize: 10.5, color: "var(--dsh-color-muted-weak, #9ca3af)", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" },
    statCard: {
      border: "1px solid var(--dsh-color-border, #d1d5db)",
      borderRadius: 10,
      padding: "9px 12px",
      background: dark ? "rgba(10,14,22,.35)" : "rgba(15,23,42,.03)"
    },
    statNum: { fontSize: 17, fontWeight: 800, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" },
    statLabel: { fontSize: 10.5, color: "var(--dsh-color-muted, #6b7280)", marginTop: 1 },
    panel: { border: "1px solid var(--dsh-color-border, #d1d5db)", borderRadius: 10, padding: "10px 12px", background: dark ? "rgba(10,14,22,.35)" : "rgba(15,23,42,.03)" },
    panelTitle: { fontSize: 12, fontWeight: 700, marginBottom: 8 },
    warn: { fontSize: 11.5, padding: "6px 10px", borderRadius: 8, background: "rgba(245,158,11,.14)", color: "#b45309", border: "1px solid rgba(245,158,11,.35)" },
    legend: { display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10.5, color: "var(--dsh-color-muted, #6b7280)" }
  };
  const BW = 460;
  const BH = 150;
  const barPad = Math.max(2, Math.min(5, Math.floor(BW / (daily.rows.length * 1.6))));
  const barW = daily.rows.length > 0 ? (BW - barPad * 2 * daily.rows.length) / daily.rows.length : 0;
  const maxBar = daily.max;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.root, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.head, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: hb2.title, children: tr("agent \u884C\u4E3A\u9065\u6D4B\u4EEA\u8868\u76D8") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: hb2.sub, children: tr("\u57FA\u4E8E /stats \u771F\u5B9E\u8C03\u7528\u7D2F\u8BA1\uFF08\u5DE5\u4F5C\u533A \xD7 \u5929\u6EDA\u52A8\uFF09\xB7 20s \u81EA\u52A8\u5237\u65B0{0}", { "0": workspace === "" ? tr(" \xB7 \u5168\u90E8\u5DE5\u4F5C\u533A") : ` \xB7 ${workspace}` }) }),
      loading && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: hb2.sub, children: "\u2026" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "button",
        {
          style: { marginLeft: "auto", fontSize: 11.5, fontWeight: 600, padding: "3px 10px", borderRadius: 7, cursor: "pointer", border: "1px solid var(--dsh-color-border, #d1d5db)", background: "transparent", color: "var(--dsh-color-muted-strong, #374151)" },
          onClick: () => void refresh(),
          disabled: loading,
          children: tr("\u5237\u65B0")
        }
      )
    ] }),
    error && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.warn, children: [
      "\u26A0 ",
      error
    ] }),
    sampleText && stats && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.warn, children: sampleText }),
    !stats && !error && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { ...hb2.sub, padding: 8 }, children: tr("\u52A0\u8F7D\u4E2D\u2026") }),
    stats && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.grid, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.gaugeCard, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(EvidenceRing, { artifact: false, evaluation: false, refs: false, size: 64, fraction: dose?.esrRatio ?? 0, labelText: pct(dose?.esrRatio), title: tr(`ESR \u4E3B\u52A8\u6027\uFF08\u76EE\u6807 \u2265 34%\uFF09`) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.gaugeLabel, children: tr("ESR \u4E3B\u52A8\u6027") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.gaugeSub, children: [
              "esr ",
              dose?.esrCalls,
              " / mem ",
              dose?.memCalls,
              " ",
              tr(" \xB7 \u5171 {0}", { "0": dose?.calls })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontSize: 10, color: (dose?.esrRatio ?? 0) >= 0.34 ? "#059669" : "#d97706", fontWeight: 700 }, children: (dose?.esrRatio ?? 0) >= 0.34 ? tr("\u5065\u5EB7") : tr("\u504F\u4F4E \u2192 \u4E0B\u4F1A\u8BDD\u6CE8\u5165 escalate \u63D0\u9192") })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.gaugeCard, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(EvidenceRing, { artifact: false, evaluation: false, refs: false, size: 64, fraction: dose?.recallHitRate ?? 0, labelText: pct(dose?.recallHitRate) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.gaugeLabel, children: tr("\u53EC\u56DE\u547D\u4E2D\u7387") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.gaugeSub, children: tr("\u6709\u547D\u4E2D\u7684 engram_recall \u5360\u6BD4") })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.gaugeCard, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(EvidenceRing, { artifact: false, evaluation: false, refs: false, size: 64, fraction: dose?.detailFollowRate ?? 0, labelText: pct(dose?.detailFollowRate) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.gaugeLabel, children: tr("detail \u8F6C\u5316") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.gaugeSub, children: tr("\u547D\u4E2D\u53EC\u56DE\u540E 8 \u4E8B\u4EF6\u5185\u8DDF engram_detail") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.grid, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.statCard, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statNum, children: dose?.calls ?? 0 }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statLabel, children: tr("\u7D2F\u8BA1\u5DE5\u5177\u8C03\u7528") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.statCard, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statNum, children: dose?.esrCalls ?? 0 }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statLabel, children: tr("esr_* \u8C03\u7528") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.statCard, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statNum, children: dose?.memCalls ?? 0 }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statLabel, children: tr("\u8BB0\u5FC6\u7C7B\u8C03\u7528") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.statCard, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statNum, children: dose?.recallHitsPerQuery ?? "\u2013" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statLabel, children: tr("\u5E73\u5747\u547D\u4E2D/\u67E5\u8BE2") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.statCard, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statNum, children: stats.totals.failures ?? 0 }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statLabel, children: tr("\u5931\u8D25\u6B21\u6570") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.panel, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { ...hb2.panelTitle, display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }, children: [
          tr("Context Ledger \xB7 \u4E0A\u4E0B\u6587\u51C0\u6536\u76CA"),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: hb2.sub, children: workspace === "" ? tr("\u5168\u90E8\u5DE5\u4F5C\u533A") : workspace })
        ] }),
        !ledger ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.sub, children: tr("\u8D26\u672C\u672A\u542F\u7528\uFF08`ledgerEnabled:false`\uFF09\u6216\u5BBF\u4E3B API \u672A\u5C31\u7EEA\u3002") }) : !ledgerBucket ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.sub, children: tr("\u8BE5\u5DE5\u4F5C\u533A\u8FD8\u6CA1\u6709\u8D26\u672C\u8BB0\u5F55\u3002") }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { ...hb2.statNum, fontSize: 24, color: ledgerBucket.netTokens >= 0 ? "#059669" : "#dc2626" }, children: tokenCount(ledgerBucket.netTokens) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: hb2.statLabel, children: tr("\u51C0 token\uFF08\u8282\u7701 \u2212 \u6CE8\u5165 \u2212 \u91CD\u5199\u7F5A\u91D1\uFF09") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: hb2.gaugeSub, children: tr("\u8BF7\u6C42 {0} \xB7 \u4F1A\u8BDD {1} \xB7 open {2}{3}", { "0": ledgerBucket.requests, "1": ledgerBucket.sessions, "2": ledger.openSessions, "3": stats.jit ? tr(" \xB7 JIT \u63A8\u9001 {0}", { "0": stats.jit.pushes }) : "" }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { ...hb2.grid, marginTop: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.statCard, children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { ...hb2.statNum, color: "#059669" }, children: tokenCount(ledgerBucket.avoidedTokens) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statLabel, children: tr("\u8282\u7701 \xB7 \u526A\u679D/\u538B\u7F29\uFF08\u5DF2\u5165\u8D26\uFF09") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.statCard, children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { ...hb2.statNum, color: "#d97706" }, children: tokenCount(-ledgerBucket.injectedTokens) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statLabel, children: tr("\u6CE8\u5165\u6210\u672C \xB7 \u7D22\u5F15/\u53EC\u56DE/ESR\uFF08\u6BCF\u8BF7\u6C42\u91CD\u8BA1\uFF09") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.statCard, children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { ...hb2.statNum, color: "#dc2626" }, children: tokenCount(-Math.round(ledgerBucket.rewritesCostChars / ledger.charsPerToken)) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.statLabel, children: tr("\u91CD\u5199\u7F5A\u91D1 \xB7 {0} \u6B21", { "0": ledgerBucket.rewriteCount }) })
            ] })
          ] }),
          ledgerBucket.avoidedTokens === 0 && (ledgerBucket.injectedTokens > 0 || ledgerBucket.rewriteCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { ...hb2.sub, marginTop: 6 }, children: tr("\u8282\u7701\u4ECD\u4E3A 0\uFF1A\u672C\u5DE5\u4F5C\u533A\u8FD8\u6CA1\u6709\u526A\u679D/\u538B\u7F29\u8282\u7701\u5165\u8D26\u2014\u2014L1 \u8FB9\u754C\u526A\u679D\u9700\u8981 host \u5E73\u9762\u7684 toolResultPruner\uFF08DSH \u2265 0.2.0 \u7531 bundle patch \u91CD\u65B0\u542F\u7528\u8BE5\u884C\uFF09\uFF0C\u538B\u7F29\u8282\u7701\u7531 Context GC \u5F15\u64CE\u5728 checkpoint \u65F6\u4E0A\u62A5\uFF1B\u51C0\u503C\u4E3A\u8D1F = \u6CE8\u5165\u6210\u672C + \u91CD\u5199\u7F5A\u91D1\u7684\u5408\u8BA1\u3002") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { ...hb2.sub, marginTop: 6 }, children: tr("\u53E3\u5F84\uFF1Achars/{0} \u4F30\u7B97 \xB7 \u7F13\u5B58\u6298\u4EF7 {1}% \uFF08\u91CD\u5199\u6309 {2}% \u8BA1\uFF09\xB7 \u672A\u8BA1\u6A21\u578B\u8D28\u91CF\u5DEE", { "0": ledger.charsPerToken, "1": Math.round(ledger.cacheDiscount * 100), "2": Math.round((1 - ledger.cacheDiscount) * 100) }) }),
          ledgerDays.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("svg", { width: 460, height: 96, viewBox: "0 0 460 96", style: { display: "block", maxWidth: "100%", marginTop: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("line", { x1: 0, y1: 48, x2: 460, y2: 48, stroke: dark ? "rgba(148,163,184,.35)" : "rgba(107,114,128,.35)", strokeDasharray: "3 3" }),
            ledgerDays.map((d, i) => {
              const w = Math.max(6, Math.min(22, 420 / ledgerDays.length - 4));
              const x = 8 + i * (w + 4);
              const h = Math.abs(d.netTokens) / ledgerMax * 38;
              const positive = d.netTokens >= 0;
              return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("g", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x, y: positive ? 48 - h : 48, width: w, height: Math.max(1, h), rx: 2, fill: positive ? "#059669" : "#dc2626", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("title", { children: tr("{0} \xB7 net {1} tok \xB7 \u8BF7\u6C42 {2}", { "0": d.day, "1": d.netTokens, "2": d.requests }) }) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("text", { x: x + w / 2, y: 92, fontSize: 8, fill: dark ? "#8b93a7" : "#6b7280", textAnchor: "middle", children: (d.day ?? "").slice(5).replace("-", "/") })
              ] }, d.day);
            })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { ...hb2.sub, marginTop: 4 }, children: tr("\u7EFF = \u5F53\u65E5\u51C0\u7701 \xB7 \u7EA2 = \u5F53\u65E5\u51C0\u4E8F\uFF08\u6309\u5929\u6EDA\u52A8\uFF0C\u6700\u8FD1 14 \u5929\uFF09") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.panel, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.panelTitle, children: tr("\u8FD1 14 \u5929\u6BCF\u65E5\u6D3B\u52A8 \xB7 mem vs esr") }),
        daily.rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.sub, children: tr("\u8FD8\u6CA1\u6709\u6309\u5929\u6570\u636E\uFF08\u5DE5\u5177\u8C03\u7528\u4F1A\u5B9E\u65F6\u7D2F\u8BA1\uFF09\u3002") }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("svg", { width: BW, height: BH, viewBox: `0 0 ${BW} ${BH}`, style: { display: "block", maxWidth: "100%" }, children: daily.rows.map((d, i) => {
          const mem = MEM_TOOLS2.reduce((a, k) => a + (d.counts?.[k] ?? 0), 0);
          const esr = ESR_TOOLS2.reduce((a, k) => a + (d.counts?.[k] ?? 0), 0);
          const total = mem + esr;
          const hi = total / maxBar * (BH - 22);
          const x = i * (barW + barPad * 2) + barPad;
          const y0 = BH - 18 - hi;
          const esrH = total > 0 ? esr / total * hi : 0;
          const memH = total > 0 ? mem / total * hi : 0;
          const dayLabel = (d.day ?? "").slice(5).replace("-", "/");
          return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("g", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x, y: y0 + memH, width: barW, height: esrH, fill: COLOR_ESR, rx: 1.5, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("title", { children: `${d.day} \xB7 mem ${mem} / esr ${esr}` }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("rect", { x, y: y0, width: barW, height: memH, fill: COLOR_MEM, rx: 1.5, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("title", { children: `${d.day} \xB7 mem ${mem} / esr ${esr}` }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("text", { x: x + barW / 2, y: BH - 6, fontSize: 8.5, fill: dark ? "#8b93a7" : "#6b7280", textAnchor: "middle", children: dayLabel })
          ] }, d.day ?? i);
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", gap: 14, marginTop: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { style: hb2.legend, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { style: { width: 9, height: 9, borderRadius: 2, background: COLOR_MEM, display: "inline-block" } }),
            " ",
            tr(" \u8BB0\u5FC6\u7C7B (engram_*/loom_*)")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { style: hb2.legend, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { style: { width: 9, height: 9, borderRadius: 2, background: COLOR_ESR, display: "inline-block" } }),
            " ESR (esr_*)"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: hb2.panel, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.panelTitle, children: tr("\u5DE5\u5177\u8C03\u7528\u5206\u5E03\uFF08Top 8\uFF09") }),
        toolRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: hb2.sub, children: tr("\u8FD8\u6CA1\u6709\u5DE5\u5177\u8C03\u7528\u8BB0\u5F55\u3002") }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: toolRows.map((r) => {
          const max = toolRows[0].count;
          const w = Math.max(4, Math.round(r.count / max * 320));
          const c = r.esc === "esr" ? COLOR_ESR : r.esc === "mem" ? COLOR_MEM : COLOR_MUTED;
          return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { width: 120, fontSize: 11, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: "var(--dsh-color-muted-strong, #374151)", flex: "0 0 auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: r.name }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { flex: "1 1 auto", height: 10, borderRadius: 5, background: dark ? "rgba(148,163,184,.14)" : "rgba(148,163,184,.22)" }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { width: w, height: 10, borderRadius: 5, background: c } }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { style: { fontSize: 11, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: "var(--dsh-color-muted, #6b7280)", width: 34, textAlign: "right" }, children: [
              "\xD7",
              r.count
            ] })
          ] }, r.name);
        }) })
      ] })
    ] })
  ] });
}

// client/src/EngramConfigCard.tsx
var import_react6 = require("react");
var import_jsx_runtime6 = require("react/jsx-runtime");
var commonFields = () => [
  { key: "autoCapture", label: tr("\u81EA\u52A8\u6355\u83B7"), hint: tr("\u96F6 LLM \u4ECE\u5DE5\u5177\u7ED3\u679C\u63D0\u53D6\u8BB0\u5FC6\uFF08git/\u5173\u952E\u6587\u4EF6/\u9519\u8BEF\uFF09"), kind: "bool" },
  { key: "autoCapturePreferences", label: tr("\u504F\u597D\u6355\u83B7"), hint: tr("\u7528\u6237\u7EA0\u6B63/\u504F\u597D\u5B66\u4E60\uFF1A\u68C0\u6D4B\u6D88\u606F\u91CC\u7684\u300C\u4E0D\u8981\u7528X/\u6539\u7528Y/prefer/never use\u300D\u53E5\u5F0F\uFF0C\u81EA\u52A8\u6C89\u6DC0\u4E3A preference \u8BB0\u5FC6\u5E76\u7F6E\u9876 [ENGRAM]\uFF08correx/PAHF \u5F0F\uFF0C\u96F6 LLM\uFF09"), kind: "bool" },
  { key: "boundaryPrune", label: tr("\u8FB9\u754C\u526A\u679D"), hint: tr("ResultPack L1\uFF1Atodo \u5B8C\u6210/goal \u7EC8\u6001\u8FB9\u754C\u4E3B\u52A8\u526A\u6389\u8D85\u9608\u503C\u65E7\u5DE5\u5177\u7ED3\u679C\uFF08DSH \u786E\u5B9A\u6027 surface-replace\u3001\u507F\u8FD8\u95E8\u3001\u96F6 LLM\uFF1B\u9ED8\u8BA4\u5F00\uFF0C\u5173=opt-out\uFF09"), kind: "bool" },
  { key: "boundaryPruneAdaptive", label: tr("\u526A\u679D\u81EA\u9002\u5E94"), hint: tr("\u8D26\u672C\u5426\u51B3\uFF1A\u8BE5 workspace \u771F\u5B9E\u526A\u679D\u540E\u51C0\u6536\u76CA\u4E3A\u8D1F\uFF08\u22653 \u6B21\uFF09\u65F6\u81EA\u52A8\u505C\u6B62\u7EE7\u7EED\u526A\uFF1B\u8BC1\u636E\u53EA\u80FD\u5173\u3001\u4E0D\u4F1A\u81EA\u884C\u5F00"), kind: "bool" },
  { key: "boundaryPruneThresholdChars", label: tr("\u526A\u679D\u9608\u503C(\u5B57\u7B26)"), hint: tr("\u8986\u76D6\u5BBF\u4E3B 8192\uFF1A\u8BBE 2048 \u53EF\u66F4\u65E9\u5F00\u526A\uFF0C\u5E76\u914D L2 \u5F52\u6863\u627E\u56DE\u88AB\u526A\u4E2D\u6BB5\uFF1B\u7559\u7A7A=\u5BBF\u4E3B\u9ED8\u8BA4\u3002\u5EFA\u8BAE\u540C\u65F6\u628A\u4FDD\u7559\u8FB9\u7F18\u8C03\u5C0F\uFF08\u5982 1024/256\uFF09\u4EE5\u83B7\u5F97\u6700\u5927\u8282\u7701"), kind: "num", min: 256, max: 16384, step: 256 },
  { key: "resultPack", label: tr("\u7ED3\u679C\u5F52\u6863\u53EC\u56DE"), hint: tr("ResultPack L2\uFF1A\u526A\u6389\u7684\u4E2D\u6BB5\u8131\u654F\u5F52\u6863\uFF0C\u8282\u70B9\u5C3E\u90E8\u9644 handle\uFF0C\u6A21\u578B\u53EF\u7528 result_recall(callId) \u6309\u9875\u53EC\u56DE\uFF08\u5B8C\u6574 ObservationPack\uFF1B\u9ED8\u8BA4\u5F00\uFF0C\u4FDD\u8BC1\u9ED8\u8BA4\u526A\u679D\u65E0\u635F\uFF1B\u9700\u4E0E\u8FB9\u754C\u526A\u679D\u4E00\u8D77\u5F00\uFF09"), kind: "bool" },
  { key: "autoRecallOnStart", label: tr("\u4F1A\u8BDD\u542F\u52A8\u81EA\u52A8\u53EC\u56DE"), hint: tr("\u65B0\u4F1A\u8BDD\u6309\u9996\u6761\u6D88\u606F\u81EA\u52A8\u628A\u6700\u76F8\u5173\u8BB0\u5FC6\u6CE8\u5165 [RECALL] \u5757\uFF08\u65E0\u9700\u6A21\u578B\u60F3\u8D77\u8C03 engram_recall\uFF09\uFF1B\u5173\u6389=\u56DE\u5230\u7EAF\u62C9\u53D6"), kind: "bool" },
  { key: "jitEnabled", label: tr("JIT \u63A8\u9001"), hint: tr("\u9519\u8BEF\u590D\u53D1 / \u6587\u4EF6\u7126\u70B9 / goal \u5B8C\u6210\u65F6\uFF0C\u628A\u5DF2\u6709\u8BB0\u5FC6\u538B\u6210\u4E00\u884C\u63A8\u8FDB\u4E0A\u4E0B\u6587\uFF08append-only\u3001\u6BCF\u4F1A\u8BDD\u22643 \u884C\u3001\u65E0\u547D\u4E2D\u6C89\u9ED8\uFF1B\u6BCF\u6B21\u63A8\u9001\u6309\u524D\u7F00\u91CD\u5199\u8BA1\u5165\u8D26\u672C\uFF09"), kind: "bool" },
  { key: "episodeEnabled", label: tr("\u4F1A\u8BDD\u7EAA\u8981"), hint: tr("\u4F1A\u8BDD\u7ED3\u675F\u65F6\u7528\u96F6 LLM \u89C4\u5219\u751F\u6210\u4E00\u6761 episode\uFF08\u6587\u4EF6/\u547D\u4EE4/\u5931\u8D25\u2192\u4FEE\u590D/\u51B3\u7B56/\u672A\u95ED\u73AF\uFF09\uFF0C\u4E0D\u8FDB\u7D22\u5F15\uFF0C\u4F9B\u6062\u590D\u7B80\u62A5\u4F7F\u7528\uFF1B\u6BCF workspace \u4FDD\u7559\u6700\u8FD1 20 \u6761"), kind: "bool" },
  { key: "resumeBriefEnabled", label: tr("\u6062\u590D\u7B80\u62A5"), hint: tr("\u65B0\u4F1A\u8BDD\u542F\u52A8\u65F6\u6CE8\u5165\u6700\u8FD1 7 \u5929\u7684\u6700\u65B0 episode\uFF08\u2264240 \u5B57\u7B26 + engram_detail \u6307\u9488\uFF09\uFF0C\u9694\u5929\u7EE7\u7EED\u4E0D\u7528\u91CD\u65B0\u4EA4\u4EE3\u80CC\u666F"), kind: "bool" },
  { key: "entityCardsEnabled", label: tr("\u5B9E\u4F53\u5361"), hint: tr("[ENGRAM] \u7D22\u5F15\u4E3A\u6D3B\u8DC3\u5B9E\u4F53\uFF08\u6709\u951A\u5B9A\u8BB0\u5FC6\u6216\u672A\u95ED\u73AF\u4EFB\u52A1\uFF09\u6E32\u67D3\u4E00\u884C\u300C\u5F53\u524D\u771F\u76F8 + \u6253\u5F00\u4EFB\u52A1 + engram_detail(entity=\u2026) \u6307\u9488\u300D\uFF0C\u6700\u591A 2 \u5F20\uFF0C\u66FF\u4EE3\u8FD9\u4E9B\u5B9E\u4F53\u7684\u5E73\u94FA\u8BB0\u5FC6\u884C"), kind: "bool" },
  { key: "maxRecallPerSession", label: tr("\u6BCF\u4F1A\u8BDD\u53BB\u91CD\u4E0A\u9650"), hint: tr("recall \u6BCF\u4F1A\u8BDD\u6700\u591A\u4FDD\u7559 N \u6761\uFF08\u8DE8\u4F1A\u8BDD\u53BB\u91CD\uFF09"), kind: "num", min: 1, max: 10 },
  { key: "expireDays", label: tr("TTL\uFF08\u5929\uFF09"), hint: tr("0 = \u4E0D\u8FC7\u671F"), kind: "num", min: 0, max: 3650 },
  { key: "indexMaxChars", label: tr("\u7D22\u5F15\u5B57\u7B26\u4E0A\u9650"), hint: tr("[ENGRAM] \u5757 token \u9884\u7B97"), kind: "num", min: 0, max: 4e3 }
];
var advancedGroups = () => [
  {
    id: "capture-adv",
    title: tr("\u6355\u83B7\u4E0E\u68C0\u7D22\uFF08\u9AD8\u7EA7\uFF09"),
    description: tr("\u5176\u4F59\u6355\u83B7/\u641C\u7D22\u65CB\u94AE"),
    fields: [
      { key: "autoCapturePerSession", label: tr("\u6BCF\u4F1A\u8BDD\u6355\u83B7\u4E0A\u9650"), hint: tr("\u5355\u4F1A\u8BDD\u81EA\u52A8\u6355\u83B7\u6761\u6570\u4E0A\u9650"), kind: "num", min: 0, max: 1e3 },
      { key: "boundaryPruneHeadChars", label: tr("\u526A\u679D\u4FDD\u7559\u5934\u90E8(\u5B57\u7B26)"), hint: tr("\u9608\u503C\u8986\u76D6\u751F\u6548\u65F6\u7ED3\u679C\u5F00\u5934\u4FDD\u7559\u957F\u5EA6\uFF08\u9ED8\u8BA4 4096\uFF09\uFF1B\u8C03\u5C0F\uFF08\u5982 1024\uFF09\u914D\u5408 T2048 \u66F4\u7701"), kind: "num", min: 0, max: 16384, step: 128 },
      { key: "boundaryPruneTailChars", label: tr("\u526A\u679D\u4FDD\u7559\u5C3E\u90E8(\u5B57\u7B26)"), hint: tr("\u9608\u503C\u8986\u76D6\u751F\u6548\u65F6\u7ED3\u679C\u7ED3\u5C3E\u4FDD\u7559\u957F\u5EA6\uFF08\u9ED8\u8BA4 1024\uFF09\uFF1B\u8C03\u5C0F\uFF08\u5982 256\uFF09\u914D\u5408 T2048 \u66F4\u7701"), kind: "num", min: 0, max: 16384, step: 128 },
      { key: "boundaryPruneIdleCadence", label: tr("\u7A7A\u95F2\u6B65\u6570\u8FB9\u754C"), hint: tr("\u6700\u591A\u6BCF N \u8BF7\u6C42\u89E6\u53D1\u4E00\u6B21\u526A\u679D\uFF0C\u8986\u76D6\u65E0 todo/goal \u7684\u4F1A\u8BDD\uFF08\u7EA6 62% \u4F1A\u8BDD\uFF09\uFF1B\u4ECD\u53D7\u507F\u8FD8\u95E8\u7EA6\u675F\uFF1B\u7559\u7A7A=\u4EC5\u4E8B\u4EF6\u8FB9\u754C"), kind: "num", min: 10, max: 1e3, step: 10 },
      { key: "autoRecallLimit", label: tr("\u81EA\u52A8\u53EC\u56DE\u6761\u6570"), hint: tr("[RECALL] \u5757\u6700\u591A\u6CE8\u5165\u7684\u8BB0\u5FC6\u6761\u6570\uFF08\u5C11\u800C\u51C6\uFF09"), kind: "num", min: 1, max: 8 },
      { key: "sessionSearch", label: tr("\u4F1A\u8BDD\u5386\u53F2\u641C\u7D22"), hint: tr("engram_recall \u652F\u6301\u8DE8\u4F1A\u8BDD FTS \u515C\u5E95"), kind: "bool" },
      { key: "recallScope", label: tr("\u53EC\u56DE\u8303\u56F4"), hint: tr("workspace=\u4E25\u683C\u5F53\u524D\u5DE5\u4F5C\u533A\u9694\u79BB\uFF08\u9ED8\u8BA4\uFF0Ctoken \u7EAA\u5F8B\uFF09\uFF1Bglobal=\u672C\u5DE5\u4F5C\u533A\u547D\u4E2D\u5F31/\u7A7A\u65F6\u4ECE\u5176\u5B83\u5DE5\u4F5C\u533A\u6C60\u53EC\u56DE\u5E76\u6807 [W:<workspace>] \u6765\u6E90\uFF08\u4F1A\u6253\u7834\u9694\u79BB\uFF09"), kind: "select", options: ["workspace", "global"] }
    ]
  },
  {
    id: "index-adv",
    title: tr("\u7D22\u5F15\uFF08\u9AD8\u7EA7\uFF09"),
    description: tr("\u884C\u6570\u3001\u5165\u7D22\u5F15\u4FE1\u53F7\u4E0E\u664B\u5347\u89C4\u5219"),
    fields: [
      { key: "indexMaxLines", label: tr("\u7D22\u5F15\u6700\u5927\u884C\u6570"), hint: tr("[ENGRAM] \u5757\u6700\u591A\u663E\u793A\u7684\u6761\u76EE\u884C\u6570"), kind: "num", min: 0, max: 50 },
      { key: "minIndexSignal", label: tr("\u5165\u7D22\u5F15\u4FE1\u53F7\u9608\u503C"), hint: tr("signal \u2265 \u6B64\u503C\u7684\u81EA\u52A8\u6355\u83B7\u624D\u8FDB\u7D22\u5F15"), kind: "num", min: 0, max: 1, step: 0.05 },
      { key: "promoteHits", label: tr("\u664B\u5347\u547D\u4E2D\u6570"), hint: tr("hit \u6570\u8FBE\u6B64\u503C\u7684\u4F4E\u4FE1\u53F7\u6761\u76EE\u8FDB\u7D22\u5F15"), kind: "num", min: 0, max: 20 }
    ]
  },
  {
    id: "retention-adv",
    title: tr("\u751F\u547D\u5468\u671F\u4E0E GC\uFF08\u9AD8\u7EA7\uFF09"),
    description: tr("\u5BB9\u91CF\u4E0A\u9650\u4E0E\u5B9A\u671F\u56DE\u6536\uFF08\u81EA\u52A8 GC = \u66FF\u4EE3 DSH \u81EA\u52A8 compact\uFF09"),
    fields: [
      { key: "maxMemoriesPerWorkspace", label: tr("\u5DE5\u4F5C\u533A\u8BB0\u5FC6\u4E0A\u9650"), hint: tr("\u5355\u5DE5\u4F5C\u533A\u5BB9\u91CF\u4E0A\u9650\uFF08GC \u5F52\u6863\u8D85\u9650\u6761\u76EE\uFF09"), kind: "num", min: 0, max: 1e4 },
      { key: "gcEnabled", label: tr("\u8BB0\u5FC6 GC"), hint: tr("\u5B9A\u65F6\u56DE\u6536\uFF08\u8FC7\u671F/\u8D85\u5BB9\u91CF/stable \u8D85\u7A97/\u60AC\u7A7A\u94FE\u63A5\uFF09"), kind: "bool" },
      { key: "gcNarrative", label: tr("Context GC \u53D9\u4E8B\u515C\u5E95"), hint: tr("\u81EA\u52A8 compact \u65F6\u65E0\u951A\u8F6E\u6B21\u7528 LLM \u6458\u8981\uFF1B\u5173\u6389=\u7EAF\u673A\u68B0\uFF08\u96F6 LLM\uFF09"), kind: "bool" },
      { key: "gcStableRetentionDays", label: tr("stable \u4EFB\u52A1\u4FDD\u7559\uFF08\u5929\uFF09"), hint: tr("\u8D85\u7A97\u540E\u7531 GC \u5F52\u6863\u3001\u79BB\u5F00 [ESR] \u8868\u9762"), kind: "num", min: 0, max: 3650 },
      { key: "verifyArtifact", label: tr("\u6821\u9A8C artifact \u5B58\u5728"), hint: tr("esr_close \u7684 artifact \u987B\u5728\u5DE5\u4F5C\u533A\u78C1\u76D8\u4E0A\u771F\u5B9E\u5B58\u5728\uFF08URL \u8C41\u514D\uFF09\uFF1Bforce:true/\u5173\u6389\u53EF\u8DF3\u8FC7"), kind: "bool" },
      { key: "autoSinkTodosOnEnd", label: tr("\u4F1A\u8BDD\u7ED3\u675F\u81EA\u52A8\u6C89\u6DC0 todo"), hint: tr("\u4F1A\u8BDD\u7ED3\u675F\u65F6\u4ECD pending \u7684 todo \u81EA\u52A8\u8F6C\u6210 ESR draft\uFF08\u6309\u540D\u53BB\u91CD\u3001\u53D7\u4EFB\u52A1\u4E0A\u9650\u7EA6\u675F\uFF09\uFF1B\u5173\u6389=\u968F\u4F1A\u8BDD\u5F03\u53BB"), kind: "bool" },
      { key: "autoWebCompaction", label: tr("web \u9762\u81EA\u52A8\u542F\u7528 Context GC"), hint: tr("\u542F\u52A8\u65F6\u628A\u5168\u90E8 stock \u5E03\u5C40\u7684 agent \u9884\u8BBE\uFF08shipped + \u81EA\u5B9A\u4E49\u6839\uFF09\u7684 compaction \u7EC4\u81EA\u52A8\u6362\u6210 dsh-engram/compaction\uFF1B\u5173\u6389=\u4E0D\u518D\u81EA\u52A8\u63A5\u7BA1\uFF08\u5DF2\u63A5\u7BA1\u7684\u9700 web-compaction:revert \u8FD8\u539F\uFF09"), kind: "bool" }
    ]
  },
  {
    id: "semantics-adv",
    title: tr("\u8BB0\u5FC6\u8BED\u4E49\uFF08\u9AD8\u7EA7\uFF09"),
    description: tr("supersedes / contradict \u7684\u542F\u53D1\u5F0F"),
    fields: [
      { key: "autoSupersede", label: tr("\u81EA\u52A8 supersedes"), hint: tr("\u5B9E\u4F53\u951A\u5B9A + \u66FF\u6362\u5F0F\u66F4\u65B0\uFF08\u6539\u7528/\u4E0D\u518D/no longer\u2026\uFF09\u81EA\u52A8\u628A\u65E7\u8BB0\u5FC6\u6807\u4E3A superseded\uFF1B\u65E7\u884C\u4FDD\u7559\u3001\u53EC\u56DE\u964D\u7EA7\u3002\u9ED8\u8BA4\u5173\uFF0C\u663E\u5F0F supersedes \u6C38\u8FDC\u4F18\u5148"), kind: "bool" }
    ]
  },
  {
    id: "security",
    title: tr("\u5B89\u5168"),
    description: tr("\u8BBF\u95EE\u56F4\u680F\u4E0E\u96A7\u9053\u6388\u6743"),
    fields: [
      { key: "trustedHosts", label: tr("\u53D7\u4FE1\u96A7\u9053\u57DF\u540D"), hint: tr("\u5141\u8BB8\u7ECF\u96A7\u9053\u8BBF\u95EE\u8BB0\u5FC6\u67E5\u770B\u5668\u7684\u57DF\u540D\uFF0C\u9017\u53F7\u5206\u9694\uFF1B\u7559\u7A7A = \u4EC5\u672C\u673A\u3002\u6539\u540E\u9700\u91CD\u542F dsh web \u751F\u6548"), kind: "text", width: 260 }
    ]
  }
];
var allFields = () => [...commonFields(), ...advancedGroups().flatMap((group) => group.fields)];
var cardDescription = () => tr("\u63A7\u5236 engram \u8BB0\u5FC6\u7684\u6355\u83B7\u3001\u7D22\u5F15\u3001\u4FDD\u7559\u4E0E\u96A7\u9053\u8BBF\u95EE");
var s2 = {
  card: {
    listStyle: "none",
    border: "1px solid var(--dsw-alias-border-l2, #e5e7eb)",
    borderRadius: 12,
    background: "var(--dsw-alias-bg-layer-3, #ffffff)",
    transition: "border-color .16s, background .16s"
  },
  cardOpen: {
    background: "var(--dsw-alias-bg-layer-2, #ffffff)",
    borderColor: "var(--dsw-alias-label-dimmed, #9ca3af)"
  },
  header: {
    width: "100%",
    appearance: "none",
    border: 0,
    background: "none",
    font: "inherit",
    color: "inherit",
    textAlign: "left",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "14px 16px",
    borderRadius: 12
  },
  headText: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: 4
  },
  name: { fontSize: 15, fontWeight: 600, lineHeight: 1.4, color: "var(--dsw-alias-label-primary, #111827)" },
  description: { fontSize: 13, lineHeight: 1.5, color: "var(--dsw-alias-label-tertiary, #6b7280)" },
  pending: {
    flex: "none",
    borderRadius: 999,
    padding: "1px 8px",
    fontSize: 11,
    lineHeight: "17px",
    fontWeight: 500,
    whiteSpace: "nowrap",
    background: "var(--dsw-alias-bg-module-platform, #f3f4f6)",
    color: "var(--dsw-alias-label-secondary, #4b5563)"
  },
  body: {
    borderTop: "1px solid var(--dsw-alias-border-l2, #e5e7eb)",
    margin: "0 16px",
    paddingBottom: 8
  },
  readOnly: { margin: "12px 0 0", fontSize: 12, lineHeight: 1.5, color: "var(--dsw-alias-label-tertiary, #6b7280)" },
  groupPanel: {
    marginTop: 10,
    border: "1px solid var(--dsw-alias-border-l2, #e5e7eb)",
    borderRadius: 10,
    padding: "8px 12px 2px",
    background: "var(--dsw-alias-bg-layer-3, #ffffff)"
  },
  groupHead: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 2 },
  groupTitle: { fontSize: 13, fontWeight: 700, letterSpacing: 0.2, color: "var(--dsw-alias-label-primary, #111827)" },
  groupDesc: { fontSize: 11, color: "var(--dsw-alias-label-tertiary, #6b7280)" },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "8px 0",
    borderBottom: "1px solid var(--dsw-alias-border-l1, #f3f4f6)"
  },
  label: { fontSize: 13, fontWeight: 600, color: "var(--dsw-alias-label-primary, #111827)" },
  hint: { fontSize: 11.5, lineHeight: 1.4, color: "var(--dsw-alias-label-tertiary, #6b7280)", marginTop: 2 },
  input: {
    width: 90,
    border: "1px solid var(--dsw-alias-border-l2, #d1d5db)",
    borderRadius: 6,
    padding: "4px 7px",
    fontSize: 12.5,
    background: "var(--dsw-alias-bg-layer-3, #fff)",
    color: "inherit"
  },
  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
    padding: "12px 0 4px",
    borderTop: "1px solid var(--dsw-alias-border-l2, #e5e7eb)"
  },
  reset: {
    appearance: "none",
    border: 0,
    background: "none",
    font: "inherit",
    fontSize: 12,
    cursor: "pointer",
    color: "var(--dsw-alias-label-tertiary, #6b7280)"
  },
  discard: {
    appearance: "none",
    border: "1px solid var(--dsw-alias-border-l2, #d1d5db)",
    borderRadius: 8,
    padding: "5px 14px",
    font: "inherit",
    fontSize: 13,
    lineHeight: 1.5,
    cursor: "pointer",
    background: "none",
    color: "var(--dsw-alias-label-secondary, #4b5563)"
  },
  save: {
    appearance: "none",
    border: "1px solid transparent",
    borderRadius: 8,
    padding: "5px 14px",
    font: "inherit",
    fontSize: 13,
    lineHeight: 1.5,
    cursor: "pointer",
    background: "var(--dsw-alias-label-primary, #111827)",
    color: "var(--dsw-alias-bg-layer-3, #ffffff)"
  },
  disabled: { opacity: 0.4, cursor: "default" },
  failed: { flex: 1, minWidth: 0, margin: 0, fontSize: 12, lineHeight: 1.5, color: "#dc2626" },
  note: { fontSize: 11.5, color: "var(--dsw-alias-label-tertiary, #9ca3af)", marginTop: 8 },
  advHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    width: "100%",
    appearance: "none",
    background: "none",
    border: "1px solid var(--dsw-alias-border-l2, #e5e7eb)",
    borderRadius: 10,
    padding: "8px 12px",
    marginTop: 10,
    font: "inherit",
    cursor: "pointer",
    color: "var(--dsw-alias-label-secondary, #4b5563)",
    textAlign: "left"
  },
  advHeadLabel: { fontSize: 12.5, fontWeight: 600, letterSpacing: 0.2, color: "var(--dsw-alias-label-secondary, #4b5563)" }
};
function Chevron({ open }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    "svg",
    {
      width: "14",
      height: "14",
      viewBox: "0 0 14 14",
      "aria-hidden": "true",
      style: {
        flex: "none",
        color: "var(--dsw-alias-label-tertiary, #6b7280)",
        transition: "transform .16s",
        transform: open ? "rotate(180deg)" : void 0
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "path",
        {
          d: "M3 5.5 L7 9 L11 5.5",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: "1.6",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    }
  );
}
function EngramConfigCard({ scope, defaultOpen }) {
  const [snap, setSnap] = (0, import_react6.useState)(null);
  const [draft, setDraft] = (0, import_react6.useState)({});
  const [saving, setSaving] = (0, import_react6.useState)(false);
  const [error, setError] = (0, import_react6.useState)(null);
  const [open, setOpen] = (0, import_react6.useState)(defaultOpen ?? false);
  const [advancedOpen, setAdvancedOpen] = (0, import_react6.useState)(false);
  (0, import_react6.useEffect)(() => {
    void scope.load();
    const off = scope.subscribe(() => {
      const next = scope.getSnapshot();
      setSnap(next);
      if (next.status === "unavailable") {
        console.warn(tr("[dsh-engram] settings scope unavailable \u2014 Plugins \u914D\u7F6E\u5361\u5DF2\u9690\u85CF:"), next.reason ?? "no reason served");
      }
      const value2 = next.value ?? next.base;
      if (value2) setDraft((prev) => ({ ...value2, ...prev }));
    });
    setSnap(scope.getSnapshot());
    return off;
  }, [scope]);
  const setField = (0, import_react6.useCallback)((key, value2) => {
    setDraft((prev) => ({ ...prev, [key]: value2 }));
  }, []);
  const effective = snap?.value ?? snap?.base ?? {};
  const anyDirty = allFields().some((field) => {
    const staged = draft[field.key];
    return staged !== void 0 && staged !== effective[field.key];
  });
  const save = (0, import_react6.useCallback)(async () => {
    setSaving(true);
    setError(null);
    try {
      for (const field of allFields()) {
        const value2 = draft[field.key];
        if (value2 === void 0) continue;
        if (value2 === effective[field.key]) continue;
        if (typeof value2 === "number" && Number.isNaN(value2)) continue;
        await scope.set(field.key, value2);
      }
      await scope.load();
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
    } finally {
      setSaving(false);
    }
  }, [draft, scope, effective]);
  const discard = (0, import_react6.useCallback)(() => {
    setError(null);
    const value2 = snap?.value ?? snap?.base ?? {};
    setDraft({ ...value2 });
  }, [snap]);
  const resetField = (0, import_react6.useCallback)(async (key) => {
    setError(null);
    try {
      await scope.unset(key);
      await scope.load();
      setDraft((prev) => ({ ...prev, [key]: void 0 }));
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
    }
  }, [scope]);
  const value = { ...snap?.base ?? {}, ...draft };
  const writable = snap?.writable !== false && snap?.status !== "unavailable";
  const available = snap?.status === "ready";
  const { vars } = useEngramTheme();
  if (!available) return null;
  const renderField = (field) => {
    const raw = value[field.key];
    const overridden = snap?.user !== void 0 && field.key in snap.user;
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: s2.row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: s2.label, children: field.label }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: s2.hint, children: field.hint })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
        field.kind === "bool" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "input",
          {
            type: "checkbox",
            checked: raw === true,
            disabled: !writable,
            onChange: (e) => setField(field.key, e.target.checked)
          }
        ) : field.kind === "select" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "select",
          {
            style: { ...s2.input, width: field.width ?? 160 },
            value: raw === void 0 ? "" : String(raw),
            disabled: !writable,
            onChange: (e) => setField(field.key, e.target.value),
            children: (field.options ?? []).map((opt) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: opt, children: opt }, opt))
          }
        ) : field.kind === "text" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "input",
          {
            type: "text",
            style: { ...s2.input, width: field.width ?? 180 },
            value: Array.isArray(raw) ? raw.join(", ") : raw === void 0 ? "" : String(raw),
            disabled: !writable,
            placeholder: tr("host.domain, \u53E6\u4E00\u57DF\u540D\u2026"),
            onChange: (e) => {
              const tokens = e.target.value.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
              setField(field.key, tokens);
            }
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "input",
          {
            type: "number",
            style: s2.input,
            step: field.step ?? 1,
            min: field.min,
            max: field.max,
            value: raw === void 0 ? "" : String(raw),
            disabled: !writable,
            onChange: (e) => setField(field.key, e.target.value === "" ? void 0 : Number(e.target.value))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            style: overridden ? { ...s2.reset, color: "var(--dsw-alias-brand-primary, #2563eb)" } : { ...s2.reset, cursor: "default", opacity: 0.55 },
            title: tr("\u91CD\u7F6E\u4E3A\u9ED8\u8BA4"),
            disabled: !writable || !overridden,
            onClick: () => void resetField(field.key),
            children: tr("\u91CD\u7F6E")
          }
        )
      ] })
    ] }, field.key);
  };
  const renderGroup = (group) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: s2.groupPanel, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: s2.groupHead, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: s2.groupTitle, children: group.title }),
      group.description && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: s2.groupDesc, children: group.description })
    ] }),
    group.fields.map(renderField)
  ] }, group.id);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: vars, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { ...s2.card, ...open ? s2.cardOpen : void 0 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
      "button",
      {
        type: "button",
        style: s2.header,
        "aria-expanded": open,
        "aria-label": tr("{0} dsh-engram \u8BBE\u7F6E", { "0": open ? tr("\u6536\u8D77") : tr("\u5C55\u5F00") }),
        onClick: () => setOpen((prev) => !prev),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { style: s2.headText, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: s2.name, children: "dsh-engram" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: s2.description, children: cardDescription() })
          ] }),
          anyDirty && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: s2.pending, children: tr("\u672A\u4FDD\u5B58") }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Chevron, { open })
        ]
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: s2.body, children: [
      !writable && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { style: s2.readOnly, children: tr("\u672C\u90E8\u7F72\u7684\u8BBE\u7F6E\u4E3A\u53EA\u8BFB\uFF08\u5BBF\u4E3B\u672A\u6388\u6743\u5199\u5165\u6216\u9700\u91CD\u542F\u5E94\u7528\uFF09\u3002") }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: s2.groupPanel, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: s2.groupHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: s2.groupTitle, children: tr("\u5E38\u7528") }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: s2.groupDesc, children: tr("\u6BCF\u5929\u4F1A\u78B0\u5230\u7684\u65CB\u94AE \xB7 \u5176\u4F59\u6536\u5728\u4E0B\u65B9\u9AD8\u7EA7\u8BBE\u7F6E") })
        ] }),
        commonFields().map(renderField)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
        "button",
        {
          type: "button",
          style: { ...s2.advHead, ...advancedOpen ? { borderColor: "var(--dsw-alias-label-dimmed, #9ca3af)" } : void 0 },
          "aria-expanded": advancedOpen,
          onClick: () => setAdvancedOpen((v) => !v),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: s2.advHeadLabel, children: tr("\u9AD8\u7EA7\u8BBE\u7F6E\uFF08{0} \u9879\uFF09", { "0": advancedGroups().reduce((n, g) => n + g.fields.length, 0) }) }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Chevron, { open: advancedOpen })
          ]
        }
      ),
      advancedOpen && advancedGroups().map(renderGroup),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: s2.note, children: tr("\u8BBE\u7F6E\u5BF9\u65B0\u5EFA\u4F1A\u8BDD\u5373\u65F6\u751F\u6548\uFF1B\u5DF2\u51BB\u7ED3\u7684 [ENGRAM] \u5757\u4FDD\u6301\u524D\u7F00\u7A33\u5B9A\u3002") }),
      error && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: s2.failed, children: error }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: s2.footer, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            style: { ...s2.discard, ...!anyDirty || saving ? s2.disabled : void 0 },
            disabled: !anyDirty || saving,
            onClick: discard,
            children: tr("\u653E\u5F03\u4FEE\u6539")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            style: { ...s2.save, ...!anyDirty || saving ? s2.disabled : void 0 },
            disabled: !anyDirty || saving,
            onClick: () => void save(),
            children: saving ? tr("\u4FDD\u5B58\u4E2D\u2026") : tr("\u4FDD\u5B58")
          }
        )
      ] })
    ] })
  ] }) });
}

// client/src/EngramDetail.tsx
var import_react7 = require("react");
var import_jsx_runtime7 = require("react/jsx-runtime");
var KIND_COLORS = {
  preference: "#b45309",
  decision: "#2563eb",
  error: "#dc2626",
  procedure: "#7c3aed",
  fact: "#059669",
  insight: "#d97706",
  handoff: "#0891b2",
  task: "#4f46e5"
};
var KIND_LABEL = {
  preference: tr("\u504F\u597D"),
  decision: tr("\u51B3\u5B9A"),
  error: tr("\u9519\u8BEF"),
  procedure: tr("\u6D41\u7A0B"),
  fact: tr("\u4E8B\u5B9E"),
  insight: tr("\u6D1E\u5BDF"),
  handoff: tr("\u4EA4\u63A5"),
  task: tr("\u4EFB\u52A1")
};
var kindLabel = (kind) => tr(KIND_LABEL[kind] ?? kind);
var REL_COLORS = {
  depends_on: "#d97706",
  implements: "#2563eb",
  refines: "#7c3aed",
  contradicts: "#dc2626",
  tracks: "#059669"
};
function fmtDate(ts) {
  if (!ts) return "\u2013";
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function daysLeft(ts) {
  if (ts === null || ts === void 0) return "\u221E";
  const days = Math.ceil((ts - Date.now()) / 864e5);
  return days > 0 ? `${days}d` : tr("\u5DF2\u8FC7\u671F");
}
function gapsOf(t) {
  const gaps = [];
  if (!t.artifact) gaps.push("artifact");
  if (!t.evaluation) gaps.push("evaluation");
  if (!t.memoryRefs || t.memoryRefs.length === 0) gaps.push("memory_ref");
  return gaps;
}
function EngramDetail({ target, api, tasks, nodes, links, memories = [], onClose, onNavigateMemory, onChanged }) {
  const { dark, vars } = useEngramTheme();
  const [gArt, setGArt] = (0, import_react7.useState)("");
  const [gEval, setGEval] = (0, import_react7.useState)("");
  const [gRefs, setGRefs] = (0, import_react7.useState)("");
  const [busy, setBusy] = (0, import_react7.useState)(false);
  const [closing, setClosing] = (0, import_react7.useState)(false);
  const [notice, setNotice] = (0, import_react7.useState)(null);
  const task = target.kind === "task" ? tasks.find((t) => t.id === target.id) ?? null : null;
  const node = target.kind === "node" ? nodes.find((n) => n.id === target.id) ?? null : null;
  const link = target.kind === "link" ? target.link : null;
  const nameOf = (0, import_react7.useMemo)(() => {
    const nodeName = (id) => nodes.find((n) => n.id === id)?.name;
    const taskName = (id) => tasks.find((t) => t.id === id)?.name;
    return (id) => nodeName(id) ?? taskName(id) ?? id;
  }, [nodes, tasks]);
  const incident = (0, import_react7.useMemo)(() => {
    if (target.kind !== "node" || !node) return [];
    return links.filter((l) => l.source === node.id || l.target === node.id).map((l) => ({ l, outgoing: l.source === node.id }));
  }, [links, node, target.kind]);
  const memoryLinks = (0, import_react7.useMemo)(() => {
    if (target.kind !== "memory") return null;
    const m = target.memory;
    return {
      m,
      replacedBy: memories.filter((x) => x.status === "active" && x.supersedes === m.id),
      contradictedBy: memories.filter((x) => x.status === "active" && x.contradicts === m.id)
    };
  }, [target, memories]);
  const hb2 = {
    root: {
      ...vars,
      border: "1px solid var(--dsh-color-border, #d1d5db)",
      borderRadius: 12,
      background: dark ? "rgba(10,14,22,.55)" : "var(--dsh-color-surface, #ffffff)",
      boxShadow: "0 1px 2px rgba(15,23,42,.05), 0 8px 24px rgba(15,23,42,.07)",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      maxHeight: "72vh"
    },
    head: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "10px 12px",
      borderBottom: "1px solid var(--dsh-color-border, #e5e7eb)",
      background: dark ? "rgba(15,23,42,.6)" : "rgba(15,23,42,.04)"
    },
    title: { fontWeight: 700, fontSize: 13, flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    close: { border: "none", background: "none", cursor: "pointer", fontSize: 13, color: "var(--dsh-color-muted, #6b7280)", padding: "2px 6px", borderRadius: 6 },
    body: { padding: "10px 12px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, fontSize: 12.5 },
    kv: { display: "flex", flexDirection: "column", gap: 3 },
    k: { fontSize: 10.5, fontWeight: 700, color: "var(--dsh-color-muted-weak, #9ca3af)", textTransform: "uppercase", letterSpacing: 0.4 },
    v: { color: "var(--dsh-color-muted-strong, #374151)", wordBreak: "break-word", lineHeight: 1.5 },
    mono: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 11 },
    badge: { fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 999, color: "#fff" },
    tag: { fontSize: 11, padding: "1px 8px", borderRadius: 999, background: "var(--dsh-color-hover-bg, #f3f4f6)", color: "var(--dsh-color-muted, #6b7280)", border: "1px solid var(--dsh-color-border, #e5e7eb)" },
    chip: { fontSize: 11, padding: "2px 9px", borderRadius: 999, background: "rgba(37,99,235,.1)", color: "#2563eb", border: "1px solid rgba(37,99,235,.25)", cursor: "pointer" },
    chipSup: { fontSize: 11, padding: "2px 9px", borderRadius: 999, background: "rgba(124,58,237,.1)", color: "#7c3aed", border: "1px solid rgba(124,58,237,.25)", cursor: "pointer" },
    chipDanger: { fontSize: 11, padding: "2px 9px", borderRadius: 999, background: "rgba(220,38,38,.1)", color: "#dc2626", border: "1px solid rgba(220,38,38,.25)", cursor: "pointer" },
    input: { fontSize: 12, padding: "5px 8px", border: "1px solid var(--dsh-color-border, #d1d5db)", borderRadius: 8, background: "var(--dsh-color-surface, #ffffff)", color: "var(--dsh-color-muted-strong, #374151)", width: "100%", boxSizing: "border-box" },
    btn: { fontSize: 11.5, fontWeight: 600, padding: "5px 10px", borderRadius: 8, cursor: "pointer", border: "1px solid var(--dsh-color-border, #d1d5db)", background: "transparent", color: "var(--dsh-color-muted-strong, #374151)" },
    btnPrimary: { fontSize: 11.5, fontWeight: 700, padding: "5px 12px", borderRadius: 8, cursor: "pointer", border: "none", background: "#2563eb", color: "#fff" },
    relRow: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: 12 },
    relType: { border: "1px dashed var(--dsh-color-border, #cbd5e1)", borderRadius: 999, padding: "1px 7px", fontSize: 11, color: "var(--dsh-color-muted, #6b7280)" },
    dot: { width: 8, height: 8, borderRadius: 999, display: "inline-block" },
    section: { marginTop: 2 }
  };
  async function submitClose() {
    if (!task) return;
    setBusy(true);
    setNotice(null);
    try {
      const refs = gRefs.split(/[,，\s]+/).map((s4) => s4.trim()).filter(Boolean);
      const res = await api.closeTask(task.workspace, task.id, { artifact: gArt.trim() || void 0, evaluation: gEval.trim() || void 0, memoryRefs: refs.length ? refs : void 0 });
      setNotice(res.state === "stable" ? tr(`\u5DF2\u95ED\u73AF \u2192 STABLE \u2713`) : tr("\u4ECD\u6709\u7F3A\u53E3\uFF1A{0}{1}", { "0": (res.gaps ?? []).join(", ") || "\u2014", "1": res.artifactReason ? `\uFF08${res.artifactReason}\uFF09` : "" }));
      onChanged?.();
    } catch (e) {
      setNotice(tr("\u5173\u95ED\u5931\u8D25\uFF1A{0}", { "0": e instanceof Error ? e.message : String(e) }));
    } finally {
      setBusy(false);
    }
  }
  const kindBadge = (kind, label) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...hb2.badge, background: KIND_COLORS[kind] ?? "#6b7280" }, children: label });
  const headerTitle = target.kind === "task" ? task?.name ?? target.id : target.kind === "memory" ? target.memory.text.slice(0, 40) : target.kind === "node" ? node?.name ?? target.id : link ? nameOf(link.source) : "";
  const headerKind = target.kind === "task" ? task?.state === "stable" ? { k: "task", label: "STABLE" } : task ? { k: "task", label: task.state === "draft" ? "DRAFT" : tr("\u4EFB\u52A1") } : { k: "task", label: tr("\u4EFB\u52A1") } : target.kind === "memory" ? { k: target.memory.kind, label: kindLabel(target.memory.kind) } : target.kind === "node" ? { k: "node", label: node?.kind || tr("\u8282\u70B9") } : { k: "link", label: tr("\u5173\u7CFB") };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.root, children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.head, children: [
      kindBadge(headerKind.k, headerKind.label),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.title, title: headerTitle, children: headerTitle }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { style: hb2.close, onClick: onClose, "aria-label": tr("\u5173\u95ED\u8BE6\u60C5"), children: "\u2715" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.body, children: [
      target.kind === "task" && !task && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.v, children: tr("\u4EFB\u52A1\u4E0D\u5B58\u5728\uFF08\u53EF\u80FD\u5DF2\u88AB\u5173\u95ED/\u5F52\u6863\uFF09\u3002") }),
      target.kind === "task" && task && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(EvidenceRing, { artifact: Boolean(task.artifact), evaluation: Boolean(task.evaluation), refs: (task.memoryRefs?.length ?? 0) > 0, size: 40 }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { fontSize: 12, fontWeight: 700 }, children: task.name }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.mono, children: [
              task.id,
              " \xB7 ",
              task.workspace
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u72B6\u6001") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", gap: 5, alignItems: "center", flexWrap: "wrap", marginTop: 3 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...hb2.badge, background: task.state === "stable" ? "#059669" : task.state === "draft" ? "#6b7280" : gapsOf(task).length === 0 ? "#2563eb" : "#d97706" }, children: task.state === "stable" ? "STABLE" : task.state === "draft" ? "DRAFT" : gapsOf(task).length === 0 ? "READY" : "ACTIVE" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: hb2.tag, children: tr("\u521B\u5EFA {0}", { "0": fmtDate(task.createdAt) }) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: hb2.tag, children: tr("\u66F4\u65B0 {0}", { "0": fmtDate(task.updatedAt) }) })
          ] })
        ] }),
        task.description && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u63CF\u8FF0") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { ...hb2.v, marginTop: 3 }, children: task.description })
        ] }),
        task.state === "active" && gapsOf(task).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u8BC1\u636E\u7F3A\u53E3") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { display: "flex", gap: 5, flexWrap: "wrap", marginTop: 3 }, children: gapsOf(task).map((g) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: hb2.tag, children: [
            g,
            " \u2717"
          ] }, g)) })
        ] }),
        task.artifact && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: "artifact" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { ...hb2.mono, marginTop: 3, color: "#059669" }, children: [
            "\u2713 ",
            task.artifact
          ] })
        ] }),
        task.evaluation && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: "evaluation" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { marginTop: 3, color: "#059669" }, children: [
            "\u2713 ",
            task.evaluation
          ] })
        ] }),
        task.memoryRefs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u8BB0\u5FC6\u5F15\u7528") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { display: "flex", gap: 5, flexWrap: "wrap", marginTop: 3 }, children: task.memoryRefs.map((r) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: hb2.chip, title: tr("\u6253\u5F00\u8BB0\u5FC6 {0}", { "0": r }), onClick: () => onNavigateMemory(r), children: [
            "#",
            r.slice(0, 8)
          ] }, r)) })
        ] }),
        task.state === "active" && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { marginTop: 4, padding: 8, border: "1px solid var(--dsh-color-border, #d1d5db)", borderRadius: 10, background: dark ? "rgba(15,23,42,.35)" : "rgba(15,23,42,.03)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { fontSize: 11, color: "var(--dsh-color-muted, #6b7280)", marginBottom: 6 }, children: tr("\u8865\u9F50\u8BC1\u636E \u2192 \u5173\u95ED\uFF08\u4E09\u9879\u5168\u9F50\u8F6C STABLE\uFF09") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { style: hb2.input, placeholder: tr("artifact \u4EA7\u7269\uFF08\u6587\u4EF6/PR/\u8DEF\uFF09"), value: gArt, onChange: (e) => setGArt(e.target.value) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { style: hb2.input, placeholder: tr("evaluation \u8BC4\u4F30\uFF08\u6D4B\u8BD5/\u8BC4\u5BA1/\u5206\u6570\uFF09"), value: gEval, onChange: (e) => setGEval(e.target.value) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { style: hb2.input, placeholder: tr("memory_refs\uFF08#id, \u9017\u53F7\u5206\u9694\uFF09"), value: gRefs, onChange: (e) => setGRefs(e.target.value) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { style: hb2.btnPrimary, disabled: busy, onClick: () => setClosing(true), children: busy ? "\u2026" : tr("\u6309\u8BC1\u636E\u95ED\u73AF") }),
              closing && !busy && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)", alignSelf: "center" }, children: tr("\u786E\u8BA4\u63D0\u4EA4\uFF1F") }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { style: hb2.btn, onClick: () => {
                  void submitClose();
                  setClosing(false);
                }, children: tr("\u786E\u8BA4") }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { style: hb2.btn, onClick: () => setClosing(false), children: tr("\u53D6\u6D88") })
              ] })
            ] })
          ] })
        ] }),
        task.state === "stable" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { fontSize: 11.5, color: "#059669", fontWeight: 700 }, children: tr("\u5DF2\u95ED\u73AF \u2713 \u2014 \u5168\u90E8\u8BC1\u636E\u95E8\u5DF2\u6EE1\u8DB3\uFF0C\u53EF\u4EE5\u4ECE\u770B\u677F/\u6E05\u5355\u79FB\u9664") }),
        notice && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { fontSize: 11.5, fontWeight: 600, color: "#d97706" }, children: notice })
      ] }),
      target.kind === "memory" && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", alignItems: "flex-start", gap: 6 }, children: [
          kindBadge(target.memory.kind, kindLabel(target.memory.kind)),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: hb2.tag, children: [
            "signal ",
            target.memory.signal.toFixed(2)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: hb2.tag, children: [
            "hits ",
            target.memory.hits
          ] }),
          target.memory.status === "archived" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: hb2.tag, children: "archived" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u5185\u5BB9") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { ...hb2.v, whiteSpace: "pre-wrap", background: dark ? "rgba(15,23,42,.5)" : "rgba(15,23,42,.05)", borderRadius: 8, padding: 8, marginTop: 3 }, children: target.memory.text })
        ] }),
        target.memory.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u6807\u7B7E") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { display: "flex", gap: 5, flexWrap: "wrap", marginTop: 3 }, children: target.memory.tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: hb2.tag, children: [
            "#",
            t
          ] }, t)) })
        ] }),
        memoryLinks && (memoryLinks.m.supersedes || memoryLinks.m.contradicts || memoryLinks.replacedBy.length > 0 || memoryLinks.contradictedBy.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u66FF\u6362 / \u51B2\u7A81") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", gap: 5, flexWrap: "wrap", marginTop: 3 }, children: [
            memoryLinks.m.supersedes && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: hb2.chipSup, title: tr("\u672C\u6761\u66FF\u4EE3 {0}\uFF08\u65E7\u884C\u4FDD\u7559\u3001\u53EC\u56DE\u964D\u7EA7\uFF09", { "0": memoryLinks.m.supersedes }), onClick: () => onNavigateMemory(memoryLinks.m.supersedes), children: tr("\u66FF\u4EE3 #{0}", { "0": memoryLinks.m.supersedes.slice(0, 8) }) }),
            memoryLinks.m.contradicts && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: hb2.chipDanger, title: tr("\u672C\u6761\u4E0E {0} \u51B2\u7A81\uFF08\u4E24\u6761\u90FD\u4FDD\u7559\uFF09", { "0": memoryLinks.m.contradicts }), onClick: () => onNavigateMemory(memoryLinks.m.contradicts), children: tr("\u51B2\u7A81 #{0}", { "0": memoryLinks.m.contradicts.slice(0, 8) }) }),
            memoryLinks.replacedBy.map((x) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: hb2.chipSup, title: tr("\u5DF2\u88AB {0}\u2026 \u66FF\u4EE3", { "0": x.text.slice(0, 40) }), onClick: () => onNavigateMemory(x.id), children: tr("\u2190 \u88AB #{0} \u66FF\u4EE3", { "0": x.id.slice(0, 8) }) }, x.id)),
            memoryLinks.contradictedBy.map((x) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: hb2.chipDanger, title: tr("{0}\u2026 \u4E0E\u672C\u6761\u51B2\u7A81", { "0": x.text.slice(0, 40) }), onClick: () => onNavigateMemory(x.id), children: [
              "\u21C4 #",
              x.id.slice(0, 8),
              " ",
              tr(" \u51B2\u7A81")
            ] }, x.id))
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u5143\u6570\u636E") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 2, marginTop: 3, fontSize: 11.5, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: "var(--dsh-color-muted, #6b7280)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "id   ",
              target.memory.id
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "ws   ",
              target.memory.workspace
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "entity ",
              target.memory.entity ?? "\u2014"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "session ",
              target.memory.sessionId,
              " \xB7 seq ",
              target.memory.seq
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "created ",
              fmtDate(target.memory.createdAt),
              " \xB7 updated ",
              fmtDate(target.memory.updatedAt)
            ] }),
            target.memory.source && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "source ",
              target.memory.source
            ] }),
            target.memory.conditions && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "conditions ",
              target.memory.conditions
            ] }),
            target.memory.filePath && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "file ",
              target.memory.filePath
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "TTL ",
              daysLeft(target.memory.expiresAt)
            ] })
          ] })
        ] })
      ] }),
      target.kind === "node" && !node && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.v, children: tr("\u8282\u70B9\u4E0D\u5B58\u5728\u3002") }),
      target.kind === "node" && node && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          kindBadge("node", node.kind || tr("\u8282\u70B9")),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { fontWeight: 700, fontSize: 13 }, children: node.name })
        ] }),
        node.description && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u63CF\u8FF0") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { ...hb2.v, marginTop: 3 }, children: node.description })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u5143\u6570\u636E") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { marginTop: 3, fontSize: 11.5, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: "var(--dsh-color-muted, #6b7280)", display: "flex", flexDirection: "column", gap: 2 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              node.id,
              " \xB7 ",
              node.workspace
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "created ",
              fmtDate(node.createdAt)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u5173\u8054\u5173\u7CFB\uFF08{0}\uFF09", { "0": incident.length }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 5, marginTop: 3 }, children: [
            incident.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.v, children: tr("\u6682\u65E0\u5173\u7CFB \u2014 \u7528 esr_link \u5173\u8054") }),
            incident.map(({ l, outgoing }) => {
              const other = outgoing ? l.target : l.source;
              const color = REL_COLORS[l.relation] ?? "#6b7280";
              return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.relRow, children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...hb2.dot, background: color } }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "mono", style: { fontSize: 11 }, children: [
                  outgoing ? "\u2192" : "\u2190",
                  " ",
                  nameOf(other)
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: hb2.relType, children: l.relation }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: { fontSize: 11, color: "var(--dsh-color-muted-weak, #9ca3af)" }, children: [
                  Math.round(l.confidence * 100),
                  "%"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { fontSize: 11, color: "var(--dsh-color-muted-weak, #9ca3af)" }, children: fmtDate(l.createdAt) })
              ] }, l.id);
            })
          ] })
        ] })
      ] }),
      target.kind === "link" && link && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.relRow, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "mono", style: { fontSize: 12, fontWeight: 600 }, children: nameOf(link.source) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...hb2.relType, color: REL_COLORS[link.relation] ?? "var(--dsh-color-muted, #6b7280)", borderColor: (REL_COLORS[link.relation] ?? "#cbd5e1") + "66" }, children: link.relation }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { "aria-hidden": true, children: "\u2192" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "mono", style: { fontSize: 12, fontWeight: 600 }, children: nameOf(link.target) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: hb2.section, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: hb2.k, children: tr("\u5143\u6570\u636E") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { marginTop: 3, fontSize: 11.5, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: "var(--dsh-color-muted, #6b7280)", display: "flex", flexDirection: "column", gap: 2 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "id ",
              link.id,
              " \xB7 ",
              link.workspace
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "confidence ",
              Math.round(link.confidence * 100),
              "%"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "created ",
              fmtDate(link.createdAt)
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              link.source,
              " \u2192 ",
              link.target
            ] })
          ] })
        ] })
      ] })
    ] })
  ] });
}

// client/src/EngramSection.tsx
var import_jsx_runtime8 = require("react/jsx-runtime");
function signedTokens(n) {
  const sign = n > 0 ? "+" : n < 0 ? "\u2212" : "";
  const abs = Math.abs(n);
  return abs >= 1e3 ? `${sign}${(abs / 1e3).toFixed(1)}k` : `${sign}${abs}`;
}
var KIND_COLORS2 = {
  preference: "#b45309",
  episode: "#0e7490",
  decision: "#2563eb",
  error: "#dc2626",
  procedure: "#7c3aed",
  fact: "#059669",
  insight: "#d97706",
  handoff: "#0891b2",
  task: "#4f46e5"
};
var KIND_LABEL2 = {
  preference: tr("\u504F\u597D"),
  decision: tr("\u51B3\u5B9A"),
  error: tr("\u9519\u8BEF"),
  procedure: tr("\u6D41\u7A0B"),
  fact: tr("\u4E8B\u5B9E"),
  insight: tr("\u6D1E\u5BDF"),
  handoff: tr("\u4EA4\u63A5"),
  task: tr("\u4EFB\u52A1")
};
var kindLabel2 = (kind) => tr(KIND_LABEL2[kind] ?? kind);
var s3 = {
  root: { padding: "2px 4px 40px" },
  h1: { fontSize: 20, fontWeight: 700, margin: "0 0 4px" },
  sub: { color: "var(--dsh-color-muted, #6b7280)", fontSize: 12, margin: "0 0 16px" },
  stats: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8, marginBottom: 16 },
  card: {
    border: "1px solid var(--dsh-color-border, #e5e7eb)",
    borderRadius: 12,
    padding: "10px 12px",
    background: "var(--dsh-color-surface, #ffffff)",
    boxShadow: "0 1px 2px rgba(15,23,42,.04), 0 2px 8px rgba(15,23,42,.03)"
  },
  cardNum: { fontSize: 22, fontWeight: 700, lineHeight: 1.2 },
  cardLabel: { color: "var(--dsh-color-muted, #6b7280)", fontSize: 11, marginTop: 2 },
  row: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 },
  input: {
    border: "1px solid var(--dsh-color-border, #d1d5db)",
    borderRadius: 6,
    padding: "5px 8px",
    fontSize: 13,
    background: "var(--dsh-color-surface, #fff)",
    color: "inherit"
  },
  btn: {
    border: "1px solid var(--dsh-color-border, #d1d5db)",
    borderRadius: 8,
    padding: "5px 11px",
    fontSize: 12,
    cursor: "pointer",
    background: "var(--dsh-color-surface, #fff)",
    transition: "background .15s ease, border-color .15s ease"
  },
  btnPrimary: {
    border: "1px solid transparent",
    borderRadius: 8,
    padding: "5px 11px",
    fontSize: 12,
    cursor: "pointer",
    color: "#fff",
    background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)",
    boxShadow: "0 1px 3px rgba(99,102,241,.35)",
    transition: "opacity .15s ease"
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 12.5, tableLayout: "fixed" },
  clamp3: { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", maxHeight: 60, minHeight: 18, lineHeight: 1.5, wordBreak: "break-word", whiteSpace: "normal" },
  expanded: { whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.5 },
  linkBtn: { border: "none", background: "none", padding: 0, fontSize: 11.5, cursor: "pointer", color: "var(--dsh-color-primary, #2563eb)", textDecoration: "underline" },
  pageBar: { display: "flex", alignItems: "center", gap: 8, marginTop: 8, fontSize: 12.5, color: "var(--dsh-color-muted, #6b7280)", flexWrap: "wrap" },
  tabBar: {
    display: "inline-flex",
    gap: 4,
    padding: 3,
    background: "var(--dsh-color-hover-bg, #f3f4f6)",
    borderRadius: 999,
    marginBottom: 14
  },
  tab: {
    border: "none",
    background: "none",
    padding: "6px 16px",
    fontSize: 13,
    cursor: "pointer",
    color: "var(--dsh-color-muted, #6b7280)",
    borderRadius: 999,
    fontWeight: 600,
    margin: 0,
    transition: "background .16s ease, color .16s ease"
  },
  tabActive: {
    border: "none",
    background: "var(--dsh-color-surface, #fff)",
    color: "var(--dsh-color-primary, #2563eb)",
    padding: "6px 16px",
    fontSize: 13,
    cursor: "pointer",
    borderRadius: 999,
    fontWeight: 700,
    margin: 0,
    boxShadow: "0 1px 3px rgba(15,23,42,.10)"
  },
  th: {
    textAlign: "left",
    padding: "6px 8px",
    borderBottom: "1px solid var(--dsh-color-border, #e5e7eb)",
    color: "var(--dsh-color-muted, #6b7280)",
    fontWeight: 600,
    whiteSpace: "nowrap"
  },
  td: { padding: "6px 8px", borderBottom: "1px solid var(--dsh-color-border, #f3f4f6)", verticalAlign: "top" },
  wsHead: {
    padding: "8px 8px 4px",
    fontSize: 12.5,
    fontWeight: 600,
    color: "var(--dsh-color-muted, #4b5563)",
    background: "var(--dsh-color-hover-bg, #f3f4f6)",
    borderBottom: "1px solid var(--dsh-color-border, #e5e7eb)"
  },
  badge: { display: "inline-block", borderRadius: 5, padding: "1px 6px", fontSize: 11, color: "#fff", whiteSpace: "nowrap" },
  tag: {
    display: "inline-block",
    borderRadius: 4,
    padding: "0 5px",
    fontSize: 11,
    marginRight: 4,
    background: "var(--dsh-color-hover-bg, #f3f4f6)"
  },
  panelTitle: { fontSize: 14, fontWeight: 700, margin: "18px 0 6px" },
  groupLabel: { fontSize: 12.5, fontWeight: 600, color: "var(--dsh-color-muted, #4b5563)", margin: "8px 0 4px" },
  mono: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 11.5, color: "var(--dsh-color-muted, #4b5563)" },
  empty: { color: "var(--dsh-color-muted, #9ca3af)", fontSize: 12.5, padding: "14px 4px" },
  error: { color: "#dc2626", fontSize: 12.5, marginBottom: 10 },
  subPanel: {
    border: "1px solid var(--dsh-color-border, #e5e7eb)",
    borderRadius: 12,
    padding: "10px 12px",
    marginBottom: 10,
    background: "var(--dsh-color-surface, #fff)",
    boxShadow: "0 1px 2px rgba(15,23,42,.03)"
  },
  relRow: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
    padding: "5px 8px",
    borderRadius: 10,
    border: "1px solid var(--dsh-color-border, #f3f4f6)",
    background: "var(--dsh-color-hover-bg, #f8fafc)"
  },
  nodePill: {
    display: "inline-flex",
    alignItems: "center",
    maxWidth: 220,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    borderRadius: 8,
    padding: "2px 9px",
    fontSize: 12,
    fontWeight: 600,
    background: "rgba(99,102,241,.12)",
    color: "#4338ca"
  }
};
function fmtDate2(ts) {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}-${dd} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
var MEM_PAGE_SIZE = 20;
function daysLeft2(ts) {
  if (ts === null || ts === void 0) return "\u221E";
  const days = Math.ceil((ts - Date.now()) / 864e5);
  return days > 0 ? `${days}d` : "expired";
}
function StatCard({ num, label }) {
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.card, children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.cardNum, children: num }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.cardLabel, children: label })
  ] });
}
function groupByWorkspace(items) {
  const groups = /* @__PURE__ */ new Map();
  for (const m of items) {
    const list = groups.get(m.workspace) ?? [];
    list.push(m);
    groups.set(m.workspace, list);
  }
  return [...groups.entries()].sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])
  );
}
function EngramSection({ api, t, scope }) {
  const [overview, setOverview] = (0, import_react8.useState)(null);
  const [memories, setMemories] = (0, import_react8.useState)([]);
  const [tasks, setTasks] = (0, import_react8.useState)([]);
  const [links, setLinks] = (0, import_react8.useState)([]);
  const [nodes, setNodes] = (0, import_react8.useState)([]);
  const [approvals, setApprovals] = (0, import_react8.useState)([]);
  const [approvalBusy, setApprovalBusy] = (0, import_react8.useState)(null);
  const [detail, setDetail] = (0, import_react8.useState)(null);
  const [detailNotice, setDetailNotice] = (0, import_react8.useState)(null);
  const [error, setError] = (0, import_react8.useState)(null);
  const [workspace, setWorkspace] = (0, import_react8.useState)("");
  const [kind, setKind] = (0, import_react8.useState)("");
  const [status, setStatus] = (0, import_react8.useState)("active");
  const [q, setQ] = (0, import_react8.useState)("");
  const [busy, setBusy] = (0, import_react8.useState)(false);
  const [memPage, setMemPage] = (0, import_react8.useState)(0);
  const [expandedRows, setExpandedRows] = (0, import_react8.useState)(/* @__PURE__ */ new Set());
  const [selected, setSelected] = (0, import_react8.useState)(/* @__PURE__ */ new Set());
  const [batchBusy, setBatchBusy] = (0, import_react8.useState)(false);
  const [view, setView] = (0, import_react8.useState)("mem");
  const [esrGraph, setEsrGraph] = (0, import_react8.useState)(false);
  const [gcDryRun, setGcDryRun] = (0, import_react8.useState)(true);
  const [gcReport, setGcReport] = (0, import_react8.useState)(null);
  const [gcRunning, setGcRunning] = (0, import_react8.useState)(false);
  const [newTaskWs, setNewTaskWs] = (0, import_react8.useState)("");
  const [newTaskName, setNewTaskName] = (0, import_react8.useState)("");
  const [newTaskDesc, setNewTaskDesc] = (0, import_react8.useState)("");
  const [newTaskBusy, setNewTaskBusy] = (0, import_react8.useState)(false);
  const [closeFor, setCloseFor] = (0, import_react8.useState)(null);
  const [closeArtifact, setCloseArtifact] = (0, import_react8.useState)("");
  const [closeEval, setCloseEval] = (0, import_react8.useState)("");
  const [closeRefs, setCloseRefs] = (0, import_react8.useState)("");
  const [closeBusy, setCloseBusy] = (0, import_react8.useState)(false);
  const [importDump, setImportDump] = (0, import_react8.useState)(null);
  const [importName, setImportName] = (0, import_react8.useState)("");
  const [importMode, setImportMode] = (0, import_react8.useState)("merge");
  const [importDryRun, setImportDryRun] = (0, import_react8.useState)(true);
  const [importReplaceOk, setImportReplaceOk] = (0, import_react8.useState)(false);
  const [importBusy, setImportBusy] = (0, import_react8.useState)(false);
  const [importReport, setImportReport] = (0, import_react8.useState)(null);
  const [dataError, setDataError] = (0, import_react8.useState)(null);
  const refresh = (0, import_react8.useCallback)(async () => {
    setBusy(true);
    setError(null);
    try {
      const ov = await api.overview();
      setOverview(ov);
      const wsList = workspace ? [workspace] : Object.keys(ov.workspaces);
      const approvalGroups = await Promise.all(wsList.map((w) => api.approvals(w).catch(() => ({ items: [] }))));
      const [mem, taskGroups2, linkGroups2, nodeGroups2] = await Promise.all([
        api.memories({
          workspace: workspace || void 0,
          q: q || void 0,
          kind: kind || void 0,
          status: status === "all" ? void 0 : status
        }),
        Promise.all(wsList.map((w) => api.tasks(w, true))),
        Promise.all(wsList.map((w) => api.links(w))),
        Promise.all(wsList.map((w) => api.nodes(w)))
      ]);
      setMemories(mem.items);
      setTasks(taskGroups2.flatMap((x) => x.items));
      setLinks(linkGroups2.flatMap((x) => x.items));
      setNodes(nodeGroups2.flatMap((x) => x.items));
      setApprovals(approvalGroups.flatMap((x) => x.items));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [api, workspace, q, kind, status]);
  (0, import_react8.useEffect)(() => {
    void refresh();
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);
  const workspaces = (0, import_react8.useMemo)(() => overview ? Object.keys(overview.workspaces) : [], [overview]);
  const kindsPresent = (0, import_react8.useMemo)(() => overview ? Object.keys(overview.kinds) : [], [overview]);
  const previewDefault = (0, import_react8.useMemo)(() => {
    if (workspace !== "") return workspace;
    if (!overview) return "";
    let best = "";
    let bestN = -1;
    for (const ws of Object.keys(overview.workspaces)) {
      const c = overview.workspaces[ws] ?? {};
      const n = (c.memories ?? 0) + (c.tasks ?? 0) + (c.links ?? 0) + (c.nodes ?? 0);
      if (n > bestN) {
        bestN = n;
        best = ws;
      }
    }
    return best;
  }, [workspace, overview]);
  const nameOf = (0, import_react8.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const n of nodes) map.set(n.id, n.name);
    for (const t2 of tasks) map.set(t2.id, t2.name);
    return (id) => map.get(id) ?? id;
  }, [nodes, tasks]);
  const supersedeIndex = (0, import_react8.useMemo)(() => {
    const replacedBy = /* @__PURE__ */ new Map();
    const contradictedBy = /* @__PURE__ */ new Map();
    for (const m of memories) {
      if (m.status !== "active") continue;
      if (m.supersedes) {
        const list = replacedBy.get(m.supersedes) ?? [];
        list.push(m);
        replacedBy.set(m.supersedes, list);
      }
      if (m.contradicts) {
        const list = contradictedBy.get(m.contradicts) ?? [];
        list.push(m);
        contradictedBy.set(m.contradicts, list);
      }
    }
    return { replacedBy, contradictedBy };
  }, [memories]);
  (0, import_react8.useEffect)(() => {
    if (!newTaskWs && workspaces.length > 0 && !workspace) setNewTaskWs(workspaces[0]);
  }, [newTaskWs, workspaces, workspace]);
  const cfg = overview?.config ?? null;
  const act = async (fn) => {
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const toggleExpand = (id) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const runGc = async () => {
    setGcRunning(true);
    setError(null);
    try {
      const { report } = await api.gc(workspace || void 0, gcDryRun);
      setGcReport(report);
      if (!gcDryRun) await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setGcRunning(false);
    }
  };
  const downloadExport = async () => {
    setDataError(null);
    try {
      const dump = await api.exportData(workspace || void 0);
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safe = (workspace || "all").replace(/[^a-zA-Z0-9._-]+/g, "_");
      a.href = url;
      a.download = `dsh-engram-export-${safe}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setDataError(e instanceof Error ? e.message : String(e));
    }
  };
  const pickImportFile = async (file) => {
    setDataError(null);
    setImportReport(null);
    setImportDump(null);
    setImportName("");
    if (!file) return;
    try {
      const text = await file.text();
      setImportDump(JSON.parse(text));
      setImportName(file.name);
    } catch (e) {
      setDataError(tr("\u65E0\u6CD5\u89E3\u6790 {0}\uFF1A{1}", { "0": file.name, "1": e instanceof Error ? e.message : String(e) }));
    }
  };
  const runImport = async () => {
    if (importDump === null) return;
    if (importMode === "replace" && !importReplaceOk) {
      setDataError(tr("\u66FF\u6362\u6A21\u5F0F\u4F1A\u5148\u6E05\u7A7A\u76EE\u6807\u5DE5\u4F5C\u533A \u2014 \u8BF7\u5148\u52FE\u9009\u786E\u8BA4"));
      return;
    }
    setImportBusy(true);
    setDataError(null);
    try {
      const report = await api.importData({
        payload: importDump,
        mode: importMode,
        dryRun: importDryRun,
        workspace: workspace || void 0,
        confirm: importMode === "replace" ? "restore" : void 0
      });
      setImportReport(report);
      if (!report.dryRun) await refresh();
    } catch (e) {
      setDataError(e instanceof Error ? e.message : String(e));
    } finally {
      setImportBusy(false);
    }
  };
  const groupedRows = workspace === "" ? groupByWorkspace(memories) : [[workspace, memories]];
  const taskGroups = workspace === "" ? groupByWorkspace(tasks) : [[workspace, tasks]];
  const linkGroups = workspace === "" ? groupByWorkspace(links) : [[workspace, links]];
  const nodeGroups = workspace === "" ? groupByWorkspace(nodes) : [[workspace, nodes]];
  const flatRows = [];
  for (const [ws, items] of groupedRows) {
    if (workspace === "") flatRows.push({ kind: "head", ws, count: items.length });
    for (const m of items) flatRows.push({ kind: "row", m });
  }
  const memPageCount = Math.max(1, Math.ceil(flatRows.length / MEM_PAGE_SIZE));
  const memPageSafe = Math.min(memPage, memPageCount - 1);
  const memPageRows = flatRows.slice(memPageSafe * MEM_PAGE_SIZE, (memPageSafe + 1) * MEM_PAGE_SIZE);
  const selKey = (m) => `${m.workspace}\0${m.id}`;
  const filteredMems = [];
  for (const r of flatRows) if (r.kind === "row") filteredMems.push(r.m);
  const pageMems = [];
  for (const r of memPageRows) if (r.kind === "row") pageMems.push(r.m);
  const selectedMems = filteredMems.filter((m) => selected.has(selKey(m)));
  const pageAllSelected = pageMems.length > 0 && pageMems.every((m) => selected.has(selKey(m)));
  const toggleSelect = (m) => setSelected((prev) => {
    const next = new Set(prev);
    const k = selKey(m);
    if (next.has(k)) next.delete(k);
    else next.add(k);
    return next;
  });
  const selectMany = (list, on) => setSelected((prev) => {
    const next = new Set(prev);
    for (const m of list) {
      if (on) next.add(selKey(m));
      else next.delete(selKey(m));
    }
    return next;
  });
  const isPending = (m) => m.tags.includes("pending");
  const selectedPending = selectedMems.filter(isPending);
  const pendingMems = filteredMems.filter(isPending);
  const confirmMems = async (list) => {
    if (list.length === 0 || batchBusy) return;
    setBatchBusy(true);
    setError(null);
    let failed = 0;
    let lastErr = "";
    for (const m of list) {
      try {
        await api.confirm(m.id, m.workspace);
      } catch (e) {
        failed += 1;
        lastErr = e instanceof Error ? e.message : String(e);
      }
    }
    setSelected(/* @__PURE__ */ new Set());
    setBatchBusy(false);
    if (failed > 0) setError(tr("\u6279\u91CF\u64CD\u4F5C\u5931\u8D25 {0}/{1} \u6761\uFF1A{2}", { "0": failed, "1": list.length, "2": lastErr }));
    await refresh();
  };
  const runBatch = async (op) => {
    const targets = selectedMems;
    if (targets.length === 0 || batchBusy) return;
    const sample = targets.slice(0, 3).map((m) => `- ${m.text.slice(0, 40)}`).join("\n");
    const msg = op === "delete" ? tr("\u6C38\u4E45\u5220\u9664\u9009\u4E2D\u7684 {0} \u6761\u8BB0\u5FC6?\n{1}", { "0": targets.length, "1": sample }) : tr("\u5F52\u6863\u9009\u4E2D\u7684 {0} \u6761\u8BB0\u5FC6?\n{1}", { "0": targets.length, "1": sample });
    if (!window.confirm(msg)) return;
    setBatchBusy(true);
    setError(null);
    let failed = 0;
    let lastErr = "";
    for (const m of targets) {
      try {
        if (op === "delete") await api.remove(m.id, m.workspace);
        else await api.archive(m.id, m.workspace);
      } catch (e) {
        failed += 1;
        lastErr = e instanceof Error ? e.message : String(e);
      }
    }
    setSelected(/* @__PURE__ */ new Set());
    setBatchBusy(false);
    if (failed > 0) setError(tr("\u6279\u91CF\u64CD\u4F5C\u5931\u8D25 {0}/{1} \u6761\uFF1A{2}", { "0": failed, "1": targets.length, "2": lastErr }));
    await refresh();
  };
  (0, import_react8.useEffect)(() => {
    setMemPage(0);
    setSelected(/* @__PURE__ */ new Set());
  }, [workspace, status, kind, q]);
  (0, import_react8.useEffect)(() => {
    if (memPage >= memPageCount) setMemPage(Math.max(0, memPageCount - 1));
  }, [memPage, memPageCount]);
  const toggleApproval = async (item) => {
    setApprovalBusy(item.id);
    setError(null);
    try {
      await api.setApproval(item.workspace ?? workspace, item.id, item.approved ? "revoke" : "approve");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setApprovalBusy(null);
    }
  };
  const createNewTask = async () => {
    const ws = newTaskWs || workspace || workspaces[0] || "";
    if (!ws || newTaskName.trim() === "") return;
    setNewTaskBusy(true);
    setError(null);
    try {
      await api.createTask(ws, newTaskName.trim(), newTaskDesc);
      setNewTaskName("");
      setNewTaskDesc("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setNewTaskBusy(false);
    }
  };
  const submitClose = async (task) => {
    setCloseBusy(true);
    setError(null);
    try {
      const refs = closeRefs.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
      const out = await api.closeTask(task.workspace, task.id, {
        artifact: closeArtifact,
        evaluation: closeEval,
        memoryRefs: refs
      });
      if (out.state === "active") {
        setError(tr("\u8BC1\u636E\u4ECD\u6709\u7F3A\u53E3\uFF1A{0}{1} \u2014 \u4EFB\u52A1\u4FDD\u6301 ACTIVE\uFF0C\u8865\u9F50\u540E\u518D\u63D0\u4EA4", { "0": (out.gaps ?? []).join(", "), "1": out.artifactReason ? `\uFF08${out.artifactReason}\uFF09` : "" }));
      }
      setCloseFor(null);
      setCloseArtifact("");
      setCloseEval("");
      setCloseRefs("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCloseBusy(false);
    }
  };
  const openMemory = (id) => {
    const m = memories.find((mem) => mem.id === id);
    if (m) {
      setDetail({ kind: "memory", memory: m });
      setDetailNotice(null);
    } else {
      setDetailNotice(tr("\u8BB0\u5FC6 {0} \u4E0D\u5728\u5F53\u524D\u52A0\u8F7D\u5217\u8868 \u2014 \u5207\u6362\u5230\u300C\u8BB0\u5FC6\u300D\u9875\u52A0\u8F7D\u540E\u53EF\u7528", { "0": id }));
    }
  };
  const openTask = (id) => {
    setDetail({ kind: "task", id });
    setDetailNotice(null);
  };
  const openNode = (id) => {
    setDetail({ kind: "node", id });
    setDetailNotice(null);
  };
  const indexCost = workspace && overview ? overview.indexes[workspace] : null;
  const gc = overview?.gc ?? null;
  const wsCounts = workspace && overview ? overview.workspaces[workspace] ?? null : null;
  const { vars } = useEngramTheme();
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { ...s3.root, ...vars }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h1", { style: s3.h1, children: tr("Engram \u8BB0\u5FC6") }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { style: s3.sub, children: tr("\u8DE8\u4F1A\u8BDD\u8BB0\u5FC6 \xB7 \u96F6 LLM \u81EA\u52A8\u6355\u83B7 \xB7 \u7B26\u53F7\u7D22\u5F15\u6E10\u8FDB\u62AB\u9732 \u2014 \u6570\u636E\u6E90 ~/.dsh/storages/dsh_engram.json") }),
    error && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.error, children: [
      t("error"),
      ": ",
      error
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.tabBar, children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: view === "mem" ? s3.tabActive : s3.tab, onClick: () => setView("mem"), children: tr("\u8BB0\u5FC6") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: view === "esr" ? s3.tabActive : s3.tab, onClick: () => setView("esr"), children: tr("ESR\uFF08\u4EFB\u52A1 \xB7 \u8282\u70B9 \xB7 \u5173\u7CFB\uFF09") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: view === "preview" ? s3.tabActive : s3.tab, onClick: () => setView("preview"), children: tr("\u6CE8\u5165\u9884\u89C8") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: view === "telemetry" ? s3.tabActive : s3.tab, onClick: () => setView("telemetry"), children: tr("\u9065\u6D4B") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: view === "config" ? s3.tabActive : s3.tab, onClick: () => setView("config"), children: tr("\u8BBE\u7F6E") })
    ] }),
    view !== "config" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { ...s3.row, marginTop: 2 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 700, fontSize: 13 }, children: tr("\u5DE5\u4F5C\u533A\uFF1A") }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("select", { style: s3.input, value: workspace, onChange: (e) => setWorkspace(e.target.value), children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "", children: tr("\u5168\u90E8\u5DE5\u4F5C\u533A") }),
        workspaces.map((ws) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("option", { value: ws, children: [
          ws,
          "\uFF08",
          overview?.workspaces[ws]?.memories ?? 0,
          " ",
          tr(" \u6761\uFF09")
        ] }, ws))
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", gap: 12, alignItems: "flex-start" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { flex: "1 1 auto", minWidth: 0 }, children: [
        view === "mem" && approvals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { ...s3.card, marginBottom: 12, borderColor: "#f0c36d" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontWeight: 700, fontSize: 13, marginBottom: 6 }, children: tr("Playbook \u5F85\u6279\u51C6\uFF08{0} \u6761 / \u5171 {1}\uFF09", { "0": approvals.filter((a) => !a.approved).length, "1": approvals.length }) }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { fontSize: 12, opacity: 0.75, marginBottom: 8 }, children: [
            tr("\u8BC1\u636E\u5DF2\u8FC7\u5173\uFF08\u22653 \u6B21\u9A8C\u8BC1\u300114 \u5929\u5185\uFF09\u3002\u5199\u6587\u4EF6\u7ED9\u5BBF\u4E3B\u5E7F\u544A\u9700\u8981\u4F60\u70B9\u5934 \u2014\u2014 \u8BC1\u636E\u8BC1\u660E\u547D\u4EE4\u8DD1\u901A\u8FC7\uFF0C\u4E0D\u8BC1\u660E\u6307\u4EE4\u662F\u5BF9\u7684\u3002 \u6279\u51C6\u540E\uFF1A"),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { children: "npx dsh-engram skill export" }),
            "\u3002"
          ] }),
          approvals.map((item) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center", padding: "4px 0", fontSize: 12 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("code", { style: { fontWeight: 600 }, children: item.name }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: { opacity: 0.7 }, children: [
              item.id.slice(0, 8),
              " ",
              tr(" \xB7 \u8BC1\u636E {0} \u6B21", { "0": item.evidence })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { opacity: 0.7, flex: "1 1 auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: item.description }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "button",
              {
                style: s3.btn,
                disabled: approvalBusy === item.id,
                onClick: () => void toggleApproval(item),
                children: item.approved ? tr("\u64A4\u9500") : tr("\u6279\u51C6")
              }
            )
          ] }, item.id))
        ] }),
        view === "mem" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          overview && (() => {
            const memNum = wsCounts ? wsCounts.memories : overview.totals.memories;
            const taskNum = wsCounts ? wsCounts.tasks : overview.totals.tasks;
            const linkNum = wsCounts ? wsCounts.links : overview.totals.links;
            const ledgerBucket = overview.ledger ? workspace && overview.ledger.byWorkspace[workspace] || overview.ledger.totals : null;
            return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.stats, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StatCard, { num: String(memNum), label: wsCounts ? tr("\u8BB0\u5FC6 (active)") : tr("\u8BB0\u5FC6 (active, \u5168\u5C40)") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StatCard, { num: String(taskNum), label: wsCounts ? tr("\u4EFB\u52A1 (active)") : tr("\u4EFB\u52A1 (active, \u5168\u5C40)") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StatCard, { num: String(linkNum), label: wsCounts ? tr("\u5173\u7CFB") : tr("\u5173\u7CFB (\u5168\u5C40)") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StatCard, { num: String(wsCounts ? wsCounts.nodes ?? 0 : overview.totals.nodes ?? 0), label: wsCounts ? tr("\u8282\u70B9") : tr("\u8282\u70B9 (\u5168\u5C40)") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StatCard, { num: String(workspaces.length), label: tr("\u5DE5\u4F5C\u533A") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StatCard, { num: String(overview.captures.total), label: tr("\u81EA\u52A8\u6355\u83B7") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StatCard, { num: String(overview.captures.preference ?? 0), label: tr("\u504F\u597D\u6355\u83B7") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                StatCard,
                {
                  num: indexCost ? `~${indexCost.tokens}` : "\u2013",
                  label: tr("[ENGRAM] \u7D22\u5F15 token / \u5DE5\u4F5C\u533A")
                }
              ),
              gc && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                StatCard,
                {
                  num: String(gc.archivedMemories + gc.archivedTasks),
                  label: tr("GC \u5DF2\u5F52\u6863 \xB7 \u94FE\u63A5-{0}", { "0": gc.removedLinks })
                }
              ),
              ledgerBucket && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                StatCard,
                {
                  num: signedTokens(ledgerBucket.netTokens),
                  label: tr("\u4E0A\u4E0B\u6587\u51C0 token \xB7 \u8BF7\u6C42 {0}", { "0": ledgerBucket.requests })
                }
              )
            ] });
          })(),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.subPanel, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 700, fontSize: 13 }, children: tr("\u8BB0\u5FC6 GC\uFF08pi-esr \u7EA6\u675F\uFF09") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { style: { fontSize: 12, display: "inline-flex", gap: 4, alignItems: "center" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { type: "checkbox", checked: gcDryRun, onChange: (e) => setGcDryRun(e.target.checked) }),
                tr("\u4EC5\u9884\u89C8\uFF08dry run\uFF09")
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btnPrimary, onClick: () => void runGc(), disabled: gcRunning || !workspace, children: gcRunning ? "\u2026" : tr("\u8FD0\u884C GC") }),
              gc && gc.lastRun > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: s3.mono, children: tr("\u4E0A\u6B21 {0}", { "0": fmtDate2(gc.lastRun) }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)", marginTop: 4 }, children: tr("\u5DE5\u4F5C\u96C6\uFF08active \u4EFB\u52A1\u5F15\u7528 / \u4EFB\u52A1\u8BB0\u5FC6 / \u5DF2\u5165\u7D22\u5F15\u547D\u4E2D\uFF09\u6C38\u4E0D\u9A71\u9010\uFF1BTTL \u8FC7\u671F\u5F52\u6863\u3001\u8D85\u5BB9\u91CF\u6DD8\u6C70\u3001stable \u4EFB\u52A1\u8D85\u7A97\u5F52\u6863\u3001\u60AC\u7A7A\u94FE\u63A5\u6E05\u7406\u3002\u53EA\u5F52\u6863\u4E0D\u786C\u5220\u2014\u2014\u6761\u76EE id \u4FDD\u6301\u53EF\u91CD\u53D6\u3002") }),
            gcReport && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { marginTop: 8, fontSize: 12.5 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                gcReport.dryRun ? tr("dry-run \u9884\u89C8\uFF1A") : tr("\u5DF2\u6267\u884C\uFF1A"),
                " ",
                tr("\u5F52\u6863\u8BB0\u5FC6 "),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: gcReport.archivedMemories.length }),
                " ",
                tr(" \xB7 \u5F52\u6863\u4EFB\u52A1 "),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: gcReport.archivedTasks.length }),
                " ",
                tr(" \xB7 \u6E05\u7406\u94FE\u63A5 "),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: gcReport.removedLinks.length }),
                " ",
                tr(" \xB7 \u4FDD\u62A4 "),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: gcReport.protectedMemories })
              ] }),
              gcReport.archivedMemories.slice(0, 5).map((e) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.mono, children: [
                "- ",
                e.id.slice(0, 8),
                " ",
                e.reason,
                ": ",
                e.text
              ] }, e.id)),
              gcReport.archivedTasks.slice(0, 3).map((t2) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.mono, children: [
                "- ",
                t2.id.slice(0, 6),
                " ",
                t2.reason,
                ": ",
                t2.name
              ] }, t2.id)),
              gcReport.removedLinks.slice(0, 3).map((l) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.mono, children: [
                "- link ",
                (l.source ?? "?").slice(0, 8),
                " --",
                l.relation ?? "",
                "--> ",
                (l.target ?? "?").slice(0, 8)
              ] }, l.id))
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.subPanel, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 700, fontSize: 13 }, children: tr("\u6570\u636E\u5907\u4EFD\uFF08export / import\uFF09") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, title: tr("\u4E0B\u8F7D\u5F53\u524D\u5DE5\u4F5C\u533A\uFF08\u6216\u5168\u90E8\uFF09\u7684 dsh-engram/export v1 \u8F6C\u50A8"), onClick: () => void downloadExport(), children: tr("\u5BFC\u51FA JSON") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { style: { ...s3.btn, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }, children: [
                tr("\u9009\u62E9\u5BFC\u5165\u6587\u4EF6\u2026"),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "input",
                  {
                    type: "file",
                    accept: "application/json,.json",
                    style: { display: "none" },
                    onChange: (e) => {
                      void pickImportFile(e.target.files?.[0] ?? null);
                      e.currentTarget.value = "";
                    }
                  }
                )
              ] }),
              importName && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: s3.mono, children: importName })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)", marginTop: 4 }, children: [
              tr("\u5BFC\u51FA\u5373\u53EF\u79FB\u690D\u5907\u4EFD\uFF08\u8BB0\u5FC6/\u4EFB\u52A1/\u5173\u7CFB/\u8282\u70B9\uFF0C\u542B\u5F52\u6863\uFF09\uFF1B"),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: "merge" }),
              " ",
              tr(" \u53EA\u8865\u7F3A\u5931\uFF08\u5E42\u7B49\uFF09\uFF0C"),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("b", { children: "replace" }),
              " ",
              tr(" \u5148\u6E05\u7A7A\u76EE\u6807\u5DE5\u4F5C\u533A\u518D\u6062\u590D\u3002\u8BB0\u5FC6\u6B63\u6587\u4E0E\u6240\u6709\u5199\u5165\u8DEF\u5F84\u4E00\u6837\u8FC7\u8131\u654F\u3002")
            ] }),
            importDump !== null && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", fontSize: 12.5 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { style: { display: "inline-flex", gap: 4, alignItems: "center" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { type: "checkbox", checked: importDryRun, onChange: (e) => setImportDryRun(e.target.checked) }),
                  tr("\u4EC5\u9884\u89C8\uFF08dry run\uFF09")
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
                  "select",
                  {
                    style: s3.input,
                    value: importMode,
                    onChange: (e) => {
                      const mode = e.target.value;
                      setImportMode(mode);
                      if (mode !== "replace") setImportReplaceOk(false);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "merge", children: tr("\u5408\u5E76\uFF08merge\uFF0C\u5E42\u7B49\uFF09") }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "replace", children: tr("\u66FF\u6362\uFF08replace\uFF0C\u5148\u6E05\u7A7A\u5DE5\u4F5C\u533A\uFF09") })
                    ]
                  }
                ),
                importMode === "replace" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { style: { display: "inline-flex", gap: 4, alignItems: "center", color: "#b45309" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { type: "checkbox", checked: importReplaceOk, onChange: (e) => setImportReplaceOk(e.target.checked) }),
                  tr("\u6211\u786E\u8BA4\u66FF\u6362{0}", { "0": workspace ? `\uFF08${workspace}\uFF09` : tr("\uFF08\u9700\u5148\u9009\u5DE5\u4F5C\u533A\uFF09") })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "button",
                  {
                    style: s3.btnPrimary,
                    disabled: importBusy || importMode === "replace" && (!importReplaceOk || !workspace),
                    onClick: () => void runImport(),
                    children: importBusy ? "\u2026" : importDryRun ? tr("\u9884\u89C8\u5BFC\u5165") : tr("\u6267\u884C\u5BFC\u5165")
                  }
                )
              ] }),
              importReport && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { fontSize: 12.5 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                  importReport.dryRun ? tr("dry-run \u9884\u89C8\uFF1A") : tr("\u5DF2\u5BFC\u5165\uFF1A"),
                  " ",
                  Object.entries(importReport.written).map(([k, v]) => `${k} ${v}`).join(" \xB7 ") || "\u2014",
                  importReport.skipped.length > 0 ? tr(" \xB7 \u8DF3\u8FC7 {0}", { "0": importReport.skipped.length }) : ""
                ] }),
                importReport.skipped.slice(0, 5).map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.mono, children: [
                  "- ",
                  x.table,
                  " ",
                  x.id ? x.id.slice(0, 8) : "?",
                  ": ",
                  x.reason
                ] }, `${x.table}-${x.id ?? i}`))
              ] }),
              dataError && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 12, color: "#dc2626", fontWeight: 600 }, children: dataError })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.row, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("select", { style: s3.input, value: kind, onChange: (e) => setKind(e.target.value), children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "", children: tr("\u5168\u90E8\u7C7B\u578B") }),
              kindsPresent.map((k) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: k, children: kindLabel2(k) }, k))
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("select", { style: s3.input, value: status, onChange: (e) => setStatus(e.target.value), children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "active", children: tr("\u4EC5\u6D3B\u52A8") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "all", children: tr("\u5168\u90E8\u72B6\u6001") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "archived", children: tr("\u5DF2\u5F52\u6863") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "input",
              {
                style: { ...s3.input, width: 180 },
                placeholder: tr("\u641C\u7D22\u8BB0\u5FC6\u2026"),
                value: q,
                onChange: (e) => setQ(e.target.value),
                onKeyDown: (e) => {
                  if (e.key === "Enter") void refresh();
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btnPrimary, onClick: () => void refresh(), disabled: busy, children: busy ? "\u2026" : t("refresh") })
          ] }),
          cfg && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.row, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: s3.tag, children: [
              "autoCapture ",
              cfg.autoCapture ? "on" : "off"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: s3.tag, children: [
              "sessionSearch ",
              cfg.sessionSearch ? "on" : "off"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: s3.tag, children: [
              "TTL ",
              cfg.expireDays,
              "d"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: s3.tag, children: [
              "index ",
              cfg.indexMaxLines,
              " ",
              tr(" \u884C / {0} \u5B57\u7B26", { "0": cfg.indexMaxChars })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: s3.tag, children: [
              "promote \u2265",
              cfg.promoteHits,
              " hits"
            ] })
          ] }),
          filteredMems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { ...s3.row, marginBottom: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { style: { fontSize: 12.5, display: "flex", alignItems: "center", gap: 4 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { type: "checkbox", checked: pageAllSelected, onChange: (e) => selectMany(pageMems, e.target.checked) }),
              tr("\u5168\u9009\u5F53\u524D\u9875")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, title: tr("\u9009\u4E2D\u5F53\u524D\u7B5B\u9009\u7ED3\u679C\u7684\u5168\u90E8\u8BB0\u5FC6\uFF08\u542B\u5176\u4ED6\u9875\uFF09"), onClick: () => selectMany(filteredMems, true), children: tr("\u9009\u4E2D\u5168\u90E8\u7B5B\u9009\u7ED3\u679C\uFF08{0}\uFF09", { "0": filteredMems.length }) }),
            pendingMems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, title: tr("\u5F85\u786E\u8BA4\u7684\u81EA\u52A8\u6355\u83B7\u504F\u597D\u4E0D\u4F1A\u8FDB\u5165 [ENGRAM] \u7D22\u5F15\uFF0C\u786E\u8BA4\u540E\u624D\u751F\u6548"), onClick: () => setSelected(new Set(pendingMems.map(selKey))), children: tr("\u9009\u4E2D\u5F85\u786E\u8BA4\uFF08{0}\uFF09", { "0": pendingMems.length }) }),
            selectedMems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontSize: 12.5 }, children: tr("\u5DF2\u9009 {0} \u6761", { "0": selectedMems.length }) }),
              selectedPending.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btnPrimary, disabled: batchBusy, onClick: () => void confirmMems(selectedPending), children: tr("\u786E\u8BA4\u9009\u4E2D\uFF08{0}\uFF09", { "0": selectedPending.length }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, disabled: batchBusy, onClick: () => void runBatch("archive"), children: tr("\u6279\u91CF\u5F52\u6863") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, disabled: batchBusy, onClick: () => void runBatch("delete"), children: tr("\u6279\u91CF\u5220\u9664") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.linkBtn, onClick: () => setSelected(/* @__PURE__ */ new Set()), children: tr("\u6E05\u9664\u9009\u62E9") })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("table", { style: s3.table, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("colgroup", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("col", { style: { width: 58 } }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("col", {}),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("col", { style: { width: 72 } })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("tr", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("th", { style: s3.th, children: tr("\u7C7B\u578B") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("th", { style: s3.th, children: tr("\u5185\u5BB9") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("th", { style: s3.th })
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("tbody", { children: [
              flatRows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("td", { colSpan: 3, style: s3.empty, children: tr("\u6682\u65E0\u8BB0\u5FC6 \u2014 \u4F7F\u7528 engram_store \u663E\u5F0F\u8BB0\u5F55\uFF0C\u6216\u8BA9\u81EA\u52A8\u6355\u83B7\u5DE5\u4F5C\uFF08git \u63D0\u4EA4 / \u5173\u952E\u6587\u4EF6\u7F16\u8F91 / \u5DE5\u5177\u9519\u8BEF\uFF09") }) }),
              memPageRows.map(
                (r) => r.kind === "head" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("td", { colSpan: 3, style: s3.wsHead, children: [
                  r.ws,
                  " \xB7 ",
                  r.count,
                  " ",
                  tr(" \u6761")
                ] }) }, `h-${r.ws}`) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("tr", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("td", { style: { ...s3.td, whiteSpace: "nowrap" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { type: "checkbox", style: { marginRight: 4 }, checked: selected.has(selKey(r.m)), onChange: () => toggleSelect(r.m), "aria-label": tr("\u9009\u62E9") }),
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { ...s3.badge, background: KIND_COLORS2[r.m.kind] ?? "#6b7280" }, children: kindLabel2(r.m.kind) }),
                    isPending(r.m) && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { ...s3.tag, color: "#b45309", background: "#fef3c7" }, title: tr("\u5F85\u786E\u8BA4\uFF1A\u786E\u8BA4\u524D\u4E0D\u4F1A\u8FDB\u5165 [ENGRAM] \u7D22\u5F15"), children: tr("\u5F85\u786E\u8BA4") }),
                    r.m.status === "archived" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { ...s3.tag, color: "#b45309", background: "#fef3c7" }, children: "archived" }),
                    supersedeIndex.replacedBy.has(r.m.id) && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { ...s3.tag, color: "#b45309", background: "#fef3c7" }, title: tr("\u5DF2\u88AB {0} \u66FF\u4EE3\uFF08\u65E7\u884C\u4FDD\u7559\u3001\u53EC\u56DE\u964D\u7EA7\uFF09", { "0": (supersedeIndex.replacedBy.get(r.m.id) ?? []).map((x) => `#${x.id.slice(0, 8)}`).join(", ") }), children: tr("\u5DF2\u66FF\u6362") })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("td", { style: { ...s3.td, minWidth: 0 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { title: r.m.text, style: expandedRows.has(r.m.id) ? s3.expanded : s3.clamp3, children: r.m.text }),
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center", marginTop: 2, flexWrap: "wrap" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { ...s3.mono, flex: "1 1 160px" }, title: `${fmtDate2(r.m.createdAt)} \xB7 ${r.m.id} \xB7 ${r.m.entity ?? ""} \xB7 signal ${r.m.signal.toFixed(2)} \xB7 hits ${r.m.hits} \xB7 TTL ${daysLeft2(r.m.expiresAt)}`, children: [
                        fmtDate2(r.m.createdAt),
                        " \xB7 ",
                        r.m.id.slice(0, 8),
                        r.m.entity ? ` \xB7 ${r.m.entity}` : "",
                        " \xB7 ",
                        r.m.signal.toFixed(2),
                        " \xB7 hits ",
                        r.m.hits,
                        " \xB7 ",
                        daysLeft2(r.m.expiresAt)
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.linkBtn, onClick: () => toggleExpand(r.m.id), children: expandedRows.has(r.m.id) ? tr("\u6536\u8D77") : tr("\u5C55\u5F00\u5168\u6587") }),
                      r.m.supersedes && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.linkBtn, title: tr("\u6253\u5F00\u88AB\u66FF\u4EE3\u7684\u65E7\u8BB0\u5FC6 {0}", { "0": r.m.supersedes }), onClick: () => openMemory(r.m.supersedes), children: tr("\u66FF\u4EE3 #{0}", { "0": r.m.supersedes.slice(0, 8) }) })
                    ] }),
                    r.m.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { marginTop: 3, display: "flex", flexWrap: "wrap", gap: 4 }, children: r.m.tags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: s3.tag, children: tag }, tag)) })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("td", { style: s3.td, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-start" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.linkBtn, title: tr("\u5728\u4FA7\u680F\u6253\u5F00\u8BE6\u60C5"), onClick: () => {
                      setDetail({ kind: "memory", memory: r.m });
                      setDetailNotice(null);
                    }, children: tr("\u8BE6\u60C5") }),
                    isPending(r.m) && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btnPrimary, title: tr("\u786E\u8BA4\u540E\u8FDB\u5165 [ENGRAM] \u7D22\u5F15"), disabled: batchBusy, onClick: () => void act(() => api.confirm(r.m.id, r.m.workspace)), children: tr("\u786E\u8BA4") }),
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, title: tr("\u5F52\u6863\uFF08TTL/\u8F6F\u5220\uFF0C\u53EF\u6062\u590D\u4E0D\u8F7D\u5165\u7D22\u5F15\uFF09"), onClick: () => void act(() => api.archive(r.m.id, r.m.workspace)), children: tr("\u5F52\u6863") }),
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, title: tr("\u6C38\u4E45\u5220\u9664"), onClick: () => {
                      if (window.confirm(tr("\u5220\u9664\u8FD9\u6761\u8BB0\u5FC6?\n{0}", { "0": r.m.text.slice(0, 60) }))) void act(() => api.remove(r.m.id, r.m.workspace));
                    }, children: tr("\u5220\u9664") })
                  ] }) })
                ] }, r.m.id)
              )
            ] })
          ] }),
          flatRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.pageBar, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, disabled: memPageSafe === 0, onClick: () => setMemPage(memPageSafe - 1), children: tr("\u2039 \u4E0A\u4E00\u9875") }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: tr("\u7B2C {0} / {1} \u9875 \xB7 \u5171 {2} \u6761", { "0": memPageSafe + 1, "1": memPageCount, "2": flatRows.length }) }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, disabled: memPageSafe >= memPageCount - 1, onClick: () => setMemPage(memPageSafe + 1), children: tr("\u4E0B\u4E00\u9875 \u203A") })
          ] })
        ] }),
        view === "esr" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)" }, children: tr("\u5DE5\u5177\u8C03\u7528\u4E0E\u547D\u4E2D\u7EDF\u8BA1\u89C1\u300C\u9065\u6D4B\u300Dtab\uFF1B[ESR] \u6CE8\u5165\u5757\u7684 escalate \u63D0\u9192\u4F9D\u636E\u771F\u5B9E\u6570\u636E\u52A8\u6001\u51FA\u73B0\u3002") }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: { marginLeft: "auto", display: "inline-flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", style: esrGraph ? s3.tab : s3.tabActive, onClick: () => setEsrGraph(false), children: tr("\u5217\u8868") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", style: esrGraph ? s3.tabActive : s3.tab, onClick: () => setEsrGraph(true), children: tr("\u56FE\u8C31") })
            ] })
          ] }),
          esrGraph ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.subPanel, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 700, fontSize: 13 }, children: tr("\u5173\u7CFB\u56FE\u8C31\uFF08esr_link \u529B\u5BFC\u5411\u56FE\uFF09") }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: { fontSize: 11.5, fontWeight: 400, color: "var(--dsh-color-muted, #6b7280)" }, children: [
                workspace === "" ? tr("\u5168\u90E8\u5DE5\u4F5C\u533A") : tr("\u5DE5\u4F5C\u533A\uFF1A{0}", { "0": workspace }),
                " ",
                tr(" \xB7 \u5B9E\u4F53\u4E3A\u5706\u5F62\u8282\u70B9\uFF0C\u4EFB\u52A1\u4E3A\u52FE\u9009\u5FBD\u6807\uFF1B\u70B9\u9009\u8282\u70B9\u67E5\u770B\u5173\u7CFB\u660E\u7EC6")
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              EngramGraph,
              {
                workspace,
                entities: nodes,
                tasks,
                links,
                nameOf
              }
            )
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.panelTitle, children: [
              tr("ESR \u4EFB\u52A1\uFF08\u8BC1\u636E\u95ED\u73AF\uFF09"),
              workspace === "" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontSize: 12, fontWeight: 400, color: "var(--dsh-color-muted, #9ca3af)" }, children: tr("\xB7 \u5168\u90E8\u5DE5\u4F5C\u533A") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.subPanel, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("select", { style: s3.input, value: newTaskWs, onChange: (e) => setNewTaskWs(e.target.value), children: [
                workspaces.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: "", children: "(no workspaces)" }),
                workspaces.map((ws) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("option", { value: ws, children: ws }, ws))
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { style: { ...s3.input, width: 170 }, placeholder: tr("\u4EFB\u52A1\u540D\u2026"), value: newTaskName, onChange: (e) => setNewTaskName(e.target.value), onKeyDown: (e) => {
                if (e.key === "Enter") void createNewTask();
              } }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { style: { ...s3.input, width: 240 }, placeholder: tr("\u8981\u4EA7\u51FA / \u6EE1\u8DB3\u4EC0\u4E48\uFF08\u53EF\u9009\uFF09"), value: newTaskDesc, onChange: (e) => setNewTaskDesc(e.target.value) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btnPrimary, disabled: newTaskBusy || newTaskName.trim() === "", onClick: () => void createNewTask(), children: newTaskBusy ? "\u2026" : tr("\u65B0\u5EFA\u4EFB\u52A1") })
            ] }) }),
            tasks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.empty, children: tr("\u6682\u65E0\u4EFB\u52A1 \u2014 \u7528\u4E0A\u65B9\u300C\u65B0\u5EFA\u4EFB\u52A1\u300D\u6216 esr_task \u5DE5\u5177\u521B\u5EFA") }),
            taskGroups.map(([ws, items]) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_react8.Fragment, { children: [
              workspace === "" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.groupLabel, children: [
                ws,
                " \xB7 ",
                items.length,
                " ",
                tr(" \u4E2A\u4EFB\u52A1")
              ] }),
              items.map((task) => {
                const gaps = taskGaps(task);
                const isStable = task.state === "stable";
                return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.subPanel, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { fontWeight: 600, fontSize: 13 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: s3.mono, children: task.id.slice(0, 6) }),
                    " ",
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                      EvidenceRing,
                      {
                        artifact: Boolean(task.artifact),
                        evaluation: Boolean(task.evaluation),
                        refs: (task.memoryRefs?.length ?? 0) > 0,
                        size: 22
                      }
                    ),
                    " ",
                    task.name,
                    " ",
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { ...s3.badge, background: isStable ? "#059669" : gaps.length === 0 ? "#2563eb" : "#d97706" }, children: isStable ? "STABLE" : gaps.length === 0 ? "READY" : "ACTIVE" }),
                    !isStable && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, onClick: () => setCloseFor(closeFor === task.id ? null : task.id), children: closeFor === task.id ? tr("\u6536\u8D77") : tr("\u586B\u5199\u8BC1\u636E\u5173\u95ED\u2026") }),
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.linkBtn, title: tr("\u5728\u4FA7\u680F\u6253\u5F00\u8BE6\u60C5"), onClick: () => openTask(task.id), children: tr("\u8BE6\u60C5") })
                  ] }),
                  !isStable && gaps.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 12, color: "var(--dsh-color-muted, #6b7280)", marginTop: 4 }, children: tr("\u7F3A\u53E3\uFF1A{0} \u2014 \u63D0\u4F9B artifact / evaluation / memory_ref \u540E\u8F6C\u4E3A STABLE", { "0": gaps.join(", ") }) }),
                  task.description && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 12, color: "var(--dsh-color-muted-strong, #4b5563)", marginTop: 4 }, children: task.description }),
                  task.memoryRefs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { fontSize: 12, marginTop: 4 }, children: [
                    tr("\u8BB0\u5FC6\u5F15\u7528\uFF1A"),
                    task.memoryRefs.map((r) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: s3.tag, children: r.slice(0, 8) }, r))
                  ] }),
                  closeFor === task.id && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { marginTop: 8, padding: 8, border: "1px solid var(--dsh-color-border, #e5e7eb)", borderRadius: 8 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 11, color: "var(--dsh-color-muted, #6b7280)", marginBottom: 6 }, children: tr("\u63D0\u4F9B\u8BC1\u636E\u540E\u5173\u95ED\uFF08\u4E09\u9879\u5168\u9F50\u624D\u8F6C STABLE\uFF09") }),
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { style: { ...s3.input, width: 150 }, placeholder: tr("artifact \u8DEF\u5F84/URL"), value: closeArtifact, onChange: (e) => setCloseArtifact(e.target.value) }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { style: { ...s3.input, width: 150 }, placeholder: tr("evaluation \u9A8C\u8BC1\u8BC1\u636E"), value: closeEval, onChange: (e) => setCloseEval(e.target.value) }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { style: { ...s3.input, width: 150 }, placeholder: tr("memory_refs \u9017\u53F7\u5206\u9694"), value: closeRefs, onChange: (e) => setCloseRefs(e.target.value) }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btnPrimary, disabled: closeBusy, onClick: () => void submitClose(task), children: closeBusy ? "\u2026" : tr("\u63D0\u4EA4\u5173\u95ED") }),
                      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { style: s3.btn, onClick: () => setCloseFor(null), children: tr("\u53D6\u6D88") })
                    ] })
                  ] })
                ] }, task.id);
              })
            ] }, ws)),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.panelTitle, children: [
              tr("\u8282\u70B9\u4E0E\u5173\u7CFB\uFF08esr_node / esr_link\uFF09"),
              workspace === "" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontSize: 12, fontWeight: 400, color: "var(--dsh-color-muted, #9ca3af)" }, children: tr("\xB7 \u5168\u90E8\u5DE5\u4F5C\u533A") })
            ] }),
            nodes.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.empty, children: tr("\u6682\u65E0\u8282\u70B9 \u2014 \u6A21\u578B\u4F1A\u4E3A\u53CD\u590D\u51FA\u73B0\u7684\u9886\u57DF\u5BF9\u8C61\u4E3B\u52A8\u767B\u8BB0\uFF08esr_node\uFF09\uFF0C\u6B64\u5904\u4E5F\u53EF\u67E5\u770B\u5173\u7CFB") }),
            nodeGroups.map(([ws, items]) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_react8.Fragment, { children: [
              workspace === "" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.groupLabel, children: [
                ws,
                " \xB7 ",
                items.length,
                " ",
                tr(" \u4E2A\u8282\u70B9")
              ] }),
              items.map((n) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { fontSize: 12.5, padding: "2px 0", cursor: "pointer", borderRadius: 6 }, title: tr("\u5728\u4FA7\u680F\u6253\u5F00\u8282\u70B9\u8BE6\u60C5"), onClick: () => openNode(n.id), children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "mono", style: { ...s3.mono, color: "#4338ca" }, children: n.id.slice(0, 24) }),
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { fontWeight: 600 }, children: n.name }),
                n.kind && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { ...s3.tag, color: "#4338ca", background: "#eef2ff" }, children: n.kind }),
                n.description && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: { color: "var(--dsh-color-muted, #6b7280)" }, children: [
                  " \u2014 ",
                  n.description.slice(0, 48)
                ] })
              ] }, n.id))
            ] }, ws)),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 12, color: "var(--dsh-color-muted, #6b7280)", marginTop: 6 }, children: tr("\u5173\u7CFB\uFF1A") }),
            links.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.empty, children: tr("\u6682\u65E0\u5173\u7CFB \u2014 esr_link \u521B\u5EFA") }),
            linkGroups.map(([ws, items]) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_react8.Fragment, { children: [
              workspace === "" && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: s3.groupLabel, children: [
                ws,
                " \xB7 ",
                items.length,
                " ",
                tr(" \u6761\u5173\u7CFB")
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }, children: items.map((l) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { ...s3.relRow, cursor: "pointer" }, title: tr("\u5728\u4FA7\u680F\u6253\u5F00\u5173\u7CFB\u8BE6\u60C5"), onClick: () => {
                setDetail({ kind: "link", link: l });
                setDetailNotice(null);
              }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "mono", style: s3.nodePill, title: l.source, children: nameOf(l.source) }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 3, fontSize: 11, color: "var(--dsh-color-muted, #6b7280)" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: { border: "1px dashed var(--dsh-color-border, #cbd5e1)", borderRadius: 999, padding: "1px 7px" }, children: l.relation }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": true, children: "\u2192" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "mono", style: s3.nodePill, title: l.target, children: nameOf(l.target) }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: { fontSize: 11, color: "var(--dsh-color-muted-weak, #9ca3af)" }, children: [
                  "\xB7 ",
                  fmtDate2(l.createdAt)
                ] })
              ] }, l.id)) })
            ] }, ws))
          ] })
        ] }),
        view === "preview" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.subPanel, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          EngramPreview,
          {
            api,
            workspace,
            defaultWorkspace: previewDefault,
            workspaces
          }
        ) }),
        view === "telemetry" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.subPanel, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(EngramTelemetry, { api, workspace }) }),
        view === "config" && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.subPanel, children: scope ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(EngramConfigCard, { scope, defaultOpen: true }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: s3.error, children: tr("\u8BBE\u7F6E\u9762\u677F\u4E0D\u53EF\u7528\uFF1Ahost \u6CA1\u6709\u4E3A dsh-engram \u63D0\u4F9B\u8BBE\u7F6E\u547D\u540D\u7A7A\u95F4\uFF08\u65E7\u7248 DSH \u8D70\u300C\u63D2\u4EF6\u300D\u2192 \u914D\u7F6E tab\uFF09\u3002") }) })
      ] }),
      detail && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { flex: "0 0 320px", maxWidth: "38%", position: "sticky", top: 8 }, children: [
        detailNotice && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 11.5, padding: "6px 10px", marginBottom: 6, borderRadius: 8, background: "rgba(245,158,11,.14)", color: "#b45309", border: "1px solid rgba(245,158,11,.35)" }, children: detailNotice }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          EngramDetail,
          {
            target: detail,
            api,
            tasks,
            nodes,
            links,
            memories,
            onClose: () => setDetail(null),
            onNavigateMemory: openMemory,
            onChanged: () => void refresh()
          }
        )
      ] })
    ] })
  ] });
}

// client/src/scope.ts
var LOADING = {
  status: "loading",
  value: void 0,
  base: void 0,
  user: void 0,
  revision: 0,
  writable: false
};
var EngramScopeImpl = class {
  constructor(api, ns, opts = { writable: true }) {
    this.api = api;
    this.ns = ns;
    this.opts = opts;
  }
  api;
  ns;
  opts;
  listeners = /* @__PURE__ */ new Set();
  snapshot = LOADING;
  disposed = false;
  getSnapshot() {
    return this.snapshot;
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  notify() {
    for (const listener of this.listeners) listener();
  }
  fail(reason, writable = false) {
    this.snapshot = { status: "unavailable", value: void 0, base: void 0, user: void 0, revision: 0, writable, reason };
    this.notify();
  }
  async load() {
    if (this.disposed) return;
    this.snapshot = LOADING;
    this.notify();
    try {
      const payload = await this.api.getSettings();
      const view = payload.namespaces?.find((n) => n.ns === this.ns);
      if (!view) {
        this.fail(`the '${this.ns}' settings namespace is not served by this host.`);
        return;
      }
      const applied = view.applies === "live";
      const viewValue = view.value ?? view.base;
      this.snapshot = {
        status: "ready",
        value: viewValue,
        base: view.base ?? view.value,
        user: view.user,
        revision: view.revision ?? 0,
        writable: this.opts.writable !== false && applied
      };
      this.notify();
    } catch (error) {
      this.fail(`settings fetch failed: ${String(error instanceof Error ? error.message : error)}`);
    }
  }
  async mutate(op) {
    const revision = this.snapshot.revision;
    await this.api.updateSettings([op], revision > 0 ? revision : void 0);
  }
  async set(key, value) {
    await this.mutate({ op: "set", path: [String(key)], value });
    this.notify();
  }
  async unset(key) {
    await this.mutate({ op: "unset", path: [String(key)] });
    this.notify();
  }
};

// client/src/EngramBoardMount.tsx
var import_client = require("react-dom/client");

// client/src/EngramBoard.tsx
var import_react9 = require("react");
var import_jsx_runtime9 = require("react/jsx-runtime");
var columns = () => [
  { key: "draft", title: tr("\u8349\u7A3F"), sub: tr("\u672A\u88AB\u6FC0\u6D3B"), color: "#94a3b8", match: (t) => t.state === "draft" },
  { key: "gapped", title: tr("\u8FDB\u884C\u4E2D"), sub: tr("\u8BC1\u636E\u6709\u7F3A\u53E3"), color: "#f59e0b", match: (t) => t.state === "active" && taskGaps(t).length > 0 },
  { key: "ready", title: tr("\u5C31\u7EEA"), sub: tr("\u8BC1\u636E\u9F50\uFF0C\u53EF\u95ED\u73AF"), color: "#10b981", match: (t) => t.state === "active" && taskGaps(t).length === 0 },
  { key: "stable", title: tr("\u5DF2\u95ED\u73AF"), sub: tr("\u51ED\u636E\u9F50\u5907"), color: "#6366f1", match: (t) => t.state === "stable" }
];
function buildCloseEvidence(bulkArtifact, bulkEval, bulkRefs, task) {
  const refs = bulkRefs.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
  return {
    artifact: bulkArtifact.trim() || task.artifact || void 0,
    evaluation: bulkEval.trim() || task.evaluation || void 0,
    memoryRefs: refs.length > 0 ? refs : task.memoryRefs
  };
}
var trendLabel = (trend) => {
  switch (trend) {
    case "new":
      return tr("\u65B0");
    case "strengthening":
      return tr("\u589E\u5F3A");
    case "stable":
      return tr("\u7A33\u5B9A");
    case "weakening":
      return tr("\u51CF\u5F31");
    case "stale":
      return tr("\u9648\u65E7");
    default:
      return trend ?? "";
  }
};
function ContextGcChip({ compaction }) {
  const host = compaction?.host ?? "unknown";
  const hostLabel = host === "context-gc" ? tr("Context GC\xB7\u4E3B\u673A") : host === "default" ? tr("\u9ED8\u8BA4\u6458\u8981") : host === "unavailable" ? tr("GC \u4E0D\u53EF\u7528") : tr("GC \u72B6\u6001\u2026");
  const wired = (compaction?.web?.presets ?? []).filter((p) => p.action === "swapped" || p.action === "already").length;
  const webLabel = wired > 0 ? tr("\xB7{0} \u9884\u8BBE", { "0": wired }) : "";
  const color = host === "context-gc" ? "var(--dsw-alias-success-strong, #059669)" : host === "default" || host === "unavailable" ? "var(--dsw-alias-label-secondary, var(--dsh-color-muted, #6b7280))" : "var(--dsw-alias-label-tertiary, #9ca3af)";
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
    "span",
    {
      title: tr("host \u5E73\u9762\uFF1A{0}\nweb \u5E73\u9762\uFF1A{1}\uFF08{2} \u4E2A\u9884\u8BBE\u5DF2\u63A5\u7BA1\uFF09\n\u5173\u6389\u81EA\u52A8\u88C5\u914D\u89C1\u8BBE\u7F6E\u5361\u300Cweb \u9762\u81EA\u52A8\u542F\u7528 Context GC\u300D\uFF1B\u8FD8\u539F\u7528 npx dsh-engram revert", { "0": host, "1": compaction?.web?.action ?? "?", "2": wired }),
      style: { fontSize: 11, fontWeight: 600, color, border: `1px solid ${color}55`, borderRadius: 999, padding: "2px 8px", whiteSpace: "nowrap" },
      children: [
        hostLabel,
        webLabel
      ]
    }
  );
}
function EngramBoard({ api, onRequestClose }) {
  const { vars } = useEngramTheme();
  const [overview, setOverview] = (0, import_react9.useState)(null);
  const [tasksByWs, setTasksByWs] = (0, import_react9.useState)({});
  const [nodesByWs, setNodesByWs] = (0, import_react9.useState)({});
  const [linksByWs, setLinksByWs] = (0, import_react9.useState)({});
  const [viewMode, setViewMode] = (0, import_react9.useState)("board");
  const [loading, setLoading] = (0, import_react9.useState)(true);
  const [denied, setDenied] = (0, import_react9.useState)(false);
  const [error, setError] = (0, import_react9.useState)(null);
  const [ws, setWs] = (0, import_react9.useState)("");
  const [q, setQ] = (0, import_react9.useState)("");
  const [creating, setCreating] = (0, import_react9.useState)(false);
  const [newName, setNewName] = (0, import_react9.useState)("");
  const [newDesc, setNewDesc] = (0, import_react9.useState)("");
  const [newWs, setNewWs] = (0, import_react9.useState)("");
  const [busy, setBusy] = (0, import_react9.useState)(false);
  const [closingFor, setClosingFor] = (0, import_react9.useState)(null);
  const [closeArtifact, setCloseArtifact] = (0, import_react9.useState)("");
  const [closeEval, setCloseEval] = (0, import_react9.useState)("");
  const [closeRefs, setCloseRefs] = (0, import_react9.useState)("");
  const [selectedIds, setSelectedIds] = (0, import_react9.useState)(/* @__PURE__ */ new Set());
  const [bulkOpen, setBulkOpen] = (0, import_react9.useState)(false);
  const [bulkArtifact, setBulkArtifact] = (0, import_react9.useState)("");
  const [bulkEval, setBulkEval] = (0, import_react9.useState)("");
  const [bulkRefs, setBulkRefs] = (0, import_react9.useState)("");
  const [bulkBusy, setBulkBusy] = (0, import_react9.useState)(false);
  const [bulkMsg, setBulkMsg] = (0, import_react9.useState)(null);
  const [obsItems, setObsItems] = (0, import_react9.useState)(null);
  const [obsOpen, setObsOpen] = (0, import_react9.useState)(false);
  const [model, setModel] = (0, import_react9.useState)(null);
  const [modelOpen, setModelOpen] = (0, import_react9.useState)(false);
  const refresh = (0, import_react9.useCallback)(async () => {
    try {
      const ov = await api.overview();
      setOverview(ov);
      setDenied(false);
      const wsList = Object.keys(ov.workspaces);
      const entries = await Promise.all(
        wsList.map(async (w) => {
          const res = await Promise.all([api.tasks(w, true), api.nodes(w), api.links(w)]);
          return [w, { tasks: res[0].items, nodes: res[1].items, links: res[2].items }];
        })
      );
      setTasksByWs((prev) => {
        const next = { ...prev };
        for (const [w, items] of entries) if (items !== null) next[w] = items.tasks;
        return next;
      });
      setNodesByWs((prev) => {
        const next = { ...prev };
        for (const [w, items] of entries) if (items !== null) next[w] = items.nodes;
        return next;
      });
      setLinksByWs((prev) => {
        const next = { ...prev };
        for (const [w, items] of entries) if (items !== null) next[w] = items.links;
        return next;
      });
      api.observations(ws).then((r) => setObsItems(r.items)).catch(() => {
      });
      api.model(ws).then((r) => setModel(r.model)).catch(() => {
      });
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (/403|loopback/i.test(message)) setDenied(true);
      else setError(message);
    } finally {
      setLoading(false);
    }
  }, [api]);
  (0, import_react9.useEffect)(() => {
    void refresh();
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);
  const workspaces = (0, import_react9.useMemo)(
    () => overview ? Object.entries(overview.workspaces).sort((a, b) => b[1].tasks - a[1].tasks) : [],
    [overview]
  );
  const wsNodesCount = overview === null ? 0 : ws === "" ? Object.values(overview.workspaces).reduce((acc, w) => acc + (w.nodes ?? 0), 0) : overview.workspaces[ws]?.nodes ?? 0;
  const showModelHint = overview !== null && wsNodesCount === 0;
  const totalActive = (0, import_react9.useMemo)(
    () => workspaces.reduce((a, [, w]) => a + (w.tasks ?? 0), 0),
    [workspaces]
  );
  const allTasks = (0, import_react9.useMemo)(() => Object.values(tasksByWs).flat(), [tasksByWs]);
  const allNodes = (0, import_react9.useMemo)(() => Object.values(nodesByWs).flat(), [nodesByWs]);
  const allLinks = (0, import_react9.useMemo)(() => Object.values(linksByWs).flat(), [linksByWs]);
  const nameOf = (0, import_react9.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const n of allNodes) map.set(n.id, n.name);
    for (const t of allTasks) map.set(t.id, t.name);
    return (id) => map.get(id) ?? id;
  }, [allNodes, allTasks]);
  const evidenceGauge = (0, import_react9.useMemo)(() => {
    let active = 0;
    let gateTotal = 0;
    let gateFilled = 0;
    let ready = 0;
    let stable = 0;
    for (const t of allTasks) {
      if (t.state === "stable") {
        stable += 1;
        continue;
      }
      if (t.state === "draft") continue;
      active += 1;
      const gates = taskGaps(t);
      gateTotal += 3;
      gateFilled += 3 - gates.length;
      if (gates.length === 0) ready += 1;
    }
    return { active, gateTotal, gateFilled, ready, stable, frac: gateTotal > 0 ? gateFilled / gateTotal : 0 };
  }, [allTasks]);
  const filtered = (0, import_react9.useMemo)(() => {
    const needle = q.trim().toLowerCase();
    return allTasks.filter((t) => {
      if (ws !== "" && t.workspace !== ws) return false;
      if (needle === "") return true;
      return `${t.name} ${t.description ?? ""} ${t.id}`.toLowerCase().includes(needle);
    });
  }, [allTasks, ws, q]);
  const columnCounts = (0, import_react9.useMemo)(() => {
    const counts = {};
    for (const col of columns()) counts[col.key] = filtered.filter(col.match).length;
    counts.all = filtered.length;
    return counts;
  }, [filtered]);
  const submitCreate = async () => {
    const name = newName.trim();
    if (!name) return;
    const targetWs = newWs || (workspaces[0] ? workspaces[0][0] : "");
    if (!targetWs) return;
    setBusy(true);
    try {
      await api.createTask(targetWs, name, newDesc);
      setNewName("");
      setNewDesc("");
      setCreating(false);
      const res = await api.tasks(targetWs, true);
      setTasksByWs((prev) => ({ ...prev, [targetWs]: res.items }));
      setWs(targetWs);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const closeSelected = async () => {
    if (bulkBusy) return;
    const closable = filtered.filter((t) => selectedIds.has(t.id) && t.state === "active");
    if (closable.length === 0) return;
    setBulkBusy(true);
    setBulkMsg(null);
    let ok = 0;
    let fail = 0;
    for (const t of closable) {
      try {
        const out = await api.closeTask(t.workspace, t.id, buildCloseEvidence(bulkArtifact, bulkEval, bulkRefs, t));
        if (out?.state === "stable") ok += 1;
        else fail += 1;
      } catch {
        fail += 1;
      }
    }
    setBulkMsg(ok > 0 ? tr("\u6279\u91CF\u5B8C\u6210\uFF1A{0} \u4E2A\u4EFB\u52A1\u5DF2\u95ED\u73AF{1}", { "0": ok, "1": fail > 0 ? tr(" \xB7 {0} \u4E2A\u672A\u8FBE\u8BC1\u636E\u95E8\uFF08\u89C1\u5355\u5361\u8868\u5355\u8865\uFF09", { "0": fail }) : "" }) : tr("\u672A\u95ED\u73AF\uFF1A{0} \u4E2A\u672A\u8FBE\u8BC1\u636E\u95E8\uFF08\u89C1\u5355\u5361\u8868\u5355\u8865\uFF09", { "0": fail }));
    setBulkBusy(false);
    setSelectedIds(/* @__PURE__ */ new Set());
    setBulkOpen(false);
    void refresh();
  };
  const exportMd = () => {
    try {
      const md = buildTasksMarkdown(filtered);
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `esr-tasks-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.md`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2e3);
    } catch {
    }
  };
  const submitClose = async (t) => {
    setBusy(true);
    try {
      const refs = closeRefs.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
      const res = await api.closeTask(t.workspace, t.id, { artifact: closeArtifact, evaluation: closeEval, memoryRefs: refs });
      if (res.state === "active") {
        setError(tr("\u8BC1\u636E\u4ECD\u6709\u7F3A\u53E3\uFF1A{0}{1} \u2014 \u4EFB\u52A1\u4FDD\u6301 ACTIVE", { "0": (res.gaps ?? []).join(", ") || "\u2014", "1": res.artifactReason ? `\uFF08${res.artifactReason}\uFF09` : "" }));
        return;
      }
      setClosingFor(null);
      setCloseArtifact("");
      setCloseEval("");
      setCloseRefs("");
      const tasks = await api.tasks(t.workspace, true);
      setTasksByWs((prev) => ({ ...prev, [t.workspace]: tasks.items }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const submitDrop = async (t) => {
    if (!api.dropTask) return;
    setBusy(true);
    try {
      await api.dropTask(t.workspace, t.id);
      const tasks = await api.tasks(t.workspace, true);
      setTasksByWs((prev) => ({ ...prev, [t.workspace]: tasks.items }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { "data-engram-board": "true", style: { ...vars, height: "100%", display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-surface, #fff))" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: hb.header, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", style: { color: "var(--dsw-alias-label-primary-bluish, #4338ca)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("rect", { x: "2", y: "2.5", width: "12", height: "11", rx: "2.5", stroke: "currentColor", strokeWidth: "1.3" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M5.2 8.1l1.8 1.8 3.8-4", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.title, children: tr("ESR \u4EFB\u52A1\u770B\u677F") }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.sub, children: tr("draft \u2192 active(\u8BC1\u636E) \u2192 stable \xB7 \u8DE8\u5DE5\u4F5C\u533A \xB7 \u4E0E esr_task/esr_close \u540C\u4E00\u8BC1\u636E\u95E8") }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.legendChip, children: tr("\u4EC5 ESR \xB7 \u4F1A\u8BDD\u5185 todo \u89C1\u8F93\u5165\u6846\u4E0A\u65B9\u4EFB\u52A1\u6761") }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(ContextGcChip, { compaction: overview?.compaction }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: hb.seg, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: viewMode === "board" ? hb.segActive : hb.segBtn, onClick: () => setViewMode("board"), title: tr("\u56DB\u5217\u4EFB\u52A1\u770B\u677F"), children: tr("\u770B\u677F") }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: viewMode === "graph" ? hb.segActive : hb.segBtn, onClick: () => setViewMode("graph"), title: tr("\u5B9E\u4F53\u5173\u7CFB\u56FE\u8C31\uFF08esr_node / esr_link\uFF09"), children: tr("\u56FE\u8C31") })
      ] }),
      loading && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.loading, children: "\u2026" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { flex: "1 1 auto" } }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, title: tr("\u8BC1\u636E\u5B8C\u5907\u5EA6 {0}% \xB7 {1}/{2} \u4E2A\u8FDB\u884C\u4E2D\u4EFB\u52A1\u8BC1\u636E\u9F50 \xB7 {3} \u5DF2\u95ED\u73AF", { "0": Math.round(evidenceGauge.frac * 100), "1": evidenceGauge.ready, "2": evidenceGauge.active, "3": evidenceGauge.stable }), children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(EvidenceRing, { artifact: false, evaluation: false, refs: false, size: 30, showLabel: false, fraction: evidenceGauge.frac }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { fontSize: 11.5, color: "var(--dsw-alias-label-secondary, var(--dsh-color-muted, #6b7280))", fontWeight: 600 }, children: evidenceGauge.active === 0 ? tr("\u65E0\u8FDB\u884C\u4E2D") : tr("{0} \u5C31\u7EEA \xB7 \u5B8C\u5907 {1}%", { "0": evidenceGauge.ready, "1": Math.round(evidenceGauge.frac * 100) }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("select", { style: hb.select, value: ws, onChange: (e) => setWs(e.target.value), title: tr("\u5DE5\u4F5C\u533A\u7B5B\u9009"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "", children: tr("\u5168\u90E8\u5DE5\u4F5C\u533A \xB7 {0} \u8FDB\u884C\u4E2D", { "0": totalActive }) }),
        workspaces.map(([w, c]) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("option", { value: w, children: [
          w.replace(/^.*[\\/]/, ""),
          " \xB7 ",
          c.tasks,
          " ",
          tr(" \u8FDB\u884C\u4E2D")
        ] }, w))
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
        "input",
        {
          style: { ...hb.input, width: 170 },
          placeholder: tr("\u641C\u7D22\u4EFB\u52A1\u2026"),
          value: q,
          onChange: (e) => setQ(e.target.value)
        }
      ),
      viewMode === "board" && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
        selectedIds.size > 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: { ...hb.btn, background: "var(--dsw-alias-state-business-tertiary, rgba(99,102,241,.12))" }, onClick: () => {
          setBulkOpen(true);
          setCreating(false);
        }, children: tr("\u6279\u91CF\u95ED\u73AF\uFF08{0}\uFF09", { "0": selectedIds.size }) }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btn, onClick: exportMd, title: tr("\u5BFC\u51FA\u5F53\u524D\u7B5B\u9009\u4E3A markdown"), children: tr("\u5BFC\u51FA") }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btn, onClick: () => {
          setCreating((v) => !v);
          setClosingFor(null);
        }, children: tr("\uFF0B \u65B0\u5EFA") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btn, onClick: () => void refresh(), disabled: loading, title: tr("\u5237\u65B0"), children: tr("\u5237\u65B0") }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.close, onClick: onRequestClose, "aria-label": tr("\u5173\u95ED\u770B\u677F"), children: "\u2715" })
    ] }) }),
    viewMode === "board" ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.partition, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.partitionTag, children: tr("\u539F\u751F todo \xB7 \u4F1A\u8BDD\u5185") }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
          tr("\u7531 todo_write \u9A71\u52A8\uFF0C\u968F\u4F1A\u8BDD\u7ED3\u675F\uFF0C\u4E0D\u8DE8\u4F1A\u8BDD\u4FDD\u7559\uFF1B\u8981\u957F\u671F\u6C89\u6DC0\u7684\u591A\u6B65\u5DE5\u4F5C\uFF0C\u8BF7\u7528"),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("strong", { children: [
            " ",
            tr(" esr_task / \u672C\u677F\u300C\u65B0\u5EFA\u300D")
          ] }),
          tr("\u5EFA\u4E3A ESR \u4EFB\u52A1\uFF08"),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.partitionTagEsr, children: tr("ESR \xB7 \u8DE8\u4F1A\u8BDD\u95ED\u73AF") }),
          tr("\uFF09\uFF0C\u95ED\u73AF\uFF08artifact + evaluation + memory_refs \u8BC1\u636E\u95E8\uFF09\u540E\u8FDB [ENGRAM]\u3002")
        ] })
      ] }),
      showModelHint && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.modelHint, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.partitionTagEsr, children: tr("\u5B9E\u4F53\u5EFA\u6A21") }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
          tr("\u8BE5\u8303\u56F4\u8FD8\u6CA1\u6709\u5B9E\u4F53\u56FE \u2014 \u7528 "),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "esr_node" }),
          " ",
          tr(" \u5EFA\u6A21\u53CD\u590D\u51FA\u73B0\u7684\u9886\u57DF\u5BF9\u8C61\uFF08\u5305/\u670D\u52A1/\u6587\u6863/\u6982\u5FF5\uFF09\uFF0C \u518D\u7528 "),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { children: "esr_link" }),
          " ",
          tr(" \u5173\u8054\u5230\u4EFB\u52A1\u4E0E\u8282\u70B9\uFF0C\u4E0A\u65B9\u5207\u5230\u300C\u56FE\u8C31\u300D\u5373\u53EF\u67E5\u770B\u5B8C\u6574\u5B9E\u4F53\u5173\u7CFB\u56FE\u3002")
        ] })
      ] }),
      model && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.obsBar, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", style: hb.obsHead, onClick: () => setModelOpen((v) => !v), "aria-expanded": modelOpen, "aria-label": tr("\u5207\u6362\u5E38\u9A7B\u6458\u8981"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.partitionTagEsr, children: tr("\u5E38\u9A7B\u6458\u8981 \xB7 {0}", { "0": String(model.ws || tr("\u5168\u90E8\u5DE5\u4F5C\u533A")).replace(/^.*[\\/]/, "") || tr("\u5168\u90E8") }) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.obsMeta, children: tr("\u751F\u6210\u4E8E {0} \u5206\u949F\u524D {1}", { "0": Math.max(0, Math.floor((Date.now() - model.generated_at) / 6e4)), "1": modelOpen ? "\u25BE" : "\u25B8" }) })
        ] }),
        modelOpen && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: { ...hb.obsBody, whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: 11, lineHeight: "16px" }, children: model.content })
      ] }),
      obsItems && obsItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.obsBar, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", style: hb.obsHead, onClick: () => setObsOpen((v) => !v), "aria-expanded": obsOpen, "aria-label": tr("\u5207\u6362\u89C2\u6D4B\u5217\u8868"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.partitionTagEsr, children: tr("\u89C2\u6D4B \xB7 \u4FE1\u5FF5 {0}", { "0": obsItems.length }) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.obsMeta, children: tr("\u7D2F\u8BA1 {0} \u6761\u8BC1\u636E \xB7 {1} {2}", { "0": obsItems.reduce((sum, o) => sum + (o.proof?.count ?? 0), 0), "1": trendLabel(obsItems[0]?.trend ?? "new"), "2": obsOpen ? "\u25BE" : "\u25B8" }) })
        ] }),
        obsOpen && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: hb.obsBody, children: obsItems.slice(0, 20).map((o) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.obsRow, title: tr("\u8BC1\u636E {0} \u6761\uFF1A{1}", { "0": o.proof.count, "1": (o.proof.sources ?? []).join(", ") }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
            (o.negations ?? 0) > 0 ? "\xAC " : "",
            o.text
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: hb.obsMeta, children: [
            "\xD7",
            o.proof.count,
            " \xB7 ",
            trendLabel(o.trend),
            (o.negations ?? 0) > 0 ? tr(" \xB7 \u53CD\u8BC1{0}", { "0": o.negations }) : ""
          ] })
        ] }, o.id)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { padding: "0 14px" }, children: [
        denied && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: hb.warn, children: tr("ESR \u770B\u677F\u6570\u636E\u4E0D\u53EF\u8FBE\uFF08loopback-only \u5B88\u536B\uFF09\u2014 \u4EFB\u52A1/\u5173\u7CFB\u5C06\u65E0\u6CD5\u52A0\u8F7D\uFF1B\u8BF7\u901A\u8FC7\u672C\u673A\u8BBF\u95EE GUI\uFF0C\u6216\u653E\u5165\u53D7\u4FE1\u7F51\u7EDC\u8BBF\u95EE\u3002") }),
        error && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.error, children: [
          "\u26A0 ",
          error
        ] }),
        creating && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.createForm, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("select", { style: hb.select, value: newWs, onChange: (e) => setNewWs(e.target.value), children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "", children: tr("\u9009\u62E9\u5DE5\u4F5C\u533A\u2026") }),
            workspaces.map(([w]) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: w, children: w.replace(/^.*[\\/]/, "") }, w))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { style: { ...hb.input, flex: "1 1 200px" }, placeholder: tr("\u4EFB\u52A1\u540D\u2026"), value: newName, onChange: (e) => setNewName(e.target.value), onKeyDown: (e) => {
            if (e.key === "Enter") void submitCreate();
          }, autoFocus: true }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { style: { ...hb.input, flex: "1 1 240px" }, placeholder: tr("\u8981\u4EA7\u51FA / \u6EE1\u8DB3\u4EC0\u4E48\uFF08\u53EF\u9009\uFF09"), value: newDesc, onChange: (e) => setNewDesc(e.target.value) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btnSolid, disabled: busy || !newName.trim() || !(newWs || workspaces.length > 0), onClick: () => void submitCreate(), children: busy ? "\u2026" : tr("\u521B\u5EFA") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btn, onClick: () => setCreating(false), children: tr("\u53D6\u6D88") })
        ] }),
        bulkOpen && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.createForm, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: { fontSize: 11, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))" }, children: tr("\u6279\u91CF\u95ED\u73AF {0} \u4E2A\u4EFB\u52A1 \u2014 \u4E09\u9879\u8BC1\u636E\u5E94\u7528\u5230\u6240\u6709\u9009\u4E2D\u9879\uFF08\u5355\u5361\u5DF2\u6709\u7684\u8BC1\u636E\u81EA\u52A8\u4FDD\u7559\uFF09", { "0": selectedIds.size }) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { style: hb.input, placeholder: tr("\u4EA7\u7269 artifact\uFF08\u6587\u4EF6/PR/\u8DEF\u5F84\uFF09"), value: bulkArtifact, onChange: (e) => setBulkArtifact(e.target.value) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { style: hb.input, placeholder: tr("\u8BC4\u4F30 evaluation\uFF08\u6D4B\u8BD5/\u8BC4\u5BA1/\u5206\u6570\uFF09"), value: bulkEval, onChange: (e) => setBulkEval(e.target.value) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { style: hb.input, placeholder: tr("\u8BB0\u5FC6\u5F15\u7528 memory_refs\uFF08#id, \u9017\u53F7\u5206\u9694\uFF09"), value: bulkRefs, onChange: (e) => setBulkRefs(e.target.value) }),
          bulkMsg && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: { fontSize: 11, color: bulkMsg.startsWith(tr("\u6279\u91CF\u5B8C\u6210")) ? "#059669" : "#b45309" }, children: bulkMsg }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btnSolid, disabled: bulkBusy || selectedIds.size === 0, onClick: () => void closeSelected(), children: bulkBusy ? "\u2026" : tr("\u6309\u8BC1\u636E\u6279\u91CF\u95ED\u73AF") }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btn, onClick: () => {
              setBulkOpen(false);
              setBulkMsg(null);
            }, children: tr("\u53D6\u6D88") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: hb.columns, children: columns().map((col) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { "data-col": col.key, style: { ...hb.column, borderTop: `2px solid ${col.color}` }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.colHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { fontWeight: 700, fontSize: 12.5 }, children: col.title }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { ...hb.count, color: col.color, background: `${col.color}1f` }, children: columnCounts[col.key] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: hb.colSub, children: col.sub }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6, paddingTop: 6 }, children: [
          filtered.filter(col.match).slice(0, 20).map((t) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.card, children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", alignItems: "flex-start", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                "input",
                {
                  type: "checkbox",
                  "aria-label": tr("\u9009\u62E9 {0}", { "0": t.name }),
                  checked: selectedIds.has(t.id),
                  disabled: col.key === "stable" || col.key === "draft",
                  onChange: () => toggleSelect(t.id),
                  style: { margin: "2px 0 0 0", flex: "none", accentColor: col.color, cursor: col.key === "stable" || col.key === "draft" ? "not-allowed" : "pointer" }
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { ...hb.state, background: col.color }, children: col.key === "stable" ? "\u2713" : "\u25CF" }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: { fontWeight: 600, fontSize: 12.5, lineHeight: "17px", overflowWrap: "anywhere" }, children: t.name }),
                t.summary && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.compacted, title: tr("\u5DF2\u538B\u7F29 \xB7 \u539F\u6587\u4FDD\u7559\u5728\u5FEB\u7167\u4E2D\uFF08\u53EF\u56DE\u770B\uFF09"), children: [
                  "\u{1F5DC} ",
                  t.summary
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", gap: 5, flexWrap: "wrap", marginTop: 3, alignItems: "center" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                    EvidenceRing,
                    {
                      artifact: Boolean(t.artifact),
                      evaluation: Boolean(t.evaluation),
                      refs: (t.memoryRefs?.length ?? 0) > 0,
                      size: 20,
                      showLabel: false
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.meta, children: shortId(t.id) }),
                  ws === "" && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.meta, children: t.workspace.replace(/^.*[\\/]/, "") }),
                  blockedBy(t, allTasks) > 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: hb.lock, title: tr("\u88AB {0} \u4E2A\u672A\u95ED\u73AF\u4EFB\u52A1\u963B\u585E\uFF0C\u5148\u5B8C\u6210\u5B83\u4EEC\u7684 deps", { "0": blockedBy(t, allTasks) }), children: [
                    "\u{1F512} ",
                    blockedBy(t, allTasks)
                  ] }),
                  t.assignee && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: hb.meta, title: `claimed by ${t.assignee}`, children: [
                    "@",
                    shortAgent(t.assignee)
                  ] }),
                  (col.key === "gapped" || col.key === "ready") && taskGaps(t).map((g) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: hb.gap, children: [
                    g,
                    " \u2717"
                  ] }, g)),
                  col.key === "stable" && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: { fontSize: 10, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))" }, children: [
                    "artifact",
                    t.artifact ? "\u2713" : "\u2717",
                    "\xB7eval",
                    t.evaluation ? "\u2713" : "\u2717",
                    "\xB7ref",
                    (t.memoryRefs?.length ?? 0) > 0 ? "\u2713" : "\u2717"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: hb.meta, children: fmtDateShort(t.createdAt) })
                ] })
              ] })
            ] }),
            col.key === "draft" && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginTop: 4 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: { ...hb.cardHint, marginTop: 0 }, children: tr("\u8349\u7A3F \xB7 \u7528 esr_task \u53EF\u5C06\u5176\u63A8\u8FDB\u4E3A active") }),
              api.dropTask && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btn, disabled: busy, onClick: () => void submitDrop(t), children: tr("\u4E22\u5F03\u8349\u7A3F") })
            ] }),
            (col.key === "gapped" || col.key === "ready") && closingFor === t.id ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { ...hb.closeForm, borderColor: col.color }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { style: hb.input, placeholder: tr("\u4EA7\u7269 artifact\uFF08\u6587\u4EF6/PR/\u8DEF\uFF09"), value: closeArtifact, onChange: (e) => setCloseArtifact(e.target.value) }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { style: hb.input, placeholder: tr("\u8BC4\u4F30 evaluation\uFF08\u6D4B\u8BD5/\u8BC4\u5BA1/\u5206\u6570\uFF09"), value: closeEval, onChange: (e) => setCloseEval(e.target.value) }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { style: hb.input, placeholder: tr("\u8BB0\u5FC6\u5F15\u7528 memory_refs\uFF08#id, \u9017\u53F7\u5206\u9694\uFF09"), value: closeRefs, onChange: (e) => setCloseRefs(e.target.value) }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btnSolid, disabled: busy, onClick: () => void submitClose(t), children: busy ? "\u2026" : tr("\u6309\u8BC1\u636E\u95ED\u73AF") }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.btn, onClick: () => setClosingFor(null), children: tr("\u53D6\u6D88") })
              ] })
            ] }) : (col.key === "gapped" || col.key === "ready") && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", style: hb.advance, onClick: () => {
              setClosingFor(t.id);
            }, children: tr("\u8865\u9F50\u8BC1\u636E \u2192 \u5173\u95ED") })
          ] }, t.id)),
          filtered.filter(col.match).length > 20 && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.more, children: [
            "+",
            filtered.filter(col.match).length - 20,
            " ",
            tr(" \u66F4\u591A\u2026")
          ] }),
          filtered.filter(col.match).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: hb.empty, children: col.key === "stable" ? tr("\u8FD8\u6CA1\u6709\u95ED\u73AF\u4EFB\u52A1") : tr("\u6682\u65E0\u4EFB\u52A1") })
        ] })
      ] }, col.key)) })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.graphWrap, children: [
      denied && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: hb.warn, children: tr("ESR \u770B\u677F\u6570\u636E\u4E0D\u53EF\u8FBE\uFF08loopback-only \u5B88\u536B\uFF09\u2014 \u4EFB\u52A1/\u5173\u7CFB/\u56FE\u8C31\u5C06\u65E0\u6CD5\u52A0\u8F7D\uFF1B\u8BF7\u901A\u8FC7\u672C\u673A\u8BBF\u95EE GUI\uFF0C\u6216\u653E\u5165\u53D7\u4FE1\u7F51\u7EDC\u8BBF\u95EE\u3002") }),
      error && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.error, children: [
        "\u26A0 ",
        error
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.graphPanel, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: hb.graphHead, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { fontWeight: 700, fontSize: 13 }, children: tr("\u5173\u7CFB\u56FE\u8C31\uFF08esr_node / esr_link \u529B\u5BFC\u5411\u56FE\uFF09") }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: { fontSize: 11.5, fontWeight: 400, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))" }, children: [
            ws === "" ? tr("\u5168\u90E8\u5DE5\u4F5C\u533A") : ws.replace(/^.*[\\/]/, ""),
            " ",
            tr(" \xB7 \u5B9E\u4F53\u4E3A\u5706\u5F62\u8282\u70B9\uFF0C\u4EFB\u52A1\u4E3A\u52FE\u9009\u5FBD\u6807\uFF1B\u70B9\u9009\u8282\u70B9\u67E5\u770B\u5173\u7CFB\u660E\u7EC6")
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(EngramGraph, { workspace: ws, entities: allNodes, tasks: allTasks, links: allLinks, nameOf })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { style: hb.footer, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: viewMode === "board" ? tr("{0} \u4E2A\u4EFB\u52A1\uFF08\u5F53\u524D\u7B5B\u9009\uFF09\xB7 \u6BCF 20s \u81EA\u52A8\u5237\u65B0 \xB7 \u6570\u636E\u6E90 ~/.dsh/storages/dsh_engram.json", { "0": columnCounts.all }) : tr("{0} \u4E2A\u5B9E\u4F53 \xB7 {1} \u6761\u5173\u7CFB \xB7 {2} \u4E2A\u4EFB\u52A1 \xB7 \u6BCF 20s \u81EA\u52A8\u5237\u65B0 \xB7 \u6570\u636E\u6E90 ~/.dsh/storages/dsh_engram.json", { "0": allNodes.length, "1": allLinks.length, "2": allTasks.length }) }) })
  ] });
}
var hb = {
  header: {
    padding: "10px 14px",
    borderBottom: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
    background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-surface, #ffffff))"
  },
  title: { fontSize: 15, fontWeight: 700 },
  sub: { fontSize: 11.5, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))" },
  legendChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    fontSize: 10,
    fontWeight: 700,
    lineHeight: "16px",
    padding: "0 7px",
    borderRadius: 999,
    whiteSpace: "nowrap",
    color: "var(--dsw-alias-label-tertiary, #9ca3af)",
    border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #d1d5db))"
  },
  /** 看板 / 图谱 segmented toggle. */
  seg: {
    display: "inline-flex",
    gap: 2,
    padding: 2,
    background: "var(--dsw-alias-bg-multi-select, var(--dsh-color-hover-bg, #f3f4f6))",
    borderRadius: 999
  },
  segBtn: {
    border: "none",
    background: "none",
    borderRadius: 999,
    padding: "3px 10px",
    fontSize: 11.5,
    fontWeight: 600,
    cursor: "pointer",
    color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))",
    whiteSpace: "nowrap"
  },
  segActive: {
    border: "none",
    background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-surface, #fff))",
    borderRadius: 999,
    padding: "3px 10px",
    fontSize: 11.5,
    fontWeight: 700,
    cursor: "pointer",
    color: "var(--dsw-alias-label-primary-bluish, #4338ca)",
    whiteSpace: "nowrap",
    boxShadow: "0 1px 3px rgba(15,23,42,.10)"
  },
  /** Explanation bar partitioning the native todo plane from the ESR kanban. */
  partition: {
    display: "flex",
    gap: 6,
    alignItems: "flex-start",
    fontSize: 11.5,
    lineHeight: 1.55,
    padding: "6px 14px",
    color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))",
    borderBottom: "1px dashed var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
    background: "var(--dsw-alias-bg-layer-2, rgba(127,127,127,.04))"
  },
  partitionTag: {
    flex: "none",
    fontSize: 10,
    fontWeight: 700,
    lineHeight: "16px",
    padding: "0 7px",
    borderRadius: 999,
    color: "var(--dsw-alias-label-amber, #b45309)",
    background: "rgba(217,119,6,.12)",
    whiteSpace: "nowrap"
  },
  partitionTagEsr: {
    flex: "none",
    fontSize: 10,
    fontWeight: 700,
    lineHeight: "16px",
    padding: "0 7px",
    borderRadius: 999,
    color: "var(--dsw-alias-label-primary-bluish, #4338ca)",
    background: "rgba(99,102,241,.12)",
    whiteSpace: "nowrap"
  },
  obsBar: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    margin: "0 14px 10px",
    border: "1px solid var(--dsw-alias-divider, rgba(120,130,160,.18))",
    borderRadius: 8,
    background: "var(--dsw-alias-surface-elevated, rgba(255,255,255,.5))",
    padding: "4px 8px"
  },
  obsHead: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "none",
    border: "none",
    cursor: "pointer",
    textAlign: "left",
    padding: "2px 0",
    font: "inherit",
    width: "100%"
  },
  obsMeta: {
    fontSize: 10.5,
    color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))"
  },
  obsBody: {
    display: "flex",
    flexDirection: "column",
    gap: 3,
    padding: "2px 0 4px"
  },
  obsRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    fontSize: 11.5,
    lineHeight: "16px",
    borderBottom: "1px dashed var(--dsw-alias-divider, rgba(120,130,160,.14))",
    paddingBottom: 3
  },
  modelHint: {
    display: "flex",
    gap: 6,
    alignItems: "flex-start",
    fontSize: 11.5,
    lineHeight: 1.55,
    padding: "6px 14px",
    color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))",
    borderBottom: "1px dashed var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
    background: "var(--dsw-alias-bg-layer-2, rgba(127,127,127,.04))"
  },
  loading: { fontSize: 11.5, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))" },
  select: {
    border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #d1d5db))",
    borderRadius: 8,
    padding: "4px 8px",
    fontSize: 12,
    background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-surface, #fff))",
    color: "inherit",
    maxWidth: 220
  },
  input: {
    border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #d1d5db))",
    borderRadius: 8,
    padding: "5px 9px",
    fontSize: 12,
    background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-surface, #fff))",
    color: "inherit"
  },
  btn: {
    border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #d1d5db))",
    borderRadius: 8,
    padding: "4px 10px",
    fontSize: 12,
    cursor: "pointer",
    background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-surface, #fff))",
    color: "inherit"
  },
  btnSolid: {
    border: "none",
    borderRadius: 8,
    padding: "5px 11px",
    fontSize: 12,
    cursor: "pointer",
    color: "#fff",
    background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)"
  },
  close: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: 14,
    color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted, #6b7280))",
    padding: "2px 6px"
  },
  warn: {
    fontSize: 12,
    color: "#b45309",
    background: "#fef3c7",
    borderRadius: 8,
    padding: "6px 10px",
    marginTop: 8
  },
  error: { fontSize: 12, color: "#dc2626", marginTop: 8 },
  createForm: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    alignItems: "center",
    border: "1px dashed var(--dsw-alias-border-l3, #c7d2fe)",
    borderRadius: 10,
    padding: 8,
    marginTop: 8,
    background: "var(--dsw-alias-bg-multi-select, transparent)"
  },
  columns: {
    flex: 1,
    minHeight: 0,
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(190px, 1fr))",
    gap: 10,
    padding: "12px 14px",
    overflow: "auto",
    alignItems: "start"
  },
  /** Graph view fills the center column, scrolling only when it overflows. */
  graphWrap: {
    flex: 1,
    minHeight: 0,
    overflow: "auto",
    padding: "12px 14px"
  },
  graphPanel: {
    border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
    borderRadius: 12,
    padding: "10px 12px",
    background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-surface, #fff))"
  },
  graphHead: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 6
  },
  column: {
    borderRadius: 12,
    padding: "9px 10px",
    background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-hover-bg, #f9fafb))"
  },
  colHead: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  count: { borderRadius: 999, padding: "0 8px", fontSize: 11, fontWeight: 700 },
  colSub: { fontSize: 10.5, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))", marginTop: 1 },
  card: {
    borderRadius: 10,
    border: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
    padding: "7px 9px",
    background: "var(--dsw-alias-bg-layer-1, var(--dsh-color-surface, #ffffff))",
    display: "flex",
    flexDirection: "column",
    gap: 6
  },
  state: {
    width: 12,
    height: 12,
    borderRadius: 4,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 8,
    color: "#fff",
    flex: "0 0 auto",
    marginTop: 2
  },
  meta: {
    fontSize: 10,
    color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
  },
  lock: { fontSize: 10, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))", fontWeight: 600, letterSpacing: 0.5 },
  compacted: { fontSize: 11, lineHeight: "15px", marginTop: 3, color: "var(--dsw-alias-label-secondary, var(--dsh-color-muted, #6b7280))", overflowWrap: "anywhere" },
  gap: {
    fontSize: 10,
    fontWeight: 700,
    color: "#b45309",
    background: "#fef3c7",
    borderRadius: 999,
    padding: "0 6px"
  },
  cardHint: { fontSize: 11, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))" },
  advance: {
    border: "1px solid rgba(99,102,241,.35)",
    background: "rgba(99,102,241,.08)",
    color: "var(--dsw-alias-label-primary-bluish, #4338ca)",
    borderRadius: 8,
    padding: "4px 8px",
    fontSize: 11,
    cursor: "pointer",
    alignSelf: "flex-start"
  },
  closeForm: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
    border: "1px dashed",
    borderRadius: 8,
    padding: 7,
    background: "var(--dsw-alias-bg-multi-select, transparent)"
  },
  more: { fontSize: 11, color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))", padding: "2px 2px" },
  empty: {
    fontSize: 11.5,
    color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))",
    padding: "8px 2px",
    border: "1px dashed var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))",
    borderRadius: 8,
    textAlign: "center"
  },
  footer: {
    padding: "6px 14px",
    fontSize: 11,
    color: "var(--dsw-alias-label-tertiary, var(--dsh-color-muted-weak, #9ca3af))",
    borderTop: "1px solid var(--dsw-alias-border-l1, var(--dsh-color-border, #e5e7eb))"
  }
};

// client/src/sidebarEntry.ts
var FAMILY_SELECTOR = "[data-dsh-taskboard-entry], [data-dsh-ssh-entry], [data-dsh-engram-entry]";
function directChildOf(root, node) {
  let current = node;
  while (current !== null && current.parentElement !== root) current = current.parentElement;
  return current ?? void 0;
}
function placeEntryRow(root, entry, base) {
  const family = Array.from(root.children).filter((el) => el !== entry && el.matches(FAMILY_SELECTOR));
  const anchor = family[family.length - 1] ?? directChildOf(root, base);
  if (anchor === void 0) {
    root.appendChild(entry);
    return true;
  }
  root.insertBefore(entry, anchor.nextSibling);
  return true;
}

// client/src/EngramBoardMount.tsx
var import_jsx_runtime10 = require("react/jsx-runtime");
var PANEL_NAME = "engram";
var ACTIVE_ATTR = "data-dsh-engram-board-active";
var ACTIVATE_EVENT = "dsh-panel-activate";
var OTHER_ACTIVE_ATTRS = ["data-dsh-taskboard-active", "data-dsh-ssh-active"];
var CENTER_COLUMN_SELECTOR = '[data-pane="conversation"], [class*="centerCol"]';
var SIDEBAR_ROW_SELECTOR = '[class*="sessionRow"], [class*="projectRow"], [class*="searchResultRow"], [class*="searchResultWorkspace"], [class*="newSession"]';
var ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="2.5"/><path d="M5.2 8.1l1.8 1.8 3.8-4"/></svg>';
var styleInjected = false;
function ensureBoardStyles() {
  if (styleInjected || typeof document === "undefined") return;
  const style = document.createElement("style");
  style.id = "engram-board-styles";
  style.textContent = `
[data-pane='conversation'], [class*='centerCol'] { position: relative; }
[data-dsh-engram-board] {
  position: absolute; inset: 0; z-index: 60; display: none;
  background: var(--dsw-alias-bg-base, #ffffff);
}
html[data-dsh-engram-board-active="on"]:not([data-dsh-taskboard-active]):not([data-dsh-ssh-active]) [data-dsh-engram-board] { display: block; }
html[data-dsh-engram-board-active="on"]:not([data-dsh-taskboard-active]):not([data-dsh-ssh-active]) [data-pane='conversation'] > :not([data-dsh-engram-board]),
html[data-dsh-engram-board-active="on"]:not([data-dsh-taskboard-active]):not([data-dsh-ssh-active]) [class*='centerCol'] > :not([data-dsh-engram-board]) { display: none !important; }
[data-dsh-engram-entry] {
  display: flex; align-items: center; gap: 8px; width: 100%; box-sizing: border-box;
  padding: 7px 10px; border: none; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-secondary, inherit); font-size: 12.5px; font-weight: 600; text-align: left;
  border-radius: 8px; transition: background .15s ease;
}
[data-dsh-engram-entry]:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); }
[data-dsh-engram-entry] .engram-entry-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-dsh-engram-entry] .engram-entry-badge {
  flex: 0 0 auto; min-width: 18px; text-align: center; border-radius: 999px;
  padding: 0 6px; font-size: 10px; font-weight: 700; line-height: 16px;
  background: rgba(99,102,241,.14); color: var(--dsw-alias-label-primary-bluish, #4338ca);
}
[data-dsh-engram-entry][data-dsh-engram-idle] .engram-entry-badge { display: none; }
[data-dsh-frame][data-sidebar-collapsed] [data-dsh-engram-entry] .engram-entry-label,
[data-dsh-frame][data-sidebar-collapsed] [data-dsh-engram-entry] .engram-entry-badge { display: none; }
`;
  document.head.appendChild(style);
  styleInjected = true;
}
function sidebarRoot() {
  const column = document.querySelector('[data-pane="sidebar"], [class*="sidebarCol"]');
  if (column === null) return void 0;
  const logoOwner = column.querySelector('[class*="logoRow"]')?.parentElement;
  return logoOwner ?? column.firstElementChild;
}
function newSessionButton(root) {
  const nested = root.querySelector('button[class*="newSession"]');
  if (nested !== null) return nested;
  for (const child of root.children) {
    if (child.tagName === "BUTTON") return child;
  }
  return void 0;
}
function centerColumn() {
  return document.querySelector(CENTER_COLUMN_SELECTOR) ?? void 0;
}
function mountEngramBoard(api, subscribeLocale) {
  ensureBoardStyles();
  if (typeof document === "undefined") return () => {
  };
  let open = false;
  let root;
  let container;
  let entry;
  let boardUnmounted = false;
  let lastTotal = 0;
  const close = () => {
    if (!open) return;
    open = false;
    document.documentElement.removeAttribute(ACTIVE_ATTR);
  };
  const openPanel = () => {
    if (open) return;
    open = true;
    for (const attr of OTHER_ACTIVE_ATTRS) document.documentElement.removeAttribute(attr);
    document.documentElement.setAttribute(ACTIVE_ATTR, "on");
    document.dispatchEvent(new CustomEvent(ACTIVATE_EVENT, { detail: PANEL_NAME }));
  };
  const toggle = () => open ? close() : openPanel();
  const entryLabel = () => tr("ESR \u770B\u677F");
  const createEntryRow = () => {
    const row = document.createElement("button");
    row.type = "button";
    row.dataset.dshEngramEntry = "";
    row.setAttribute("aria-label", entryLabel());
    row.innerHTML = `<span style="display:inline-flex;flex:0 0 auto;color:var(--dsw-alias-label-primary-bluish,#4338ca);">${ICON}</span><span class="engram-entry-label"></span><span class="engram-entry-badge">0</span>`;
    row.addEventListener("click", (e) => {
      e.stopPropagation();
      toggle();
    });
    return row;
  };
  entry = createEntryRow();
  const refreshEntryText = () => {
    if (entry === void 0) return;
    entry.setAttribute("aria-label", entryLabel());
    const label = entry.querySelector(".engram-entry-label");
    if (label !== null) label.textContent = entryLabel();
    entry.title = tr("ESR \u770B\u677F \xB7 {0} \u4E2A\u8FDB\u884C\u4E2D\u4EFB\u52A1", { "0": lastTotal });
  };
  refreshEntryText();
  const placeEntry = (rootEl) => {
    const button = newSessionButton(rootEl);
    if (button === void 0) return false;
    if (entry.parentElement === rootEl) return true;
    return placeEntryRow(rootEl, entry, button);
  };
  let entryRoot;
  let entryPlaced = false;
  let warnedPlaceFailure = false;
  const tryPlaceEntry = () => {
    if (!entry) return;
    if (entryRoot !== void 0 && !entryRoot.isConnected) {
      entryRoot = void 0;
      entryPlaced = false;
    }
    if (entryPlaced) {
      if (document.body.contains(entry)) return;
      entryRoot = void 0;
      entryPlaced = false;
    }
    entryRoot ??= sidebarRoot();
    if (entryRoot === void 0) return;
    try {
      entryPlaced = placeEntry(entryRoot);
    } catch (error) {
      if (!warnedPlaceFailure) {
        warnedPlaceFailure = true;
        console.warn("[dsh-engram] ESR sidebar entry placement failed:", error);
      }
      entryPlaced = false;
    }
  };
  const bodyObserver = new MutationObserver(() => tryPlaceEntry());
  bodyObserver.observe(document.body, { childList: true, subtree: true });
  tryPlaceEntry();
  let badgeTimer = 0;
  const pollBadge = async () => {
    if (!entry || !entry.isConnected) return;
    try {
      const ov = await api.overview();
      lastTotal = Object.values(ov.workspaces).reduce((a, w) => a + (w.tasks ?? 0), 0);
      const badge = entry.querySelector(".engram-entry-badge");
      if (badge) {
        badge.textContent = String(lastTotal);
        entry.toggleAttribute("data-dsh-engram-idle", lastTotal === 0);
        entry.title = tr("ESR \u770B\u677F \xB7 {0} \u4E2A\u8FDB\u884C\u4E2D\u4EFB\u52A1", { "0": lastTotal });
      }
    } catch {
      entry.toggleAttribute("data-dsh-engram-idle", true);
    }
  };
  void pollBadge();
  badgeTimer = window.setInterval(() => void pollBadge(), 3e4);
  const ensureContainer = () => {
    if (container !== void 0 || boardUnmounted) return;
    const column = centerColumn();
    if (column === void 0) return;
    container = document.createElement("div");
    container.dataset.dshEngramBoard = "";
    column.appendChild(container);
    root = (0, import_client.createRoot)(container);
    renderBoard();
  };
  const renderBoard = () => {
    root?.render(/* @__PURE__ */ (0, import_jsx_runtime10.jsx)(EngramBoard, { api, onRequestClose: close }));
  };
  const boardWatcher = new MutationObserver(() => ensureContainer());
  boardWatcher.observe(document.body, { childList: true, subtree: true });
  ensureContainer();
  const offLocale = subscribeLocale?.(() => {
    refreshEntryText();
    renderBoard();
  });
  const onOtherActivate = (event) => {
    if (event.detail !== PANEL_NAME && open) close();
  };
  const onClickSidebarRow = (event) => {
    if (!open) return;
    const target = event.target;
    if (target !== null && target.closest(SIDEBAR_ROW_SELECTOR) !== null) close();
  };
  document.addEventListener(ACTIVATE_EVENT, onOtherActivate);
  document.addEventListener("click", onClickSidebarRow, true);
  return () => {
    boardUnmounted = true;
    offLocale?.();
    window.clearInterval(badgeTimer);
    bodyObserver.disconnect();
    boardWatcher.disconnect();
    document.removeEventListener(ACTIVATE_EVENT, onOtherActivate);
    document.removeEventListener("click", onClickSidebarRow, true);
    document.documentElement.removeAttribute(ACTIVE_ATTR);
    entry?.remove();
    entry = void 0;
    root?.unmount();
    root = void 0;
    container?.remove();
    container = void 0;
  };
}

// client/src/i18n/ru.ts
var ru = {
  "nav": "\u041F\u0430\u043C\u044F\u0442\u044C Engram",
  "refresh": "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C",
  "error": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C",
  "\u8349\u7A3F": "\u0427\u0435\u0440\u043D\u043E\u0432\u0438\u043A",
  "\u672A\u88AB\u6FC0\u6D3B": "\u041D\u0435 \u0430\u043A\u0442\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u0430",
  "\u8FDB\u884C\u4E2D": "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435",
  "\u8BC1\u636E\u6709\u7F3A\u53E3": "\u041D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432",
  "\u5C31\u7EEA": "\u0413\u043E\u0442\u043E\u0432\u0430",
  "\u8BC1\u636E\u9F50\uFF0C\u53EF\u95ED\u73AF": "\u0414\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430 \u0441\u043E\u0431\u0440\u0430\u043D\u044B",
  "\u5DF2\u95ED\u73AF": "\u0417\u0430\u043A\u0440\u044B\u0442\u0430",
  "\u51ED\u636E\u9F50\u5907": "\u0412\u0441\u0435 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430",
  "\u65B0": "\u041D\u043E\u0432\u043E\u0435",
  "\u589E\u5F3A": "\u0423\u0441\u0438\u043B\u0438\u0432\u0430\u0435\u0442\u0441\u044F",
  "\u7A33\u5B9A": "\u0421\u0442\u0430\u0431\u0438\u043B\u044C\u043D\u043E",
  "\u51CF\u5F31": "\u041E\u0441\u043B\u0430\u0431\u0435\u0432\u0430\u0435\u0442",
  "\u9648\u65E7": "\u0423\u0441\u0442\u0430\u0440\u0435\u043B\u043E",
  "Context GC\xB7\u4E3B\u673A": "Context GC \xB7 \u0445\u043E\u0441\u0442",
  "\u9ED8\u8BA4\u6458\u8981": "\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u043E\u0435 \u0440\u0435\u0437\u044E\u043C\u0435",
  "GC \u4E0D\u53EF\u7528": "GC \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D",
  "GC \u72B6\u6001\u2026": "\u0421\u0442\u0430\u0442\u0443\u0441 GC\u2026",
  "\xB7{0} \u9884\u8BBE": "\xB7{0} \u043F\u0440\u0435\u0441\u0435\u0442\u043E\u0432",
  "host \u5E73\u9762\uFF1A{0}\nweb \u5E73\u9762\uFF1A{1}\uFF08{2} \u4E2A\u9884\u8BBE\u5DF2\u63A5\u7BA1\uFF09\n\u5173\u6389\u81EA\u52A8\u88C5\u914D\u89C1\u8BBE\u7F6E\u5361\u300Cweb \u9762\u81EA\u52A8\u542F\u7528 Context GC\u300D\uFF1B\u8FD8\u539F\u7528 npx dsh-engram revert": "\u041F\u043B\u043E\u0441\u043A\u043E\u0441\u0442\u044C host: {0}\n\u041F\u043B\u043E\u0441\u043A\u043E\u0441\u0442\u044C web: {1} ({2} \u043F\u0440\u0435\u0441\u0435\u0442\u043E\u0432 \u043F\u0435\u0440\u0435\u0445\u0432\u0430\u0447\u0435\u043D\u043E)\n\u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0430\u0432\u0442\u043E\u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u2014 \u0432 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A \xAB\u0410\u0432\u0442\u043E\u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 Context GC \u043D\u0430 web-\u043F\u043B\u043E\u0441\u043A\u043E\u0441\u0442\u0438\xBB; \u043E\u0442\u043A\u0430\u0442: npx dsh-engram revert",
  "\u6279\u91CF\u5B8C\u6210\uFF1A{0} \u4E2A\u4EFB\u52A1\u5DF2\u95ED\u73AF{1}": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435: \u0437\u0430\u043A\u0440\u044B\u0442\u043E \u0437\u0430\u0434\u0430\u0447 \u2014 {0}{1}",
  " \xB7 {0} \u4E2A\u672A\u8FBE\u8BC1\u636E\u95E8\uFF08\u89C1\u5355\u5361\u8868\u5355\u8865\uFF09": " \xB7 \u043D\u0435 \u043F\u0440\u043E\u0448\u043B\u0438 \u0432\u043E\u0440\u043E\u0442\u0430 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432: {0} (\u0434\u043E\u0437\u0430\u043F\u043E\u043B\u043D\u0438\u0442\u0435 \u0432 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0435)",
  "\u672A\u95ED\u73AF\uFF1A{0} \u4E2A\u672A\u8FBE\u8BC1\u636E\u95E8\uFF08\u89C1\u5355\u5361\u8868\u5355\u8865\uFF09": "\u041D\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u043E: {0} \u043D\u0435 \u043F\u0440\u043E\u0448\u043B\u0438 \u0432\u043E\u0440\u043E\u0442\u0430 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432 (\u0434\u043E\u0437\u0430\u043F\u043E\u043B\u043D\u0438\u0442\u0435 \u0432 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0435)",
  "\u8BC1\u636E\u4ECD\u6709\u7F3A\u53E3\uFF1A{0}{1} \u2014 \u4EFB\u52A1\u4FDD\u6301 ACTIVE": "\u0414\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432 \u0432\u0441\u0451 \u0435\u0449\u0451 \u043D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442: {0}{1} \u2014 \u0437\u0430\u0434\u0430\u0447\u0430 \u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F ACTIVE",
  "ESR \u4EFB\u52A1\u770B\u677F": "\u0414\u043E\u0441\u043A\u0430 \u0437\u0430\u0434\u0430\u0447 ESR",
  "draft \u2192 active(\u8BC1\u636E) \u2192 stable \xB7 \u8DE8\u5DE5\u4F5C\u533A \xB7 \u4E0E esr_task/esr_close \u540C\u4E00\u8BC1\u636E\u95E8": "draft \u2192 active (\u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430) \u2192 stable \xB7 \u043C\u0435\u0436\u0434\u0443 \u0440\u0430\u0431\u043E\u0447\u0438\u043C\u0438 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430\u043C\u0438 \xB7 \u0442\u0435 \u0436\u0435 \u0432\u043E\u0440\u043E\u0442\u0430 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432, \u0447\u0442\u043E \u0443 esr_task/esr_close",
  "\u4EC5 ESR \xB7 \u4F1A\u8BDD\u5185 todo \u89C1\u8F93\u5165\u6846\u4E0A\u65B9\u4EFB\u52A1\u6761": "\u0422\u043E\u043B\u044C\u043A\u043E ESR \xB7 todo \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0441\u0435\u0441\u0441\u0438\u0438 \u2014 \u0432 \u043F\u043E\u043B\u043E\u0441\u0435 \u043D\u0430\u0434 \u043F\u043E\u043B\u0435\u043C \u0432\u0432\u043E\u0434\u0430",
  "\u56DB\u5217\u4EFB\u52A1\u770B\u677F": "\u0414\u043E\u0441\u043A\u0430 \u0437\u0430\u0434\u0430\u0447 \u0432 \u0447\u0435\u0442\u044B\u0440\u0435 \u043A\u043E\u043B\u043E\u043D\u043A\u0438",
  "\u770B\u677F": "\u0414\u043E\u0441\u043A\u0430",
  "\u5B9E\u4F53\u5173\u7CFB\u56FE\u8C31\uFF08esr_node / esr_link\uFF09": "\u0413\u0440\u0430\u0444 \u0441\u0432\u044F\u0437\u0435\u0439 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0435\u0439 (esr_node / esr_link)",
  "\u56FE\u8C31": "\u0413\u0440\u0430\u0444",
  "\u8BC1\u636E\u5B8C\u5907\u5EA6 {0}% \xB7 {1}/{2} \u4E2A\u8FDB\u884C\u4E2D\u4EFB\u52A1\u8BC1\u636E\u9F50 \xB7 {3} \u5DF2\u95ED\u73AF": "\u0413\u043E\u0442\u043E\u0432\u043D\u043E\u0441\u0442\u044C \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432 {0}% \xB7 {1}/{2} \u0437\u0430\u0434\u0430\u0447 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435 \u0441 \u043F\u043E\u043B\u043D\u044B\u043C\u0438 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u043C\u0438 \xB7 \u0437\u0430\u043A\u0440\u044B\u0442\u043E: {3}",
  "\u65E0\u8FDB\u884C\u4E2D": "\u041D\u0435\u0442 \u0437\u0430\u0434\u0430\u0447 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435",
  "{0} \u5C31\u7EEA \xB7 \u5B8C\u5907 {1}%": "{0} \u0433\u043E\u0442\u043E\u0432\u044B \xB7 \u043F\u043E\u043B\u043D\u043E\u0442\u0430 {1}%",
  "\u5DE5\u4F5C\u533A\u7B5B\u9009": "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u0440\u0430\u0431\u043E\u0447\u0435\u043C\u0443 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0443",
  "\u5168\u90E8\u5DE5\u4F5C\u533A \xB7 {0} \u8FDB\u884C\u4E2D": "\u0412\u0441\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430 \xB7 {0} \u0432 \u0440\u0430\u0431\u043E\u0442\u0435",
  " \u8FDB\u884C\u4E2D": " \u0432 \u0440\u0430\u0431\u043E\u0442\u0435",
  "\u641C\u7D22\u4EFB\u52A1\u2026": "\u041F\u043E\u0438\u0441\u043A \u0437\u0430\u0434\u0430\u0447\u2026",
  "\u6279\u91CF\u95ED\u73AF\uFF08{0}\uFF09": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435 ({0})",
  "\u5BFC\u51FA\u5F53\u524D\u7B5B\u9009\u4E3A markdown": "\u042D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u0444\u0438\u043B\u044C\u0442\u0440 \u0432 Markdown",
  "\u5BFC\u51FA": "\u042D\u043A\u0441\u043F\u043E\u0440\u0442",
  "\uFF0B \u65B0\u5EFA": "\uFF0B \u0421\u043E\u0437\u0434\u0430\u0442\u044C",
  "\u5237\u65B0": "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C",
  "\u5173\u95ED\u770B\u677F": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0434\u043E\u0441\u043A\u0443",
  "\u539F\u751F todo \xB7 \u4F1A\u8BDD\u5185": "\u0420\u043E\u0434\u043D\u043E\u0439 todo \xB7 \u0432 \u0441\u0435\u0441\u0441\u0438\u0438",
  "\u7531 todo_write \u9A71\u52A8\uFF0C\u968F\u4F1A\u8BDD\u7ED3\u675F\uFF0C\u4E0D\u8DE8\u4F1A\u8BDD\u4FDD\u7559\uFF1B\u8981\u957F\u671F\u6C89\u6DC0\u7684\u591A\u6B65\u5DE5\u4F5C\uFF0C\u8BF7\u7528": "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F todo_write, \u0436\u0438\u0432\u0451\u0442 \u0434\u043E \u043A\u043E\u043D\u0446\u0430 \u0441\u0435\u0441\u0441\u0438\u0438 \u0438 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F \u043C\u0435\u0436\u0434\u0443 \u0441\u0435\u0441\u0441\u0438\u044F\u043C\u0438. \u0414\u043B\u044F \u043C\u043D\u043E\u0433\u043E\u0448\u0430\u0433\u043E\u0432\u043E\u0439 \u0440\u0430\u0431\u043E\u0442\u044B, \u043A\u043E\u0442\u043E\u0440\u0443\u044E \u043D\u0443\u0436\u043D\u043E \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C, \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 ",
  " esr_task / \u672C\u677F\u300C\u65B0\u5EFA\u300D": " esr_task \u0438\u043B\u0438 \u043A\u043D\u043E\u043F\u043A\u0443 \xAB\u0421\u043E\u0437\u0434\u0430\u0442\u044C\xBB \u043D\u0430 \u0434\u043E\u0441\u043A\u0435",
  "\u5EFA\u4E3A ESR \u4EFB\u52A1\uFF08": ", \u0447\u0442\u043E\u0431\u044B \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 ESR (",
  "ESR \xB7 \u8DE8\u4F1A\u8BDD\u95ED\u73AF": "\u043A\u0440\u043E\u0441\u0441-\u0441\u0435\u0441\u0441\u0438\u043E\u043D\u043D\u043E\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435",
  "\uFF09\uFF0C\u95ED\u73AF\uFF08artifact + evaluation + memory_refs \u8BC1\u636E\u95E8\uFF09\u540E\u8FDB [ENGRAM]\u3002": "). \u041F\u043E\u0441\u043B\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u044F (\u0432\u043E\u0440\u043E\u0442\u0430: artifact + evaluation + memory_refs) \u043E\u043D\u0430 \u043F\u043E\u043F\u0430\u0434\u0451\u0442 \u0432 [ENGRAM].",
  "\u5B9E\u4F53\u5EFA\u6A21": "\u041C\u043E\u0434\u0435\u043B\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0435\u0439",
  "\u8BE5\u8303\u56F4\u8FD8\u6CA1\u6709\u5B9E\u4F53\u56FE \u2014 \u7528 ": "\u0412 \u044D\u0442\u043E\u0439 \u043E\u0431\u043B\u0430\u0441\u0442\u0438 \u0435\u0449\u0451 \u043D\u0435\u0442 \u0433\u0440\u0430\u0444\u0430 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0435\u0439 \u2014 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 ",
  " \u5EFA\u6A21\u53CD\u590D\u51FA\u73B0\u7684\u9886\u57DF\u5BF9\u8C61\uFF08\u5305/\u670D\u52A1/\u6587\u6863/\u6982\u5FF5\uFF09\uFF0C \u518D\u7528 ": ", \u0447\u0442\u043E\u0431\u044B \u0441\u043C\u043E\u0434\u0435\u043B\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u044E\u0449\u0438\u0435\u0441\u044F \u043E\u0431\u044A\u0435\u043A\u0442\u044B (\u043F\u0430\u043A\u0435\u0442\u044B/\u0441\u0435\u0440\u0432\u0438\u0441\u044B/\u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B/\u043A\u043E\u043D\u0446\u0435\u043F\u0446\u0438\u0438), \u0437\u0430\u0442\u0435\u043C ",
  " \u5173\u8054\u5230\u4EFB\u52A1\u4E0E\u8282\u70B9\uFF0C\u4E0A\u65B9\u5207\u5230\u300C\u56FE\u8C31\u300D\u5373\u53EF\u67E5\u770B\u5B8C\u6574\u5B9E\u4F53\u5173\u7CFB\u56FE\u3002": " \u0441\u0432\u044F\u0436\u0438\u0442\u0435 \u0438\u0445 \u0441 \u0437\u0430\u0434\u0430\u0447\u0430\u043C\u0438 \u0438 \u0443\u0437\u043B\u0430\u043C\u0438 \u0438 \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u0435\u0441\u044C \u043D\u0430 \xAB\u0413\u0440\u0430\u0444\xBB \u0432\u044B\u0448\u0435 \u2014 \u0442\u0430\u043C \u043F\u043E\u043B\u043D\u044B\u0439 \u0433\u0440\u0430\u0444 \u0441\u0432\u044F\u0437\u0435\u0439.",
  "\u5207\u6362\u5E38\u9A7B\u6458\u8981": "\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043F\u043E\u0441\u0442\u043E\u044F\u043D\u043D\u0443\u044E \u0441\u0432\u043E\u0434\u043A\u0443",
  "\u5E38\u9A7B\u6458\u8981 \xB7 {0}": "\u041F\u043E\u0441\u0442\u043E\u044F\u043D\u043D\u0430\u044F \u0441\u0432\u043E\u0434\u043A\u0430 \xB7 {0}",
  "\u5168\u90E8\u5DE5\u4F5C\u533A": "\u0412\u0441\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430",
  "\u5168\u90E8": "\u0412\u0441\u0435",
  "\u751F\u6210\u4E8E {0} \u5206\u949F\u524D {1}": "\u0421\u043E\u0437\u0434\u0430\u043D\u043E {0} \u043C\u0438\u043D \u043D\u0430\u0437\u0430\u0434 {1}",
  "\u5207\u6362\u89C2\u6D4B\u5217\u8868": "\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0441\u043F\u0438\u0441\u043E\u043A \u043D\u0430\u0431\u043B\u044E\u0434\u0435\u043D\u0438\u0439",
  "\u89C2\u6D4B \xB7 \u4FE1\u5FF5 {0}": "\u041D\u0430\u0431\u043B\u044E\u0434\u0435\u043D\u0438\u044F \xB7 \u0443\u0431\u0435\u0436\u0434\u0435\u043D\u0438\u044F {0}",
  "\u7D2F\u8BA1 {0} \u6761\u8BC1\u636E \xB7 {1} {2}": "\u0412\u0441\u0435\u0433\u043E \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432: {0} \xB7 {1} {2}",
  "\u8BC1\u636E {0} \u6761\uFF1A{1}": "\u0414\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432: {0} \u2014 {1}",
  " \xB7 \u53CD\u8BC1{0}": " \xB7 \u043A\u043E\u043D\u0442\u0440\u0434\u043E\u0432\u043E\u0434\u043E\u0432: {0}",
  "ESR \u770B\u677F\u6570\u636E\u4E0D\u53EF\u8FBE\uFF08loopback-only \u5B88\u536B\uFF09\u2014 \u4EFB\u52A1/\u5173\u7CFB\u5C06\u65E0\u6CD5\u52A0\u8F7D\uFF1B\u8BF7\u901A\u8FC7\u672C\u673A\u8BBF\u95EE GUI\uFF0C\u6216\u653E\u5165\u53D7\u4FE1\u7F51\u7EDC\u8BBF\u95EE\u3002": "\u0414\u0430\u043D\u043D\u044B\u0435 \u0434\u043E\u0441\u043A\u0438 ESR \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B (\u0437\u0430\u0449\u0438\u0442\u0430 loopback-only) \u2014 \u0437\u0430\u0434\u0430\u0447\u0438 \u0438 \u0441\u0432\u044F\u0437\u0438 \u043D\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u044F\u0442\u0441\u044F; \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 GUI \u0441 \u044D\u0442\u043E\u0439 \u043C\u0430\u0448\u0438\u043D\u044B \u0438\u043B\u0438 \u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0445\u043E\u0441\u0442 \u0432 \u0434\u043E\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0435.",
  "\u9009\u62E9\u5DE5\u4F5C\u533A\u2026": "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0440\u0430\u0431\u043E\u0447\u0435\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E\u2026",
  "\u4EFB\u52A1\u540D\u2026": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438\u2026",
  "\u8981\u4EA7\u51FA / \u6EE1\u8DB3\u4EC0\u4E48\uFF08\u53EF\u9009\uFF09": "\u0427\u0442\u043E \u0434\u043E\u043B\u0436\u043D\u043E \u0431\u044B\u0442\u044C \u0441\u043E\u0437\u0434\u0430\u043D\u043E / \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E (\u043D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E)",
  "\u521B\u5EFA": "\u0421\u043E\u0437\u0434\u0430\u0442\u044C",
  "\u53D6\u6D88": "\u041E\u0442\u043C\u0435\u043D\u0430",
  "\u6279\u91CF\u95ED\u73AF {0} \u4E2A\u4EFB\u52A1 \u2014 \u4E09\u9879\u8BC1\u636E\u5E94\u7528\u5230\u6240\u6709\u9009\u4E2D\u9879\uFF08\u5355\u5361\u5DF2\u6709\u7684\u8BC1\u636E\u81EA\u52A8\u4FDD\u7559\uFF09": "\u041C\u0430\u0441\u0441\u043E\u0432\u043E\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435: {0} \u0437\u0430\u0434\u0430\u0447 \u2014 \u0442\u0440\u0438 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430 \u043F\u0440\u0438\u043C\u0435\u043D\u044F\u0442\u0441\u044F \u043A\u043E \u0432\u0441\u0435\u043C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u043C (\u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435 \u0432 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0442\u0441\u044F)",
  "\u4EA7\u7269 artifact\uFF08\u6587\u4EF6/PR/\u8DEF\u5F84\uFF09": "\u0410\u0440\u0442\u0435\u0444\u0430\u043A\u0442 artifact (\u0444\u0430\u0439\u043B/PR/\u043F\u0443\u0442\u044C)",
  "\u8BC4\u4F30 evaluation\uFF08\u6D4B\u8BD5/\u8BC4\u5BA1/\u5206\u6570\uFF09": "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 evaluation (\u0442\u0435\u0441\u0442\u044B/\u0440\u0435\u0432\u044C\u044E/\u043E\u0446\u0435\u043D\u043A\u0430)",
  "\u8BB0\u5FC6\u5F15\u7528 memory_refs\uFF08#id, \u9017\u53F7\u5206\u9694\uFF09": "\u0421\u0441\u044B\u043B\u043A\u0438 \u043D\u0430 \u043F\u0430\u043C\u044F\u0442\u044C memory_refs (#id \u0447\u0435\u0440\u0435\u0437 \u0437\u0430\u043F\u044F\u0442\u0443\u044E)",
  "\u6279\u91CF\u5B8C\u6210": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0432\u0441\u0435",
  "\u6309\u8BC1\u636E\u6279\u91CF\u95ED\u73AF": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0432\u0441\u0435 \u0441 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u043C\u0438",
  "\u9009\u62E9 {0}": "\u0412\u044B\u0431\u0440\u0430\u0442\u044C {0}",
  "\u5DF2\u538B\u7F29 \xB7 \u539F\u6587\u4FDD\u7559\u5728\u5FEB\u7167\u4E2D\uFF08\u53EF\u56DE\u770B\uFF09": "\u0421\u0436\u0430\u0442\u043E \xB7 \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 \u0442\u0435\u043A\u0441\u0442 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D \u0432 \u0441\u043D\u0438\u043C\u043A\u0435 (\u043C\u043E\u0436\u043D\u043E \u043E\u0442\u043A\u0440\u044B\u0442\u044C)",
  "\u88AB {0} \u4E2A\u672A\u95ED\u73AF\u4EFB\u52A1\u963B\u585E\uFF0C\u5148\u5B8C\u6210\u5B83\u4EEC\u7684 deps": "\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u043D\u0435\u0437\u0430\u043A\u0440\u044B\u0442\u044B\u043C\u0438 \u0437\u0430\u0434\u0430\u0447\u0430\u043C\u0438: {0} \u2014 \u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u0437\u0430\u043A\u0440\u043E\u0439\u0442\u0435 \u0438\u0445 deps",
  "\u8349\u7A3F \xB7 \u7528 esr_task \u53EF\u5C06\u5176\u63A8\u8FDB\u4E3A active": "\u0427\u0435\u0440\u043D\u043E\u0432\u0438\u043A \xB7 esr_task \u043F\u0435\u0440\u0435\u0432\u0435\u0434\u0451\u0442 \u0435\u0451 \u0432 active",
  "\u4E22\u5F03\u8349\u7A3F": "\u041E\u0442\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A",
  "\u4EA7\u7269 artifact\uFF08\u6587\u4EF6/PR/\u8DEF\uFF09": "\u0410\u0440\u0442\u0435\u0444\u0430\u043A\u0442 artifact (\u0444\u0430\u0439\u043B/PR/\u043F\u0443\u0442\u044C)",
  "\u6309\u8BC1\u636E\u95ED\u73AF": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0441 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u043C\u0438",
  "\u8865\u9F50\u8BC1\u636E \u2192 \u5173\u95ED": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430 \u2192 \u0437\u0430\u043A\u0440\u044B\u0442\u044C",
  " \u66F4\u591A\u2026": " \u0435\u0449\u0451\u2026",
  "\u8FD8\u6CA1\u6709\u95ED\u73AF\u4EFB\u52A1": "\u0417\u0430\u043A\u0440\u044B\u0442\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442",
  "\u6682\u65E0\u4EFB\u52A1": "\u0417\u0430\u0434\u0430\u0447 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442",
  "ESR \u770B\u677F\u6570\u636E\u4E0D\u53EF\u8FBE\uFF08loopback-only \u5B88\u536B\uFF09\u2014 \u4EFB\u52A1/\u5173\u7CFB/\u56FE\u8C31\u5C06\u65E0\u6CD5\u52A0\u8F7D\uFF1B\u8BF7\u901A\u8FC7\u672C\u673A\u8BBF\u95EE GUI\uFF0C\u6216\u653E\u5165\u53D7\u4FE1\u7F51\u7EDC\u8BBF\u95EE\u3002": "\u0414\u0430\u043D\u043D\u044B\u0435 \u0434\u043E\u0441\u043A\u0438 ESR \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B (\u0437\u0430\u0449\u0438\u0442\u0430 loopback-only) \u2014 \u0437\u0430\u0434\u0430\u0447\u0438, \u0441\u0432\u044F\u0437\u0438 \u0438 \u0433\u0440\u0430\u0444 \u043D\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u044F\u0442\u0441\u044F; \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 GUI \u0441 \u044D\u0442\u043E\u0439 \u043C\u0430\u0448\u0438\u043D\u044B \u0438\u043B\u0438 \u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0445\u043E\u0441\u0442 \u0432 \u0434\u043E\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0435.",
  "\u5173\u7CFB\u56FE\u8C31\uFF08esr_node / esr_link \u529B\u5BFC\u5411\u56FE\uFF09": "\u0413\u0440\u0430\u0444 \u0441\u0432\u044F\u0437\u0435\u0439 (\u0441\u0438\u043B\u043E\u0432\u043E\u0439 \u0433\u0440\u0430\u0444 esr_node / esr_link)",
  " \xB7 \u5B9E\u4F53\u4E3A\u5706\u5F62\u8282\u70B9\uFF0C\u4EFB\u52A1\u4E3A\u52FE\u9009\u5FBD\u6807\uFF1B\u70B9\u9009\u8282\u70B9\u67E5\u770B\u5173\u7CFB\u660E\u7EC6": " \xB7 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0438 \u2014 \u043A\u0440\u0443\u0433\u043B\u044B\u0435 \u0443\u0437\u043B\u044B, \u0437\u0430\u0434\u0430\u0447\u0438 \u2014 \u0431\u0435\u0439\u0434\u0436\u0438 \u0441 \u0433\u0430\u043B\u043E\u0447\u043A\u043E\u0439; \u0449\u0451\u043B\u043A\u043D\u0438\u0442\u0435 \u0443\u0437\u0435\u043B, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0441\u0432\u044F\u0437\u0438",
  "{0} \u4E2A\u4EFB\u52A1\uFF08\u5F53\u524D\u7B5B\u9009\uFF09\xB7 \u6BCF 20s \u81EA\u52A8\u5237\u65B0 \xB7 \u6570\u636E\u6E90 ~/.dsh/storages/dsh_engram.json": "\u0417\u0430\u0434\u0430\u0447: {0} (\u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u0444\u0438\u043B\u044C\u0442\u0440) \xB7 \u0430\u0432\u0442\u043E\u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u043A\u0430\u0436\u0434\u044B\u0435 20 \u0441 \xB7 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A ~/.dsh/storages/dsh_engram.json",
  "{0} \u4E2A\u5B9E\u4F53 \xB7 {1} \u6761\u5173\u7CFB \xB7 {2} \u4E2A\u4EFB\u52A1 \xB7 \u6BCF 20s \u81EA\u52A8\u5237\u65B0 \xB7 \u6570\u636E\u6E90 ~/.dsh/storages/dsh_engram.json": "\u0421\u0443\u0449\u043D\u043E\u0441\u0442\u0435\u0439: {0} \xB7 \u0441\u0432\u044F\u0437\u0435\u0439: {1} \xB7 \u0437\u0430\u0434\u0430\u0447: {2} \xB7 \u0430\u0432\u0442\u043E\u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u043A\u0430\u0436\u0434\u044B\u0435 20 \u0441 \xB7 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A ~/.dsh/storages/dsh_engram.json",
  "ESR \u770B\u677F": "\u0414\u043E\u0441\u043A\u0430 ESR",
  "ESR \u770B\u677F \xB7 {0} \u4E2A\u8FDB\u884C\u4E2D\u4EFB\u52A1": "\u0414\u043E\u0441\u043A\u0430 ESR \xB7 \u0437\u0430\u0434\u0430\u0447 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435: {0}",
  "\u81EA\u52A8\u6355\u83B7": "\u0410\u0432\u0442\u043E\u0437\u0430\u0445\u0432\u0430\u0442",
  "\u96F6 LLM \u4ECE\u5DE5\u5177\u7ED3\u679C\u63D0\u53D6\u8BB0\u5FC6\uFF08git/\u5173\u952E\u6587\u4EF6/\u9519\u8BEF\uFF09": "\u0418\u0437\u0432\u043B\u0435\u0447\u0435\u043D\u0438\u0435 \u043F\u0430\u043C\u044F\u0442\u0438 \u0438\u0437 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u043E\u0432 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432 \u0431\u0435\u0437 LLM (git / \u043A\u043B\u044E\u0447\u0435\u0432\u044B\u0435 \u0444\u0430\u0439\u043B\u044B / \u043E\u0448\u0438\u0431\u043A\u0438)",
  "\u504F\u597D\u6355\u83B7": "\u0417\u0430\u0445\u0432\u0430\u0442 \u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0442\u0435\u043D\u0438\u0439",
  "\u7528\u6237\u7EA0\u6B63/\u504F\u597D\u5B66\u4E60\uFF1A\u68C0\u6D4B\u6D88\u606F\u91CC\u7684\u300C\u4E0D\u8981\u7528X/\u6539\u7528Y/prefer/never use\u300D\u53E5\u5F0F\uFF0C\u81EA\u52A8\u6C89\u6DC0\u4E3A preference \u8BB0\u5FC6\u5E76\u7F6E\u9876 [ENGRAM]\uFF08correx/PAHF \u5F0F\uFF0C\u96F6 LLM\uFF09": "\u041E\u0431\u0443\u0447\u0435\u043D\u0438\u0435 \u043D\u0430 \u043F\u0440\u0430\u0432\u043A\u0430\u0445 \u0438 \u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0442\u0435\u043D\u0438\u044F\u0445: \u043D\u0430\u0445\u043E\u0434\u0438\u0442 \u0432 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F\u0445 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438 \xAB\u043D\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439 X / \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439 Y / prefer / never use\xBB, \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442 \u0438\u0445 \u043A\u0430\u043A \u043F\u0430\u043C\u044F\u0442\u044C \u0442\u0438\u043F\u0430 preference \u0438 \u0432\u044B\u0432\u043E\u0434\u0438\u0442 \u0432 \u043D\u0430\u0447\u0430\u043B\u043E [ENGRAM] (\u0432 \u0434\u0443\u0445\u0435 correx/PAHF, \u0431\u0435\u0437 LLM)",
  "\u8FB9\u754C\u526A\u679D": "\u041E\u0431\u0440\u0435\u0437\u043A\u0430 \u043D\u0430 \u0433\u0440\u0430\u043D\u0438\u0446\u0430\u0445",
  "ResultPack L1\uFF1Atodo \u5B8C\u6210/goal \u7EC8\u6001\u8FB9\u754C\u4E3B\u52A8\u526A\u6389\u8D85\u9608\u503C\u65E7\u5DE5\u5177\u7ED3\u679C\uFF08DSH \u786E\u5B9A\u6027 surface-replace\u3001\u507F\u8FD8\u95E8\u3001\u96F6 LLM\uFF1B\u9ED8\u8BA4\u5F00\uFF0C\u5173=opt-out\uFF09": "ResultPack L1: \u043D\u0430 \u0433\u0440\u0430\u043D\u0438\u0446\u0430\u0445 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u044F todo / \u0444\u0438\u043D\u0430\u043B\u044C\u043D\u043E\u0433\u043E goal \u043E\u0431\u0440\u0435\u0437\u0430\u0435\u0442 \u0441\u0442\u0430\u0440\u044B\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432 \u0441\u0432\u0435\u0440\u0445 \u043F\u043E\u0440\u043E\u0433\u0430 (\u0434\u0435\u0442\u0435\u0440\u043C\u0438\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u0437\u0430\u043C\u0435\u043D\u0430 surface-replace \u0432 DSH, \u043F\u043E\u0440\u043E\u0433 \u043E\u043A\u0443\u043F\u0430\u0435\u043C\u043E\u0441\u0442\u0438, \u0431\u0435\u0437 LLM; \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043E \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E, \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 = opt-out)",
  "\u526A\u679D\u81EA\u9002\u5E94": "\u0410\u0434\u0430\u043F\u0442\u0438\u0432\u043D\u0430\u044F \u043E\u0431\u0440\u0435\u0437\u043A\u0430",
  "\u8D26\u672C\u5426\u51B3\uFF1A\u8BE5 workspace \u771F\u5B9E\u526A\u679D\u540E\u51C0\u6536\u76CA\u4E3A\u8D1F\uFF08\u22653 \u6B21\uFF09\u65F6\u81EA\u52A8\u505C\u6B62\u7EE7\u7EED\u526A\uFF1B\u8BC1\u636E\u53EA\u80FD\u5173\u3001\u4E0D\u4F1A\u81EA\u884C\u5F00": "\u0412\u0435\u0442\u043E \u043F\u043E \u0436\u0443\u0440\u043D\u0430\u043B\u0443: \u0435\u0441\u043B\u0438 \u043F\u043E\u0441\u043B\u0435 \u0440\u0435\u0430\u043B\u044C\u043D\u043E\u0439 \u043E\u0431\u0440\u0435\u0437\u043A\u0438 \u0447\u0438\u0441\u0442\u044B\u0439 \u0432\u044B\u0438\u0433\u0440\u044B\u0448 \u0432 \u044D\u0442\u043E\u043C workspace \u043E\u0442\u0440\u0438\u0446\u0430\u0442\u0435\u043B\u0435\u043D (\u22653 \u0440\u0430\u0437), \u043E\u0431\u0440\u0435\u0437\u043A\u0430 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u043E\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u0442\u0441\u044F; \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430 \u043C\u043E\u0433\u0443\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0435\u0451, \u043D\u043E \u043D\u0435 \u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0441\u0430\u043C\u0438",
  "\u526A\u679D\u9608\u503C(\u5B57\u7B26)": "\u041F\u043E\u0440\u043E\u0433 \u043E\u0431\u0440\u0435\u0437\u043A\u0438 (\u0441\u0438\u043C\u0432\u043E\u043B\u044B)",
  "\u8986\u76D6\u5BBF\u4E3B 8192\uFF1A\u8BBE 2048 \u53EF\u66F4\u65E9\u5F00\u526A\uFF0C\u5E76\u914D L2 \u5F52\u6863\u627E\u56DE\u88AB\u526A\u4E2D\u6BB5\uFF1B\u7559\u7A7A=\u5BBF\u4E3B\u9ED8\u8BA4\u3002\u5EFA\u8BAE\u540C\u65F6\u628A\u4FDD\u7559\u8FB9\u7F18\u8C03\u5C0F\uFF08\u5982 1024/256\uFF09\u4EE5\u83B7\u5F97\u6700\u5927\u8282\u7701": "\u041F\u0435\u0440\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u044F\u0435\u0442 \u043F\u043E\u0440\u043E\u0433 host 8192: \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 2048 \u043D\u0430\u0447\u043D\u0451\u0442 \u043E\u0431\u0440\u0435\u0437\u0430\u0442\u044C \u0440\u0430\u043D\u044C\u0448\u0435 \u2014 \u0432 \u043F\u0430\u0440\u0435 \u0441 \u0430\u0440\u0445\u0438\u0432\u043E\u043C L2, \u0447\u0442\u043E\u0431\u044B \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0442\u044C \u0432\u044B\u0440\u0435\u0437\u0430\u043D\u043D\u0443\u044E \u0441\u0435\u0440\u0435\u0434\u0438\u043D\u0443. \u041F\u0443\u0441\u0442\u043E = \u043F\u043E\u0440\u043E\u0433 host. \u0420\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0443\u0435\u0442\u0441\u044F \u0443\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C \u0438 \u043A\u0440\u0430\u044F (1024/256) \u0434\u043B\u044F \u043C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u043E\u0439 \u044D\u043A\u043E\u043D\u043E\u043C\u0438\u0438",
  "\u7ED3\u679C\u5F52\u6863\u53EC\u56DE": "\u0410\u0440\u0445\u0438\u0432 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u043E\u0432",
  "ResultPack L2\uFF1A\u526A\u6389\u7684\u4E2D\u6BB5\u8131\u654F\u5F52\u6863\uFF0C\u8282\u70B9\u5C3E\u90E8\u9644 handle\uFF0C\u6A21\u578B\u53EF\u7528 result_recall(callId) \u6309\u9875\u53EC\u56DE\uFF08\u5B8C\u6574 ObservationPack\uFF1B\u9ED8\u8BA4\u5F00\uFF0C\u4FDD\u8BC1\u9ED8\u8BA4\u526A\u679D\u65E0\u635F\uFF1B\u9700\u4E0E\u8FB9\u754C\u526A\u679D\u4E00\u8D77\u5F00\uFF09": "ResultPack L2: \u0432\u044B\u0440\u0435\u0437\u0430\u043D\u043D\u0430\u044F \u0441\u0435\u0440\u0435\u0434\u0438\u043D\u0430 \u0434\u0435\u043F\u0435\u0440\u0441\u043E\u043D\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u043E \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u0443\u0435\u0442\u0441\u044F, \u0432 \u043A\u043E\u043D\u0446\u0435 \u0443\u0437\u043B\u0430 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F handle; \u043C\u043E\u0434\u0435\u043B\u044C \u043C\u043E\u0436\u0435\u0442 \u043B\u0438\u0441\u0442\u0430\u0442\u044C \u0435\u0451 \u0447\u0435\u0440\u0435\u0437 result_recall(callId) (\u043F\u043E\u043B\u043D\u044B\u0439 ObservationPack; \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043E \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E, \u0447\u0442\u043E\u0431\u044B \u043E\u0431\u0440\u0435\u0437\u043A\u0430 \u0431\u044B\u043B\u0430 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0439; \u0442\u0440\u0435\u0431\u0443\u0435\u0442 \u0432\u043A\u043B\u044E\u0447\u0451\u043D\u043D\u043E\u0439 \u043E\u0431\u0440\u0435\u0437\u043A\u0438 \u043D\u0430 \u0433\u0440\u0430\u043D\u0438\u0446\u0430\u0445)",
  "\u4F1A\u8BDD\u542F\u52A8\u81EA\u52A8\u53EC\u56DE": "\u0410\u0432\u0442\u043E\u043F\u043E\u0434\u0431\u043E\u0440 \u043F\u0440\u0438 \u0441\u0442\u0430\u0440\u0442\u0435 \u0441\u0435\u0441\u0441\u0438\u0438",
  "\u65B0\u4F1A\u8BDD\u6309\u9996\u6761\u6D88\u606F\u81EA\u52A8\u628A\u6700\u76F8\u5173\u8BB0\u5FC6\u6CE8\u5165 [RECALL] \u5757\uFF08\u65E0\u9700\u6A21\u578B\u60F3\u8D77\u8C03 engram_recall\uFF09\uFF1B\u5173\u6389=\u56DE\u5230\u7EAF\u62C9\u53D6": "\u041F\u0440\u0438 \u0441\u0442\u0430\u0440\u0442\u0435 \u043D\u043E\u0432\u043E\u0439 \u0441\u0435\u0441\u0441\u0438\u0438 \u043F\u043E \u043F\u0435\u0440\u0432\u043E\u043C\u0443 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044E \u0432\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 \u0441\u0430\u043C\u044B\u0435 \u0440\u0435\u043B\u0435\u0432\u0430\u043D\u0442\u043D\u044B\u0435 \u0432\u043E\u0441\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F \u0432 \u0431\u043B\u043E\u043A [RECALL] (\u043C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u043D\u0443\u0436\u043D\u043E \u0432\u0441\u043F\u043E\u043C\u0438\u043D\u0430\u0442\u044C \u043F\u0440\u043E engram_recall); \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E = \u0442\u043E\u043B\u044C\u043A\u043E \u0440\u0443\u0447\u043D\u043E\u0439 \u043F\u043E\u0434\u0431\u043E\u0440",
  "JIT \u63A8\u9001": "JIT-\u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0438",
  "\u9519\u8BEF\u590D\u53D1 / \u6587\u4EF6\u7126\u70B9 / goal \u5B8C\u6210\u65F6\uFF0C\u628A\u5DF2\u6709\u8BB0\u5FC6\u538B\u6210\u4E00\u884C\u63A8\u8FDB\u4E0A\u4E0B\u6587\uFF08append-only\u3001\u6BCF\u4F1A\u8BDD\u22643 \u884C\u3001\u65E0\u547D\u4E2D\u6C89\u9ED8\uFF1B\u6BCF\u6B21\u63A8\u9001\u6309\u524D\u7F00\u91CD\u5199\u8BA1\u5165\u8D26\u672C\uFF09": "\u041F\u0440\u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u043D\u043E\u0439 \u043E\u0448\u0438\u0431\u043A\u0435 / \u0444\u043E\u043A\u0443\u0441\u0435 \u043D\u0430 \u0444\u0430\u0439\u043B\u0435 / \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u0438 goal \u043F\u043E\u0434\u0442\u0430\u043B\u043A\u0438\u0432\u0430\u0435\u0442 \u0443\u0436\u0435 \u0438\u0437\u0432\u0435\u0441\u0442\u043D\u0443\u044E \u043F\u0430\u043C\u044F\u0442\u044C \u043E\u0434\u043D\u043E\u0439 \u0441\u0442\u0440\u043E\u043A\u043E\u0439 \u0432 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 (append-only, \u22643 \u0441\u0442\u0440\u043E\u043A \u043D\u0430 \u0441\u0435\u0441\u0441\u0438\u044E, \u043C\u043E\u043B\u0447\u0438\u0442 \u043F\u0440\u0438 \u043F\u0440\u043E\u043C\u0430\u0445\u0435; \u043A\u0430\u0436\u0434\u0430\u044F \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430 \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0432 \u0436\u0443\u0440\u043D\u0430\u043B\u0435 \u043A\u0430\u043A \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0438\u0441\u044C \u043F\u0440\u0435\u0444\u0438\u043A\u0441\u0430)",
  "\u4F1A\u8BDD\u7EAA\u8981": "\u0418\u0442\u043E\u0433\u0438 \u0441\u0435\u0441\u0441\u0438\u0438",
  "\u4F1A\u8BDD\u7ED3\u675F\u65F6\u7528\u96F6 LLM \u89C4\u5219\u751F\u6210\u4E00\u6761 episode\uFF08\u6587\u4EF6/\u547D\u4EE4/\u5931\u8D25\u2192\u4FEE\u590D/\u51B3\u7B56/\u672A\u95ED\u73AF\uFF09\uFF0C\u4E0D\u8FDB\u7D22\u5F15\uFF0C\u4F9B\u6062\u590D\u7B80\u62A5\u4F7F\u7528\uFF1B\u6BCF workspace \u4FDD\u7559\u6700\u8FD1 20 \u6761": "\u0412 \u043A\u043E\u043D\u0446\u0435 \u0441\u0435\u0441\u0441\u0438\u0438 \u043F\u043E \u043F\u0440\u0430\u0432\u0438\u043B\u0430\u043C \u0431\u0435\u0437 LLM \u0441\u043E\u0437\u0434\u0430\u0451\u0442 \u043E\u0434\u043D\u0443 \u0437\u0430\u043F\u0438\u0441\u044C episode (\u0444\u0430\u0439\u043B\u044B/\u043A\u043E\u043C\u0430\u043D\u0434\u044B/\u0441\u0431\u043E\u0438\u2192\u0438\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u044F/\u0440\u0435\u0448\u0435\u043D\u0438\u044F/\u043D\u0435\u0437\u0430\u043A\u0440\u044B\u0442\u043E\u0435), \u043D\u0435 \u043F\u043E\u043F\u0430\u0434\u0430\u0435\u0442 \u0432 \u0438\u043D\u0434\u0435\u043A\u0441 \u0438 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0432 \u0441\u0432\u043E\u0434\u043A\u0435 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F; \u043D\u0430 \u043A\u0430\u0436\u0434\u043E\u0435 \u0440\u0430\u0431\u043E\u0447\u0435\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E \u0445\u0440\u0430\u043D\u0438\u0442\u0441\u044F 20 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0445",
  "\u6062\u590D\u7B80\u62A5": "\u0421\u0432\u043E\u0434\u043A\u0430 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F",
  "\u65B0\u4F1A\u8BDD\u542F\u52A8\u65F6\u6CE8\u5165\u6700\u8FD1 7 \u5929\u7684\u6700\u65B0 episode\uFF08\u2264240 \u5B57\u7B26 + engram_detail \u6307\u9488\uFF09\uFF0C\u9694\u5929\u7EE7\u7EED\u4E0D\u7528\u91CD\u65B0\u4EA4\u4EE3\u80CC\u666F": "\u041F\u0440\u0438 \u0441\u0442\u0430\u0440\u0442\u0435 \u043D\u043E\u0432\u043E\u0439 \u0441\u0435\u0441\u0441\u0438\u0438 \u0432\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 episode \u0437\u0430 7 \u0434\u043D\u0435\u0439 (\u2264240 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432 + \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C engram_detail), \u0447\u0442\u043E\u0431\u044B \u043D\u0430 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0434\u0435\u043D\u044C \u043D\u0435 \u043F\u0435\u0440\u0435\u0441\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442",
  "\u5B9E\u4F53\u5361": "\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0435\u0439",
  "[ENGRAM] \u7D22\u5F15\u4E3A\u6D3B\u8DC3\u5B9E\u4F53\uFF08\u6709\u951A\u5B9A\u8BB0\u5FC6\u6216\u672A\u95ED\u73AF\u4EFB\u52A1\uFF09\u6E32\u67D3\u4E00\u884C\u300C\u5F53\u524D\u771F\u76F8 + \u6253\u5F00\u4EFB\u52A1 + engram_detail(entity=\u2026) \u6307\u9488\u300D\uFF0C\u6700\u591A 2 \u5F20\uFF0C\u66FF\u4EE3\u8FD9\u4E9B\u5B9E\u4F53\u7684\u5E73\u94FA\u8BB0\u5FC6\u884C": "[ENGRAM] \u0434\u043B\u044F \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0435\u0439 (\u0441 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0439 \u043F\u0430\u043C\u044F\u0442\u044C\u044E \u0438\u043B\u0438 \u043D\u0435\u0437\u0430\u043A\u0440\u044B\u0442\u044B\u043C\u0438 \u0437\u0430\u0434\u0430\u0447\u0430\u043C\u0438) \u0432\u044B\u0432\u043E\u0434\u0438\u0442 \u0441\u0442\u0440\u043E\u043A\u0443 \xAB\u0442\u0435\u043A\u0443\u0449\u0430\u044F \u0438\u0441\u0442\u0438\u043D\u0430 + \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 + \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C engram_detail(entity=\u2026)\xBB, \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C 2 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0432\u043C\u0435\u0441\u0442\u043E \u043F\u043B\u043E\u0441\u043A\u0438\u0445 \u0441\u0442\u0440\u043E\u043A \u043F\u0430\u043C\u044F\u0442\u0438 \u043F\u043E \u044D\u0442\u0438\u043C \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u044F\u043C",
  "\u6BCF\u4F1A\u8BDD\u53BB\u91CD\u4E0A\u9650": "\u041B\u0438\u043C\u0438\u0442 \u0434\u0435\u0434\u0443\u043F\u043B\u0438\u043A\u0430\u0446\u0438\u0438 \u043D\u0430 \u0441\u0435\u0441\u0441\u0438\u044E",
  "recall \u6BCF\u4F1A\u8BDD\u6700\u591A\u4FDD\u7559 N \u6761\uFF08\u8DE8\u4F1A\u8BDD\u53BB\u91CD\uFF09": "\u041F\u043E\u0434\u0431\u043E\u0440: \u043D\u0435 \u0431\u043E\u043B\u0435\u0435 N \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u043D\u0430 \u0441\u0435\u0441\u0441\u0438\u044E (\u0434\u0435\u0434\u0443\u043F\u043B\u0438\u043A\u0430\u0446\u0438\u044F \u043C\u0435\u0436\u0434\u0443 \u0441\u0435\u0441\u0441\u0438\u044F\u043C\u0438)",
  "TTL\uFF08\u5929\uFF09": "TTL (\u0434\u043D\u0435\u0439)",
  "0 = \u4E0D\u8FC7\u671F": "0 = \u0431\u0435\u0437 \u0441\u0440\u043E\u043A\u0430 \u0438\u0441\u0442\u0435\u0447\u0435\u043D\u0438\u044F",
  "\u7D22\u5F15\u5B57\u7B26\u4E0A\u9650": "\u041B\u0438\u043C\u0438\u0442 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432 \u0432 \u0438\u043D\u0434\u0435\u043A\u0441\u0435",
  "[ENGRAM] \u5757 token \u9884\u7B97": "\u0411\u044E\u0434\u0436\u0435\u0442 \u0442\u043E\u043A\u0435\u043D\u043E\u0432 \u0431\u043B\u043E\u043A\u0430 [ENGRAM]",
  "\u6355\u83B7\u4E0E\u68C0\u7D22\uFF08\u9AD8\u7EA7\uFF09": "\u0417\u0430\u0445\u0432\u0430\u0442 \u0438 \u043F\u043E\u0438\u0441\u043A (\u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u043E)",
  "\u5176\u4F59\u6355\u83B7/\u641C\u7D22\u65CB\u94AE": "\u041E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0437\u0430\u0445\u0432\u0430\u0442\u0430 \u0438 \u043F\u043E\u0438\u0441\u043A\u0430",
  "\u6BCF\u4F1A\u8BDD\u6355\u83B7\u4E0A\u9650": "\u041B\u0438\u043C\u0438\u0442 \u0437\u0430\u0445\u0432\u0430\u0442\u0430 \u043D\u0430 \u0441\u0435\u0441\u0441\u0438\u044E",
  "\u5355\u4F1A\u8BDD\u81EA\u52A8\u6355\u83B7\u6761\u6570\u4E0A\u9650": "\u0421\u043A\u043E\u043B\u044C\u043A\u043E \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u0430\u0432\u0442\u043E\u0437\u0430\u0445\u0432\u0430\u0442 \u043C\u043E\u0436\u0435\u0442 \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430 \u043E\u0434\u043D\u0443 \u0441\u0435\u0441\u0441\u0438\u044E",
  "\u526A\u679D\u4FDD\u7559\u5934\u90E8(\u5B57\u7B26)": "\u041E\u0431\u0440\u0435\u0437\u043A\u0430: \u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043D\u0430\u0447\u0430\u043B\u043E (\u0441\u0438\u043C\u0432\u043E\u043B\u044B)",
  "\u9608\u503C\u8986\u76D6\u751F\u6548\u65F6\u7ED3\u679C\u5F00\u5934\u4FDD\u7559\u957F\u5EA6\uFF08\u9ED8\u8BA4 4096\uFF09\uFF1B\u8C03\u5C0F\uFF08\u5982 1024\uFF09\u914D\u5408 T2048 \u66F4\u7701": "\u0414\u043B\u0438\u043D\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u043C\u043E\u0433\u043E \u043D\u0430\u0447\u0430\u043B\u0430 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0430 \u043F\u0440\u0438 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u043C \u043F\u0435\u0440\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u0438 \u043F\u043E\u0440\u043E\u0433\u0430 (\u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E 4096); \u043C\u0435\u043D\u044C\u0448\u0435\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435 (\u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 1024) \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 T2048 \u044D\u043A\u043E\u043D\u043E\u043C\u0438\u0442 \u0431\u043E\u043B\u044C\u0448\u0435",
  "\u526A\u679D\u4FDD\u7559\u5C3E\u90E8(\u5B57\u7B26)": "\u041E\u0431\u0440\u0435\u0437\u043A\u0430: \u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043A\u043E\u043D\u0435\u0446 (\u0441\u0438\u043C\u0432\u043E\u043B\u044B)",
  "\u9608\u503C\u8986\u76D6\u751F\u6548\u65F6\u7ED3\u679C\u7ED3\u5C3E\u4FDD\u7559\u957F\u5EA6\uFF08\u9ED8\u8BA4 1024\uFF09\uFF1B\u8C03\u5C0F\uFF08\u5982 256\uFF09\u914D\u5408 T2048 \u66F4\u7701": "\u0414\u043B\u0438\u043D\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u043C\u043E\u0433\u043E \u043A\u043E\u043D\u0446\u0430 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0430 \u043F\u0440\u0438 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u043C \u043F\u0435\u0440\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u0438 \u043F\u043E\u0440\u043E\u0433\u0430 (\u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E 1024); \u043C\u0435\u043D\u044C\u0448\u0435\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435 (\u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 256) \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 T2048 \u044D\u043A\u043E\u043D\u043E\u043C\u0438\u0442 \u0431\u043E\u043B\u044C\u0448\u0435",
  "\u7A7A\u95F2\u6B65\u6570\u8FB9\u754C": "\u0413\u0440\u0430\u043D\u0438\u0446\u0430 \u043F\u043E \u0447\u0438\u0441\u043B\u0443 \u043F\u0443\u0441\u0442\u044B\u0445 \u0448\u0430\u0433\u043E\u0432",
  "\u6700\u591A\u6BCF N \u8BF7\u6C42\u89E6\u53D1\u4E00\u6B21\u526A\u679D\uFF0C\u8986\u76D6\u65E0 todo/goal \u7684\u4F1A\u8BDD\uFF08\u7EA6 62% \u4F1A\u8BDD\uFF09\uFF1B\u4ECD\u53D7\u507F\u8FD8\u95E8\u7EA6\u675F\uFF1B\u7559\u7A7A=\u4EC5\u4E8B\u4EF6\u8FB9\u754C": "\u041E\u0431\u0440\u0435\u0437\u0430\u0442\u044C \u043D\u0435 \u0447\u0430\u0449\u0435 \u043E\u0434\u043D\u043E\u0433\u043E \u0440\u0430\u0437\u0430 \u043D\u0430 N \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432 \u2014 \u043F\u043E\u043A\u0440\u044B\u0432\u0430\u0435\u0442 \u0441\u0435\u0441\u0441\u0438\u0438 \u0431\u0435\u0437 todo/goal (\u043E\u043A\u043E\u043B\u043E 62%); \u043F\u043E-\u043F\u0440\u0435\u0436\u043D\u0435\u043C\u0443 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u043E \u043F\u043E\u0440\u043E\u0433\u043E\u043C \u043E\u043A\u0443\u043F\u0430\u0435\u043C\u043E\u0441\u0442\u0438; \u043F\u0443\u0441\u0442\u043E = \u0442\u043E\u043B\u044C\u043A\u043E \u0441\u043E\u0431\u044B\u0442\u0438\u0439\u043D\u044B\u0435 \u0433\u0440\u0430\u043D\u0438\u0446\u044B",
  "\u81EA\u52A8\u53EC\u56DE\u6761\u6570": "\u0421\u043A\u043E\u043B\u044C\u043A\u043E \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u043F\u043E\u0434\u0431\u0438\u0440\u0430\u0442\u044C \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438",
  "[RECALL] \u5757\u6700\u591A\u6CE8\u5165\u7684\u8BB0\u5FC6\u6761\u6570\uFF08\u5C11\u800C\u51C6\uFF09": "\u0421\u043A\u043E\u043B\u044C\u043A\u043E \u0432\u043E\u0441\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0439 \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u0432\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C \u0432 \u0431\u043B\u043E\u043A [RECALL] (\u043C\u0430\u043B\u043E \u0438 \u0442\u043E\u0447\u043D\u043E)",
  "\u4F1A\u8BDD\u5386\u53F2\u641C\u7D22": "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0438\u0441\u0442\u043E\u0440\u0438\u0438 \u0441\u0435\u0441\u0441\u0438\u0439",
  "engram_recall \u652F\u6301\u8DE8\u4F1A\u8BDD FTS \u515C\u5E95": "engram_recall \u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u0438\u0449\u0435\u0442 \u043F\u043E FTS \u0432 \u043F\u0440\u043E\u0448\u043B\u044B\u0445 \u0441\u0435\u0441\u0441\u0438\u044F\u0445",
  "\u53EC\u56DE\u8303\u56F4": "\u041E\u0431\u043B\u0430\u0441\u0442\u044C \u043F\u043E\u0434\u0431\u043E\u0440\u0430",
  "workspace=\u4E25\u683C\u5F53\u524D\u5DE5\u4F5C\u533A\u9694\u79BB\uFF08\u9ED8\u8BA4\uFF0Ctoken \u7EAA\u5F8B\uFF09\uFF1Bglobal=\u672C\u5DE5\u4F5C\u533A\u547D\u4E2D\u5F31/\u7A7A\u65F6\u4ECE\u5176\u5B83\u5DE5\u4F5C\u533A\u6C60\u53EC\u56DE\u5E76\u6807 [W:<workspace>] \u6765\u6E90\uFF08\u4F1A\u6253\u7834\u9694\u79BB\uFF09": "workspace = \u0441\u0442\u0440\u043E\u0433\u0430\u044F \u0438\u0437\u043E\u043B\u044F\u0446\u0438\u044F \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430 (\u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E, \u044D\u043A\u043E\u043D\u043E\u043C\u0438\u044F \u0442\u043E\u043A\u0435\u043D\u043E\u0432); global = \u043F\u0440\u0438 \u0441\u043B\u0430\u0431\u043E\u043C/\u043F\u0443\u0441\u0442\u043E\u043C \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0438 \u0434\u043E\u0431\u0438\u0440\u0430\u0442\u044C \u0438\u0437 \u043F\u0443\u043B\u043E\u0432 \u0434\u0440\u0443\u0433\u0438\u0445 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432 \u0441 \u043F\u043E\u043C\u0435\u0442\u043A\u043E\u0439 [W:<workspace>] (\u043D\u0430\u0440\u0443\u0448\u0430\u0435\u0442 \u0438\u0437\u043E\u043B\u044F\u0446\u0438\u044E)",
  "\u7D22\u5F15\uFF08\u9AD8\u7EA7\uFF09": "\u0418\u043D\u0434\u0435\u043A\u0441 (\u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u043E)",
  "\u884C\u6570\u3001\u5165\u7D22\u5F15\u4FE1\u53F7\u4E0E\u664B\u5347\u89C4\u5219": "\u0421\u0442\u0440\u043E\u043A\u0438, \u043F\u043E\u0440\u043E\u0433 \u0441\u0438\u0433\u043D\u0430\u043B\u0430 \u0438 \u043F\u0440\u0430\u0432\u0438\u043B\u0430 \u043F\u0440\u043E\u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044F",
  "\u7D22\u5F15\u6700\u5927\u884C\u6570": "\u041C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u0441\u0442\u0440\u043E\u043A \u0438\u043D\u0434\u0435\u043A\u0441\u0430",
  "[ENGRAM] \u5757\u6700\u591A\u663E\u793A\u7684\u6761\u76EE\u884C\u6570": "\u0421\u043A\u043E\u043B\u044C\u043A\u043E \u0441\u0442\u0440\u043E\u043A \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0432 \u0431\u043B\u043E\u043A\u0435 [ENGRAM]",
  "\u5165\u7D22\u5F15\u4FE1\u53F7\u9608\u503C": "\u041F\u043E\u0440\u043E\u0433 \u0441\u0438\u0433\u043D\u0430\u043B\u0430 \u0434\u043B\u044F \u0438\u043D\u0434\u0435\u043A\u0441\u0430",
  "signal \u2265 \u6B64\u503C\u7684\u81EA\u52A8\u6355\u83B7\u624D\u8FDB\u7D22\u5F15": "\u0412 \u0438\u043D\u0434\u0435\u043A\u0441 \u043F\u043E\u043F\u0430\u0434\u0430\u0435\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u0430\u0432\u0442\u043E\u0437\u0430\u0445\u0432\u0430\u0442 \u0441 signal \u2265 \u044D\u0442\u043E\u0433\u043E \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F",
  "\u664B\u5347\u547D\u4E2D\u6570": "\u0425\u0438\u0442\u044B \u0434\u043B\u044F \u043F\u0440\u043E\u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044F",
  "hit \u6570\u8FBE\u6B64\u503C\u7684\u4F4E\u4FE1\u53F7\u6761\u76EE\u8FDB\u7D22\u5F15": "\u0417\u0430\u043F\u0438\u0441\u0438 \u0441 \u043D\u0438\u0437\u043A\u0438\u043C \u0441\u0438\u0433\u043D\u0430\u043B\u043E\u043C \u043F\u043E\u043F\u0430\u0434\u0430\u044E\u0442 \u0432 \u0438\u043D\u0434\u0435\u043A\u0441 \u043F\u043E\u0441\u043B\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u043D\u043E\u0433\u043E \u0447\u0438\u0441\u043B\u0430 \u043F\u043E\u043F\u0430\u0434\u0430\u043D\u0438\u0439",
  "\u751F\u547D\u5468\u671F\u4E0E GC\uFF08\u9AD8\u7EA7\uFF09": "\u0416\u0438\u0437\u043D\u0435\u043D\u043D\u044B\u0439 \u0446\u0438\u043A\u043B \u0438 GC (\u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u043E)",
  "\u5BB9\u91CF\u4E0A\u9650\u4E0E\u5B9A\u671F\u56DE\u6536\uFF08\u81EA\u52A8 GC = \u66FF\u4EE3 DSH \u81EA\u52A8 compact\uFF09": "\u041B\u0438\u043C\u0438\u0442\u044B \u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0438 \u043F\u0435\u0440\u0438\u043E\u0434\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u043E\u0447\u0438\u0441\u0442\u043A\u0430 (\u0430\u0432\u0442\u043E-GC \u0437\u0430\u043C\u0435\u043D\u044F\u0435\u0442 \u0432\u0441\u0442\u0440\u043E\u0435\u043D\u043D\u044B\u0439 compact DSH)",
  "\u5DE5\u4F5C\u533A\u8BB0\u5FC6\u4E0A\u9650": "\u041B\u0438\u043C\u0438\u0442 \u043F\u0430\u043C\u044F\u0442\u0438 \u043D\u0430 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E",
  "\u5355\u5DE5\u4F5C\u533A\u5BB9\u91CF\u4E0A\u9650\uFF08GC \u5F52\u6863\u8D85\u9650\u6761\u76EE\uFF09": "\u041C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u043D\u0430 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E (\u043B\u0438\u0448\u043D\u0435\u0435 \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u0443\u0435\u0442 GC)",
  "\u8BB0\u5FC6 GC": "GC \u043F\u0430\u043C\u044F\u0442\u0438",
  "\u5B9A\u65F6\u56DE\u6536\uFF08\u8FC7\u671F/\u8D85\u5BB9\u91CF/stable \u8D85\u7A97/\u60AC\u7A7A\u94FE\u63A5\uFF09": "\u041F\u0435\u0440\u0438\u043E\u0434\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u043E\u0447\u0438\u0441\u0442\u043A\u0430 (\u0438\u0441\u0442\u0451\u043A\u0448\u0438\u0435 / \u0441\u0432\u0435\u0440\u0445 \u043B\u0438\u043C\u0438\u0442\u0430 / \u0437\u0430\u043A\u0440\u044B\u0442\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0432\u043D\u0435 \u043E\u043A\u043D\u0430 / \u0432\u0438\u0441\u044F\u0447\u0438\u0435 \u0441\u0432\u044F\u0437\u0438)",
  "Context GC \u53D9\u4E8B\u515C\u5E95": "\u0420\u0435\u0437\u044E\u043C\u0435-\u0444\u043E\u043B\u0431\u044D\u043A Context GC",
  "\u81EA\u52A8 compact \u65F6\u65E0\u951A\u8F6E\u6B21\u7528 LLM \u6458\u8981\uFF1B\u5173\u6389=\u7EAF\u673A\u68B0\uFF08\u96F6 LLM\uFF09": "\u041F\u0440\u0438 \u0430\u0432\u0442\u043E\u043A\u043E\u043C\u043F\u0430\u043A\u0446\u0438\u0438 \u0445\u043E\u0434\u044B \u0431\u0435\u0437 \u043F\u0440\u0438\u0432\u044F\u0437\u043A\u0438 \u0441\u0443\u043C\u043C\u0438\u0440\u0443\u044E\u0442\u0441\u044F \u0447\u0435\u0440\u0435\u0437 LLM; \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E = \u0442\u043E\u043B\u044C\u043A\u043E \u043C\u0435\u0445\u0430\u043D\u0438\u043A\u0430 (\u0431\u0435\u0437 LLM)",
  "stable \u4EFB\u52A1\u4FDD\u7559\uFF08\u5929\uFF09": "\u0425\u0440\u0430\u043D\u0435\u043D\u0438\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 (\u0434\u043D\u0435\u0439)",
  "\u8D85\u7A97\u540E\u7531 GC \u5F52\u6863\u3001\u79BB\u5F00 [ESR] \u8868\u9762": "\u041F\u043E\u0441\u043B\u0435 \u043E\u043A\u043D\u0430 GC \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u0443\u0435\u0442 \u0438\u0445, \u0438 \u043E\u043D\u0438 \u0443\u0445\u043E\u0434\u044F\u0442 \u0438\u0437 [ESR]",
  "\u6821\u9A8C artifact \u5B58\u5728": "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0442\u044C \u043D\u0430\u043B\u0438\u0447\u0438\u0435 artifact",
  "esr_close \u7684 artifact \u987B\u5728\u5DE5\u4F5C\u533A\u78C1\u76D8\u4E0A\u771F\u5B9E\u5B58\u5728\uFF08URL \u8C41\u514D\uFF09\uFF1Bforce:true/\u5173\u6389\u53EF\u8DF3\u8FC7": "artifact \u0432 esr_close \u0434\u043E\u043B\u0436\u0435\u043D \u0440\u0435\u0430\u043B\u044C\u043D\u043E \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C \u043D\u0430 \u0434\u0438\u0441\u043A\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430 (URL \u2014 \u0438\u0441\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435); force:true \u0438\u043B\u0438 \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u043F\u043E\u0437\u0432\u043E\u043B\u044F\u044E\u0442 \u043F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C",
  "\u4F1A\u8BDD\u7ED3\u675F\u81EA\u52A8\u6C89\u6DC0 todo": "\u041F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u0442\u044C todo \u043F\u0440\u0438 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u0438 \u0441\u0435\u0441\u0441\u0438\u0438",
  "\u4F1A\u8BDD\u7ED3\u675F\u65F6\u4ECD pending \u7684 todo \u81EA\u52A8\u8F6C\u6210 ESR draft\uFF08\u6309\u540D\u53BB\u91CD\u3001\u53D7\u4EFB\u52A1\u4E0A\u9650\u7EA6\u675F\uFF09\uFF1B\u5173\u6389=\u968F\u4F1A\u8BDD\u5F03\u53BB": "\u041F\u043E \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u0438 \u0441\u0435\u0441\u0441\u0438\u0438 \u043D\u0435\u0437\u0430\u043A\u0440\u044B\u0442\u044B\u0435 todo \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0442\u0441\u044F \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A\u0430\u043C\u0438 ESR (\u0434\u0435\u0434\u0443\u043F\u043B\u0438\u043A\u0430\u0446\u0438\u044F \u043F\u043E \u0438\u043C\u0435\u043D\u0438, \u0441 \u0443\u0447\u0451\u0442\u043E\u043C \u043B\u0438\u043C\u0438\u0442\u0430 \u0437\u0430\u0434\u0430\u0447); \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E = \u043F\u0440\u043E\u043F\u0430\u0434\u0430\u044E\u0442 \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 \u0441\u0435\u0441\u0441\u0438\u0435\u0439",
  "web \u9762\u81EA\u52A8\u542F\u7528 Context GC": "\u0410\u0432\u0442\u043E\u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 Context GC \u043D\u0430 web-\u043F\u043B\u043E\u0441\u043A\u043E\u0441\u0442\u0438",
  "\u542F\u52A8\u65F6\u628A\u5168\u90E8 stock \u5E03\u5C40\u7684 agent \u9884\u8BBE\uFF08shipped + \u81EA\u5B9A\u4E49\u6839\uFF09\u7684 compaction \u7EC4\u81EA\u52A8\u6362\u6210 dsh-engram/compaction\uFF1B\u5173\u6389=\u4E0D\u518D\u81EA\u52A8\u63A5\u7BA1\uFF08\u5DF2\u63A5\u7BA1\u7684\u9700 web-compaction:revert \u8FD8\u539F\uFF09": "\u041F\u0440\u0438 \u0437\u0430\u043F\u0443\u0441\u043A\u0435 \u0432\u043E \u0432\u0441\u0435\u0445 \u043F\u0440\u0435\u0441\u0435\u0442\u0430\u0445 \u0430\u0433\u0435\u043D\u0442\u0430 \u0441\u043E \u0441\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u043C (stock) layout (\u043F\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u043C\u044B\u0435 + \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0435 \u043A\u043E\u0440\u043D\u0438) \u0433\u0440\u0443\u043F\u043F\u0430 compaction \u0437\u0430\u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F \u043D\u0430 dsh-engram/compaction; \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E = \u0430\u0432\u0442\u043E\u043F\u0435\u0440\u0435\u0445\u0432\u0430\u0442 \u043D\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F (\u0443\u0436\u0435 \u043F\u0435\u0440\u0435\u0445\u0432\u0430\u0447\u0435\u043D\u043D\u043E\u0435 \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0435\u0442\u0441\u044F \u0447\u0435\u0440\u0435\u0437 web-compaction:revert)",
  "\u8BB0\u5FC6\u8BED\u4E49\uFF08\u9AD8\u7EA7\uFF09": "\u0421\u0435\u043C\u0430\u043D\u0442\u0438\u043A\u0430 \u043F\u0430\u043C\u044F\u0442\u0438 (\u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u043E)",
  "supersedes / contradict \u7684\u542F\u53D1\u5F0F": "\u042D\u0432\u0440\u0438\u0441\u0442\u0438\u043A\u0438 supersedes / contradict",
  "\u81EA\u52A8 supersedes": "\u0410\u0432\u0442\u043E-supersedes",
  "\u5B9E\u4F53\u951A\u5B9A + \u66FF\u6362\u5F0F\u66F4\u65B0\uFF08\u6539\u7528/\u4E0D\u518D/no longer\u2026\uFF09\u81EA\u52A8\u628A\u65E7\u8BB0\u5FC6\u6807\u4E3A superseded\uFF1B\u65E7\u884C\u4FDD\u7559\u3001\u53EC\u56DE\u964D\u7EA7\u3002\u9ED8\u8BA4\u5173\uFF0C\u663E\u5F0F supersedes \u6C38\u8FDC\u4F18\u5148": "\u041F\u0440\u0438\u0432\u044F\u0437\u043A\u0430 \u043A \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0438 + \u0437\u0430\u043C\u0435\u043D\u0430 (\u043F\u0435\u0440\u0435\u0448\u0451\u043B \u043D\u0430 / \u0431\u043E\u043B\u044C\u0448\u0435 \u043D\u0435 / no longer\u2026) \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u043F\u043E\u043C\u0435\u0447\u0430\u044E\u0442 \u0441\u0442\u0430\u0440\u0443\u044E \u043F\u0430\u043C\u044F\u0442\u044C \u043A\u0430\u043A superseded; \u0441\u0442\u0430\u0440\u0430\u044F \u0441\u0442\u0440\u043E\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F, \u043D\u043E \u0445\u0443\u0436\u0435 \u043D\u0430\u0445\u043E\u0434\u0438\u0442\u0441\u044F. \u041F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E; \u044F\u0432\u043D\u044B\u0439 supersedes \u0432\u0441\u0435\u0433\u0434\u0430 \u0432 \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u0435",
  "\u5B89\u5168": "\u0411\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C",
  "\u8BBF\u95EE\u56F4\u680F\u4E0E\u96A7\u9053\u6388\u6743": "\u041E\u0433\u0440\u0430\u0436\u0434\u0435\u043D\u0438\u0435 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u0438 \u0434\u043E\u0432\u0435\u0440\u0438\u0435 \u0442\u0443\u043D\u043D\u0435\u043B\u044F\u043C",
  "\u53D7\u4FE1\u96A7\u9053\u57DF\u540D": "\u0414\u043E\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0435 \u0434\u043E\u043C\u0435\u043D\u044B \u0442\u0443\u043D\u043D\u0435\u043B\u044F",
  "\u5141\u8BB8\u7ECF\u96A7\u9053\u8BBF\u95EE\u8BB0\u5FC6\u67E5\u770B\u5668\u7684\u57DF\u540D\uFF0C\u9017\u53F7\u5206\u9694\uFF1B\u7559\u7A7A = \u4EC5\u672C\u673A\u3002\u6539\u540E\u9700\u91CD\u542F dsh web \u751F\u6548": "\u0414\u043E\u043C\u0435\u043D\u044B, \u043A\u043E\u0442\u043E\u0440\u044B\u043C \u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D \u0434\u043E\u0441\u0442\u0443\u043F \u043A \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0449\u0438\u043A\u0443 \u043F\u0430\u043C\u044F\u0442\u0438 \u0447\u0435\u0440\u0435\u0437 \u0442\u0443\u043D\u043D\u0435\u043B\u044C, \u0447\u0435\u0440\u0435\u0437 \u0437\u0430\u043F\u044F\u0442\u0443\u044E; \u043F\u0443\u0441\u0442\u043E = \u0442\u043E\u043B\u044C\u043A\u043E \u044D\u0442\u0430 \u043C\u0430\u0448\u0438\u043D\u0430. \u041F\u043E\u0441\u043B\u0435 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 dsh web",
  "\u63A7\u5236 engram \u8BB0\u5FC6\u7684\u6355\u83B7\u3001\u7D22\u5F15\u3001\u4FDD\u7559\u4E0E\u96A7\u9053\u8BBF\u95EE": "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442 \u0437\u0430\u0445\u0432\u0430\u0442\u043E\u043C, \u0438\u043D\u0434\u0435\u043A\u0441\u043E\u043C, \u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435\u043C \u043F\u0430\u043C\u044F\u0442\u0438 engram \u0438 \u0434\u043E\u0441\u0442\u0443\u043F\u043E\u043C \u0447\u0435\u0440\u0435\u0437 \u0442\u0443\u043D\u043D\u0435\u043B\u044C",
  "[dsh-engram] settings scope unavailable \u2014 Plugins \u914D\u7F6E\u5361\u5DF2\u9690\u85CF:": "[dsh-engram] settings scope unavailable \u2014 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A \u0432 Plugins \u0441\u043A\u0440\u044B\u0442\u0430:",
  "host.domain, \u53E6\u4E00\u57DF\u540D\u2026": "host.domain, \u0434\u0440\u0443\u0433\u043E\u0439-\u0434\u043E\u043C\u0435\u043D\u2026",
  "\u91CD\u7F6E\u4E3A\u9ED8\u8BA4": "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043A \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044E \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E",
  "\u91CD\u7F6E": "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C",
  "{0} dsh-engram \u8BBE\u7F6E": "{0} \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 dsh-engram",
  "\u6536\u8D77": "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C",
  "\u5C55\u5F00": "\u0420\u0430\u0437\u0432\u0435\u0440\u043D\u0443\u0442\u044C",
  "\u672A\u4FDD\u5B58": "\u041D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E",
  "\u672C\u90E8\u7F72\u7684\u8BBE\u7F6E\u4E3A\u53EA\u8BFB\uFF08\u5BBF\u4E3B\u672A\u6388\u6743\u5199\u5165\u6216\u9700\u91CD\u542F\u5E94\u7528\uFF09\u3002": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0432 \u044D\u0442\u043E\u043C \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u044B\u0432\u0430\u043D\u0438\u0438 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0442\u043E\u043B\u044C\u043A\u043E \u0434\u043B\u044F \u0447\u0442\u0435\u043D\u0438\u044F (host \u043D\u0435 \u0440\u0430\u0437\u0440\u0435\u0448\u0438\u043B \u0437\u0430\u043F\u0438\u0441\u044C \u0438\u043B\u0438 \u043D\u0443\u0436\u043D\u043E \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435).",
  "\u5E38\u7528": "\u041E\u0441\u043D\u043E\u0432\u043D\u044B\u0435",
  "\u6BCF\u5929\u4F1A\u78B0\u5230\u7684\u65CB\u94AE \xB7 \u5176\u4F59\u6536\u5728\u4E0B\u65B9\u9AD8\u7EA7\u8BBE\u7F6E": "\u0422\u043E, \u0447\u0442\u043E \u043D\u0443\u0436\u043D\u043E \u043A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C \xB7 \u043E\u0441\u0442\u0430\u043B\u044C\u043D\u043E\u0435 \u2014 \u0432 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u043D\u044B\u0445 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445 \u043D\u0438\u0436\u0435",
  "\u9AD8\u7EA7\u8BBE\u7F6E\uFF08{0} \u9879\uFF09": "\u0420\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u043D\u044B\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 ({0})",
  "\u8BBE\u7F6E\u5BF9\u65B0\u5EFA\u4F1A\u8BDD\u5373\u65F6\u751F\u6548\uFF1B\u5DF2\u51BB\u7ED3\u7684 [ENGRAM] \u5757\u4FDD\u6301\u524D\u7F00\u7A33\u5B9A\u3002": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043F\u0440\u0438\u043C\u0435\u043D\u044F\u044E\u0442\u0441\u044F \u043A \u043D\u043E\u0432\u044B\u043C \u0441\u0435\u0441\u0441\u0438\u044F\u043C \u0441\u0440\u0430\u0437\u0443; \u0443\u0436\u0435 \u0437\u0430\u043C\u043E\u0440\u043E\u0436\u0435\u043D\u043D\u044B\u0435 \u0431\u043B\u043E\u043A\u0438 [ENGRAM] \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442 \u0441\u0442\u0430\u0431\u0438\u043B\u044C\u043D\u044B\u0439 \u043F\u0440\u0435\u0444\u0438\u043A\u0441.",
  "\u653E\u5F03\u4FEE\u6539": "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F",
  "\u4FDD\u5B58\u4E2D\u2026": "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435\u2026",
  "\u4FDD\u5B58": "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C",
  "\u504F\u597D": "\u041F\u0440\u0435\u0434\u043F\u043E\u0447\u0442\u0435\u043D\u0438\u0435",
  "\u51B3\u5B9A": "\u0420\u0435\u0448\u0435\u043D\u0438\u0435",
  "\u9519\u8BEF": "\u041E\u0448\u0438\u0431\u043A\u0430",
  "\u6D41\u7A0B": "\u041F\u0440\u043E\u0446\u0435\u0434\u0443\u0440\u0430",
  "\u4E8B\u5B9E": "\u0424\u0430\u043A\u0442",
  "\u6D1E\u5BDF": "\u0418\u043D\u0441\u0430\u0439\u0442",
  "\u4EA4\u63A5": "\u041F\u0435\u0440\u0435\u0434\u0430\u0447\u0430",
  "\u4EFB\u52A1": "\u0417\u0430\u0434\u0430\u0447\u0430",
  "\u5DF2\u8FC7\u671F": "\u041F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u043E",
  "\u5DF2\u95ED\u73AF \u2192 STABLE \u2713": "\u0417\u0430\u043A\u0440\u044B\u0442\u043E \u2192 STABLE \u2713",
  "\u4ECD\u6709\u7F3A\u53E3\uFF1A{0}{1}": "\u0412\u0441\u0451 \u0435\u0449\u0451 \u0435\u0441\u0442\u044C \u043F\u0440\u043E\u0431\u0435\u043B\u044B: {0}{1}",
  "\u5173\u95ED\u5931\u8D25\uFF1A{0}": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043A\u0440\u044B\u0442\u044C: {0}",
  "\u8282\u70B9": "\u0423\u0437\u0435\u043B",
  "\u5173\u7CFB": "\u0421\u0432\u044F\u0437\u044C",
  "\u5173\u95ED\u8BE6\u60C5": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438",
  "\u4EFB\u52A1\u4E0D\u5B58\u5728\uFF08\u53EF\u80FD\u5DF2\u88AB\u5173\u95ED/\u5F52\u6863\uFF09\u3002": "\u0417\u0430\u0434\u0430\u0447\u0430 \u043D\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442 (\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E, \u0443\u0436\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u0430 \u0438\u043B\u0438 \u0432 \u0430\u0440\u0445\u0438\u0432\u0435).",
  "\u72B6\u6001": "\u0421\u0442\u0430\u0442\u0443\u0441",
  "\u521B\u5EFA {0}": "\u0421\u043E\u0437\u0434\u0430\u043D\u043E {0}",
  "\u66F4\u65B0 {0}": "\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u043E {0}",
  "\u63CF\u8FF0": "\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435",
  "\u8BC1\u636E\u7F3A\u53E3": "\u041F\u0440\u043E\u0431\u0435\u043B\u044B \u0432 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u0445",
  "\u8BB0\u5FC6\u5F15\u7528": "\u0421\u0441\u044B\u043B\u043A\u0438 \u043D\u0430 \u043F\u0430\u043C\u044F\u0442\u044C",
  "\u6253\u5F00\u8BB0\u5FC6 {0}": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u0430\u043C\u044F\u0442\u044C {0}",
  "\u8865\u9F50\u8BC1\u636E \u2192 \u5173\u95ED\uFF08\u4E09\u9879\u5168\u9F50\u8F6C STABLE\uFF09": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430 \u2192 \u0437\u0430\u043A\u0440\u044B\u0442\u044C (\u043A\u043E\u0433\u0434\u0430 \u0432\u0441\u0435 \u0442\u0440\u0438 \u0435\u0441\u0442\u044C, \u0441\u0442\u0430\u0442\u0443\u0441 STABLE)",
  "artifact \u4EA7\u7269\uFF08\u6587\u4EF6/PR/\u8DEF\uFF09": "\u0410\u0440\u0442\u0435\u0444\u0430\u043A\u0442 artifact (\u0444\u0430\u0439\u043B/PR/\u043F\u0443\u0442\u044C)",
  "evaluation \u8BC4\u4F30\uFF08\u6D4B\u8BD5/\u8BC4\u5BA1/\u5206\u6570\uFF09": "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 evaluation (\u0442\u0435\u0441\u0442\u044B/\u0440\u0435\u0432\u044C\u044E/\u043E\u0446\u0435\u043D\u043A\u0430)",
  "memory_refs\uFF08#id, \u9017\u53F7\u5206\u9694\uFF09": "memory_refs (#id \u0447\u0435\u0440\u0435\u0437 \u0437\u0430\u043F\u044F\u0442\u0443\u044E)",
  "\u786E\u8BA4\u63D0\u4EA4\uFF1F": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0443?",
  "\u786E\u8BA4": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C",
  "\u5DF2\u95ED\u73AF \u2713 \u2014 \u5168\u90E8\u8BC1\u636E\u95E8\u5DF2\u6EE1\u8DB3\uFF0C\u53EF\u4EE5\u4ECE\u770B\u677F/\u6E05\u5355\u79FB\u9664": "\u0417\u0430\u043A\u0440\u044B\u0442\u043E \u2713 \u2014 \u0432\u0441\u0435 \u0432\u043E\u0440\u043E\u0442\u0430 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432 \u043F\u0440\u043E\u0439\u0434\u0435\u043D\u044B, \u0437\u0430\u0434\u0430\u0447\u0443 \u043C\u043E\u0436\u043D\u043E \u0443\u0431\u0440\u0430\u0442\u044C \u0441 \u0434\u043E\u0441\u043A\u0438/\u0438\u0437 \u0441\u043F\u0438\u0441\u043A\u0430",
  "\u5185\u5BB9": "\u0421\u043E\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435",
  "\u6807\u7B7E": "\u0422\u0435\u0433\u0438",
  "\u66FF\u6362 / \u51B2\u7A81": "\u0417\u0430\u043C\u0435\u043D\u0430 / \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442",
  "\u672C\u6761\u66FF\u4EE3 {0}\uFF08\u65E7\u884C\u4FDD\u7559\u3001\u53EC\u56DE\u964D\u7EA7\uFF09": "\u042D\u0442\u0430 \u0437\u0430\u043F\u0438\u0441\u044C \u0437\u0430\u043C\u0435\u043D\u044F\u0435\u0442 {0} (\u0441\u0442\u0430\u0440\u0430\u044F \u0441\u0442\u0440\u043E\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0430, \u0445\u0443\u0436\u0435 \u043D\u0430\u0445\u043E\u0434\u0438\u0442\u0441\u044F)",
  "\u66FF\u4EE3 #{0}": "\u0417\u0430\u043C\u0435\u043D\u044F\u0435\u0442 #{0}",
  "\u672C\u6761\u4E0E {0} \u51B2\u7A81\uFF08\u4E24\u6761\u90FD\u4FDD\u7559\uFF09": "\u042D\u0442\u0430 \u0437\u0430\u043F\u0438\u0441\u044C \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u0443\u0435\u0442 \u0441 {0} (\u043E\u0431\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u044B)",
  "\u51B2\u7A81 #{0}": "\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442 #{0}",
  "\u5DF2\u88AB {0}\u2026 \u66FF\u4EE3": "\u0417\u0430\u043C\u0435\u043D\u0435\u043D\u043E \u043D\u0430 {0}\u2026",
  "\u2190 \u88AB #{0} \u66FF\u4EE3": "\u2190 \u0437\u0430\u043C\u0435\u043D\u0435\u043D\u043E \u043D\u0430 #{0}",
  "{0}\u2026 \u4E0E\u672C\u6761\u51B2\u7A81": "{0}\u2026 \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u0443\u0435\u0442 \u0441 \u044D\u0442\u043E\u0439 \u0437\u0430\u043F\u0438\u0441\u044C\u044E",
  " \u51B2\u7A81": " \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442",
  "\u5143\u6570\u636E": "\u041C\u0435\u0442\u0430\u0434\u0430\u043D\u043D\u044B\u0435",
  "\u8282\u70B9\u4E0D\u5B58\u5728\u3002": "\u0423\u0437\u0435\u043B \u043D\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442.",
  "\u5173\u8054\u5173\u7CFB\uFF08{0}\uFF09": "\u0421\u0432\u044F\u0437\u0438 ({0})",
  "\u6682\u65E0\u5173\u7CFB \u2014 \u7528 esr_link \u5173\u8054": "\u0421\u0432\u044F\u0437\u0435\u0439 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u2014 \u0441\u0432\u044F\u0436\u0438\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 esr_link",
  "\u4F9D\u8D56": "\u0417\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u044C",
  "\u5B9E\u73B0": "\u0420\u0435\u0430\u043B\u0438\u0437\u0443\u0435\u0442",
  "\u7EC6\u5316": "\u0423\u0442\u043E\u0447\u043D\u044F\u0435\u0442",
  "\u77DB\u76FE": "\u041F\u0440\u043E\u0442\u0438\u0432\u043E\u0440\u0435\u0447\u0438\u0442",
  "\u8FFD\u8E2A": "\u041E\u0442\u0441\u043B\u0435\u0436\u0438\u0432\u0430\u0435\u0442",
  "\u5173\u8054": "\u0421\u0432\u044F\u0437\u0430\u043D\u043E \u0441",
  "\u6682\u65E0\u8282\u70B9/\u5173\u7CFB\u53EF\u7ED8\u5236 \u2014 \u6A21\u578B\u7528 esr_node / esr_link \u767B\u8BB0\u9886\u57DF\u5BF9\u8C61\u5E76\u4E92\u8FDE\u540E\uFF0C\u8FD9\u91CC\u4F1A\u51FA\u73B0\u529B\u5BFC\u5411\u5173\u7CFB\u56FE\u3002": "\u041F\u043E\u043A\u0430 \u043D\u0435\u0447\u0435\u0433\u043E \u0440\u0438\u0441\u043E\u0432\u0430\u0442\u044C \u2014 \u043A\u043E\u0433\u0434\u0430 \u043C\u043E\u0434\u0435\u043B\u044C \u0437\u0430\u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u0443\u0435\u0442 \u043E\u0431\u044A\u0435\u043A\u0442\u044B \u0447\u0435\u0440\u0435\u0437 esr_node / esr_link \u0438 \u0441\u0432\u044F\u0436\u0435\u0442 \u0438\u0445, \u0437\u0434\u0435\u0441\u044C \u043F\u043E\u044F\u0432\u0438\u0442\u0441\u044F \u0441\u0438\u043B\u043E\u0432\u043E\u0439 \u0433\u0440\u0430\u0444 \u0441\u0432\u044F\u0437\u0435\u0439.",
  " \u8282\u70B9": " \u0443\u0437\u043B\u043E\u0432",
  " \u5173\u7CFB": " \u0441\u0432\u044F\u0437\u0435\u0439",
  " \u60AC\u7A7A\u94FE\u63A5\uFF08\u7AEF\u70B9\u7F3A\u5931\uFF0C\u672A\u7ED8\u5236\uFF09": " \u0432\u0438\u0441\u044F\u0447\u0438\u0435 \u0441\u0432\u044F\u0437\u0438 (\u043A\u043E\u043D\u0435\u0446 \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u0435\u0442, \u043D\u0435 \u043D\u0430\u0440\u0438\u0441\u043E\u0432\u0430\u043D\u044B)",
  "\u62D6\u62FD\u8282\u70B9 \xB7 \u6EDA\u8F6E\u7F29\u653E \xB7 \u7A7A\u767D\u5904\u62D6\u62FD\u53EF\u5E73\u79FB": "\u041F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u0439\u0442\u0435 \u0443\u0437\u043B\u044B \xB7 \u043A\u043E\u043B\u0435\u0441\u043E \u2014 \u043C\u0430\u0441\u0448\u0442\u0430\u0431 \xB7 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u0435 \u043F\u043E \u043F\u0443\u0441\u0442\u043E\u043C\u0443 \u043C\u0435\u0441\u0442\u0443 \u2014 \u043F\u0430\u043D\u043E\u0440\u0430\u043C\u0430",
  "\u91CD\u7EC4": "\u041F\u0435\u0440\u0435\u0441\u0442\u0440\u043E\u0438\u0442\u044C",
  "\u5173\u95ED": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
  " \u6761\u5173\u8054 \xB7 {0} \u6761\u5173\u7CFB": " \u0441\u0432\u044F\u0437\u0435\u0439 \xB7 \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u043E: {0}",
  "\u6682\u65E0\u5173\u7CFB": "\u0421\u0432\u044F\u0437\u0435\u0439 \u043D\u0435\u0442",
  " \u6761\u66F4\u591A\u2026": " \u0435\u0449\u0451\u2026",
  "\u56FE\u4F8B\uFF1A": "\u041B\u0435\u0433\u0435\u043D\u0434\u0430: ",
  " \u4EFB\u52A1": " \u0437\u0430\u0434\u0430\u0447\u0438",
  " \u5B9E\u4F53": " \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0438",
  "\u8FD8\u6CA1\u6709\u53EF\u7528\u5DE5\u4F5C\u533A \u2014 \u5148\u521B\u5EFA/\u6253\u5F00\u4E00\u4E2A\u5DE5\u4F5C\u533A\uFF0C[ENGRAM] \u6CE8\u5165\u5757\u4F1A\u6309\u5DE5\u4F5C\u533A\u72EC\u7ACB\u6E32\u67D3\u3002": "\u0420\u0430\u0431\u043E\u0447\u0438\u0445 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u2014 \u0441\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u0438\u043B\u0438 \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E: \u0431\u043B\u043E\u043A [ENGRAM] \u0440\u0435\u043D\u0434\u0435\u0440\u0438\u0442\u0441\u044F \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E \u0434\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0433\u043E.",
  "\u6CE8\u5165\u9884\u89C8\uFF08[ENGRAM] \xB7 [ESR]\uFF09": "\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \u0432\u043D\u0435\u0434\u0440\u0435\u043D\u0438\u044F ([ENGRAM] \xB7 [ESR])",
  "\u6BCF\u4E2A\u4F1A\u8BDD\u5B9E\u9645\u6CE8\u5165\u7684\u63D0\u793A\u5757 \xB7 \u4F1A\u8BDD\u5185\u51BB\u7ED3\u4E00\u6B21\uFF08order 40/41\uFF0C\u524D\u7F00\u7A33\u5B9A\u590D\u7528 KV \u7F13\u5B58\uFF09": "\u0411\u043B\u043E\u043A\u0438, \u0440\u0435\u0430\u043B\u044C\u043D\u043E \u0432\u043D\u0435\u0434\u0440\u044F\u0435\u043C\u044B\u0435 \u0432 \u043A\u0430\u0436\u0434\u0443\u044E \u0441\u0435\u0441\u0441\u0438\u044E \xB7 \u0444\u0438\u043A\u0441\u0438\u0440\u0443\u044E\u0442\u0441\u044F \u043E\u0434\u0438\u043D \u0440\u0430\u0437 \u0437\u0430 \u0441\u0435\u0441\u0441\u0438\u044E (order 40/41, \u0441\u0442\u0430\u0431\u0438\u043B\u044C\u043D\u044B\u0439 \u043F\u0440\u0435\u0444\u0438\u043A\u0441 \u043F\u0435\u0440\u0435\u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 KV-\u043A\u044D\u0448)",
  "\u8BB0\u5FC6 {0}": "\u041F\u0430\u043C\u044F\u0442\u044C {0}",
  "\u4EFB\u52A1 {0} active": "\u0417\u0430\u0434\u0430\u0447\u0438 {0} active",
  "\u5173\u7CFB {0}": "\u0421\u0432\u044F\u0437\u0438 {0}",
  "\u8282\u70B9 {0}": "\u0423\u0437\u043B\u044B {0}",
  "\u5171 ~{0} tokens": "\u0412\u0441\u0435\u0433\u043E ~{0} \u0442\u043E\u043A\u0435\u043D\u043E\u0432",
  "\u8BFB\u53D6\u4E2D\u2026": "\u0427\u0442\u0435\u043D\u0438\u0435\u2026",
  "\u7D22\u5F15\u5757": "\u0411\u043B\u043E\u043A \u0438\u043D\u0434\u0435\u043A\u0441\u0430",
  "\u5DF2\u590D\u5236 \u2713": "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u2713",
  "\u590D\u5236": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  "\u6E32\u67D3\u4E2D\u2026": "\u0420\u0435\u043D\u0434\u0435\u0440\u0438\u043D\u0433\u2026",
  "\u8BE5\u5DE5\u4F5C\u533A\u6CA1\u6709\u53EF\u6CE8\u5165\u7684\u8BB0\u5FC6/\u4EFB\u52A1/\u5173\u7CFB ([ENGRAM] \u5757\u4E3A\u7A7A)\u3002": "\u0412 \u044D\u0442\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435 \u043D\u0435\u0442 \u043F\u0430\u043C\u044F\u0442\u0438/\u0437\u0430\u0434\u0430\u0447/\u0441\u0432\u044F\u0437\u0435\u0439 \u0434\u043B\u044F \u0432\u043D\u0435\u0434\u0440\u0435\u043D\u0438\u044F (\u0431\u043B\u043E\u043A [ENGRAM] \u043F\u0443\u0441\u0442).",
  " \u884C": " \u0441\u0442\u0440\u043E\u043A",
  " \u5B57\u7B26": " \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432",
  "\u4EFB\u52A1 \xB7 \u95ED\u73AF\u5757": "\u0417\u0430\u0434\u0430\u0447\u0438 \xB7 \u0431\u043B\u043E\u043A \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u044F",
  "\u8BE5\u5DE5\u4F5C\u533A\u6CA1\u6709\u4EFB\u52A1 ([ESR] \u5757\u4E3A\u7A7A)\u3002": "\u0412 \u044D\u0442\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435 \u043D\u0435\u0442 \u0437\u0430\u0434\u0430\u0447 (\u0431\u043B\u043E\u043A [ESR] \u043F\u0443\u0441\u0442).",
  "\u8BF4\u660E\uFF1A\u5757\u7531\u4E0E\u7CFB\u7EDF\u63D0\u793A\u76F8\u540C\u7684\u7EAF\u51FD\u6570\u5B9E\u65F6\u6E32\u67D3\uFF08\u6BCF 20s \u5237\u65B0\uFF09\uFF1B\u300Cescalate:\u300D\u884C\u662F\u6700\u8FD1 14 \u5929 mem/esr \u8C03\u7528\u5931\u8861\u65F6\u81EA\u52A8\u9644\u52A0\u7684\u6570\u636E\u9A71\u52A8\u63D0\u9192\uFF0C\u884C\u4E3A\u6539\u5584\u540E\u81EA\u52A8\u6D88\u5931\u3002\u590D\u5236\u6309\u94AE\u53EF\u76F4\u63A5\u628A\u6CE8\u5165\u5757 \u8D34\u8FDB\u63D0\u793A\u8BCD\u5BA1\u8BA1\u3002": "\u041F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0435: \u0431\u043B\u043E\u043A\u0438 \u0440\u0435\u043D\u0434\u0435\u0440\u044F\u0442\u0441\u044F \u0442\u043E\u0439 \u0436\u0435 \u0447\u0438\u0441\u0442\u043E\u0439 \u0444\u0443\u043D\u043A\u0446\u0438\u0435\u0439, \u0447\u0442\u043E \u0438 \u0441\u0438\u0441\u0442\u0435\u043C\u043D\u044B\u0439 \u043F\u0440\u043E\u043C\u043F\u0442 (\u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u043A\u0430\u0436\u0434\u044B\u0435 20 \u0441); \u0441\u0442\u0440\u043E\u043A\u0430 \xABescalate:\xBB \u2014 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430 \u043F\u043E \u0434\u0430\u043D\u043D\u044B\u043C, \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u043C\u0430\u044F \u043F\u0440\u0438 \u0434\u0438\u0441\u0431\u0430\u043B\u0430\u043D\u0441\u0435 \u0432\u044B\u0437\u043E\u0432\u043E\u0432 mem/esr \u0437\u0430 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 14 \u0434\u043D\u0435\u0439, \u0438 \u0438\u0441\u0447\u0435\u0437\u0430\u0435\u0442 \u043F\u0440\u0438 \u0443\u043B\u0443\u0447\u0448\u0435\u043D\u0438\u0438. \u041A\u043D\u043E\u043F\u043A\u0430 \u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u0442 \u0431\u043B\u043E\u043A \u043F\u0440\u044F\u043C\u043E \u0432 \u0430\u0443\u0434\u0438\u0442 \u043F\u0440\u043E\u043C\u043F\u0442\u0430.",
  "\u65E0\u6CD5\u89E3\u6790 {0}\uFF1A{1}": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u0442\u044C {0}: {1}",
  "\u66FF\u6362\u6A21\u5F0F\u4F1A\u5148\u6E05\u7A7A\u76EE\u6807\u5DE5\u4F5C\u533A \u2014 \u8BF7\u5148\u52FE\u9009\u786E\u8BA4": "\u0420\u0435\u0436\u0438\u043C \u0437\u0430\u043C\u0435\u043D\u044B \u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u043E\u0447\u0438\u0449\u0430\u0435\u0442 \u0446\u0435\u043B\u0435\u0432\u043E\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E \u2014 \u043E\u0442\u043C\u0435\u0442\u044C\u0442\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435",
  "\u8BC1\u636E\u4ECD\u6709\u7F3A\u53E3\uFF1A{0}{1} \u2014 \u4EFB\u52A1\u4FDD\u6301 ACTIVE\uFF0C\u8865\u9F50\u540E\u518D\u63D0\u4EA4": "\u0414\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432 \u0432\u0441\u0451 \u0435\u0449\u0451 \u043D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442: {0}{1} \u2014 \u0437\u0430\u0434\u0430\u0447\u0430 \u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F ACTIVE; \u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435 \u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u044C\u0442\u0435 \u0441\u043D\u043E\u0432\u0430",
  "\u8BB0\u5FC6 {0} \u4E0D\u5728\u5F53\u524D\u52A0\u8F7D\u5217\u8868 \u2014 \u5207\u6362\u5230\u300C\u8BB0\u5FC6\u300D\u9875\u52A0\u8F7D\u540E\u53EF\u7528": "\u041F\u0430\u043C\u044F\u0442\u044C {0} \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0432 \u0442\u0435\u043A\u0443\u0449\u0435\u043C \u0441\u043F\u0438\u0441\u043A\u0435 \u2014 \u043F\u0435\u0440\u0435\u0439\u0434\u0438\u0442\u0435 \u043D\u0430 \u0432\u043A\u043B\u0430\u0434\u043A\u0443 \xAB\u041F\u0430\u043C\u044F\u0442\u044C\xBB, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0435\u0451",
  "Engram \u8BB0\u5FC6": "\u041F\u0430\u043C\u044F\u0442\u044C Engram",
  "\u8DE8\u4F1A\u8BDD\u8BB0\u5FC6 \xB7 \u96F6 LLM \u81EA\u52A8\u6355\u83B7 \xB7 \u7B26\u53F7\u7D22\u5F15\u6E10\u8FDB\u62AB\u9732 \u2014 \u6570\u636E\u6E90 ~/.dsh/storages/dsh_engram.json": "\u041F\u0430\u043C\u044F\u0442\u044C \u043C\u0435\u0436\u0434\u0443 \u0441\u0435\u0441\u0441\u0438\u044F\u043C\u0438 \xB7 \u0430\u0432\u0442\u043E\u0437\u0430\u0445\u0432\u0430\u0442 \u0431\u0435\u0437 LLM \xB7 \u043F\u043E\u0441\u0442\u0435\u043F\u0435\u043D\u043D\u043E\u0435 \u0440\u0430\u0441\u043A\u0440\u044B\u0442\u0438\u0435 \u0441\u0438\u043C\u0432\u043E\u043B\u044C\u043D\u043E\u0433\u043E \u0438\u043D\u0434\u0435\u043A\u0441\u0430 \u2014 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A ~/.dsh/storages/dsh_engram.json",
  "\u8BB0\u5FC6": "\u041F\u0430\u043C\u044F\u0442\u044C",
  "ESR\uFF08\u4EFB\u52A1 \xB7 \u8282\u70B9 \xB7 \u5173\u7CFB\uFF09": "ESR (\u0437\u0430\u0434\u0430\u0447\u0438 \xB7 \u0443\u0437\u043B\u044B \xB7 \u0441\u0432\u044F\u0437\u0438)",
  "\u6CE8\u5165\u9884\u89C8": "\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \u0432\u043D\u0435\u0434\u0440\u0435\u043D\u0438\u044F",
  "\u9065\u6D4B": "\u0422\u0435\u043B\u0435\u043C\u0435\u0442\u0440\u0438\u044F",
  "\u8BBE\u7F6E": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
  "\u5DE5\u4F5C\u533A\uFF1A": "\u0420\u0430\u0431\u043E\u0447\u0435\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E: ",
  " \u6761\uFF09": " \u0437\u0430\u043F\u0438\u0441\u0435\u0439)",
  "Playbook \u5F85\u6279\u51C6\uFF08{0} \u6761 / \u5171 {1}\uFF09": "Playbook \u0436\u0434\u0451\u0442 \u043E\u0434\u043E\u0431\u0440\u0435\u043D\u0438\u044F ({0} \u0438\u0437 {1})",
  "\u8BC1\u636E\u5DF2\u8FC7\u5173\uFF08\u22653 \u6B21\u9A8C\u8BC1\u300114 \u5929\u5185\uFF09\u3002\u5199\u6587\u4EF6\u7ED9\u5BBF\u4E3B\u5E7F\u544A\u9700\u8981\u4F60\u70B9\u5934 \u2014\u2014 \u8BC1\u636E\u8BC1\u660E\u547D\u4EE4\u8DD1\u901A\u8FC7\uFF0C\u4E0D\u8BC1\u660E\u6307\u4EE4\u662F\u5BF9\u7684\u3002 \u6279\u51C6\u540E\uFF1A": "\u0414\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430 \u043F\u0440\u043E\u0448\u043B\u0438 (\u22653 \u043F\u0440\u043E\u0432\u0435\u0440\u043E\u043A \u0437\u0430 14 \u0434\u043D\u0435\u0439). \u0417\u0430\u043F\u0438\u0441\u044C \u0444\u0430\u0439\u043B\u0430 \u0441 \u0440\u0435\u043A\u043B\u0430\u043C\u043E\u0439 host \u0442\u0440\u0435\u0431\u0443\u0435\u0442 \u0432\u0430\u0448\u0435\u0433\u043E \u0441\u043E\u0433\u043B\u0430\u0441\u0438\u044F \u2014 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u044E\u0442, \u0447\u0442\u043E \u043A\u043E\u043C\u0430\u043D\u0434\u0430 \u0432\u044B\u043F\u043E\u043B\u043D\u044F\u043B\u0430\u0441\u044C, \u043D\u043E \u043D\u0435 \u0435\u0451 \u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u043E\u0441\u0442\u044C. \u041F\u043E\u0441\u043B\u0435 \u043E\u0434\u043E\u0431\u0440\u0435\u043D\u0438\u044F:",
  " \xB7 \u8BC1\u636E {0} \u6B21": " \xB7 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432: {0}",
  "\u64A4\u9500": "\u041E\u0442\u043E\u0437\u0432\u0430\u0442\u044C",
  "\u6279\u51C6": "\u041E\u0434\u043E\u0431\u0440\u0438\u0442\u044C",
  "\u8BB0\u5FC6 (active)": "\u041F\u0430\u043C\u044F\u0442\u044C (active)",
  "\u8BB0\u5FC6 (active, \u5168\u5C40)": "\u041F\u0430\u043C\u044F\u0442\u044C (active, \u0432\u0441\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430)",
  "\u4EFB\u52A1 (active)": "\u0417\u0430\u0434\u0430\u0447\u0438 (active)",
  "\u4EFB\u52A1 (active, \u5168\u5C40)": "\u0417\u0430\u0434\u0430\u0447\u0438 (active, \u0432\u0441\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430)",
  "\u5173\u7CFB (\u5168\u5C40)": "\u0421\u0432\u044F\u0437\u0438 (\u0432\u0441\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430)",
  "\u8282\u70B9 (\u5168\u5C40)": "\u0423\u0437\u043B\u044B (\u0432\u0441\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430)",
  "\u5DE5\u4F5C\u533A": "\u041F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E",
  "[ENGRAM] \u7D22\u5F15 token / \u5DE5\u4F5C\u533A": "\u0422\u043E\u043A\u0435\u043D\u044B \u0438\u043D\u0434\u0435\u043A\u0441\u0430 [ENGRAM] \u043D\u0430 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E",
  "GC \u5DF2\u5F52\u6863 \xB7 \u94FE\u63A5-{0}": "GC \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043B \xB7 \u0441\u0432\u044F\u0437\u0435\u0439: {0}",
  "\u4E0A\u4E0B\u6587\u51C0 token \xB7 \u8BF7\u6C42 {0}": "\u0427\u0438\u0441\u0442\u044B\u0435 \u0442\u043E\u043A\u0435\u043D\u044B \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442\u0430 \xB7 \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432: {0}",
  "\u8BB0\u5FC6 GC\uFF08pi-esr \u7EA6\u675F\uFF09": "GC \u043F\u0430\u043C\u044F\u0442\u0438 (\u043F\u0440\u0430\u0432\u0438\u043B\u0430 pi-esr)",
  "\u4EC5\u9884\u89C8\uFF08dry run\uFF09": "\u0422\u043E\u043B\u044C\u043A\u043E \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 (dry run)",
  "\u8FD0\u884C GC": "\u0417\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C GC",
  "\u4E0A\u6B21 {0}": "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0440\u0430\u0437 {0}",
  "\u5DE5\u4F5C\u96C6\uFF08active \u4EFB\u52A1\u5F15\u7528 / \u4EFB\u52A1\u8BB0\u5FC6 / \u5DF2\u5165\u7D22\u5F15\u547D\u4E2D\uFF09\u6C38\u4E0D\u9A71\u9010\uFF1BTTL \u8FC7\u671F\u5F52\u6863\u3001\u8D85\u5BB9\u91CF\u6DD8\u6C70\u3001stable \u4EFB\u52A1\u8D85\u7A97\u5F52\u6863\u3001\u60AC\u7A7A\u94FE\u63A5\u6E05\u7406\u3002\u53EA\u5F52\u6863\u4E0D\u786C\u5220\u2014\u2014\u6761\u76EE id \u4FDD\u6301\u53EF\u91CD\u53D6\u3002": "\u0420\u0430\u0431\u043E\u0447\u0438\u0439 \u043D\u0430\u0431\u043E\u0440 (\u0441\u0441\u044B\u043B\u043A\u0438 \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 / \u043F\u0430\u043C\u044F\u0442\u044C \u0437\u0430\u0434\u0430\u0447 / \u043F\u043E\u043F\u0430\u0434\u0430\u043D\u0438\u044F \u0432 \u0438\u043D\u0434\u0435\u043A\u0441) \u043D\u0438\u043A\u043E\u0433\u0434\u0430 \u043D\u0435 \u0432\u044B\u0442\u0435\u0441\u043D\u044F\u0435\u0442\u0441\u044F; \u0438\u0441\u0442\u0451\u043A\u0448\u0438\u0435 \u043F\u043E TTL \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u0443\u044E\u0442\u0441\u044F, \u0441\u0432\u0435\u0440\u0445 \u043B\u0438\u043C\u0438\u0442\u0430 \u0432\u044B\u0442\u0435\u0441\u043D\u044F\u044E\u0442\u0441\u044F, \u0437\u0430\u043A\u0440\u044B\u0442\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0432\u043D\u0435 \u043E\u043A\u043D\u0430 \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u0443\u044E\u0442\u0441\u044F, \u0432\u0438\u0441\u044F\u0447\u0438\u0435 \u0441\u0432\u044F\u0437\u0438 \u0447\u0438\u0441\u0442\u044F\u0442\u0441\u044F. \u0422\u043E\u043B\u044C\u043A\u043E \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435, \u0431\u0435\u0437 \u0436\u0451\u0441\u0442\u043A\u043E\u0433\u043E \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u2014 id \u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u043C \u0434\u043B\u044F \u043F\u043E\u0432\u0442\u043E\u0440\u043D\u043E\u0433\u043E \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F.",
  "dry-run \u9884\u89C8\uFF1A": "\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 dry-run: ",
  "\u5DF2\u6267\u884C\uFF1A": "\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E: ",
  "\u5F52\u6863\u8BB0\u5FC6 ": "\u0412 \u0430\u0440\u0445\u0438\u0432 \u043F\u0430\u043C\u044F\u0442\u0438: ",
  " \xB7 \u5F52\u6863\u4EFB\u52A1 ": " \xB7 \u0432 \u0430\u0440\u0445\u0438\u0432 \u0437\u0430\u0434\u0430\u0447: ",
  " \xB7 \u6E05\u7406\u94FE\u63A5 ": " \xB7 \u043E\u0447\u0438\u0449\u0435\u043D\u043E \u0441\u0432\u044F\u0437\u0435\u0439: ",
  " \xB7 \u4FDD\u62A4 ": " \xB7 \u0437\u0430\u0449\u0438\u0449\u0435\u043D\u043E: ",
  "\u6570\u636E\u5907\u4EFD\uFF08export / import\uFF09": "\u0420\u0435\u0437\u0435\u0440\u0432\u043D\u0430\u044F \u043A\u043E\u043F\u0438\u044F (export / import)",
  "\u4E0B\u8F7D\u5F53\u524D\u5DE5\u4F5C\u533A\uFF08\u6216\u5168\u90E8\uFF09\u7684 dsh-engram/export v1 \u8F6C\u50A8": "\u0421\u043A\u0430\u0447\u0430\u0442\u044C \u0434\u0430\u043C\u043F dsh-engram/export v1 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E (\u0438\u043B\u0438 \u0432\u0441\u0435\u0445) \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430",
  "\u5BFC\u51FA JSON": "\u042D\u043A\u0441\u043F\u043E\u0440\u0442 JSON",
  "\u9009\u62E9\u5BFC\u5165\u6587\u4EF6\u2026": "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0444\u0430\u0439\u043B \u0434\u043B\u044F \u0438\u043C\u043F\u043E\u0440\u0442\u0430\u2026",
  "\u5BFC\u51FA\u5373\u53EF\u79FB\u690D\u5907\u4EFD\uFF08\u8BB0\u5FC6/\u4EFB\u52A1/\u5173\u7CFB/\u8282\u70B9\uFF0C\u542B\u5F52\u6863\uFF09\uFF1B": "\u042D\u043A\u0441\u043F\u043E\u0440\u0442 \u2014 \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u043C\u0430\u044F \u043A\u043E\u043F\u0438\u044F (\u043F\u0430\u043C\u044F\u0442\u044C/\u0437\u0430\u0434\u0430\u0447\u0438/\u0441\u0432\u044F\u0437\u0438/\u0443\u0437\u043B\u044B, \u0432\u043A\u043B\u044E\u0447\u0430\u044F \u0430\u0440\u0445\u0438\u0432); ",
  " \u53EA\u8865\u7F3A\u5931\uFF08\u5E42\u7B49\uFF09\uFF0C": " \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0435\u0435 (\u0438\u0434\u0435\u043C\u043F\u043E\u0442\u0435\u043D\u0442\u043D\u043E), ",
  " \u5148\u6E05\u7A7A\u76EE\u6807\u5DE5\u4F5C\u533A\u518D\u6062\u590D\u3002\u8BB0\u5FC6\u6B63\u6587\u4E0E\u6240\u6709\u5199\u5165\u8DEF\u5F84\u4E00\u6837\u8FC7\u8131\u654F\u3002": " \u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u043E\u0447\u0438\u0449\u0430\u0435\u0442 \u0446\u0435\u043B\u0435\u0432\u043E\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E, \u0437\u0430\u0442\u0435\u043C \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u0442. \u0422\u0435\u043A\u0441\u0442 \u043F\u0430\u043C\u044F\u0442\u0438, \u043A\u0430\u043A \u0438 \u0432\u0441\u0435 \u043F\u0443\u0442\u0438 \u0437\u0430\u043F\u0438\u0441\u0438, \u043F\u0440\u043E\u0445\u043E\u0434\u0438\u0442 \u0434\u0435\u043F\u0435\u0440\u0441\u043E\u043D\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044E.",
  "\u5408\u5E76\uFF08merge\uFF0C\u5E42\u7B49\uFF09": "\u0421\u043B\u0438\u044F\u043D\u0438\u0435 (merge, \u0438\u0434\u0435\u043C\u043F\u043E\u0442\u0435\u043D\u0442\u043D\u043E)",
  "\u66FF\u6362\uFF08replace\uFF0C\u5148\u6E05\u7A7A\u5DE5\u4F5C\u533A\uFF09": "\u0417\u0430\u043C\u0435\u043D\u0430 (replace, \u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u043E\u0447\u0438\u0449\u0430\u0435\u0442 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E)",
  "\u6211\u786E\u8BA4\u66FF\u6362{0}": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u044E \u0437\u0430\u043C\u0435\u043D\u0443{0}",
  "\uFF08\u9700\u5148\u9009\u5DE5\u4F5C\u533A\uFF09": " (\u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E)",
  "\u9884\u89C8\u5BFC\u5165": "\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \u0438\u043C\u043F\u043E\u0440\u0442\u0430",
  "\u6267\u884C\u5BFC\u5165": "\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u0438\u043C\u043F\u043E\u0440\u0442",
  "\u5DF2\u5BFC\u5165\uFF1A": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043E: ",
  " \xB7 \u8DF3\u8FC7 {0}": " \xB7 \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E: {0}",
  "\u5168\u90E8\u7C7B\u578B": "\u0412\u0441\u0435 \u0442\u0438\u043F\u044B",
  "\u4EC5\u6D3B\u52A8": "\u0422\u043E\u043B\u044C\u043A\u043E \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0435",
  "\u5168\u90E8\u72B6\u6001": "\u0412\u0441\u0435 \u0441\u0442\u0430\u0442\u0443\u0441\u044B",
  "\u5DF2\u5F52\u6863": "\u0412 \u0430\u0440\u0445\u0438\u0432\u0435",
  "\u641C\u7D22\u8BB0\u5FC6\u2026": "\u041F\u043E\u0438\u0441\u043A \u043F\u0430\u043C\u044F\u0442\u0438\u2026",
  " \u884C / {0} \u5B57\u7B26": " \u0441\u0442\u0440\u043E\u043A / {0} \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432",
  "\u7C7B\u578B": "\u0422\u0438\u043F",
  "\u6682\u65E0\u8BB0\u5FC6 \u2014 \u4F7F\u7528 engram_store \u663E\u5F0F\u8BB0\u5F55\uFF0C\u6216\u8BA9\u81EA\u52A8\u6355\u83B7\u5DE5\u4F5C\uFF08git \u63D0\u4EA4 / \u5173\u952E\u6587\u4EF6\u7F16\u8F91 / \u5DE5\u5177\u9519\u8BEF\uFF09": "\u041F\u0430\u043C\u044F\u0442\u0438 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u2014 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0435 \u044F\u0432\u043D\u043E \u0447\u0435\u0440\u0435\u0437 engram_store \u0438\u043B\u0438 \u0434\u0430\u0439\u0442\u0435 \u0441\u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C \u0430\u0432\u0442\u043E\u0437\u0430\u0445\u0432\u0430\u0442\u0443 (git-\u043A\u043E\u043C\u043C\u0438\u0442\u044B / \u043F\u0440\u0430\u0432\u043A\u0438 \u043A\u043B\u044E\u0447\u0435\u0432\u044B\u0445 \u0444\u0430\u0439\u043B\u043E\u0432 / \u043E\u0448\u0438\u0431\u043A\u0438 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432)",
  " \u6761": " \u0437\u0430\u043F\u0438\u0441\u0435\u0439",
  "\u5DF2\u88AB {0} \u66FF\u4EE3\uFF08\u65E7\u884C\u4FDD\u7559\u3001\u53EC\u56DE\u964D\u7EA7\uFF09": "\u0417\u0430\u043C\u0435\u043D\u0435\u043D\u043E \u043D\u0430 {0} (\u0441\u0442\u0430\u0440\u0430\u044F \u0441\u0442\u0440\u043E\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0430, \u0445\u0443\u0436\u0435 \u043D\u0430\u0445\u043E\u0434\u0438\u0442\u0441\u044F)",
  "\u5DF2\u66FF\u6362": "\u0417\u0430\u043C\u0435\u043D\u0435\u043D\u043E",
  "\u5C55\u5F00\u5168\u6587": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043F\u043E\u043B\u043D\u043E\u0441\u0442\u044C\u044E",
  "\u9009\u4E2D\u5F85\u786E\u8BA4\uFF08{0}\uFF09": "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u043D\u0435\u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D\u043D\u044B\u0435 ({0})",
  "\u5F85\u786E\u8BA4\u7684\u81EA\u52A8\u6355\u83B7\u504F\u597D\u4E0D\u4F1A\u8FDB\u5165 [ENGRAM] \u7D22\u5F15\uFF0C\u786E\u8BA4\u540E\u624D\u751F\u6548": "\u041D\u0435\u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D\u043D\u044B\u0435 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u043D\u044B\u0435 \u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0442\u0435\u043D\u0438\u044F \u043D\u0435 \u043F\u043E\u043F\u0430\u0434\u0430\u044E\u0442 \u0432 \u0438\u043D\u0434\u0435\u043A\u0441 [ENGRAM] \u0434\u043E \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F",
  "\u786E\u8BA4\u9009\u4E2D\uFF08{0}\uFF09": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 ({0})",
  "\u5F85\u786E\u8BA4": "\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F",
  "\u5F85\u786E\u8BA4\uFF1A\u786E\u8BA4\u524D\u4E0D\u4F1A\u8FDB\u5165 [ENGRAM] \u7D22\u5F15": "\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F: \u0434\u043E \u044D\u0442\u043E\u0433\u043E \u043D\u0435 \u043F\u043E\u043F\u0430\u0434\u0430\u0435\u0442 \u0432 \u0438\u043D\u0434\u0435\u043A\u0441 [ENGRAM]",
  "\u786E\u8BA4\u540E\u8FDB\u5165 [ENGRAM] \u7D22\u5F15": "\u041F\u043E\u0441\u043B\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F \u043F\u043E\u043F\u0430\u0434\u0430\u0435\u0442 \u0432 \u0438\u043D\u0434\u0435\u043A\u0441 [ENGRAM]",
  "\u5168\u9009\u5F53\u524D\u9875": "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0432\u0441\u0435 \u043D\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0435",
  "\u9009\u4E2D\u5F53\u524D\u7B5B\u9009\u7ED3\u679C\u7684\u5168\u90E8\u8BB0\u5FC6\uFF08\u542B\u5176\u4ED6\u9875\uFF09": "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0432\u0441\u0435 \u0437\u0430\u043F\u0438\u0441\u0438 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0444\u0438\u043B\u044C\u0442\u0440\u0430 (\u0432\u043A\u043B\u044E\u0447\u0430\u044F \u0434\u0440\u0443\u0433\u0438\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B)",
  "\u9009\u4E2D\u5168\u90E8\u7B5B\u9009\u7ED3\u679C\uFF08{0}\uFF09": "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0432\u0441\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0444\u0438\u043B\u044C\u0442\u0440\u0430 ({0})",
  "\u5DF2\u9009 {0} \u6761": "\u0412\u044B\u0431\u0440\u0430\u043D\u043E: {0}",
  "\u6279\u91CF\u5F52\u6863": "\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435",
  "\u6279\u91CF\u5220\u9664": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435",
  "\u6E05\u9664\u9009\u62E9": "\u0421\u043D\u044F\u0442\u044C \u0432\u044B\u0431\u043E\u0440",
  "\u9009\u62E9": "\u0412\u044B\u0431\u0440\u0430\u0442\u044C",
  "\u6C38\u4E45\u5220\u9664\u9009\u4E2D\u7684 {0} \u6761\u8BB0\u5FC6?\n{1}": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043D\u0430\u0432\u0441\u0435\u0433\u0434\u0430 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u0437\u0430\u043F\u0438\u0441\u0438 ({0})?\n{1}",
  "\u5F52\u6863\u9009\u4E2D\u7684 {0} \u6761\u8BB0\u5FC6?\n{1}": "\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u0437\u0430\u043F\u0438\u0441\u0438 ({0})?\n{1}",
  "\u6279\u91CF\u64CD\u4F5C\u5931\u8D25 {0}/{1} \u6761\uFF1A{2}": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C {0} \u0438\u0437 {1}: {2}",
  "\u6253\u5F00\u88AB\u66FF\u4EE3\u7684\u65E7\u8BB0\u5FC6 {0}": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0442\u0430\u0440\u0443\u044E \u0437\u0430\u043C\u0435\u043D\u0451\u043D\u043D\u0443\u044E \u043F\u0430\u043C\u044F\u0442\u044C {0}",
  "\u5728\u4FA7\u680F\u6253\u5F00\u8BE6\u60C5": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438 \u0432 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438",
  "\u8BE6\u60C5": "\u0414\u0435\u0442\u0430\u043B\u0438",
  "\u5F52\u6863\uFF08TTL/\u8F6F\u5220\uFF0C\u53EF\u6062\u590D\u4E0D\u8F7D\u5165\u7D22\u5F15\uFF09": "\u0410\u0440\u0445\u0438\u0432 (TTL/\u043C\u044F\u0433\u043A\u043E\u0435 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u0435, \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u043C\u0430, \u043D\u0435 \u043F\u043E\u043F\u0430\u0434\u0430\u0435\u0442 \u0432 \u0438\u043D\u0434\u0435\u043A\u0441)",
  "\u5F52\u6863": "\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  "\u6C38\u4E45\u5220\u9664": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043D\u0430\u0432\u0441\u0435\u0433\u0434\u0430",
  "\u5220\u9664\u8FD9\u6761\u8BB0\u5FC6?\n{0}": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u044D\u0442\u0443 \u0437\u0430\u043F\u0438\u0441\u044C?\n{0}",
  "\u5220\u9664": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
  "\u2039 \u4E0A\u4E00\u9875": "\u2039 \u041D\u0430\u0437\u0430\u0434",
  "\u7B2C {0} / {1} \u9875 \xB7 \u5171 {2} \u6761": "\u0421\u0442\u0440\u0430\u043D\u0438\u0446\u0430 {0} \u0438\u0437 {1} \xB7 \u0432\u0441\u0435\u0433\u043E {2}",
  "\u4E0B\u4E00\u9875 \u203A": "\u0412\u043F\u0435\u0440\u0451\u0434 \u203A",
  "\u5DE5\u5177\u8C03\u7528\u4E0E\u547D\u4E2D\u7EDF\u8BA1\u89C1\u300C\u9065\u6D4B\u300Dtab\uFF1B[ESR] \u6CE8\u5165\u5757\u7684 escalate \u63D0\u9192\u4F9D\u636E\u771F\u5B9E\u6570\u636E\u52A8\u6001\u51FA\u73B0\u3002": "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u0432\u044B\u0437\u043E\u0432\u043E\u0432 \u0438 \u043F\u043E\u043F\u0430\u0434\u0430\u043D\u0438\u0439 \u2014 \u043D\u0430 \u0432\u043A\u043B\u0430\u0434\u043A\u0435 \xAB\u0422\u0435\u043B\u0435\u043C\u0435\u0442\u0440\u0438\u044F\xBB; \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F escalate \u0432 \u0431\u043B\u043E\u043A\u0435 [ESR] \u043F\u043E\u044F\u0432\u043B\u044F\u044E\u0442\u0441\u044F \u043F\u043E \u0440\u0435\u0430\u043B\u044C\u043D\u044B\u043C \u0434\u0430\u043D\u043D\u044B\u043C.",
  "\u5217\u8868": "\u0421\u043F\u0438\u0441\u043E\u043A",
  "\u5173\u7CFB\u56FE\u8C31\uFF08esr_link \u529B\u5BFC\u5411\u56FE\uFF09": "\u0413\u0440\u0430\u0444 \u0441\u0432\u044F\u0437\u0435\u0439 (\u0441\u0438\u043B\u043E\u0432\u043E\u0439 \u0433\u0440\u0430\u0444 esr_link)",
  "\u5DE5\u4F5C\u533A\uFF1A{0}": "\u0420\u0430\u0431\u043E\u0447\u0435\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E: {0}",
  "ESR \u4EFB\u52A1\uFF08\u8BC1\u636E\u95ED\u73AF\uFF09": "\u0417\u0430\u0434\u0430\u0447\u0438 ESR (\u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435 \u0441 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u043C\u0438)",
  "\xB7 \u5168\u90E8\u5DE5\u4F5C\u533A": "\xB7 \u0412\u0441\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430",
  "\u65B0\u5EFA\u4EFB\u52A1": "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443",
  "\u6682\u65E0\u4EFB\u52A1 \u2014 \u7528\u4E0A\u65B9\u300C\u65B0\u5EFA\u4EFB\u52A1\u300D\u6216 esr_task \u5DE5\u5177\u521B\u5EFA": "\u0417\u0430\u0434\u0430\u0447 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u2014 \u0441\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 \xAB\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443\xBB \u0432\u044B\u0448\u0435 \u0438\u043B\u0438 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442 esr_task",
  " \u4E2A\u4EFB\u52A1": " \u0437\u0430\u0434\u0430\u0447",
  "\u586B\u5199\u8BC1\u636E\u5173\u95ED\u2026": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0441 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u043C\u0438\u2026",
  "\u7F3A\u53E3\uFF1A{0} \u2014 \u63D0\u4F9B artifact / evaluation / memory_ref \u540E\u8F6C\u4E3A STABLE": "\u041F\u0440\u043E\u0431\u0435\u043B\u044B: {0} \u2014 \u043F\u043E\u0441\u043B\u0435 artifact / evaluation / memory_ref \u0437\u0430\u0434\u0430\u0447\u0430 \u0441\u0442\u0430\u043D\u0435\u0442 STABLE",
  "\u8BB0\u5FC6\u5F15\u7528\uFF1A": "\u0421\u0441\u044B\u043B\u043A\u0438 \u043D\u0430 \u043F\u0430\u043C\u044F\u0442\u044C: ",
  "\u63D0\u4F9B\u8BC1\u636E\u540E\u5173\u95ED\uFF08\u4E09\u9879\u5168\u9F50\u624D\u8F6C STABLE\uFF09": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0441 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u043C\u0438 (STABLE \u0442\u043E\u043B\u044C\u043A\u043E \u043A\u043E\u0433\u0434\u0430 \u0432\u0441\u0435 \u0442\u0440\u0438 \u0435\u0441\u0442\u044C)",
  "artifact \u8DEF\u5F84/URL": "\u041F\u0443\u0442\u044C/URL artifact",
  "evaluation \u9A8C\u8BC1\u8BC1\u636E": "\u0414\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0438 evaluation",
  "memory_refs \u9017\u53F7\u5206\u9694": "memory_refs \u0447\u0435\u0440\u0435\u0437 \u0437\u0430\u043F\u044F\u0442\u0443\u044E",
  "\u63D0\u4EA4\u5173\u95ED": "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435",
  "\u8282\u70B9\u4E0E\u5173\u7CFB\uFF08esr_node / esr_link\uFF09": "\u0423\u0437\u043B\u044B \u0438 \u0441\u0432\u044F\u0437\u0438 (esr_node / esr_link)",
  "\u6682\u65E0\u8282\u70B9 \u2014 \u6A21\u578B\u4F1A\u4E3A\u53CD\u590D\u51FA\u73B0\u7684\u9886\u57DF\u5BF9\u8C61\u4E3B\u52A8\u767B\u8BB0\uFF08esr_node\uFF09\uFF0C\u6B64\u5904\u4E5F\u53EF\u67E5\u770B\u5173\u7CFB": "\u0423\u0437\u043B\u043E\u0432 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u2014 \u043C\u043E\u0434\u0435\u043B\u044C \u0441\u0430\u043C\u0430 \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u0443\u0435\u0442 \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u044E\u0449\u0438\u0435\u0441\u044F \u043E\u0431\u044A\u0435\u043A\u0442\u044B (esr_node); \u0437\u0434\u0435\u0441\u044C \u0436\u0435 \u043C\u043E\u0436\u043D\u043E \u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u0441\u0432\u044F\u0437\u0438",
  " \u4E2A\u8282\u70B9": " \u0443\u0437\u043B\u043E\u0432",
  "\u5728\u4FA7\u680F\u6253\u5F00\u8282\u70B9\u8BE6\u60C5": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438 \u0443\u0437\u043B\u0430 \u0432 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438",
  "\u5173\u7CFB\uFF1A": "\u0421\u0432\u044F\u0437\u0438: ",
  "\u6682\u65E0\u5173\u7CFB \u2014 esr_link \u521B\u5EFA": "\u0421\u0432\u044F\u0437\u0435\u0439 \u043D\u0435\u0442 \u2014 \u0441\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 esr_link",
  " \u6761\u5173\u7CFB": " \u0441\u0432\u044F\u0437\u0435\u0439",
  "\u5728\u4FA7\u680F\u6253\u5F00\u5173\u7CFB\u8BE6\u60C5": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438 \u0441\u0432\u044F\u0437\u0438 \u0432 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438",
  "\u8BBE\u7F6E\u9762\u677F\u4E0D\u53EF\u7528\uFF1Ahost \u6CA1\u6709\u4E3A dsh-engram \u63D0\u4F9B\u8BBE\u7F6E\u547D\u540D\u7A7A\u95F4\uFF08\u65E7\u7248 DSH \u8D70\u300C\u63D2\u4EF6\u300D\u2192 \u914D\u7F6E tab\uFF09\u3002": "\u041F\u0430\u043D\u0435\u043B\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430: host \u043D\u0435 \u043F\u0440\u0435\u0434\u043E\u0441\u0442\u0430\u0432\u0438\u043B \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E \u0438\u043C\u0451\u043D \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A \u0434\u043B\u044F dsh-engram (\u0432 \u0441\u0442\u0430\u0440\u044B\u0445 DSH \u2014 \u0432\u043A\u043B\u0430\u0434\u043A\u0430 \xAB\u041F\u043B\u0430\u0433\u0438\u043D\u044B\xBB \u2192 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F).",
  "\u6E90\u81EA\u4F1A\u8BDD\u8BA1\u5212\uFF08todo_write \u4E00\u952E\u6C89\u6DC0\uFF09": "\u0418\u0437 \u043F\u043B\u0430\u043D\u0430 \u0441\u0435\u0441\u0441\u0438\u0438 (\u043F\u0435\u0440\u0435\u043D\u043E\u0441 \u0438\u0437 todo_write)",
  "\u6C89\u6DC0\u5931\u8D25\uFF1A{0} \u9879\u672A\u80FD\u521B\u5EFA\uFF08\u5DE5\u4F5C\u533A\u5DF2\u6EE1\u6216\u670D\u52A1\u4E0D\u53EF\u8FBE\uFF09\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438: {0} \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u043D\u0435 \u0441\u043E\u0437\u0434\u0430\u043D\u043E (\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D\u043E \u0438\u043B\u0438 \u0441\u0435\u0440\u0432\u0438\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D); \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435",
  "\u90E8\u5206\u5931\u8D25\uFF1A{0}/{1} \u9879\u672A\u80FD\u521B\u5EFA": "\u0427\u0430\u0441\u0442\u0438\u0447\u043D\u0430\u044F \u043E\u0448\u0438\u0431\u043A\u0430: \u043D\u0435 \u0441\u043E\u0437\u0434\u0430\u043D\u043E {0} \u0438\u0437 {1}",
  "\u8DDF\u968F\u5F53\u524D\u4F1A\u8BDD \xB7 \u5DE5\u4F5C\u533A {0}\uFF08\u70B9\u51FB\u5207\u6362 ESR \u4EFB\u52A1\u6765\u6E90\uFF09": "\u0421\u043B\u0435\u0434\u0443\u0435\u0442 \u0437\u0430 \u0441\u0435\u0441\u0441\u0438\u0435\u0439 \xB7 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E {0} (\u043D\u0430\u0436\u043C\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u0441\u043C\u0435\u043D\u0438\u0442\u044C \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u0437\u0430\u0434\u0430\u0447 ESR)",
  "\u5DF2\u56FA\u5B9A\u5230 {0}\uFF08\u70B9\u51FB\u5207\u6362\uFF09": "\u0417\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043E \u0437\u0430 {0} (\u043D\u0430\u0436\u043C\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u0441\u043C\u0435\u043D\u0438\u0442\u044C)",
  "\u6062\u590D\u8DDF\u968F\u5F53\u524D\u4F1A\u8BDD": "\u0412\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043A \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0441\u0435\u0441\u0441\u0438\u0438",
  "\u8DDF\u968F\u4F1A\u8BDD \xB7 {0}{1}": "\u0421\u043B\u0435\u0434\u0443\u0435\u0442 \u0437\u0430 \u0441\u0435\u0441\u0441\u0438\u0435\u0439 \xB7 {0}{1}",
  "\u6682\u65E0\u5176\u4ED6\u5DE5\u4F5C\u533A": "\u0414\u0440\u0443\u0433\u0438\u0445 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432 \u043D\u0435\u0442",
  "\u4EC5\u5207\u6362 ESR \u4EFB\u52A1/\u5173\u7CFB\u6765\u6E90\uFF1B\u5185\u7F6E todo \u4ECD\u5C5E\u672C\u4F1A\u8BDD": "\u041C\u0435\u043D\u044F\u0435\u0442 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u0442\u043E\u043B\u044C\u043A\u043E \u0437\u0430\u0434\u0430\u0447/\u0441\u0432\u044F\u0437\u0435\u0439 ESR; \u0432\u0441\u0442\u0440\u043E\u0435\u043D\u043D\u044B\u0439 todo \u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F \u0432 \u044D\u0442\u043E\u0439 \u0441\u0435\u0441\u0441\u0438\u0438",
  "\u672C\u8F6E\u8BA1\u5212 {0}": "\u041F\u043B\u0430\u043D \u0445\u043E\u0434\u0430 {0}",
  "\u8FDB\u884C\u4E2D {0}": "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435 {0}",
  "\u5C31\u7EEA {0}": "\u0413\u043E\u0442\u043E\u0432\u043E {0}",
  "\u5DF2\u95ED\u73AF {0}": "\u0417\u0430\u043A\u0440\u044B\u0442\u043E {0}",
  "API \u5931\u8D25": "\u041E\u0448\u0438\u0431\u043A\u0430 API",
  "ESR \u5DE5\u4F5C\u533A\u6570\u636E\u4E0D\u53EF\u8FBE\uFF08loopback-only \u5B88\u536B\uFF09\u2014 \u672C\u8F6E\u8BA1\u5212\u7167\u5E38\u5C55\u793A\uFF1B\u5B8C\u6574\u4EFB\u52A1\u4E0E\u5173\u7CFB\u89C1 \u8BBE\u7F6E \u2192 Engram \u8BB0\u5FC6\u3002": "\u0414\u0430\u043D\u043D\u044B\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430 ESR \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B (\u0437\u0430\u0449\u0438\u0442\u0430 loopback-only) \u2014 \u043F\u043B\u0430\u043D \u0445\u043E\u0434\u0430 \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u043A\u0430\u043A \u043E\u0431\u044B\u0447\u043D\u043E; \u043F\u043E\u043B\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0438 \u0441\u0432\u044F\u0437\u0438 \u2014 \u0432 \u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u2192 \u041F\u0430\u043C\u044F\u0442\u044C Engram.",
  "\u8FD1 {0} \u5929 \xB7 todo ": "\u0417\u0430 {0} \u0434\u043D. \xB7 todo ",
  "\u8BB0\u5FC6 ": "\u043F\u0430\u043C\u044F\u0442\u044C ",
  "\u8C03\u7528 {0}": "\u0432\u044B\u0437\u043E\u0432\u043E\u0432: {0}",
  "\u2014 ESR \u4E3A\u96F6\uFF0Ctodo \u53EF\u7528\u300C\u6C89\u6DC0\u5230 ESR\u300D\u8F6C\u8349\u7A3F": "\u2014 ESR \u043F\u0443\u0441\u0442, todo \u043C\u043E\u0436\u043D\u043E \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0432 \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A \u043A\u043D\u043E\u043F\u043A\u043E\u0439 \xAB\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0432 ESR\xBB",
  "\u672C\u8F6E\u8BA1\u5212": "\u041F\u043B\u0430\u043D \u0445\u043E\u0434\u0430",
  " \u5B8C\u6210 \xB7 \u8DDF\u968F\u4F1A\u8BDD\u81EA\u52A8\u66F4\u65B0": " \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E \xB7 \u043E\u0431\u043D\u043E\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 \u0441\u0435\u0441\u0441\u0438\u0435\u0439",
  "\u628A\u672C\u8F6E\u5F85\u529E\u8F6C\u6210 ESR \u4EFB\u52A1\u8349\u7A3F\uFF08\u8DE8\u4F1A\u8BDD\u4FDD\u7559\uFF09": "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 todo \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0445\u043E\u0434\u0430 \u0432 \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A\u0438 \u0437\u0430\u0434\u0430\u0447 ESR (\u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442\u0441\u044F \u043C\u0435\u0436\u0434\u0443 \u0441\u0435\u0441\u0441\u0438\u044F\u043C\u0438)",
  "\u5DF2\u6C89\u6DC0 {0} \u9879 \xB7 \u518D\u6C89\u6DC0 {1} \u9879": "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0435\u043D\u043E: {0} \xB7 \u0435\u0449\u0451 {1}",
  "\u5DF2\u6C89\u6DC0 {0} \u9879": "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0435\u043D\u043E: {0}",
  "\u6C89\u6DC0\u5230 ESR\uFF08{0} \u9879\uFF09": "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0432 ESR ({0})",
  "\u8F6C\u8349\u7A3F \xB7 \u8DE8\u4F1A\u8BDD\u95ED\u73AF": "\u0412 \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A\u0438 \xB7 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435 \u043C\u0435\u0436\u0434\u0443 \u0441\u0435\u0441\u0441\u0438\u044F\u043C\u0438",
  "\u672C\u8F6E\u8BA1\u5212\u662F": "\u041F\u043B\u0430\u043D \u0445\u043E\u0434\u0430 \u2014 \u044D\u0442\u043E ",
  "\u4F1A\u8BDD\u5185": "\u0432\u043D\u0443\u0442\u0440\u0438\u0441\u0435\u0441\u0441\u0438\u043E\u043D\u043D\u044B\u0439",
  "\u539F\u751F todo\uFF0C\u968F\u4F1A\u8BDD\u7ED3\u675F\uFF1B\u591A\u6B65/\u9700\u957F\u671F\u4FDD\u7559\u7684\u5DE5\u4F5C\u5EFA\u8BAE": " \u0440\u043E\u0434\u043D\u043E\u0439 todo, \u0438\u0441\u0447\u0435\u0437\u0430\u0435\u0442 \u0441 \u043A\u043E\u043D\u0446\u043E\u043C \u0441\u0435\u0441\u0441\u0438\u0438; \u0434\u043B\u044F \u043C\u043D\u043E\u0433\u043E\u0448\u0430\u0433\u043E\u0432\u043E\u0439 \u0440\u0430\u0431\u043E\u0442\u044B, \u043A\u043E\u0442\u043E\u0440\u0443\u044E \u043D\u0430\u0434\u043E \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C, \u043B\u0443\u0447\u0448\u0435 ",
  "\u7528 esr_task \u5EFA ESR \u4EFB\u52A1": "\u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 ESR \u0447\u0435\u0440\u0435\u0437 esr_task",
  "\uFF08\u8DE8\u4F1A\u8BDD\u95ED\u73AF\uFF0C\u5E26\u8BC1\u636E\u95E8\uFF09\u6C89\u6DC0\u4E0B\u6765\u3002": " (\u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435 \u043C\u0435\u0436\u0434\u0443 \u0441\u0435\u0441\u0441\u0438\u044F\u043C\u0438, \u0441 \u0432\u043E\u0440\u043E\u0442\u0430\u043C\u0438 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432).",
  "\u5DE5\u4F5C\u533A ESR \u4EFB\u52A1 \xB7 {0} \u8FDB\u884C\u4E2D": "\u0417\u0430\u0434\u0430\u0447\u0438 ESR \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430 \xB7 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435: {0}",
  "\u8BA1\u5212 {0} \u6761 todo": "\u0412 \u043F\u043B\u0430\u043D\u0435 todo: {0}",
  " \u65B0\u5EFA": " \u0421\u043E\u0437\u0434\u0430\u0442\u044C",
  "\u6682\u65E0\u6D3B\u52A8\u4EFB\u52A1 \u2014 \u70B9\u300C\u65B0\u5EFA\u300D\u6216\u5728\u5BF9\u8BDD\u4E2D\u8BA9 agent \u7528 esr_task \u5EFA\u4EFB\u52A1": "\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 \u043D\u0435\u0442 \u2014 \u043D\u0430\u0436\u043C\u0438\u0442\u0435 \xAB\u0421\u043E\u0437\u0434\u0430\u0442\u044C\xBB \u0438\u043B\u0438 \u043F\u043E\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u0430\u0433\u0435\u043D\u0442\u0430 \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 \u0447\u0435\u0440\u0435\u0437 esr_task",
  "\u6536\u8D77\u8BE6\u60C5": "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438",
  "\u5C55\u5F00\u8BE6\u60C5": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438",
  "{0} \xB7 \u8BC1\u636E\u7F3A\u53E3: {1}": "{0} \xB7 \u043F\u0440\u043E\u0431\u0435\u043B\u044B: {1}",
  "\u8865\u9F50\u8BC1\u636E": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430",
  "\u63D0\u4F9B\u4E09\u9879\u8BC1\u636E\u540E\u8F6C STABLE\uFF08artifact \xB7 evaluation \xB7 memory_ref\uFF09": "\u041F\u043E\u0441\u043B\u0435 \u0442\u0440\u0451\u0445 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432 \u0437\u0430\u0434\u0430\u0447\u0430 \u0441\u0442\u0430\u043D\u0435\u0442 STABLE (artifact \xB7 evaluation \xB7 memory_ref)",
  "evaluation \u8BC1\u636E": "\u0414\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E evaluation",
  "\u5171 {0} \xB7 {1}/{2}": "\u0412\u0441\u0435\u0433\u043E {0} \xB7 {1}/{2}",
  "\u6837\u672C\u4E0D\u8DB3\uFF08{0} \u6B21\uFF09\uFF0C\u6BD4\u4F8B\u4EC5\u4F9B\u53C2\u8003": "\u041C\u0430\u043B\u043E \u0434\u0430\u043D\u043D\u044B\u0445 ({0} \u0432\u044B\u0437\u043E\u0432\u043E\u0432) \u2014 \u043F\u0440\u043E\u043F\u043E\u0440\u0446\u0438\u0438 \u043E\u0440\u0438\u0435\u043D\u0442\u0438\u0440\u043E\u0432\u043E\u0447\u043D\u044B",
  "agent \u884C\u4E3A\u9065\u6D4B\u4EEA\u8868\u76D8": "\u041F\u0430\u043D\u0435\u043B\u044C \u0442\u0435\u043B\u0435\u043C\u0435\u0442\u0440\u0438\u0438 \u043F\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u0430\u0433\u0435\u043D\u0442\u0430",
  "\u57FA\u4E8E /stats \u771F\u5B9E\u8C03\u7528\u7D2F\u8BA1\uFF08\u5DE5\u4F5C\u533A \xD7 \u5929\u6EDA\u52A8\uFF09\xB7 20s \u81EA\u52A8\u5237\u65B0{0}": "\u041F\u043E \u0440\u0435\u0430\u043B\u044C\u043D\u044B\u043C \u0432\u044B\u0437\u043E\u0432\u0430\u043C \u0438\u0437 /stats (\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E \xD7 \u0434\u0435\u043D\u044C) \xB7 \u0430\u0432\u0442\u043E\u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 20 \u0441{0}",
  " \xB7 \u5168\u90E8\u5DE5\u4F5C\u533A": " \xB7 \u0432\u0441\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430",
  "\u52A0\u8F7D\u4E2D\u2026": "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430\u2026",
  "ESR \u4E3B\u52A8\u6027\uFF08\u76EE\u6807 \u2265 34%\uFF09": "\u0410\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C ESR (\u0446\u0435\u043B\u044C \u2265 34%)",
  "ESR \u4E3B\u52A8\u6027": "\u0410\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C ESR",
  " \xB7 \u5171 {0}": " \xB7 \u0432\u0441\u0435\u0433\u043E {0}",
  "\u5065\u5EB7": "\u041D\u043E\u0440\u043C\u0430",
  "\u504F\u4F4E \u2192 \u4E0B\u4F1A\u8BDD\u6CE8\u5165 escalate \u63D0\u9192": "\u041D\u0438\u0436\u0435 \u043D\u043E\u0440\u043C\u044B \u2192 \u0432 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0439 \u0441\u0435\u0441\u0441\u0438\u0438 \u043F\u043E\u044F\u0432\u0438\u0442\u0441\u044F \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435 escalate",
  "\u53EC\u56DE\u547D\u4E2D\u7387": "\u0414\u043E\u043B\u044F \u043F\u043E\u043F\u0430\u0434\u0430\u043D\u0438\u0439 \u043F\u043E\u0434\u0431\u043E\u0440\u0430",
  "\u6709\u547D\u4E2D\u7684 engram_recall \u5360\u6BD4": "\u0414\u043E\u043B\u044F engram_recall \u0441 \u043F\u043E\u043F\u0430\u0434\u0430\u043D\u0438\u044F\u043C\u0438",
  "detail \u8F6C\u5316": "\u041F\u0435\u0440\u0435\u0445\u043E\u0434 \u0432 detail",
  "\u547D\u4E2D\u53EC\u56DE\u540E 8 \u4E8B\u4EF6\u5185\u8DDF engram_detail": "engram_detail \u0432 \u0442\u0435\u0447\u0435\u043D\u0438\u0435 8 \u0441\u043E\u0431\u044B\u0442\u0438\u0439 \u043F\u043E\u0441\u043B\u0435 \u043F\u043E\u043F\u0430\u0434\u0430\u043D\u0438\u044F \u043F\u043E\u0434\u0431\u043E\u0440\u0430",
  "\u7D2F\u8BA1\u5DE5\u5177\u8C03\u7528": "\u0412\u0441\u0435\u0433\u043E \u0432\u044B\u0437\u043E\u0432\u043E\u0432 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432",
  "esr_* \u8C03\u7528": "\u0412\u044B\u0437\u043E\u0432\u044B esr_*",
  "\u8BB0\u5FC6\u7C7B\u8C03\u7528": "\u0412\u044B\u0437\u043E\u0432\u044B \u043F\u0430\u043C\u044F\u0442\u0438",
  "\u5E73\u5747\u547D\u4E2D/\u67E5\u8BE2": "\u041F\u043E\u043F\u0430\u0434\u0430\u043D\u0438\u0439 \u043D\u0430 \u0437\u0430\u043F\u0440\u043E\u0441",
  "\u5931\u8D25\u6B21\u6570": "\u041E\u0448\u0438\u0431\u043A\u0438",
  "Context Ledger \xB7 \u4E0A\u4E0B\u6587\u51C0\u6536\u76CA": "Context Ledger \xB7 \u0447\u0438\u0441\u0442\u044B\u0439 \u0432\u044B\u0438\u0433\u0440\u044B\u0448 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442\u0430",
  "\u8D26\u672C\u672A\u542F\u7528\uFF08`ledgerEnabled:false`\uFF09\u6216\u5BBF\u4E3B API \u672A\u5C31\u7EEA\u3002": "\u0416\u0443\u0440\u043D\u0430\u043B \u043E\u0442\u043A\u043B\u044E\u0447\u0451\u043D (`ledgerEnabled:false`) \u0438\u043B\u0438 API host \u043D\u0435 \u0433\u043E\u0442\u043E\u0432.",
  "\u8BE5\u5DE5\u4F5C\u533A\u8FD8\u6CA1\u6709\u8D26\u672C\u8BB0\u5F55\u3002": "\u0412 \u044D\u0442\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435 \u0435\u0449\u0451 \u043D\u0435\u0442 \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u0436\u0443\u0440\u043D\u0430\u043B\u0430.",
  "\u51C0 token\uFF08\u8282\u7701 \u2212 \u6CE8\u5165 \u2212 \u91CD\u5199\u7F5A\u91D1\uFF09": "\u0427\u0438\u0441\u0442\u044B\u0435 \u0442\u043E\u043A\u0435\u043D\u044B (\u044D\u043A\u043E\u043D\u043E\u043C\u0438\u044F \u2212 \u0432\u043D\u0435\u0434\u0440\u0435\u043D\u0438\u0435 \u2212 \u0448\u0442\u0440\u0430\u0444 \u0437\u0430 \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0438\u0441\u044C)",
  "\u8BF7\u6C42 {0} \xB7 \u4F1A\u8BDD {1} \xB7 open {2}{3}": "\u0417\u0430\u043F\u0440\u043E\u0441\u044B {0} \xB7 \u0441\u0435\u0441\u0441\u0438\u0438 {1} \xB7 \u043E\u0442\u043A\u0440\u044B\u0442\u043E {2}{3}",
  " \xB7 JIT \u63A8\u9001 {0}": " \xB7 JIT-\u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043E\u043A {0}",
  "\u8282\u7701 \xB7 \u526A\u679D/\u538B\u7F29\uFF08\u5DF2\u5165\u8D26\uFF09": "\u042D\u043A\u043E\u043D\u043E\u043C\u0438\u044F \xB7 \u043E\u0431\u0440\u0435\u0437\u043A\u0430/\u043A\u043E\u043C\u043F\u0430\u043A\u0446\u0438\u044F (\u0443\u0447\u0442\u0435\u043D\u043E)",
  "\u6CE8\u5165\u6210\u672C \xB7 \u7D22\u5F15/\u53EC\u56DE/ESR\uFF08\u6BCF\u8BF7\u6C42\u91CD\u8BA1\uFF09": "\u0421\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C \u0432\u043D\u0435\u0434\u0440\u0435\u043D\u0438\u044F \xB7 \u0438\u043D\u0434\u0435\u043A\u0441/\u043F\u043E\u0434\u0431\u043E\u0440/ESR (\u043F\u0435\u0440\u0435\u0441\u0447\u0451\u0442 \u043A\u0430\u0436\u0434\u044B\u0439 \u0437\u0430\u043F\u0440\u043E\u0441)",
  "\u91CD\u5199\u7F5A\u91D1 \xB7 {0} \u6B21": "\u0428\u0442\u0440\u0430\u0444 \u0437\u0430 \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0438\u0441\u044C \xB7 {0} \u0440\u0430\u0437",
  "\u8282\u7701\u4ECD\u4E3A 0\uFF1A\u672C\u5DE5\u4F5C\u533A\u8FD8\u6CA1\u6709\u526A\u679D/\u538B\u7F29\u8282\u7701\u5165\u8D26\u2014\u2014L1 \u8FB9\u754C\u526A\u679D\u9700\u8981 host \u5E73\u9762\u7684 toolResultPruner\uFF08DSH \u2265 0.2.0 \u7531 bundle patch \u91CD\u65B0\u542F\u7528\u8BE5\u884C\uFF09\uFF0C\u538B\u7F29\u8282\u7701\u7531 Context GC \u5F15\u64CE\u5728 checkpoint \u65F6\u4E0A\u62A5\uFF1B\u51C0\u503C\u4E3A\u8D1F = \u6CE8\u5165\u6210\u672C + \u91CD\u5199\u7F5A\u91D1\u7684\u5408\u8BA1\u3002": "\u042D\u043A\u043E\u043D\u043E\u043C\u0438\u044F \u043F\u043E\u043A\u0430 0: \u0432 \u044D\u0442\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435 \u0435\u0449\u0451 \u043D\u0435\u0442 \u0443\u0447\u0442\u0451\u043D\u043D\u043E\u0439 \u044D\u043A\u043E\u043D\u043E\u043C\u0438\u0438 \u043E\u0442 \u043E\u0431\u0440\u0435\u0437\u043A\u0438/\u043A\u043E\u043C\u043F\u0430\u043A\u0446\u0438\u0438 \u2014 L1-\u043E\u0431\u0440\u0435\u0437\u043A\u0435 \u043D\u0430 \u0433\u0440\u0430\u043D\u0438\u0446\u0430\u0445 \u043D\u0443\u0436\u0435\u043D toolResultPruner \u043D\u0430 \u043F\u043B\u043E\u0441\u043A\u043E\u0441\u0442\u0438 host (\u0432 DSH \u2265 0.2.0 \u044D\u0442\u0430 \u0441\u0442\u0440\u043E\u043A\u0430 \u0441\u043D\u043E\u0432\u0430 \u0432\u043A\u043B\u044E\u0447\u0430\u0435\u0442\u0441\u044F bundle-\u043F\u0430\u0442\u0447\u0435\u043C), \u0430 \u044D\u043A\u043E\u043D\u043E\u043C\u0438\u044E \u043A\u043E\u043C\u043F\u0430\u043A\u0446\u0438\u0438 \u0441\u043E\u043E\u0431\u0449\u0430\u0435\u0442 \u0434\u0432\u0438\u0436\u043E\u043A Context GC \u043F\u0440\u0438 checkpoint; \u043E\u0442\u0440\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0431\u0430\u043B\u0430\u043D\u0441 = \u0441\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C \u0432\u043D\u0435\u0434\u0440\u0435\u043D\u0438\u044F + \u0448\u0442\u0440\u0430\u0444 \u0437\u0430 \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0438\u0441\u044C.",
  "\u53E3\u5F84\uFF1Achars/{0} \u4F30\u7B97 \xB7 \u7F13\u5B58\u6298\u4EF7 {1}% \uFF08\u91CD\u5199\u6309 {2}% \u8BA1\uFF09\xB7 \u672A\u8BA1\u6A21\u578B\u8D28\u91CF\u5DEE": "\u041C\u0435\u0442\u043E\u0434\u0438\u043A\u0430: \u043E\u0446\u0435\u043D\u043A\u0430 \u043F\u043E chars/{0} \xB7 \u0441\u043A\u0438\u0434\u043A\u0430 \u043A\u044D\u0448\u0430 {1}% (\u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0438\u0441\u044C \u043F\u043E {2}%) \xB7 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u043E \u043C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u0435\u0442\u0441\u044F",
  "{0} \xB7 net {1} tok \xB7 \u8BF7\u6C42 {2}": "{0} \xB7 \u0447\u0438\u0441\u0442\u044B\u0435 {1} \u0442\u043E\u043A. \xB7 \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432 {2}",
  "\u7EFF = \u5F53\u65E5\u51C0\u7701 \xB7 \u7EA2 = \u5F53\u65E5\u51C0\u4E8F\uFF08\u6309\u5929\u6EDA\u52A8\uFF0C\u6700\u8FD1 14 \u5929\uFF09": "\u0417\u0435\u043B\u0451\u043D\u044B\u0439 = \u0447\u0438\u0441\u0442\u044B\u0439 \u0432\u044B\u0438\u0433\u0440\u044B\u0448 \u0437\u0430 \u0434\u0435\u043D\u044C \xB7 \u043A\u0440\u0430\u0441\u043D\u044B\u0439 = \u0447\u0438\u0441\u0442\u044B\u0439 \u0443\u0431\u044B\u0442\u043E\u043A (\u043F\u043E \u0434\u043D\u044F\u043C, \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 14 \u0434\u043D\u0435\u0439)",
  "\u8FD1 14 \u5929\u6BCF\u65E5\u6D3B\u52A8 \xB7 mem vs esr": "\u0410\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C \u0437\u0430 14 \u0434\u043D\u0435\u0439 \xB7 mem vs esr",
  "\u8FD8\u6CA1\u6709\u6309\u5929\u6570\u636E\uFF08\u5DE5\u5177\u8C03\u7528\u4F1A\u5B9E\u65F6\u7D2F\u8BA1\uFF09\u3002": "\u0414\u0430\u043D\u043D\u044B\u0445 \u043F\u043E \u0434\u043D\u044F\u043C \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 (\u0432\u044B\u0437\u043E\u0432\u044B \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432 \u043D\u0430\u043A\u0430\u043F\u043B\u0438\u0432\u0430\u044E\u0442\u0441\u044F \u0432 \u0440\u0435\u0430\u043B\u044C\u043D\u043E\u043C \u0432\u0440\u0435\u043C\u0435\u043D\u0438).",
  " \u8BB0\u5FC6\u7C7B (engram_*/loom_*)": " \u043F\u0430\u043C\u044F\u0442\u044C (engram_*/loom_*)",
  "\u5DE5\u5177\u8C03\u7528\u5206\u5E03\uFF08Top 8\uFF09": "\u0420\u0430\u0441\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u0435 \u0432\u044B\u0437\u043E\u0432\u043E\u0432 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432 (Top 8)",
  "\u8FD8\u6CA1\u6709\u5DE5\u5177\u8C03\u7528\u8BB0\u5F55\u3002": "\u0417\u0430\u043F\u0438\u0441\u0435\u0439 \u043E \u0432\u044B\u0437\u043E\u0432\u0430\u0445 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442.",
  "\u8BC1\u636E\u5B8C\u5907\u5EA6 {0}%": "\u0413\u043E\u0442\u043E\u0432\u043D\u043E\u0441\u0442\u044C \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432 {0}%",
  "\u8BC1\u636E\u95ED\u73AF\uFF1Aartifact{0} \xB7 evaluation{1} \xB7 memory_ref{2} ({3}/3)": "\u0412\u043E\u0440\u043E\u0442\u0430 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432: artifact{0} \xB7 evaluation{1} \xB7 memory_ref{2} ({3}/3)",
  "# ESR \u4EFB\u52A1\u5BFC\u51FA \xB7 {0}\n\n| \u72B6\u6001 | \u4EFB\u52A1 | \u5DE5\u4F5C\u533A | \u8BC1\u636E\u7F3A\u53E3 | \u8BC1\u636E | \u521B\u5EFA |\n|---|---|---|---|---|---|\n{1}": "# \u042D\u043A\u0441\u043F\u043E\u0440\u0442 \u0437\u0430\u0434\u0430\u0447 ESR \xB7 {0}\n\n| \u0421\u0442\u0430\u0442\u0443\u0441 | \u0417\u0430\u0434\u0430\u0447\u0430 | \u041F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E | \u041F\u0440\u043E\u0431\u0435\u043B\u044B \u0432 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430\u0445 | \u0414\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430 | \u0421\u043E\u0437\u0434\u0430\u043D\u043E |\n|---|---|---|---|---|---|\n{1}",
  "(\u65E0\u4EFB\u52A1)": "(\u043D\u0435\u0442 \u0437\u0430\u0434\u0430\u0447)"
};

// client/src/entry.tsx
var NS = "dsh-engram";
var zh = {
  nav: "Engram \u8BB0\u5FC6",
  refresh: "\u5237\u65B0",
  error: "\u8BFB\u53D6\u5931\u8D25"
};
var en = {
  nav: "Engram Memory",
  refresh: "Refresh",
  error: "Load failed"
};
var inject = ["slots", "locale", "sessions", "workspaces"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ru }), "dsh-engram: dictionaries");
  const api = new EngramApi();
  const t = ctx.locale.bind(NS);
  installTranslator(t, ctx.locale.getLocale?.().active);
  const scope = new EngramScopeImpl(api, "dsh-engram");
  const sectionInjected = () => ({ api, t, scope });
  try {
    ctx.slots.inject(
      "conversation.input.dock",
      () => ctx.slots.register(
        {
          name: "conversation.input.dock",
          id: "todo",
          order: 0,
          priority: -1,
          locale: NS,
          inject: () => ({ api })
        },
        EngramTaskDock
      )
    );
  } catch (error) {
    console.warn("[dsh-engram] conversation.input.dock registration failed:", error);
  }
  try {
    ctx.slots.inject(
      "settings.section",
      () => ctx.slots.register(
        {
          name: "settings.section",
          id: "engram",
          order: 16,
          label: () => t("nav"),
          locale: NS,
          inject: sectionInjected
        },
        EngramSection
      )
    );
  } catch (error) {
    console.warn("[dsh-engram] settings.section registration failed:", error);
  }
  const cardInjected = () => ({ scope });
  try {
    ctx.slots.inject(
      "settings.plugin.item",
      () => ctx.slots.register(
        {
          name: "settings.plugin.item",
          id: "dsh-engram",
          key: "dsh-engram",
          locale: NS,
          inject: cardInjected
        },
        EngramConfigCard
      )
    );
  } catch (error) {
    console.warn("[dsh-engram] settings.plugin.item registration failed:", error);
  }
  try {
    ctx.effect(
      () => mountEngramBoard(api, (onChange) => ctx.locale.subscribe?.(onChange) ?? (() => {
      })),
      "dsh-engram: ESR task board mount"
    );
  } catch (error) {
    console.warn("[dsh-engram] ESR task board mount setup failed:", error);
  }
}

		return module.exports;
	}
});
