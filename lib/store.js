/**
 * dsh-engram: storage layer over DSH's own `ctx.storageDomain`.
 *
 * One domain `dsh_engram` (JSON unit `~/.dsh/storages/dsh_engram.json`) with four
 * tables:
 *   - `memories` — the memory pool (kinds: decision/error/procedure/fact/
 *     insight/handoff/task), with provenance, signal strength, hit counts,
 *     optional entity anchor, and soft-expiry.
 *   - `tasks`    — ESR-lite entities with a draft→active→stable lifecycle and
 *     an evidence set (artifact / evaluation / memoryRefs) required for stable.
 *   - `links`    — typed entity relations (mini graph, ESR relation flavor).
 *   - `entities` — named graph nodes (esr_node): stable symbols for the things
 *     a workspace keeps referring to; links and memory entity-anchors point at
 *     these ids.
 *
 * No external server, no self-built SQLite, no model calls.
 */

import { z } from "zod";
import { existsSync } from "node:fs";
import path from "node:path";
import { defineDomain, domainTable } from "@deepseek-ai/dsh-storage-domain";
import { hashText, byRecency, uuid, now, truncate as truncateText, bm25Rank, tokenize as tokenizeLocal, dedupeBySession } from "./util.js";
import { deriveObservations } from "./obs.js";
import { makeFileAnchor } from "./anchor.js";
import { redactText } from "./redact.js";

export const DOMAIN_VERSION = 1;

/** Memory kinds, mapping to index prefixes. */
const MEMORY_KINDS = [
  "preference",
  "decision",
  "error",
  "procedure",
  "fact",
  "insight",
  "handoff",
  "task",
  "episode",
];

const AnchorSchema = z.object({
  /** Absolute file path the claim was written against. */
  path: z.string().min(1),
  /** Stat identity at write time — cheap revalidation (no read). */
  mtimeMs: z.number().nonnegative(),
  size: z.number().int().nonnegative(),
  /** sha256[0..32] for files under the hash cap; null for large files. */
  hash: z.string().nullable().default(null),
  /** When the anchor was captured (epoch ms). */
  at: z.number().int().nonnegative(),
});

const MemorySchema = z.object({
  /** Stable id (table key). */
  id: z.string().min(1),
  /** Normalized workspace key (exact-cwd authorization). */
  workspace: z.string().min(1),
  kind: z.enum(MEMORY_KINDS),
  /** Compact, information-dense text. */
  text: z.string().min(1),
  /** Free-form routing tags. */
  tags: z.array(z.string()).default([]),
  /** Optional opaque entity anchor (shared with pi-esr convention). */
  entity: z.string().nullable().default(null),
  /** Provenance: the session that (last) wrote it and the log seq observed. */
  sessionId: z.string().min(1),
  seq: z.number().int().nonnegative(),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
  /** Recall hit count — used to promote low-signal auto-captures into the index. */
  hits: z.number().int().nonnegative().default(0),
  /** Last recall/access touch (epoch ms); null = never accessed. Retention signal for GC. */
  lastAccessAt: z.number().int().nonnegative().nullable().default(null),
  /** Optional file anchor (absolute path). Sharpens error revival and recall display. */
  filePath: z.string().nullable().default(null),
  /** Revalidatable stat/hash identity of `filePath` at write time (v0.7-C). */
  anchor: AnchorSchema.nullable().default(null),
  /** 0..1 static signal; index threshold is minIndexSignal. */
  signal: z.number().min(0).max(1).default(0.5),
  status: z.enum(["active", "archived"]).default("active"),
  /** Absolute TTL expiry (epoch ms), null = no expiry. */
  expiresAt: z.number().int().nullable().default(null),
  /** Memory id this row supersedes (newer statement replaces older truth). */
  supersedes: z.string().nullable().default(null),
  /** Memory id this row directly contradicts (conflicting claim, keep both). */
  contradicts: z.string().nullable().default(null),
  /** Optional provenance source class: manual | session | report | upstream | handoff. */
  source: z.string().nullable().default(null),
  /** Optional trigger/condition under which this memory should be recalled. */
  conditions: z.string().nullable().default(null),
  /** v0.8-A: procedure evidence. Count of verified successes since promotion
   *  (1 at auto-capture time — one success is never enough to generalize). */
  evidenceCount: z.number().int().nonnegative().default(0),
  /** Last verified-success time (epoch ms). */
  lastVerifiedAt: z.number().int().nullable().default(null),
  /** Last time the same command failed again (epoch ms). */
  lastFailedAt: z.number().int().nullable().default(null),
  /** Memory id of the failure that invalidated this procedure. */
  invalidatedBy: z.string().nullable().default(null),
});

const TaskSchema = z.object({
  id: z.string().min(1),
  workspace: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(""),
  state: z.enum(["draft", "active", "stable"]).default("draft"),
  /** ESR closure evidence — stable requires all three gates. */
  artifact: z.string().nullable().default(null),
  evaluation: z.string().nullable().default(null),
  /** memory_ref ids recorded at closure time. */
  memoryRefs: z.array(z.string()).default([]),
  sessionId: z.string().min(1),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
  /** When the state last transitioned (maintained by the tools layer). */
  stateChangedAt: z.number().int().nonnegative().default(0),
  /** Set by GC when a stable task passed its retention window. Archived tasks
   *  leave the [ESR] surface but stay retrievable (id + name kept). */
  archivedAt: z.number().int().nullable().default(null),
  /** Dependency edges (Beads-inspired mini graph): blocks = this task waits on
   *  target, parent-of = target is this task's child, relates-to = no blocking. */
  deps: z.array(z.object({ id: z.string().min(1), kind: z.enum(["blocks", "relates-to", "parent-of"]).default("blocks") })).default([]),
  /** Claimer (agent id) — ownership fence for concurrent agents. */
  assignee: z.string().nullable().default(null),
  claimedAt: z.number().int().nullable().default(null),
});

const LinkSchema = z.object({
  id: z.string().min(1),
  workspace: z.string().min(1),
  /** Opaque entity ids (pi-esr style). */
  source: z.string().min(1),
  relation: z.string().min(1),
  target: z.string().min(1),
  confidence: z.number().min(0).max(1).default(1),
  sessionId: z.string().min(1),
  createdAt: z.number().int().nonnegative(),
});

const EntitySchema = z.object({
  /** Stable node id (table key); esr_node derives it from the name by default. */
  id: z.string().min(1),
  workspace: z.string().min(1),
  /** Display label (the thing's name). */
  name: z.string().min(1),
  /** Free-form description, e.g. what the node is / why it matters. */
  description: z.string().default(""),
  /** Free-form kind tag: package / service / doc / repo / person / bug ... */
  kind: z.string().default(""),
  sessionId: z.string().min(1),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});

/**
 * Per (workspace, day) rollup of agent behaviour: which engram_ and esr_
 * tools the model actually called, failures, and recall mechanics (queries
 * with hits, total hits returned, recall->detail drill-throughs). Feeds
 * the real-data observability panel (`/api/dsh-engram/stats`).
 */
const UsageSchema = z.object({
  id: z.string().min(1), // `${workspace}::${day}`
  workspace: z.string().min(1),
  day: z.string().min(1), // YYYY-MM-DD (local)
  counts: z.record(z.string(), z.number().int().nonnegative()).default({}),
  failures: z.number().int().nonnegative().default(0),
  recall: z.record(z.string(), z.number().int().nonnegative()).default({}),
  updatedAt: z.number().int().nonnegative(),
});

const ObservationSchema = z.object({
  /** Stable id (table key), obs_<...>. */
  id: z.string().min(1),
  workspace: z.string().min(1),
  /** Consolidated belief text (refined, never overwritten). */
  text: z.string().min(1),
  /** belief | pattern (derived from the triggering memory kind, no LLM). */
  kind: z.enum(["belief", "pattern"]).default("belief"),
  /** Unique supporting memory ids + their count. */
  proof: z.object({ count: z.number().int().nonnegative(), sources: z.array(z.string()).default([]) }).default({ count: 0, sources: [] }),
  span: z.object({ first_seen_at: z.number().int().nonnegative(), last_seen_at: z.number().int().nonnegative() }),
  /** Opposite-polarity repeats weaken the belief. */
  negations: z.number().int().nonnegative().default(0),
  /** new | strengthening | stable | weakening | stale (algorithmic). */
  trend: z.enum(["new", "strengthening", "stable", "weakening", "stale"]).default("new"),
  tags: z.array(z.string()).default([]),
  entity: z.string().nullable().default(null),
  updated_at: z.number().int().nonnegative(),
});

const ModelSchema = z.object({
  /** Workspace key ("" = global model). Reportedly any non-string crept in
   *  once (URLSearchParams via an old readQuery misuse) and broke open — so
   *  the shape is strictly string, and getModel/putModel normalize below. */
  ws: z.string(),
  /** Precomputed standing answer (markdown), zero-LLM aggregate. */
  content: z.string().min(1),
  generated_at: z.number().int().nonnegative(),
  /** Bumped by any esr_* write; getModel recomputes when dirty. */
  dirty: z.boolean().default(false),
  /** Hash of the aggregation inputs (catches bumps we missed). */
  sources_hash: z.string().default(""),
});

const GlobalSchema = z.object({
  initialized: z.boolean(),
});

/**
 * Deterministic repeat-failure detector: two error texts share the memory if
 * they overlap on >= 2 tokens AND the intersection covers >= 60% of the
 * smaller token set (CJK bigrams + ASCII words). This drives the "failure
 * memory revival" path — a recurring failure re-warms its old memory instead
 * of piling up duplicates (PROJECTMEM's warn-before-repeat, done with zero
 * LLM).
 */
const REPEAT_OVERLAP = 0.6;
/** Looser threshold when the SAME filePath anchors both errors — a same-file
 *  re-run that drifts in wording is still the same root cause. */
const SAME_PATH_OVERLAP = 0.35;

function repeatOverlapRatio(previous, incoming) {
  const a = new Set(tokenizeLocal(String(previous)));
  const b = new Set(tokenizeLocal(String(incoming)));
  let inter = 0;
  for (const t of a) if (b.has(t)) inter += 1;
  if (inter < 2) return 0;
  const min = Math.min(a.size, b.size);
  return min > 0 ? inter / min : 0;
}

function repeatOverlap(previous, incoming) {
  return repeatOverlapRatio(previous, incoming) >= REPEAT_OVERLAP;
}

/**
 * Validate a memory-to-memory supersedes/contradicts target: must be a real
 * memory in the same workspace (fail loud on typos / cross-workspace refs).
 */
function validateRelationTarget(workspace, target, kind, memories) {
  if (target === null || target === void 0 || target === "") return null;
  const mem = memories.find((m) => m.id === target);
  if (mem === void 0 || mem.workspace !== workspace) {
    throw new EngramError("ENGRAM_INVALID_ARGS", `${kind} target memory "${target}" does not exist in this workspace`);
  }
  return target;
}

/** Build supersede/contradiction lookup maps from a memory pool (deterministic). */
function memoryRelationMaps(pool) {
  const supersededBy = new Map(); // target id -> newer row
  const contradictedBy = new Map(); // target id -> rows[]
  for (const m of pool) {
    if (m.supersedes !== null && m.supersedes !== void 0) supersededBy.set(m.supersedes, m);
    if (m.contradicts !== null && m.contradicts !== void 0) {
      const list = contradictedBy.get(m.contradicts) ?? [];
      list.push(m);
      contradictedBy.set(m.contradicts, list);
    }
  }
  return { supersededBy, contradictedBy };
}

/**
 * Conservative replacement/negation cues that justify an auto-supersede edge.
 * Kept explicit and small on purpose: a plain fact update must NOT silently
 * stale-mark its sibling — only "replaced / switched / no longer / 改用 / 不再"
 * style statements do.
 */
const SUPERSEDE_CUES = [
  "supersedes", "replaces", "replaced", "deprecated", "no longer", "instead",
  "switched", "migrated", "dropped", "removed",
  "改用", "换成", "切换", "改为", "取代", "替代", "迁移", "废除", "弃用", "不再",
];

/**
 * Deterministic auto-supersede candidate (config.autoSupersede, default OFF).
 * Fires only when ALL hold:
 *   - the new entry has a non-empty entity anchor,
 *   - its text carries a replacement/negation cue (SUPERSEDE_CUES),
 *   - an older ACTIVE memory shares that entity AND kind AND ≥1 token with it.
 * The most recent such memory is superseded; already-superseded rows and
 * cross-kind/entity rows are never picked. Zero LLM, conservative by design.
 */
function autoSupersedeCandidate(all, entry, text) {
  const kind = entry.kind ?? "fact";
  if (typeof entry.entity !== "string" || entry.entity.length === 0) return null;
  const lowered = text.toLowerCase();
  if (!SUPERSEDE_CUES.some((cue) => lowered.includes(cue))) return null;
  const newTokens = new Set(tokenizeLocal(text));
  let best = null;
  for (const m of all) {
    if (m.kind !== kind || m.entity !== entry.entity || m.status !== "active") continue;
    if (m.supersedes !== null) continue;
    const overlap = tokenizeLocal(m.text).some((t) => newTokens.has(t));
    if (!overlap) continue;
    if (best === null || (m.updatedAt ?? m.createdAt ?? 0) > (best.updatedAt ?? best.createdAt ?? 0)) best = m;
  }
  return best;
}

/** Identity validation (mirrors shipped defineDomain; fails loud at load). */
export const engramDomainSpec = defineDomain({
  name: "dsh_engram",
  version: DOMAIN_VERSION,
  global: { schema: GlobalSchema, initial: { initialized: true } },
  tables: {
    memories: domainTable(MemorySchema),
    tasks: domainTable(TaskSchema),
    links: domainTable(LinkSchema),
    entities: domainTable(EntitySchema),
    usage: domainTable(UsageSchema),
    observations: domainTable(ObservationSchema),
    models: domainTable(ModelSchema),
  },
});

export class EngramError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "EngramError";
  }
}

/** True when `error` carries a harness-style machine code equal to `code`. */
export function hasCode(error, code) {
  return error instanceof Error && "code" in error && error.code === code;
}

/**
 * Open the engram domain over a storage-domain facility. Returns a typed handle
 * with synchronous reads and async writes (both are durable on the backend).
 */
export async function openEngramDomain(facility) {
  const opened = await facility.open(engramDomainSpec);
  const memories = opened.table("memories");
  const tasks = opened.table("tasks");
  const links = opened.table("links");
  const entities = opened.table("entities");
  const usage = opened.table("usage");
  const observations = opened.table("observations");
  const models = opened.table("models");

  const allMemories = (workspace) =>
    [...memories.entries()]
      .map(([, m]) => m)
      .filter((m) => m.workspace === workspace && m.status === "active");

  const allEntities = (workspace) =>
    [...entities.entries()]
      .map(([, e]) => e)
      .filter((e) => e.workspace === workspace);

  const activeTasks = (workspace) =>
    [...tasks.entries()]
      .map(([, t]) => t)
      .filter((t) => t.workspace === workspace && t.state !== "stable" && (t.archivedAt === null || t.archivedAt === void 0));

  const notArchivedTask = (t) => t.archivedAt === null || t.archivedAt === void 0;

  /** Skip (but do not mutate during sync reads) memories past their TTL. */
  const notExpiredNow = (m) => m.expiresAt === null || m.expiresAt > now();

  /**
   * Archive expired and over-cap non-protected active memories in one
   * workspace down to `cap` (archive-only, working-set protected).
   * Shared by `gc()` (`cap = maxMemoriesPerWorkspace`) and `storeMemory()`
   * on-write auto-eviction when at cap (`cap = maxMemoriesPerWorkspace - 1`)
   * so an active pool sitting exactly at the cap never deadlocks writes
   * against GC (issue #18).
   */
  const sweepWorkspaceMemories = async (ws, { cap, promoteHits, dryRun, t0, wsTasks }) => {
    const activeMem = allMemories(ws);
    const taskRows = wsTasks ?? [...tasks.entries()].map(([, t]) => t).filter((t) => t.workspace === ws);

    // ── working set (pi-esr: working-set-protected) ─────────────────────
    const activeTaskIds = new Set(taskRows.filter((t) => t.state === "active" && notArchivedTask(t)).map((t) => t.id));
    const activeRefs = new Set(taskRows.filter((t) => t.state === "active" && notArchivedTask(t)).flatMap((t) => t.memoryRefs ?? []));
    const isProtected = (m) =>
      m.kind === "task" ||
      (m.hits ?? 0) >= promoteHits ||
      activeRefs.has(m.id) ||
      (m.entity !== null && activeTaskIds.has(m.entity));

    const expired = [];
    const candidates = [];
    let protectedMemories = 0;
    const archivedMemories = [];
    for (const m of activeMem) {
      if (isProtected(m)) {
        protectedMemories += 1;
        continue;
      }
      if (m.expiresAt !== null && m.expiresAt <= t0) expired.push(m);
      else candidates.push(m);
    }
    for (const m of expired) {
      if (!dryRun) await memories.put(m.id, { ...m, status: "archived", updatedAt: t0 });
      archivedMemories.push({ id: m.id, kind: m.kind, text: truncateText(m.text, 60), reason: "expired", workspace: ws });
    }
    const survivable = activeMem.length - archivedMemories.length;
    if (survivable > cap) {
      const over = survivable - cap;
      // Retention-first eviction (candidate ②): least-recently-accessed
      // non-protected memories go first (fallback createdAt for never-accessed),
      // then hits/signal/createdAt — identical to the pre-retention order for
      // memories that never had lastAccessAt, so old data is untouched.
      const evict = candidates
        .slice()
        .sort(
          (a, b) =>
            (a.lastAccessAt ?? a.createdAt ?? 0) - (b.lastAccessAt ?? b.createdAt ?? 0) ||
            (a.hits ?? 0) - (b.hits ?? 0) ||
            (a.signal ?? 0) - (b.signal ?? 0) ||
            (a.createdAt ?? 0) - (b.createdAt ?? 0),
        )
        .slice(0, over);
      for (const m of evict) {
        if (!dryRun) await memories.put(m.id, { ...m, status: "archived", updatedAt: t0 });
        archivedMemories.push({ id: m.id, kind: m.kind, text: truncateText(m.text, 60), reason: "cap", workspace: ws });
      }
    }
    return { activeMem, protectedMemories, archivedMemories };
  };

  return {
    workspaceEntries(workspace) {
      return {
        memories: allMemories(workspace).length,
        tasks: activeTasks(workspace).length,
        links: [...links.entries()].filter(([, l]) => l.workspace === workspace).length,
        nodes: allEntities(workspace).length,
      };
    },
    // ── memories ──────────────────────────────────────────────────────
    getMemory(workspace, id) {
      const m = memories.get(id);
      if (m === void 0 || m.workspace !== workspace || m.status !== "active" || !notExpiredNow(m)) return void 0;
      return m;
    },
    listMemories(workspace, limit = 50) {
      return allMemories(workspace)
        .filter(notExpiredNow)
        .sort(byRecency)
        .slice(0, Math.max(1, Math.min(200, limit)));
    },
    /**
     * GUI-oriented memory search spanning one workspace or (when `workspace`
     * is falsy) every workspace. Optional kind/status filters; `q` reuses the
     * deterministic recall scorer.
     */
    searchMemories({ workspace, q, kind, tag, status, limit = 100 } = {}) {
      const bounded = Math.max(1, Math.min(500, Math.trunc(limit) || 100));
      let pool = [...memories.entries()].map(([, m]) => m);
      if (workspace) pool = pool.filter((m) => m.workspace === workspace);
      // Explicitly browsing archived entries must see TTL-expired ones too
      // (GC archives expired memories; the archive view is their pointer).
      if (status !== "archived") pool = pool.filter(notExpiredNow);
      if (kind) pool = pool.filter((m) => m.kind === kind);
      if (tag) pool = pool.filter((m) => (m.tags ?? []).includes(tag));
      if (status) pool = pool.filter((m) => m.status === status);
      if (q !== void 0 && String(q).trim().length > 0) {
        return bm25Rank(pool, String(q).trim(), bounded);
      }
      return pool.sort(byRecency).slice(0, bounded);
    },
    /** Cross-workspace counts and kind histogram for the GUI overview. */
    summarize() {
      const workspaces = {};
      const kinds = {};
      let memoryCount = 0;
      let taskCount = 0;
      let linkCount = 0;
      let nodeCount = 0;
      let observationCount = 0;
      const zeroCounts = () => ({ memories: 0, tasks: 0, links: 0, nodes: 0, observations: 0 });
      for (const [, m] of memories.entries()) {
        const ws = m.workspace;
        workspaces[ws] ??= zeroCounts();
        if (m.status === "active") {
          workspaces[ws].memories += 1;
          memoryCount += 1;
          kinds[m.kind] = (kinds[m.kind] ?? 0) + 1;
        }
      }
      for (const [, t] of tasks.entries()) {
        workspaces[t.workspace] ??= zeroCounts();
        if (t.state !== "stable" && notArchivedTask(t)) {
          workspaces[t.workspace].tasks += 1;
          taskCount += 1;
        }
      }
      for (const [, l] of links.entries()) {
        workspaces[l.workspace] ??= zeroCounts();
        workspaces[l.workspace].links += 1;
        linkCount += 1;
      }
      for (const [, e] of entities.entries()) {
        workspaces[e.workspace] ??= zeroCounts();
        workspaces[e.workspace].nodes += 1;
        nodeCount += 1;
      }
      for (const [, m] of memories.entries()) {
        if (m.status !== "active" || (m.hits ?? 0) < 2) continue;
        workspaces[m.workspace] ??= zeroCounts();
        workspaces[m.workspace].observations += 1;
        observationCount += 1;
      }
      return { workspaces, kinds, totals: { memories: memoryCount, tasks: taskCount, links: linkCount, nodes: nodeCount, observations: observationCount } };
    },
    /** Hard delete (GUI only; provenance stays in the session log). */
    async deleteMemory(workspace, id) {
      const m = memories.get(id);
      if (m === void 0 || m.workspace !== workspace) return false;
      await memories.delete(id);
      return true;
    },

    /**
     * Store one memory. Exact-duplicate text in the same workspace refreshes
     * `updatedAt` (and returns the existing id) instead of piling up, and a
     * near-repeat of a past ERROR re-warms that entry (failure revival).
     */
    async storeMemory(entry, config) {
      // Redact secrets before anything else: before the char cap, before the
      // dedup hash, and before the revive overlap ratio — so sensitive text
      // never lands in storage and two identical secrets collapse the same
      // way as two identical plain texts.
      const text = redactText(String(entry.text).trim());
      if (text.length === 0) throw new EngramError("ENGRAM_INVALID_ARGS", "memory text must not be empty");
      if ([...text].length > config.maxMemoryChars) {
        throw new EngramError("ENGRAM_CAP_EXCEEDED", `memory text is ${[...text].length} characters, over the cap of ${config.maxMemoryChars}`);
      }
      const kind = entry.kind ?? "fact";
      const anchor = entry.anchor !== void 0
        ? entry.anchor
        : (typeof entry.filePath === "string" && entry.filePath.length > 0
          ? makeFileAnchor(entry.filePath, { baseDir: entry.workspace, now: now() })
          : null);
      const all = allMemories(entry.workspace);
      let supersedes = validateRelationTarget(entry.workspace, entry.supersedes ?? null, "supersedes", all);
      const contradicts = validateRelationTarget(entry.workspace, entry.contradicts ?? null, "contradicts", all);
      const dup = all.find((m) => hashText(m.text) === hashText(text) && m.kind === (entry.kind ?? "fact"));
      if (dup !== void 0) {
        // Repeat of the exact same failure is itself a signal: refresh recency
        // AND climb the hit counter (errors only) so the [ENGRAM] index can
        // eventually surface it via promoteHits.
        const next = {
          ...dup,
          updatedAt: now(),
          ...(dup.kind === "error" ? { hits: (dup.hits ?? 0) + 1 } : {}),
          ...(anchor !== null ? { anchor, filePath: dup.filePath ?? entry.filePath ?? null } : {}),
        };
        await memories.put(dup.id, next);
        return { stored: next, duplicated: true, id: dup.id, revived: dup.kind === "error" };
      }
      if ((entry.kind ?? "fact") === "error") {
        // Failure-memory revival: a near-repeat of a past error re-warms the
        // existing entry (recency + hits) and does not create a new row, so
        // recurring failures stay one point of truth and climb toward an
        // [ENGRAM] line instead of flooding the pool.
        for (const prev of allMemories(entry.workspace)) {
          if (prev.kind !== "error" || hashText(prev.text) === hashText(text)) continue;
          const ratio = repeatOverlapRatio(prev.text, text);
          const samePath =
            prev.filePath !== null && entry.filePath !== null && prev.filePath === entry.filePath;
          if (!samePath && ratio < REPEAT_OVERLAP) continue;
          if (samePath && ratio < SAME_PATH_OVERLAP) continue;
          const revived = {
            ...prev,
            updatedAt: now(),
            hits: (prev.hits ?? 0) + 1,
            filePath: prev.filePath ?? entry.filePath ?? null,
            ...(anchor !== null ? { anchor } : {}),
          };
          await memories.put(prev.id, revived);
          return { stored: revived, duplicated: true, id: prev.id, revived: true };
        }
      }
      const cap = config.maxMemoriesPerWorkspace;
      let activeAfterEvict = all;
      if (all.length >= cap) {
        if (cap > 0) {
          await sweepWorkspaceMemories(entry.workspace, {
            cap: cap - 1,
            promoteHits: config.promoteHits ?? 3,
            dryRun: false,
            t0: now(),
          });
          activeAfterEvict = allMemories(entry.workspace);
        }
        if (activeAfterEvict.length >= cap) {
          const msg = cap <= 0
            ? `workspace memory cap is ${cap} (maxMemoriesPerWorkspace)`
            : `workspace already holds ${cap} active memories (the cap) and none are evictable (all protected); archive memories, close active tasks, or raise maxMemoriesPerWorkspace`;
          throw new EngramError("ENGRAM_CAP_EXCEEDED", msg);
        }
      }
      // Auto-supersede (config.autoSupersede, OFF by default): only when the
      // writer did not name a target AND the hired heuristic fires (see
      // autoSupersedeCandidate) — explicit supersedes always wins.
      if (supersedes === null && config?.autoSupersede === true) {
        const auto = autoSupersedeCandidate(activeAfterEvict, entry, text);
        if (auto !== null) supersedes = auto.id;
      }
      // Layered TTL (v0.7-C): user rules and proven procedures are permanent;
      // session episodes are short-lived; errors age out faster than facts.
      const DAY_MS = 24 * 60 * 60 * 1000;
      const ttlDays = (() => {
        if (kind === "preference" || kind === "procedure") return 0;
        if (kind === "episode") return config.episodeTtlDays ?? 14;
        if (kind === "error") return config.errorTtlDays ?? 60;
        return config.expireDays ?? 180;
      })();
      const expiresAt =
        entry.expiresAt !== void 0 && entry.expiresAt !== null
          ? entry.expiresAt
          : ttlDays > 0
            ? now() + ttlDays * DAY_MS
            : null;
      const stored = {
        id: uuid(),
        workspace: entry.workspace,
        kind,
        text,
        tags: entry.tags ?? [],
        entity: entry.entity ?? null,
        sessionId: entry.sessionId,
        seq: entry.seq ?? 0,
        createdAt: now(),
        updatedAt: now(),
        hits: 0,
        lastAccessAt: null,
        filePath: entry.filePath ?? null,
        anchor: anchor ?? null,
        signal: typeof entry.signal === "number" ? Math.max(0, Math.min(1, entry.signal)) : 0.5,
        status: "active",
        supersedes,
        contradicts,
        source: entry.source ?? null,
        conditions: entry.conditions ?? null,
        evidenceCount: entry.evidenceCount ?? 0,
        lastVerifiedAt: entry.lastVerifiedAt ?? null,
        lastFailedAt: entry.lastFailedAt ?? null,
        invalidatedBy: entry.invalidatedBy ?? null,
        expiresAt,
      };
      await memories.put(stored.id, stored);
      return { stored, duplicated: false, id: stored.id };
    },
    async touchMemory(workspace, id) {
      const m = memories.get(id);
      if (m === void 0 || m.workspace !== workspace || !notExpiredNow(m)) return void 0;
      const next = { ...m, hits: (m.hits ?? 0) + 1, lastAccessAt: now(), updatedAt: m.updatedAt };
      await memories.put(id, next);
      return next;
    },
    /** Pure access touch: updates lastAccessAt only (retention signal) without
     *  touching the proof-count `hits`. Deterministic, non-appending. */
    async markAccessed(workspace, id, at = now()) {
      const m = memories.get(id);
      if (m === void 0 || m.workspace !== workspace || !notExpiredNow(m)) return void 0;
      const next = { ...m, lastAccessAt: at, updatedAt: m.updatedAt };
      await memories.put(id, next);
      return next;
    },
    /** Deterministic BM25 recall (tag-exact/fuzzy boosts, phrase boost); recency ties. */
    recall(workspace, query, limit = 20, { maxPerSession } = {}) {
      const active = allMemories(workspace).filter(notExpiredNow);
      const bounded = Math.max(1, Math.min(50, Math.trunc(limit) || 20));
      if (query !== void 0 && String(query).trim().length > 0) {
        const { supersededBy } = memoryRelationMaps(active);
        const ranked = bm25Rank(active, String(query).trim(), bounded);
        // Superseded = stale truth: an active memory marked itself as replacing
        // that row. Keep it re-fetchable, but never let it win the ranking —
        // demote it to the tail so the current statement surfaces first.
        const main = ranked.filter((m) => !supersededBy.has(m.id));
        const stale = ranked.filter((m) => supersededBy.has(m.id));
        const merged = main.concat(stale).slice(0, bounded);
        if (maxPerSession === void 0 || maxPerSession === null) return merged;
        return dedupeBySession(merged, maxPerSession); // 候选① per-session cap
      }
      return active.sort(byRecency).slice(0, bounded);
    },
    /**
     * Optional cross-workspace recall (issue #5, recallScope: "global").
     * Ranks across EVERY workspace's active pool with the same deterministic
     * BM25 scorer, then applies a small origin penalty so an out-of-workspace
     * hit needs meaningfully stronger lexical relevance to displace an
     * in-workspace one. Results are annotated with `_origin` (the workspace key)
     * so the tools layer can surface a [W:<workspace>] marker — the model then
     * knows the context a cross-workspace entry came from. Default strictly
     * preserves per-workspace isolation; this is only invoked when the caller
     * opts in (config recallScope="global" or an explicit scope="global" call).
     */
    recallGlobal(query, limit = 20, { maxPerSession, excludeWorkspace } = {}) {
      const bounded = Math.max(1, Math.min(50, Math.trunc(limit) || 20));
      let pool = [...memories.entries()].map(([, m]) => m).filter((m) => m.status === "active").filter(notExpiredNow);
      if (excludeWorkspace !== void 0 && excludeWorkspace !== null) {
        pool = pool.filter((m) => m.workspace !== excludeWorkspace);
      }
      if (pool.length === 0) return [];
      // Tag every row with its origin workspace for the display layer.
      const tagged = pool.map((m) => ({ ...m, _origin: m.workspace }));
      const trimmed = String(query ?? "").trim();
      const half = Math.max(1, bounded * 3);
      let ranked;
      if (trimmed.length === 0) {
        ranked = tagged.sort(byRecency).slice(0, bounded);
      } else {
        ranked = bm25Rank(tagged, trimmed, half);
      }
      // Origin penalty: an out-of-workspace hit is discounted by 20% (a
      // same-workspace entry with comparable relevance wins ties). bm25Rank
      // drops its internal score, but the returned order is monotonic in it;
      // we only re-stabilize near-equal neighbours so cross-workspace hits
      // never displace an equally-relevant in-workspace one.
      if (excludeWorkspace !== void 0 && excludeWorkspace !== null && ranked.length > 1) {
        ranked = ranked.slice().sort((a, b) => {
          const crossA = (a._origin ?? a.workspace) !== excludeWorkspace;
          const crossB = (b._origin ?? b.workspace) !== excludeWorkspace;
          if (crossA === crossB) return 0;
          return crossA ? 1 : -1; // same-workspace first within ties
        });
      }
      const out = [];
      const seen = new Set();
      for (const m of ranked) {
        if (seen.has(m.id)) continue;
        seen.add(m.id);
        out.push(m);
        if (out.length >= bounded) break;
      }
      if (maxPerSession !== void 0 && maxPerSession !== null) return dedupeBySession(out, maxPerSession);
      return out;
    },
    /**
     * Memory-to-memory relation lookup maps for a workspace (deterministic):
     *   supersededBy: id -> { newer } (a row marked m.supersedes === id)
     *   contradictedBy: id -> [ rows ] (rows marked m.contradicts === id)
     * Built purely from the active pool; used by recall rendering and the
     * [ENGRAM] index to surface "stale truth" honestly without deleting.
     */
    memoryRelations(workspace) {
      return memoryRelationMaps(allMemories(workspace).filter(notExpiredNow));
    },
    timeline(workspace, entity, limit = 30) {
      const active = allMemories(workspace).filter(notExpiredNow);
      const bounded = Math.max(1, Math.min(100, Math.trunc(limit) || 30));
      if (entity === void 0 || String(entity).trim().length === 0) {
        return active.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0)).slice(0, bounded);
      }
      const key = String(entity).trim();
      return active
        .filter((m) => m.entity !== null && (m.entity === key || String(m.entity).includes(key) || key.includes(String(m.entity))))
        .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
        .slice(0, bounded);
    },
    async archiveMemory(workspace, id) {
      const m = memories.get(id);
      if (m === void 0 || m.workspace !== workspace || m.status === "archived") return false;
      await memories.put(id, { ...m, status: "archived", updatedAt: now() });
      return true;
    },
    /**
     * Confirm a pending (auto-captured, unreviewed) memory: drops the "pending"
     * tag and adds "confirmed" so it becomes eligible for the [ENGRAM] index.
     * Returns false when the row is missing/inactive/not pending.
     */
    async confirmMemory(workspace, id) {
      const m = memories.get(id);
      if (m === void 0 || m.workspace !== workspace || m.status !== "active") return false;
      const tags = m.tags ?? [];
      if (!tags.includes("pending")) return false;
      const next = [...tags.filter((t) => t !== "pending"), ...(tags.includes("confirmed") ? [] : ["confirmed"])];
      await memories.put(id, { ...m, tags: next, updatedAt: now() });
      return true;
    },
    /**
     * Append a tag to an ACTIVE memory (idempotent; does NOT touch updatedAt,
     * so a resolution annotation never re-ranks an error into recall).
     * Used by the failure→fix closure to mark resolved errors. Zero LLM.
     */
    async tagMemory(workspace, id, tag) {
      const m = memories.get(id);
      if (m === void 0 || m.workspace !== workspace || m.status !== "active") return false;
      if (typeof tag !== "string" || tag.length === 0) return true;
      const tags = (m.tags ?? []).includes(tag) ? m.tags : [...(m.tags ?? []), tag];
      await memories.put(id, { ...m, tags });
      return true;
    },
    /**
     * v0.8-A procedure evidence accounting (zero LLM, non-appending).
     *
     * A `fixed:` procedure is only a claim until it keeps holding. Every later
     * run of the same command either credits it (a verified success) or
     * invalidates it (the command failed again) — the second is immediate and
     * demotes the row out of the index, because a procedure that just broke is
     * worse than no procedure: the next agent would copy it verbatim.
     *
     * Never touches `updatedAt`/`hits`: evidence is not recall, and crediting a
     * success must not re-rank the row in recency order.
     */
    async recordProcedureOutcome(workspace, id, { ok, at = now(), errorId = null } = {}) {
      const m = memories.get(id);
      if (m === void 0 || m.workspace !== workspace || m.kind !== "procedure" || m.status !== "active") return null;
      const next = ok
        ? { ...m, evidenceCount: (m.evidenceCount ?? 0) + 1, lastVerifiedAt: at }
        : { ...m, lastFailedAt: at, invalidatedBy: errorId ?? m.invalidatedBy ?? null, signal: Math.min(m.signal ?? 0.5, 0.2) };
      await memories.put(id, next);
      return next;
    },
    /** Lazy TTL sweep (write path only; async). Returns archived count. */
    async expireSweep(workspace) {
      let n = 0;
      for (const [, m] of memories.entries()) {
        if (m.workspace === workspace && m.status === "active" && m.expiresAt !== null && m.expiresAt <= now()) {
          await memories.put(m.id, { ...m, status: "archived", updatedAt: now() });
          n += 1;
        }
      }
      return n;
    },
    // ── tasks ─────────────────────────────────────────────────────────
    getTask(workspace, id) {
      const t = tasks.get(id);
      return t === void 0 || t.workspace !== workspace ? void 0 : t;
    },
    listTasks(workspace, { includeStable = false, includeArchived = false } = {}) {
      return [...tasks.entries()]
        .map(([, t]) => t)
        .filter((t) => t.workspace === workspace && (includeArchived || notArchivedTask(t)) && (includeStable || t.state !== "stable"))
        .sort(byRecency);
    },
    /**
     * Deterministic fingerprint of the ESR task surface (what `esr_status` /
     * the [ESR] snapshot render): id, state, evidence fields, assignee — NOT
     * timestamps (pi-esr rule 2: timestamps excluded from context). Used as
     * the `revision` token for incremental pulls: same tasks → same revision
     * → "unchanged" short response.
     */
    esrFingerprint(workspace) {
      const parts = [...tasks.entries()]
        .map(([, t]) => t)
        .filter((t) => t.workspace === workspace && notArchivedTask(t))
        .map((t) => `${t.id}|${t.state}|${t.artifact ?? ""}|${t.evaluation ?? ""}|${(t.memoryRefs ?? []).join(",")}|${t.assignee ?? ""}`)
        .sort();
      return hashText(`esr:${parts.join("\n")}`);
    },
    async putTask(task) {
      if ([...task.name].length > 200) throw new EngramError("ENGRAM_CAP_EXCEEDED", "task name is over 200 characters");
      if (task.id !== task.id) throw new EngramError("ENGRAM_INVALID_ARGS", "task id mismatch");
      await tasks.put(task.id, task);
      return task;
    },
    /**
     * Single source of truth for the ESR evidence gate, shared by the esr_close
     * tool and the web API so both never drift.
     *
     * Reuses what DSH already knows: the workspace key IS the session cwd, so a
     * relative artifact resolves against it and is checked against the host's
     * real filesystem when `config.verifyArtifact` is on (URLs and explicit
     * `force` skip the disk check). Empty gates are still gaps regardless.
     *
     * @returns {{ gaps: string[], artifactReason?: string }} gaps (artifact /
     *   evaluation / memory_ref) plus a human reason when the artifact was
     *   provided but could not be confirmed on disk.
     */
    evidenceGate(workspace, task, config = {}) {
      const gaps = [];
      let artifactReason;
      const artifact = typeof task.artifact === "string" ? task.artifact.trim() : "";
      if (artifact.length === 0) {
        gaps.push("artifact");
      } else if (config.verifyArtifact !== false && !/^https?:\/\//i.test(artifact)) {
        const resolved = path.isAbsolute(artifact) ? artifact : path.resolve(workspace, artifact);
        try {
          if (!existsSync(resolved)) artifactReason = `artifact not found on disk: ${resolved}`;
        } catch {
          artifactReason = `artifact unverifiable: ${resolved}`;
        }
        if (artifactReason !== void 0) gaps.push("artifact");
      }
      const evaluation = typeof task.evaluation === "string" ? task.evaluation.trim() : "";
      if (evaluation.length === 0) gaps.push("evaluation");
      if (!Array.isArray(task.memoryRefs) || task.memoryRefs.length === 0) gaps.push("memory_ref");
      return { gaps, artifactReason };
    },
    /** Outgoing dependency edges of a task. */
    taskDeps(workspace, id) {
      const t = tasks.get(id);
      return t === void 0 || t.workspace !== workspace ? [] : (t.deps ?? []);
    },
    /**
     * Add a dependency edge with self-reference + directed-cycle guards.
     * `blocks`/`parent-of` edges participate in blocking; `relates-to` never does.
     */
    async addDep(workspace, id, depId, kind = "blocks") {
      const t = tasks.get(id);
      const d = tasks.get(depId);
      if (t === void 0 || t.workspace !== workspace) throw new EngramError("ENGRAM_NOT_FOUND", `no task "${id}" in this workspace`);
      if (d === void 0 || d.workspace !== workspace) throw new EngramError("ENGRAM_NOT_FOUND", `no dep task "${depId}" in this workspace`);
      if (id === depId) throw new EngramError("ENGRAM_INVALID_ARGS", "a task cannot depend on itself");
      const deps = t.deps ?? [];
      if (deps.some((x) => x.id === depId && x.kind === kind)) return t;
      if (this.reaches(workspace, depId, id)) {
        throw new EngramError("ENGRAM_CYCLE", `adding ${depId} as a dep of ${id} would form a cycle`);
      }
      const next = { ...t, deps: [...deps, { id: depId, kind }], updatedAt: now() };
      await tasks.put(id, next);
      return next;
    },
    /** Directed reachability over blocking edges (blocks + parent-of). */
    reaches(workspace, from, target) {
      const seen = new Set();
      const walk = (cur) => {
        if (cur === target) return true;
        if (seen.has(cur)) return false;
        seen.add(cur);
        const node = tasks.get(cur);
        for (const dep of node?.deps ?? []) {
          if (dep.kind === "relates-to") continue;
          if (walk(dep.id)) return true;
        }
        return false;
      };
      return walk(from);
    },
    /** Closed = stable or archived (blocker released). */
    taskClosed(id) {
      const t = tasks.get(id);
      return t === void 0 || t.state === "stable" || (t.archivedAt !== null && t.archivedAt !== void 0);
    },
    /**
     * Derived blocked state (Beads BlockedStateInvariant, read-time fixpoint):
     * blocked exactly when a blocks/parent-of dep is not closed.
     */
    isBlocked(workspace, id) {
      const t = tasks.get(id);
      if (t === void 0 || t.workspace !== workspace) return false;
      if (this.taskClosed(id)) return false;
      for (const dep of t.deps ?? []) {
        if (dep.kind === "relates-to") continue;
        if (!this.taskClosed(dep.id)) return true;
      }
      return false;
    },
    /** Claimable queue: active/draft, no open blocker, nobody claimed it. */
    readyTasks(workspace, limit = 10) {
      return [...tasks.entries()]
        .map(([, t]) => t)
        .filter((t) => t.workspace === workspace && (t.state === "active" || t.state === "draft") && (t.archivedAt === null || t.archivedAt === void 0))
        .filter((t) => !this.isBlocked(workspace, t.id))
        .filter((t) => t.assignee === null || t.assignee === void 0)
        .sort(byRecency)
        .slice(0, Math.max(1, Math.min(100, limit)));
    },
    /** Atomic claim with an anti-yank fence: foreign holder refuses unless forced. */
    async claimTask(workspace, id, agent, { force = false } = {}) {
      const t = tasks.get(id);
      if (t === void 0 || t.workspace !== workspace) throw new EngramError("ENGRAM_NOT_FOUND", `no task "${id}" in this workspace`);
      if (this.taskClosed(id)) throw new EngramError("ENGRAM_INVALID_ARGS", `task ${id} is already closed and cannot be claimed`);
      if (t.assignee !== null && t.assignee !== void 0 && t.assignee !== agent && !force) {
        throw new EngramError("ENGRAM_CONFLICT", `task ${id} is claimed by ${t.assignee}`);
      }
      const next = { ...t, assignee: agent, claimedAt: now(), state: t.state === "draft" ? "active" : t.state, updatedAt: now() };
      await tasks.put(id, next);
      return next;
    },
    /** Release ownership; foreign holder needs force. */
    async unclaimTask(workspace, id, agent, { force = false } = {}) {
      const t = tasks.get(id);
      if (t === void 0 || t.workspace !== workspace) throw new EngramError("ENGRAM_NOT_FOUND", `no task "${id}" in this workspace`);
      if (t.assignee !== null && t.assignee !== void 0 && t.assignee !== agent && !force) {
        throw new EngramError("ENGRAM_CONFLICT", `task ${id} is claimed by ${t.assignee}`);
      }
      const next = { ...t, assignee: null, claimedAt: null, updatedAt: now() };
      await tasks.put(id, next);
      return next;
    },
    /**
     * Reversible compaction (Beads compactor.go, rule-only, zero LLM): when a
     * task transitions to stable with a long description, keep a rule summary
     * in `summary` and archive the full original text in `snapshot` — the kanban
     * reads the summary, the original stays retrievable. No-op for shorts.
     */
    compactOnClose(task) {
      const desc = (task.description ?? "").trim();
      const already = (task.summary ?? null) !== null || (task.snapshot ?? null) !== null;
      if (desc.length <= 240 || already) {
        return { ...task, summary: task.summary ?? null, snapshot: task.snapshot ?? null };
      }
      const firstLine = (desc.split("\n")[0] ?? "").trim();
      const summary = (firstLine.length > 0 ? firstLine : desc).slice(0, 140);
      return {
        ...task,
        summary,
        snapshot: {
          description: desc,
          artifact: task.artifact ?? null,
          evaluation: task.evaluation ?? null,
          memoryRefs: (task.memoryRefs ?? []).slice(),
        },
      };
    },
    /** Cap is enforced by the tools layer (needs config); expose the count here. */
    activeTaskCount(workspace) {
      return activeTasks(workspace).length;
    },
    async archiveTask(workspace, id) {
      const t = tasks.get(id);
      if (t === void 0 || t.workspace !== workspace || !notArchivedTask(t)) return false;
      const t0 = now();
      await tasks.put(id, { ...t, archivedAt: t0, updatedAt: t0 });
      return true;
    },
    /**
     * pi-esr GC, adapted to the memory store. Mechanical, deterministic,
     * working-set-protected, archive-only (never hard-deletes — everything
     * archived stays re-fetchable, honouring pointer-salience):
     *   - TTL-expired memories beyond their `expiresAt` are archived;
     *   - over-cap workspaces evict the lowest-retention non-protected memories
     *     (lastAccess asc with createdAt fallback, hits asc, signal asc, age asc)
     *     until at the cap;
     *   - stable tasks past `config.gcStableRetentionDays` become `archived`;
     *   - links whose BOTH endpoints are gone (no active memory entity, no
     *     surviving task id) are removed (dangling graph edges).
     * The working set is never touched: memories referenced by an ACTIVE task
     * (`memoryRefs`), memories with kind `task`, task-anchored entities, and
     * already-indexed hits (`hits >= promoteHits`) are all protected.
     * @param workspace - workspace key, or falsy to sweep every open workspace.
     * @param config - effective plugin config (gcStableRetentionDays, promoteHits, maxMemoriesPerWorkspace).
     * @param opts - `dryRun: true` computes the full report without writing.
     * @returns a report of what would be / was archived and why.
     */
    async gc(workspace, config, { dryRun = false } = {}) {
      const conf = config ?? {};
      const retentionMs = (conf.gcStableRetentionDays ?? 120) * 24 * 60 * 60 * 1000;
      const cap = conf.maxMemoriesPerWorkspace ?? 2000;
      const promoteHits = conf.promoteHits ?? 3;
      const t0 = now();

      const workspaces = workspace
        ? [workspace]
        : [...new Set([...memories.entries(), ...tasks.entries(), ...links.entries()].map(([, v]) => v.workspace))];

      const report = {
        dryRun,
        workspaces,
        protectedMemories: 0,
        archivedMemories: [],
        archivedTasks: [],
        removedLinks: [],
      };

      for (const ws of workspaces) {
        const wsTasks = [...tasks.entries()].map(([, t]) => t).filter((t) => t.workspace === ws);
        const wsLinks = [...links.entries()].map(([, l]) => l).filter((l) => l.workspace === ws);

        const { activeMem, protectedMemories, archivedMemories } = await sweepWorkspaceMemories(ws, {
          cap,
          promoteHits,
          dryRun,
          t0,
          wsTasks,
        });
        report.protectedMemories += protectedMemories;
        report.archivedMemories.push(...archivedMemories);

        // ── stable-task retention (stable-task-evictable, archive-only) ─
        const retentionCutoff = t0 - retentionMs;
        for (const t of wsTasks) {
          if (t.state === "stable" && notArchivedTask(t) && t.updatedAt <= retentionCutoff) {
            if (!dryRun) await tasks.put(t.id, { ...t, archivedAt: t0 });
            report.archivedTasks.push({ id: t.id, name: truncateText(t.name, 60), reason: "stable-retention", workspace: ws });
          }
        }

        // ── dangling links (both endpoints gone) ────────────────────────
        const liveEntities = new Set();
        for (const m of activeMem) if (m.entity !== null) liveEntities.add(m.entity);
        for (const t of wsTasks) if (notArchivedTask(t)) liveEntities.add(t.id);
        for (const e of allEntities(ws)) liveEntities.add(e.id);
        for (const l of wsLinks) {
          if (!liveEntities.has(l.source) && !liveEntities.has(l.target)) {
            if (!dryRun) await links.delete(l.id);
            report.removedLinks.push({ id: l.id, source: l.source, relation: l.relation, target: l.target, reason: "dangling", workspace: ws });
          }
        }
      }

      return report;
    },
    // ── links ─────────────────────────────────────────────────────────
    addLink(link) {
      return links.put(link.id, link);
    },
    /** Idempotent variant: skip when the same (source, relation, target) edge
     *  already exists in the workspace — used by auto-wiring paths so repeated
     *  calls never duplicate a relation. */
    async addLinkOnce(link) {
      const dup = [...links.entries()]
        .map(([, l]) => l)
        .some(
          (l) =>
            l.workspace === link.workspace &&
            l.source === link.source &&
            l.target === link.target &&
            (l.relation ?? "") === (link.relation ?? ""),
        );
      if (!dup) await links.put(link.id, link);
      return !dup;
    },
    linksFor(workspace, entity) {
      return [...links.entries()]
        .map(([, l]) => l)
        .filter((l) => l.workspace === workspace && (l.source === entity || l.target === entity))
        .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    },
    allLinks(workspace) {
      return [...links.entries()].map(([, l]) => l).filter((l) => l.workspace === workspace);
    },
    // ── entities (esr_node) ───────────────────────────────────────────
    getEntity(workspace, id) {
      const e = entities.get(id);
      if (e === void 0 || e.workspace !== workspace) return void 0;
      return e;
    },
        /** Evidence-grounded beliefs for the workspace — derived, not persisted.
     *  A memory with hits>=2 IS an observation; proof = hits, span = created→updated. */
    listObservations(workspace) {
      return deriveObservations(allMemories(workspace));
    },
    /** Precomputed standing-answer cache (mental model). */
    getModel(ws) {
      return models.get(typeof ws === "string" ? ws : "");
    },
    async putModel(ws, row) {
      const key = typeof ws === "string" ? ws : "";
      const rec = { ...row, ws: typeof ws === "string" ? ws : "" };
      await models.put(key, rec);
      return rec;
    },
    async markModelDirty(ws) {
      const cur = models.get(ws);
      if (cur !== void 0) await models.put(ws, { ...cur, dirty: true });
    },
    listEntities(workspace) {
      return allEntities(workspace).sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    },
    putEntity(entity) {
      return entities.put(entity.id, entity);
    },
    async removeEntity(workspace, id) {
      const e = entities.get(id);
      if (e === void 0 || e.workspace !== workspace) return false;
      await entities.delete(id);
      return true;
    },
    // ── export / import (data contract, format "dsh-engram/export" v1) ─
    /**
     * Dump every row of the four memory tables — including archived memories /
     * tasks — so a backup or migration never loses provenance. `workspace`
     * restricts to one workspace; falsy dumps every workspace. The dump is the
     * plain contract a consumer (or a future dsh release) can round-trip back
     * through `importAll` — it carries `meta.format` + `meta.version` so
     * forwards-incompatible formats can be rejected by the importer.
     */
    exportAll(workspace) {
      const pick = (table) => [...table.entries()].map(([, v]) => v).filter((v) => v.workspace === workspace);
      const all = workspace
        ? { memories: pick(memories), tasks: pick(tasks), links: pick(links), entities: pick(entities) }
        : {
            memories: [...memories.entries()].map(([, v]) => v),
            tasks: [...tasks.entries()].map(([, v]) => v),
            links: [...links.entries()].map(([, v]) => v),
            entities: [...entities.entries()].map(([, v]) => v),
          };
      return {
        meta: { format: "dsh-engram/export", version: 1, exportedAt: now(), workspace: workspace ?? null },
        ...all,
      };
    },
    /**
     * Restore a dump produced by `exportAll` (same format/version), honoring
     * the same write-path invariants as `storeMemory`: memory text is run
     * through the deterministic secret redactor before it can land on disk.
     *
     * Modes:
     *   - `merge` (default) — idempotent: writes only rows whose id is absent,
     *     kept per-row (each row keeps its own `workspace`).
     *   - `replace` — wipes the given `workspace` from all four tables first,
     *     then writes only rows belonging to it (a full restore; the caller
     *     owns the destructive step).
     *
     * Bad rows never abort the whole import: structural/validation failures
     * (missing id/workspace, empty text, text over the char cap, id already
     * present in merge, workspace memory cap in merge) are skipped and listed
     * in the report. `dryRun: true` computes the identical plan without
     * writing a single row.
     *
     * @param payload - the dump (`{ meta?, memories?, tasks?, links?, entities? }`).
     * @param opts - `{ mode, dryRun, workspace, config }` (workspace mandatory for replace).
     * @returns { mode, dryRun, written: {table: n}, skipped: [{table,id,reason}] }
     */
    async importAll(payload, { mode = "merge", dryRun = false, workspace, config } = {}) {
      if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
        throw new EngramError("ENGRAM_INVALID_ARGS", "import payload must be an object (a dsh-engram/export dump)");
      }
      if (mode !== "merge" && mode !== "replace") {
        throw new EngramError("ENGRAM_INVALID_ARGS", "import mode must be 'merge' or 'replace'");
      }
      if (mode === "replace" && (typeof workspace !== "string" || workspace.length === 0)) {
        throw new EngramError("ENGRAM_INVALID_ARGS", "replace mode requires the workspace to restore into");
      }
      const maxMemoryChars = config?.maxMemoryChars ?? 1600;
      const maxPerWs = config?.maxMemoriesPerWorkspace ?? 2000;
      const tables = {
        memories: Array.isArray(payload.memories) ? payload.memories : [],
        tasks: Array.isArray(payload.tasks) ? payload.tasks : [],
        links: Array.isArray(payload.links) ? payload.links : [],
        entities: Array.isArray(payload.entities) ? payload.entities : [],
      };
      const written = { memories: 0, tasks: 0, links: 0, entities: 0 };
      const skipped = [];
      const rowTable = (name) => ({ memories, tasks, links, entities })[name];
      const rowsOf = (table, ws) => [...table.entries()].map(([, v]) => v).filter((v) => v.workspace === ws);

      // Destructive mode: drop every row of the target workspace up front
      // (planned under dryRun, executed otherwise).
      if (mode === "replace") {
        for (const [name, table] of Object.entries({ memories, tasks, links, entities })) {
          for (const row of rowsOf(table, workspace)) {
            if (!dryRun) await table.delete(row.id);
          }
        }
      }

      // Per-workspace running count of ACTIVE memories — the invariant the
      // workspace cap protects (index-block size); archived rows never count,
      // and the cap is per workspace, not global.
      const activeByWs = new Map();
      for (const [, m] of memories.entries()) {
        if (m.status === "active") activeByWs.set(m.workspace, (activeByWs.get(m.workspace) ?? 0) + 1);
      }

      const putRow = async (name, key, row) => {
        if (!dryRun) await rowTable(name).put(key, row);
      };

      // Schema defaults, mirroring storeMemory / the zod schemas: an imported
      // row must behave exactly like one that went through the live write path
      // (listMemories/recall only see status==="active", tasks need a state,
      // etc.) — so absent optional fields get their canonical default, never
      // `undefined`.
      const normalizeMemory = (row, key, ws, text) => ({
        kind: row.kind ?? "fact",
        tags: Array.isArray(row.tags) ? row.tags.slice() : [],
        entity: row.entity ?? null,
        seq: Number.isFinite(row.seq) ? row.seq : 0,
        ...row,
        id: key,
        workspace: ws,
        text,
        status: row.status ?? "active",
        hits: Number.isFinite(row.hits) ? row.hits : 0,
        lastAccessAt: row.lastAccessAt ?? null,
        filePath: row.filePath ?? null,
        signal: typeof row.signal === "number" ? row.signal : 0.5,
        supersedes: row.supersedes ?? null,
        contradicts: row.contradicts ?? null,
        source: row.source ?? null,
        conditions: row.conditions ?? null,
        expiresAt: row.expiresAt ?? null,
        sessionId: row.sessionId ?? "import",
        createdAt: Number.isFinite(row.createdAt) ? row.createdAt : now(),
        updatedAt: Number.isFinite(row.updatedAt) ? row.updatedAt : now(),
      });
      const normalizeTask = (row, key, ws) => ({
        ...row,
        id: key,
        workspace: ws,
        state: row.state ?? "draft",
        artifact: row.artifact ?? null,
        evaluation: row.evaluation ?? null,
        memoryRefs: Array.isArray(row.memoryRefs) ? row.memoryRefs.slice() : [],
        deps: Array.isArray(row.deps) ? row.deps.slice() : [],
        assignee: row.assignee ?? null,
        claimedAt: row.claimedAt ?? null,
        stateChangedAt: Number.isFinite(row.stateChangedAt) ? row.stateChangedAt : 0,
        archivedAt: row.archivedAt ?? null,
        sessionId: row.sessionId ?? "import",
        createdAt: Number.isFinite(row.createdAt) ? row.createdAt : now(),
        updatedAt: Number.isFinite(row.updatedAt) ? row.updatedAt : now(),
      });
      const normalizeLink = (row, key, ws) => ({
        ...row,
        id: key,
        workspace: ws,
        relation: row.relation ?? "relates-to",
        confidence: typeof row.confidence === "number" ? row.confidence : 1,
        sessionId: row.sessionId ?? "import",
        createdAt: Number.isFinite(row.createdAt) ? row.createdAt : now(),
      });
      const normalizeEntity = (row, key, ws) => ({
        ...row,
        id: key,
        workspace: ws,
        description: row.description ?? "",
        kind: row.kind ?? "",
        sessionId: row.sessionId ?? "import",
        createdAt: Number.isFinite(row.createdAt) ? row.createdAt : now(),
        updatedAt: Number.isFinite(row.updatedAt) ? row.updatedAt : now(),
      });

      for (const row of tables.memories) {
        const key = typeof row?.id === "string" && row.id.length > 0 ? row.id : "";
        const ws = typeof row?.workspace === "string" && row.workspace.length > 0 ? row.workspace : workspace;
        if (key === "") {
          skipped.push({ table: "memories", id: null, reason: "missing id" });
          continue;
        }
        if (mode === "merge" && memories.get(key) !== void 0) {
          skipped.push({ table: "memories", id: key, reason: "exists" });
          continue;
        }
        if (typeof ws !== "string" || ws.length === 0) {
          skipped.push({ table: "memories", id: key, reason: "missing workspace" });
          continue;
        }
        if (mode === "replace" && ws !== workspace) {
          skipped.push({ table: "memories", id: key, reason: "outside restored workspace" });
          continue;
        }
        const text = redactText(String(row.text ?? "")).trim();
        if (text.length === 0) {
          skipped.push({ table: "memories", id: key, reason: "empty text" });
          continue;
        }
        if ([...text].length > maxMemoryChars) {
          skipped.push({ table: "memories", id: key, reason: "over maxMemoryChars" });
          continue;
        }
        if (mode === "merge" && (row.status ?? "active") === "active" && (activeByWs.get(ws) ?? 0) >= maxPerWs) {
          skipped.push({ table: "memories", id: key, reason: "workspace memory cap" });
          continue;
        }
        if ((row.status ?? "active") === "active") activeByWs.set(ws, (activeByWs.get(ws) ?? 0) + 1);
        try {
          await putRow("memories", key, normalizeMemory(row, key, ws, text));
          written.memories += 1;
        } catch (error) {
          skipped.push({ table: "memories", id: key, reason: `invalid row: ${String(error?.message ?? error)}` });
        }
      }

      for (const [name, rows] of Object.entries({ tasks: tables.tasks, links: tables.links, entities: tables.entities })) {
        for (const row of rows) {
          const key = typeof row?.id === "string" && row.id.length > 0 ? row.id : "";
          if (key === "") {
            skipped.push({ table: name, id: null, reason: "missing id" });
            continue;
          }
          if (mode === "merge" && rowTable(name).get(key) !== void 0) {
            skipped.push({ table: name, id: key, reason: "exists" });
            continue;
          }
          const ws = typeof row?.workspace === "string" && row.workspace.length > 0 ? row.workspace : workspace;
          if (typeof ws !== "string" || ws.length === 0) {
            skipped.push({ table: name, id: key, reason: "missing workspace" });
            continue;
          }
          if (mode === "replace" && ws !== workspace) {
            skipped.push({ table: name, id: key, reason: "outside restored workspace" });
            continue;
          }
          const normalize = { tasks: normalizeTask, links: normalizeLink, entities: normalizeEntity }[name];
          try {
            await putRow(name, key, normalize(row, key, ws));
            written[name] += 1;
          } catch (error) {
            skipped.push({ table: name, id: key, reason: `invalid row: ${String(error?.message ?? error)}` });
          }
        }
      }

      return { mode, dryRun, written, skipped };
    },
    // ── usage / observability ────────────────────────────────────────
    /** Merge one tool-call event into the (workspace, day) rollup row. */
    async bumpUsage(workspace, day, { counts = {}, failures = 0, recall = {} }) {
      const id = `${workspace}::${day}`;
      const cur = usage.get(id);
      const row = cur ?? { id, workspace, day, counts: {}, failures: 0, recall: {}, updatedAt: 0 };
      for (const [k, v] of Object.entries(counts)) row.counts[k] = (row.counts[k] ?? 0) + v;
      row.failures += failures;
      for (const [k, v] of Object.entries(recall)) row.recall[k] = (row.recall[k] ?? 0) + v;
      row.updatedAt = Date.now();
      await usage.put(id, row);
      return row;
    },
    /** Usage rollup rows, oldest first (all workspaces when workspace is undefined). */
    usageRows(workspace) {
      const all = [...usage.entries()].map(([, r]) => r);
      return (workspace ? all.filter((r) => r.workspace === workspace) : all).sort((a, b) => a.day.localeCompare(b.day));
    },
    close() {
      return opened.close();
    },
  };
}
