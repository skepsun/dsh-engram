/**
 * dsh-engram web API tests — exercise `makeEngramRoutes` handlers (overview /
 * memories filter + search / tasks / links / config / archive / delete)
 * against the in-memory domain with loopback-fenced fake requests.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";

import { openEngramDomain } from "../lib/store.js";
import { makeEngramRoutes, API_PREFIX } from "../lib/api.js";

const CONFIG = {
  autoCapture: true,
  sessionSearch: true,
  autoCapturePerSession: 40,
  autoCaptureGlobalCap: 500,
  indexMaxLines: 12,
  indexMaxChars: 700,
  minIndexSignal: 0.4,
  promoteHits: 3,
  expireDays: 180,
  maxMemoriesPerWorkspace: 2000,
  maxMemoryChars: 1600,
  maxTasksPerWorkspace: 40,
  engramIndexOrder: 40,
  esrOrder: 41,
  // Pure-logic tests use fake workspace keys ("/w"); the on-disk evidence gate
  // gets its own dedicated test with a real tempdir (verifyArtifact: true).
  verifyArtifact: false,
};

function fakeFacility() {
  const tables = new Map();
  return {
    open(spec) {
      for (const name of Object.keys(spec.tables)) tables.set(name, new Map());
      return Promise.resolve({
        table(name) {
          const map = tables.get(name);
          return {
            get: (k) => map.get(k),
            put: (k, v) => Promise.resolve(map.set(k, v)),
            delete: (k) => Promise.resolve(map.delete(k)),
            entries: () => map.entries(),
          };
        },
        close: () => Promise.resolve(),
      });
    },
  };
}

/** Build a minimal loopback IncomingMessage stand-in. */
function req({ method = "GET", url = "/", remoteAddress = "127.0.0.1", host = "127.0.0.1:3080", origin, body } = {}) {
  const stream = new Readable();
  stream._read = () => {};
  stream.method = method;
  stream.url = url;
  stream.socket = { remoteAddress };
  stream.headers = { host };
  if (origin !== undefined) stream.headers.origin = origin;
  if (body !== undefined) stream.push(JSON.stringify(body));
  stream.push(null);
  return stream;
}

/** In-memory response capture. */
function res() {
  const out = { status: null, body: null };
  return {
    _out: out,
    writeHead(status, headers) {
      out.status = status;
      out.headers = headers;
    },
    end(payload) {
      out.body = payload;
    },
  };
}

const json = (r) => JSON.parse(r._out.body);

/** One-shot: route = first route whose path + method match (method default GET).
    A union route advertises several methods (method is an array) and picks the
    right inner handler itself — that same single route resolves every method. */
function route(routes, path, method = "GET") {
  return routes.find(
    (r) => r.path === path
      && (r.method === void 0 || r.method === method || (Array.isArray(r.method) && r.method.includes(method))),
  );
}

test("api: overview reports per-workspace counts, indexes and captures", async () => {
  const domain = await openEngramDomain(fakeFacility());
  await domain.storeMemory({ workspace: "/ws/a", kind: "decision", text: "use JSON storage", tags: ["arch"], sessionId: "s1" }, CONFIG);
  await domain.storeMemory({ workspace: "/ws/a", kind: "fact", text: "vitest chosen", tags: ["test"], sessionId: "s1" }, CONFIG);
  await domain.storeMemory({ workspace: "/ws/b", kind: "error", text: "flaky e2e", tags: [], sessionId: "s2" }, CONFIG);
  await domain.putTask({
    id: "tsk_x", workspace: "/ws/a", name: "upgrade", state: "active",
    artifact: null, evaluation: null, memoryRefs: [], sessionId: "s1", createdAt: 1, updatedAt: 1,
  });
  const service = {
    config: CONFIG,
    captureStats: { total: 7, git: 5, file: 1, error: 1 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
    renderIndexBlock: () => "[ENGRAM] workspace: a",
  };
  const routes = makeEngramRoutes(service);
  const r = res();
  await route(routes, `${API_PREFIX}/overview`).handler(req({ url: `${API_PREFIX}/overview` }), r);
  assert.equal(r._out.status, 200);
  const body = json(r);
  assert.equal(body.totals.memories, 3);
  assert.equal(body.totals.tasks, 1);
  assert.equal(body.workspaces["/ws/a"].memories, 2);
  assert.equal(body.kinds["decision"], 1);
  assert.equal(body.kinds["error"], 1);
  assert.equal(body.captures.git, 5);
  assert.equal(body.config.expireDays, 180);
  assert.equal(body.indexes["/ws/a"].chars, "[ENGRAM] workspace: a".length);
  await domain.close();
});

test("api: memories filter by workspace + kind and search by q", async () => {
  const domain = await openEngramDomain(fakeFacility());
  await domain.storeMemory({ workspace: "/w", kind: "decision", text: "sqlite-vec wins", tags: ["arch"], sessionId: "s" }, CONFIG);
  await domain.storeMemory({ workspace: "/w", kind: "fact", text: "node 22", tags: [], sessionId: "s" }, CONFIG);
  const service = { config: CONFIG, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);

  const allRes = res();
  await route(routes, `${API_PREFIX}/memories`).handler(req({ url: `${API_PREFIX}/memories` }), allRes);
  assert.equal(json(allRes).items.length, 2);

  const kindRes = res();
  await route(routes, `${API_PREFIX}/memories`).handler(req({ url: `${API_PREFIX}/memories?kind=decision` }), kindRes);
  assert.deepEqual(json(kindRes).items.map((m) => m.text), ["sqlite-vec wins"]);

  const qRes = res();
  await route(routes, `${API_PREFIX}/memories`).handler(req({ url: `${API_PREFIX}/memories?q=node` }), qRes);
  assert.deepEqual(json(qRes).items.map((m) => m.text), ["node 22"]);
  await domain.close();
});

test("api: tasks and links are workspace-scoped, archive + delete mutate", async () => {
  const domain = await openEngramDomain(fakeFacility());
  await domain.storeMemory({ workspace: "/w", kind: "fact", text: "m1", tags: [], sessionId: "s" }, CONFIG);
  await domain.storeMemory({ workspace: "/w", kind: "fact", text: "m2", tags: [], sessionId: "s" }, CONFIG);
  await domain.putTask({
    id: "tsk_1", workspace: "/w", name: "t1", state: "active", artifact: null, evaluation: null,
    memoryRefs: [], sessionId: "s", createdAt: 1, updatedAt: 1,
  });
  await domain.putTask({
    id: "tsk_2", workspace: "/w", name: "t2", state: "stable", artifact: "a", evaluation: "e",
    memoryRefs: ["r"], sessionId: "s", createdAt: 2, updatedAt: 2,
  });
  await domain.addLink({ id: "l1", workspace: "/w", source: "a", relation: "depends_on", target: "b", sessionId: "s", createdAt: 1 });
  const service = { config: CONFIG, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);

  const t = res();
  await route(routes, `${API_PREFIX}/tasks`).handler(req({ url: `${API_PREFIX}/tasks?workspace=${encodeURIComponent("/w")}&includeStable=1` }), t);
  assert.equal(json(t).items.length, 2);

  const l = res();
  await route(routes, `${API_PREFIX}/links`).handler(req({ url: `${API_PREFIX}/links?workspace=${encodeURIComponent("/w")}` }), l);
  assert.deepEqual(json(l).items.map((x) => x.relation), ["depends_on"]);

  // archive one memory
  const [m1] = domain.searchMemories({ workspace: "/w", q: "m1" });
  const ar = res();
  await route(routes, `${API_PREFIX}/memories/archive`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/memories/archive`, body: { id: m1.id, workspace: "/w" } }),
    ar,
  );
  assert.equal(ar._out.status, 200);
  assert.equal(domain.listMemories("/w").length, 1);

  // delete the other
  const [m2] = domain.searchMemories({ workspace: "/w", q: "m2" });
  const del = res();
  await route(routes, `${API_PREFIX}/memories/delete`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/memories/delete`, body: { id: m2.id, workspace: "/w" } }),
    del,
  );
  assert.equal(del._out.status, 200);
  assert.equal(domain.listMemories("/w").length, 0);
  await domain.close();
});

test("api: /tasks is ONE exact route serving GET(list)+POST(create) — host exact-table is path-keyed and drops a second route silently", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const service = { config: CONFIG, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);

  // Exactly one exact route owns the path; it must admit both methods.
  const owners = routes.filter((r) => r.path === `${API_PREFIX}/tasks`);
  assert.equal(owners.length, 1);
  assert.deepEqual(owners[0].method, ["GET", "POST"]);

  // POST creates a task...
  const created = res();
  await owners[0].handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks`, body: { workspace: "/w", name: "promote me", description: "沉淀到ESR" } }),
    created,
  );
  assert.equal(created._out.status, 200);
  const task = json(created).task;
  assert.equal(task.workspace, "/w");
  assert.equal(task.name, "promote me");
  assert.equal(task.state, "active");

  // ...and GET returns it for the same workspace (the round-trip the GUI needs).
  const listed = res();
  await owners[0].handler(
    req({ url: `${API_PREFIX}/tasks?workspace=${encodeURIComponent("/w")}&includeStable=1` }),
    listed,
  );
  assert.equal(listed._out.status, 200);
  assert.equal(json(listed).items.length, 1);
  assert.equal(json(listed).items[0].name, "promote me");

  // Unsupported methods on the shared path stay a clean 405.
  const put = res();
  await owners[0].handler(req({ method: "PUT", url: `${API_PREFIX}/tasks` }), put);
  assert.equal(put._out.status, 405);
  await domain.close();
});

test("api: non-loopback requests are refused with 403", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const service = { config: CONFIG, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);
  const r = res();
  await route(routes, `${API_PREFIX}/config`).handler(
    req({ url: `${API_PREFIX}/config`, remoteAddress: "192.168.1.9", host: "10.0.0.2:3080" }),
    r,
  );
  assert.equal(json(r).error, "loopback-only");
  await domain.close();
});

test("api: config endpoint returns the live config", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const live = { ...CONFIG, expireDays: 90 };
  const service = { config: live, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);
  const r = res();
  await route(routes, `${API_PREFIX}/config`).handler(req({ url: `${API_PREFIX}/config` }), r);
  assert.equal(r._out.status, 200);
  assert.equal(json(r).expireDays, 90);
  await domain.close();
});
test("api: GUI task create + close routes (evidence gates)", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const service = { config: CONFIG, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);

  // create without name → 400
  const bad = res();
  await route(routes, `${API_PREFIX}/tasks`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks`, body: { workspace: "/w" } }),
    bad,
  );
  assert.equal(bad._out.status, 400);

  // create → 200, lands in the store
  const ok = res();
  await route(routes, `${API_PREFIX}/tasks`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks`, body: { workspace: "/w", name: "gui task", description: "d" } }),
    ok,
  );
  assert.equal(ok._out.status, 200);
  const created = json(ok).task;
  assert.ok(created.id.startsWith("tsk_"));
  assert.equal(created.state, "active");
  const listed = res();
  await route(routes, `${API_PREFIX}/tasks`).handler(req({ url: `${API_PREFIX}/tasks?workspace=${encodeURIComponent("/w")}&includeStable=1` }), listed);
  assert.equal(json(listed).items.length, 1);

  // close without evidence → stays active, reports gaps
  const g = res();
  await route(routes, `${API_PREFIX}/tasks/close`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks/close`, body: { workspace: "/w", id: created.id } }),
    g,
  );
  assert.equal(g._out.status, 200);
  const gbody = json(g);
  assert.equal(gbody.state, "active");
  assert.deepEqual(gbody.gaps, ["artifact", "evaluation", "memory_ref"]);

  // close with full evidence → stable
  const s = res();
  await route(routes, `${API_PREFIX}/tasks/close`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks/close`, body: { workspace: "/w", id: created.id, artifact: "/tmp/a", evaluation: "tests pass", memory_refs: ["m1"] } }),
    s,
  );
  assert.equal(s._out.status, 200);
  const sbody = json(s);
  assert.equal(sbody.state, "stable");
  assert.equal(domain.getTask("/w", created.id).state, "stable");

  // unknown task → 404
  const nf = res();
  await route(routes, `${API_PREFIX}/tasks/close`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks/close`, body: { workspace: "/w", id: "tsk_nope" } }),
    nf,
  );
  assert.equal(nf._out.status, 404);
  await domain.close();
});

test("api: POST /tasks/drop dismisses drafts without evidence and guards active tasks", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const service = { config: CONFIG, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);

  await domain.putTask({ id: "tsk_draft", workspace: "/w", name: "auto draft", description: "", state: "draft", artifact: null, evaluation: null, memoryRefs: [], sessionId: "s", createdAt: 1, updatedAt: 1, stateChangedAt: 0, archivedAt: null, deps: [], assignee: null, claimedAt: null });
  await domain.putTask({ id: "tsk_act", workspace: "/w", name: "real active", description: "", state: "active", artifact: null, evaluation: null, memoryRefs: [], sessionId: "s", createdAt: 1, updatedAt: 1, stateChangedAt: 0, archivedAt: null, deps: [], assignee: null, claimedAt: null });

  // draft drops cleanly
  const d = res();
  await route(routes, `${API_PREFIX}/tasks/drop`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks/drop`, body: { workspace: "/w", id: "tsk_draft" } }),
    d,
  );
  assert.equal(d._out.status, 200);
  assert.equal(json(d).archived, true);
  assert.equal(domain.listTasks("/w", { includeStable: true }).some((t) => t.id === "tsk_draft"), false);

  // active refuses without force
  const ref = res();
  await route(routes, `${API_PREFIX}/tasks/drop`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks/drop`, body: { workspace: "/w", id: "tsk_act" } }),
    ref,
  );
  assert.equal(ref._out.status, 409);

  // active with force:true archives
  const forced = res();
  await route(routes, `${API_PREFIX}/tasks/drop`, "POST").handler(
    req({ method: "POST", url: `${API_PREFIX}/tasks/drop`, body: { workspace: "/w", id: "tsk_act", force: true } }),
    forced,
  );
  assert.equal(forced._out.status, 200);
  assert.equal(json(forced).archived, true);
  await domain.close();
});

test("api: evidence gate verifies artifact exists on disk (verifyArtifact)", async () => {
  const os = await import("node:os");
  const fsp = await import("node:fs/promises");
  const path = await import("node:path");
  const ws = await fsp.mkdtemp(path.join(os.tmpdir(), "dsh-engram-gate-"));
  await fsp.mkdir(path.join(ws, "out"), { recursive: true });
  await fsp.writeFile(path.join(ws, "out", "report.md"), "# done\n");

  const cfg = { ...CONFIG, verifyArtifact: true };
  const domain = await openEngramDomain(fakeFacility());
  const service = { config: cfg, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);

  const create = async (name) => {
    const r = res();
    await route(routes, `${API_PREFIX}/tasks`, "POST").handler(
      req({ method: "POST", url: `${API_PREFIX}/tasks`, body: { workspace: ws, name, description: "" } }),
      r,
    );
    return json(r).task.id;
  };
  const close = async (id, body) => {
    const r = res();
    await route(routes, `${API_PREFIX}/tasks/close`, "POST").handler(
      req({ method: "POST", url: `${API_PREFIX}/tasks/close`, body: { workspace: ws, id, ...body } }),
      r,
    );
    return json(r);
  };

  // relative artifact that exists on disk → stable
  const t1 = await create("exists");
  const c1 = await close(t1, { artifact: "out/report.md", evaluation: "reviewed", memory_refs: ["m1"] });
  assert.equal(c1.state, "stable");

  // missing artifact → stays active with an explicit reason
  const t2 = await create("missing");
  const c2 = await close(t2, { artifact: "out/gone.md", evaluation: "reviewed", memory_refs: ["m1"] });
  assert.equal(c2.state, "active");
  assert.ok(c2.gaps.includes("artifact"));
  assert.match(c2.artifactReason, /not found on disk/);

  // http(s) artifact → stable (URLs are exempt)
  const t3 = await create("url");
  const c3 = await close(t3, { artifact: "https://example.com/release/2.0.0", evaluation: "reviewed", memory_refs: ["m1"] });
  assert.equal(c3.state, "stable");

  // absolute path that exists → stable
  const t4 = await create("abs");
  const c4 = await close(t4, { artifact: path.join(ws, "out", "report.md"), evaluation: "reviewed", memory_refs: ["m1"] });
  assert.equal(c4.state, "stable");

  // gates still required with verify on
  const t5 = await create("gated");
  const c5 = await close(t5, { artifact: "out/report.md", evaluation: "" });
  assert.equal(c5.state, "active");
  assert.ok(c5.gaps.includes("evaluation"));
  assert.ok(c5.gaps.includes("memory_ref"));

  await domain.close();
  await fsp.rm(ws, { recursive: true, force: true });
});

test("api: nodes route lists entities; overview counts them", async () => {
  const domain = await openEngramDomain(fakeFacility());
  await domain.putEntity({ id: "ent_a", workspace: "/w", name: "A", kind: "pkg", description: "", sessionId: "s", createdAt: 1, updatedAt: 1 });
  const service = { config: CONFIG, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);
  const n = res();
  await route(routes, `${API_PREFIX}/nodes`).handler(req({ url: `${API_PREFIX}/nodes?workspace=${encodeURIComponent("/w")}` }), n);
  assert.equal(n._out.status, 200);
  assert.equal(json(n).items.length, 1);
  assert.equal(json(n).items[0].id, "ent_a");
  const missing = res();
  await route(routes, `${API_PREFIX}/nodes`).handler(req({ url: `${API_PREFIX}/nodes` }), missing);
  assert.equal(missing._out.status, 400);
  const ov = res();
  await route(routes, `${API_PREFIX}/overview`).handler(req({ url: `${API_PREFIX}/overview` }), ov);
  assert.equal(json(ov).totals.nodes, 1);
  await domain.close();
});

test("api: preview route returns exact [ENGRAM]+[ESR] blocks + cost meta", async () => {
  const domain = await openEngramDomain(fakeFacility());
  await domain.storeMemory({ workspace: "/w", kind: "decision", text: "use JSON storage", tags: [], sessionId: "s" }, CONFIG);
  await domain.putTask({
    id: "tsk_1", workspace: "/w", name: "ship", state: "active", artifact: null, evaluation: null,
    memoryRefs: [], sessionId: "s", createdAt: 1, updatedAt: 1,
  });
  const service = {
    config: CONFIG,
    captureStats: { total: 0, git: 0, file: 0, error: 0 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
    renderIndexBlock: (ws) => `[ENGRAM] workspace: ${ws}\n[D] 2026 ship #abc`,
    renderEsrBlock: (ws) => `[ESR] tasks: 1 active / 0 stable\n- tsk_1: ship — ACTIVE · gap: artifact, evaluation, memory_ref`,
  };
  const routes = makeEngramRoutes(service);

  const missing = res();
  await route(routes, `${API_PREFIX}/preview`).handler(req({ url: `${API_PREFIX}/preview` }), missing);
  assert.equal(missing._out.status, 400);

  const ok = res();
  await route(routes, `${API_PREFIX}/preview`).handler(req({ url: `${API_PREFIX}/preview?workspace=${encodeURIComponent("/w")}` }), ok);
  assert.equal(ok._out.status, 200);
  const body = json(ok);
  assert.equal(body.workspace, "/w");
  assert.ok(body.engram.startsWith("[ENGRAM]"));
  assert.ok(body.esr.startsWith("[ESR]"));
  assert.equal(body.meta.engram.lines, 2);
  assert.equal(body.meta.engram.chars, "[ENGRAM] workspace: /w\n[D] 2026 ship #abc".length);
  assert.equal(body.meta.engram.tokens, Math.ceil(body.meta.engram.chars / 4));
  assert.equal(body.meta.esr.lines, 2);
  assert.deepEqual(body.meta.counts, { memories: 1, tasks: 1, links: 0, nodes: 0 });
  await domain.close();
});



// ── model / observations regression (ws param misuse → URLSearchParams object) ──

test("api: /model serves a global model for an EMPTY workspace (ws normalize)", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const service = {
    config: CONFIG,
    captureStats: { total: 0, git: 0, file: 0, error: 0 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
  };
  const routes = makeEngramRoutes(service);
  const route = routes.find((r) => r.path === `${API_PREFIX}/model`);
  assert.ok(route, "/model route");
  // workspace param present but EMPTY — the old readQuery(req, "workspace")
  // misuse returned a URLSearchParams object for ws and wrote ws:{} rows.
  const r = res();
  await route.handler(req({ url: `${API_PREFIX}/model?workspace=` }), r);
  assert.equal(r._out.status, 200);
  const body = JSON.parse(r._out.body);
  assert.ok(body.model, "global model served");
  assert.equal(typeof body.model.ws, "string", "ws stored as a string, never an object");
  assert.equal(body.model.ws, "", "empty ws = the global model row");
});

test("api: /observations with no workspace returns [] (not a URLSearchParams)", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const service = {
    config: CONFIG,
    captureStats: { total: 0, git: 0, file: 0, error: 0 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
  };
  const routes = makeEngramRoutes(service);
  const route = routes.find((r) => r.path === `${API_PREFIX}/observations`);
  assert.ok(route, "/observations route");
  const r = res();
  await route.handler(req({ url: `${API_PREFIX}/observations` }), r);
  assert.equal(r._out.status, 200);
  const body = JSON.parse(r._out.body);
  assert.deepEqual(body.items, [], "empty items; ws must be a string not a searchParams object");
});

test("store: putModel normalizes a non-string ws to the global key instead of corrupting", async () => {
  const domain = await openEngramDomain(fakeFacility());
  // Simulate the historical misuse at the domain boundary.
  const bad = { content: "x", generated_at: 1, dirty: false, sources_hash: "" };
  const rec = await domain.putModel({ toString: () => "[object Object]" }, bad);
  assert.equal(rec.ws, "", "normalized to global workspace");
  assert.equal(domain.getModel("").ws, "", "row reachable under '' key, schema-clean");
  const listed = domain.getModel(undefined);
  assert.equal(listed, domain.getModel(""), "undefined ws reads the global row too");
  await domain.close();
});

test("api: /triggerstats streams recorder conversion stats per workspace", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const { makeTriggerRecorder } = await import("../lib/trigger.js");
  const { workspaceKey } = await import("../lib/util.js");
  const wsA = workspaceKey("/ws/a");
  // Injectable clock: hint order and the conversion window are fully
  // deterministic (the wall clock flaked this test — strict > only resolves
  // one way when timestamps are controlled).
  let clock = 1_000_000;
  const recorder = makeTriggerRecorder({ now: () => clock });
  recorder.emitHint("stale", wsA, "s1");
  clock += 1; // stale now sits strictly older
  recorder.emitHint("promote", wsA, "s1"); // most recent pending hint
  clock += 1;
  recorder.handle(
    { name: "esr_task", agent: { session: { id: "s2", header: { cwd: wsA } } }, arguments: {} },
    {},
  );
  const service = {
    config: CONFIG,
    captureStats: { total: 0, git: 0, file: 0, error: 0 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
    recorder,
  };
  const routes = makeEngramRoutes(service);

  const allRes = res();
  await route(routes, `${API_PREFIX}/triggerstats`).handler(req({ url: `${API_PREFIX}/triggerstats` }), allRes);
  assert.equal(allRes._out.status, 200);
  const all = json(allRes).stats;
  assert.equal(all.byKind.promote.shown, 1);
  assert.equal(all.byKind.promote.converted, 1, "esr_task in window converts promote");
  assert.equal(all.byKind.stale.shown, 1);
  assert.equal(all.byKind.stale.converted, 0);

  const wsRes = res();
  await route(routes, `${API_PREFIX}/triggerstats`).handler(req({ url: `${API_PREFIX}/triggerstats?workspace=%2Fws%2Fb` }), wsRes);
  const wsB = json(wsRes).stats;
  assert.equal(wsB.total.shown, 0, "other workspace sees nothing");

  await domain.close();
});

test("api: /triggerstats without a recorder returns null stats (host not upgraded)", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const service = { config: CONFIG, captureStats: { total: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);
  const r = res();
  await route(routes, `${API_PREFIX}/triggerstats`).handler(req({ url: `${API_PREFIX}/triggerstats` }), r);
  assert.equal(r._out.status, 200);
  assert.equal(json(r).stats, null);
  await domain.close();
});

test("api: /settings reads and mutates the dsh-engram namespace through the service.settings seam", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const calls = [];
  // Mirror the REAL dsh-settings ≥0.1.7 provider shape: `describe()` returns
  // a BARE array of per-entry descriptors keyed by PROFILE ENTRY ID (here
  // `engram` for our plugin row), and the seam carries the ACTIVE ns. The
  // route normalizes onto the HTTP contract and re-labels the view onto the
  // stable wire ns `dsh-engram` the client card filters on.
  const fakeSettings = {
    ns: "engram",
    describe: () => [
      {
        ns: "llm-deepseek",
        value: { maxTokens: 256000 },
        revision: 0,
        applies: "live",
      },
      {
        ns: "engram",
        value: { autoCapture: true, recallScope: "workspace" },
        base: { autoCapture: true, recallScope: "workspace" },
        user: undefined,
        revision: 3,
        applies: "live",
        secrets: [],
      },
    ],
    mutate: async (ns, ops, expectedRevision) => {
      calls.push({ ns, ops, expectedRevision });
    },
    update: async (ns, patch, expectedRevision) => {
      calls.push({ ns, patch, expectedRevision });
    },
  };
  const service = {
    config: CONFIG,
    captureStats: { total: 0 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
    settings: fakeSettings,
  };
  const routes = makeEngramRoutes(service);

  // GET returns only the engram entry view, relabelled to the wire ns.
  const r = res();
  await route(routes, `${API_PREFIX}/settings`).handler(req({ url: `${API_PREFIX}/settings` }), r);
  assert.equal(r._out.status, 200);
  const body = json(r);
  assert.equal(body.namespaces.length, 1);
  assert.equal(body.namespaces[0].ns, "dsh-engram");
  assert.equal(body.namespaces[0].value.autoCapture, true);
  assert.equal(body.namespaces[0].revision, 3);

  // PUT with path ops routes to service.settings.mutate against the ACTIVE ns
  // (the exact shape the config card used through the RPC transport).
  const w = res();
  await route(routes, `${API_PREFIX}/settings`, "PUT").handler(
    req({ method: "PUT", url: `${API_PREFIX}/settings`, body: { ops: [{ op: "set", path: ["autoCapture"], value: false }], expectedRevision: 3 } }),
    w,
  );
  assert.equal(w._out.status, 200);
  assert.deepEqual(calls[0], {
    ns: "engram",
    ops: [{ op: "set", path: ["autoCapture"], value: false }],
    expectedRevision: 3,
  });

  // PUT with a plain patch routes to service.settings.update.
  const w2 = res();
  await route(routes, `${API_PREFIX}/settings`, "PUT").handler(
    req({ method: "PUT", url: `${API_PREFIX}/settings`, body: { patch: { recallScope: "global" } } }),
    w2,
  );
  assert.equal(w2._out.status, 200);
  assert.equal(calls[1].ns, "engram");
  assert.deepEqual(calls[1].patch, { recallScope: "global" });

  // PUT with neither ops nor patch is rejected.
  const w3 = res();
  await route(routes, `${API_PREFIX}/settings`, "PUT").handler(
    req({ method: "PUT", url: `${API_PREFIX}/settings`, body: { expectedRevision: 1 } }),
    w3,
  );
  assert.equal(w3._out.status, 400);

  await domain.close();
});

test("api: /settings surfaces SETTINGS_CONFLICT as 409 and degrades to 503 without a settings seam", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const conflict = new Error("settings moved since read");
  conflict.code = "SETTINGS_CONFLICT";
  conflict.expected = 3;
  conflict.actual = 4;
  const fakeSettings = {
    describe: () => ({ namespaces: [] }),
    mutate: async () => {
      throw conflict;
    },
    update: async () => {
      throw new Error("unreachable");
    },
  };
  const withSeam = {
    config: CONFIG,
    captureStats: { total: 0 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
    settings: fakeSettings,
  };
  const routes = makeEngramRoutes(withSeam);
  const r = res();
  await route(routes, `${API_PREFIX}/settings`, "PUT").handler(
    req({ method: "PUT", url: `${API_PREFIX}/settings`, body: { ops: [{ op: "set", path: ["autoCapture"], value: true }], expectedRevision: 3 } }),
    r,
  );
  assert.equal(r._out.status, 409);
  const body = json(r);
  assert.equal(body.error.code, "SETTINGS_CONFLICT");
  assert.equal(body.error.actual, 4);
  await domain.close();

  // A service without a settings seam (headless profile, or settings service
  // absent) reads as 503 — the card renders unavailable instead of dead.
  const noSeam = {
    config: CONFIG,
    captureStats: { total: 0 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
  };
  const noSeamRoutes = makeEngramRoutes(noSeam);
  const r2 = res();
  await route(noSeamRoutes, `${API_PREFIX}/settings`).handler(req({ url: `${API_PREFIX}/settings` }), r2);
  assert.equal(r2._out.status, 503);
});

test("api: /stats exposes the Context Ledger, null when disabled", async () => {
  const domain = await openEngramDomain(fakeFacility());
  const statsRoot = fs.mkdtempSync(path.join(os.tmpdir(), "engram-api-stats-"));
  const snapshot = {
    version: 1,
    cacheDiscount: 0.1,
    openSessions: 1,
    totals: { requests: 9, injectedChars: 600, avoidedChars: 4000, rewriteCount: 1, netChars: 400, netTokens: 100 },
  };
  const base = {
    config: CONFIG,
    captureStats: { total: 0, git: 0, file: 0, error: 0 },
    openedDomain: () => domain,
    getDomain: () => Promise.resolve(domain),
    statsRoot,
  };
  const routes = makeEngramRoutes({ ...base, ledger: () => snapshot });
  const r = res();
  await route(routes, `${API_PREFIX}/stats`).handler(req({ url: `${API_PREFIX}/stats` }), r);
  assert.equal(r._out.status, 200);
  assert.deepEqual(json(r).ledger, snapshot);
  assert.equal(json(r).ledger.totals.netChars, 400);

  const offRoutes = makeEngramRoutes(base);
  const off = res();
  await route(offRoutes, `${API_PREFIX}/stats`).handler(req({ url: `${API_PREFIX}/stats` }), off);
  assert.equal(off._out.status, 200);
  assert.equal(json(off).ledger, null, "ledger disabled → null, never a fabricated zero");

  await domain.close();
  fs.rmSync(statsRoot, { recursive: true, force: true });
});

// ── v0.8-D: the approvals surface ──────────────────────────────────────────
// The GUI must not be able to approve what the CLI would refuse, so both read
// the same planner. This test pins the round trip: pending → approve → pending
// empty, and the record lands outside the memory store.

test("GET /approvals lists evidence-passed procedures as pending, POST approves them", async () => {
  const store = await openEngramDomain(fakeFacility(), CONFIG);
  const now = Date.now();
  const ws = "/w-approvals";
  const stored = await store.storeMemory(
    {
      text: "fixed: npm test — 2 failing runs now succeed",
      kind: "procedure",
      workspace: ws,
      tags: ["procedure", "auto-captured", "fix", "cmd:npm_test"],
      sessionId: "s1",
      signal: 0.5,
      evidenceCount: 3,
      lastVerifiedAt: now - 1000,
      createdAt: now - 3 * 86_400_000,
      updatedAt: now - 1000,
    },
    CONFIG,
  );
  const procedure = stored.stored;
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "engram-api-approvals-"));
  const service = {
    config: CONFIG,
    engramHome: () => home,
    openedDomain: () => store,
    getDomain: () => Promise.resolve(store),
  };
  const routes = makeEngramRoutes(service);
  const approvals = routes.find((r) => r.path === `${API_PREFIX}/approvals`);
  assert.ok(approvals, "/approvals route");

  const before = res();
  await approvals.handler(req({ url: `${API_PREFIX}/approvals?workspace=${encodeURIComponent(ws)}` }), before);
  assert.equal(before._out.status, 200);
  const listed = JSON.parse(before._out.body);
  assert.equal(listed.items.length, 1, "one pending procedure");
  assert.equal(listed.items[0].id, procedure.id);
  assert.equal(listed.items[0].approved, false);
  assert.match(listed.items[0].name, /^engram-fix-/);

  const approved = res();
  await approvals.handler(
    req({ method: "POST", url: `${API_PREFIX}/approvals`, body: { workspace: ws, id: procedure.id, action: "approve", note: "看过了" } }),
    approved,
  );
  assert.equal(approved._out.status, 200);
  const afterBody = JSON.parse(approved._out.body);
  assert.equal(afterBody.items[0].approved, true, "approval is reflected");

  const record = JSON.parse(fs.readFileSync(path.join(home, "playbook-approvals.json"), "utf8"));
  assert.equal(record.workspaces[ws][procedure.id].note, "看过了", "record lives outside the store");

  const revoked = res();
  await approvals.handler(req({ method: "POST", url: `${API_PREFIX}/approvals`, body: { workspace: ws, id: procedure.id, action: "revoke" } }), revoked);
  // Revoking does not delete evidence: the row falls back to "pending", which is
  // exactly what the operator needs to see (it will be written again the moment
  // it is re-approved).
  const afterRevoke = JSON.parse(revoked._out.body).items;
  assert.equal(afterRevoke.length, 1);
  assert.equal(afterRevoke[0].approved, false, "revoked rows return to pending");

  const bad = res();
  await approvals.handler(req({ method: "POST", url: `${API_PREFIX}/approvals`, body: { workspace: ws, id: procedure.id, action: "yeet" } }), bad);
  assert.equal(bad._out.status, 400);
});

test("api: POST /memories/confirm clears the pending tag; 404 when not pending", async () => {
  const domain = await openEngramDomain(fakeFacility());
  await domain.storeMemory({ workspace: "/w", kind: "preference", text: "user avoid: x", tags: ["preference", "pending"], sessionId: "s" }, CONFIG);
  const service = { config: CONFIG, captureStats: { total: 0, git: 0, file: 0, error: 0 }, openedDomain: () => domain, getDomain: () => Promise.resolve(domain) };
  const routes = makeEngramRoutes(service);
  const [m] = domain.searchMemories({ workspace: "/w", q: "avoid" });
  const call = async (body) => {
    const r = res();
    await route(routes, `${API_PREFIX}/memories/confirm`, "POST").handler(req({ method: "POST", url: `${API_PREFIX}/memories/confirm`, body }), r);
    return r._out.status;
  };
  assert.equal(await call({ id: m.id, workspace: "/w" }), 200);
  assert.equal(domain.listMemories("/w")[0].tags.includes("pending"), false);
  assert.equal(await call({ id: m.id, workspace: "/w" }), 404);
  assert.equal(await call({ id: m.id }), 400);
  await domain.close();
});
