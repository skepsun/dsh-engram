/**
 * dsh-engram client: browser API client for the /api/dsh-engram route family.
 * Plain same-origin fetch (the SSH panel's proven pattern) — no RPC, no
 * WebSocket. Every endpoint is loopback-fenced on the host side.
 */

import { activeLocale } from "./i18n";

export const API_PREFIX = "/api/dsh-engram";

export interface MemoryRecord {
  id: string;
  workspace: string;
  kind: string;
  text: string;
  tags: string[];
  entity: string | null;
  sessionId: string;
  seq: number;
  createdAt: number;
  updatedAt: number;
  hits: number;
  signal: number;
  status: "active" | "archived";
  expiresAt: number | null;
  /** Memory id this row supersedes (replacement-style update); null = none. */
  supersedes?: string | null;
  /** Memory id this row directly contradicts; null = none. */
  contradicts?: string | null;
  /** Provenance class: manual | session | report | upstream | handoff. */
  source?: string | null;
  /** Trigger/condition under which this memory should be recalled. */
  conditions?: string | null;
  /** Optional absolute file anchor. */
  filePath?: string | null;
  /** Last recall/access touch (epoch ms); null = never. */
  lastAccessAt?: number | null;
}

/** `POST /import` report (store.importAll) — written counts per table + skips. */
export interface ImportReport {
  mode: "merge" | "replace";
  dryRun: boolean;
  written: Record<string, number>;
  skipped: { table: string; id: string | null; reason: string }[];
}

export interface TaskRecord {
  id: string;
  workspace: string;
  name: string;
  description: string;
  state: "draft" | "active" | "stable";
  artifact: string | null;
  evaluation: string | null;
  memoryRefs: string[];
  createdAt: number;
  updatedAt: number;
  /** Beads-style dependency edges; blocks = waits on target. */
  deps: { id: string; kind: "blocks" | "relates-to" | "parent-of" }[];
  /** Claimer (agent id); non-null means someone owns the task. */
  assignee: string | null;
  claimedAt: number | null;
  /** Reversible compaction: rule summary + pre-compaction snapshot. */
  summary: string | null;
  snapshot: { description: string; artifact: string | null; evaluation: string | null; memoryRefs: string[] } | null;
}

export interface ToolStats {
  days: number;
  files: number;
  events: number;
  tools: Record<string, number>;
  buckets: Record<string, Record<string, number>>;
}

export interface MentalModelRecord {
  ws: string;
  content: string;
  generated_at: number;
  dirty: boolean;
  sources_hash: string;
}

export interface ObservationRecord {
  id: string;
  workspace: string;
  text: string;
  kind: "belief" | "pattern";
  proof: { count: number; sources: string[] };
  span: { first_seen_at: number; last_seen_at: number };
  negations: number;
  trend: "new" | "strengthening" | "stable" | "weakening" | "stale";
  tags: string[];
  entity: string | null;
  updated_at: number;
}

export interface LinkRecord {
  id: string;
  workspace: string;
  source: string;
  relation: string;
  target: string;
  confidence: number;
  createdAt: number;
}

/** Graph node registered by the model via esr_node (id = ent_<slug>). */
export interface EntityRecord {
  id: string;
  workspace: string;
  name: string;
  description: string;
  kind: string;
  createdAt: number;
  updatedAt: number;
}

export interface WorkspaceCounts {
  memories: number;
  tasks: number;
  links: number;
  nodes: number;
}

export interface EngramConfig {
  autoCapture: boolean;
  sessionSearch: boolean;
  autoRecallOnStart: boolean;
  autoRecallLimit: number;
  autoRecallMaxChars: number;
  autoCapturePerSession: number;
  indexMaxLines: number;
  indexMaxChars: number;
  minIndexSignal: number;
  promoteHits: number;
  expireDays: number;
  maxMemoriesPerWorkspace: number;
  gcEnabled: boolean;
  gcStableRetentionDays: number;
}

export interface GcStats {
  lastRun: number;
  archivedMemories: number;
  archivedTasks: number;
  removedLinks: number;
}

/** Context GC plane status (see lib/status.js + lib/api.js overview). */
export interface CompactionPresetStatus {
  presetId: string;
  path: string;
  action: "swapped" | "already" | "skipped" | "failed";
  reason?: string;
}

export interface CompactionStatus {
  host: "context-gc" | "default" | "unavailable" | "unknown" | "pending";
  web: {
    action: string;
    presets: CompactionPresetStatus[];
  };
}

export interface GcItem {
  id: string;
  workspace: string;
  reason: string;
  kind?: string;
  text?: string;
  name?: string;
  source?: string;
  relation?: string;
  target?: string;
}

export interface GcReport {
  dryRun: boolean;
  workspaces: string[];
  protectedMemories: number;
  archivedMemories: GcItem[];
  archivedTasks: GcItem[];
  removedLinks: GcItem[];
}

export interface IndexCost {
  chars: number;
  tokens: number;
  lines: number;
}

export interface UsageDay {
  workspace: string;
  day: string;
  counts: Record<string, number>;
  failures: number;
  recall: Record<string, number>;
}

export interface UsageRatios {
  calls: number;
  esrCalls: number;
  memCalls: number;
  esrRatio: number | null;
  recallHitRate: number | null;
  recallHitsPerQuery: number | null;
  detailFollowRate: number | null;
}

/** One finalized Context Ledger bucket (see lib/ledger.js). */
export interface LedgerBucket {
  sessions: number;
  requests: number;
  injectedChars: number;
  avoidedChars: number;
  rewriteCount: number;
  rewriteChars: number;
  injectedTokens: number;
  avoidedTokens: number;
  netChars: number;
  netTokens: number;
  rewritesCostChars: number;
}

export interface LedgerSnapshot {
  version: number;
  updatedAt: number;
  charsPerToken: number;
  cacheDiscount: number;
  openSessions: number;
  totals: LedgerBucket;
  byWorkspace: Record<string, LedgerBucket>;
  byDay: Array<LedgerBucket & { day: string }>;
}

export interface EngramStats {
  workspace: string | null;
  byDay: UsageDay[];
  totals: { counts: Record<string, number>; failures: number; recall: Record<string, number> };
  ratios: UsageRatios;
  /** Context Ledger snapshot; null/absent when `ledgerEnabled:false`. */
  ledger?: LedgerSnapshot | null;
  /** JIT push counters (process-local diagnostic). */
  jit?: { pushes: number; byKind: Record<string, number>; sessions: number } | null;
}

export interface EngramOverview {
  workspaces: Record<string, WorkspaceCounts>;
  kinds: Record<string, number>;
  totals: WorkspaceCounts;
  indexes: Record<string, IndexCost>;
  captures: { total: number; git: number; file: number; error: number; preference: number };
  gc: GcStats;
  compaction: CompactionStatus;
  config: EngramConfig;
  /** Context Ledger snapshot; null/absent when `ledgerEnabled:false`. */
  ledger?: LedgerSnapshot | null;
}

/** Wire view of the `dsh-engram` settings namespace served by our own
 *  `/api/dsh-engram/settings` route (mirrors the host settings describe
 *  descriptor so the config card keeps the same semantics as the RPC
 *  transport it replaces). */
export interface SettingsNamespaceView {
  ns: string;
  value?: unknown;
  base?: unknown;
  user?: unknown;
  revision?: number;
  applies?: "live" | "restart";
}

/** One path-addressed edit to the namespace's user section. */
export interface SettingsMutation {
  op: "set" | "unset";
  path: string[];
  value?: unknown;
}

/** Cost + count metadata for one injected block. */
export interface BlockMeta {
  chars: number;
  tokens: number;
  lines: number;
}

/** Exact [ENGRAM] + [ESR] blocks as injected into a session for one workspace. */
export interface InjectPreview {
  workspace: string;
  engram: string;
  esr: string;
  meta: {
    engram: BlockMeta;
    esr: BlockMeta;
    counts: { memories: number; tasks: number; links: number; nodes: number };
  };
}

/** Error carrying the route's JSON error message. */
export class EngramApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EngramApiError";
  }
}

/** One row of the skill-export approval queue (GET /api/dsh-engram/approvals). */
export interface ApprovalItem {
  id: string;
  workspace?: string;
  name: string;
  description: string;
  approved: boolean;
  evidence: number;
  lastVerifiedAt: number | null;
}

async function readJson<T>(response: Response): Promise<T> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new EngramApiError(`HTTP ${response.status}: invalid JSON response`);
  }
  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null && typeof (body as { error?: unknown }).error === "string"
        ? (body as { error: string }).error
        : `HTTP ${response.status}`;
    throw new EngramApiError(message);
  }
  return body as T;
}

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text === "" ? "" : `?${text}`;
}

export class EngramApi {
  async overview(): Promise<EngramOverview> {
    // NB: readJson expects a Response, not a Promise — always await fetch first.
    return readJson(await fetch(`${API_PREFIX}/overview`));
  }

  async memories(opts: { workspace?: string; q?: string; kind?: string; status?: string; limit?: number } = {}): Promise<{ items: MemoryRecord[] }> {
    return readJson(
      await fetch(`${API_PREFIX}/memories${query({ workspace: opts.workspace, q: opts.q, kind: opts.kind, status: opts.status, limit: opts.limit })}`),
    );
  }

  async tasks(workspace: string, includeStable = false): Promise<{ items: TaskRecord[] }> {
    return readJson(await fetch(`${API_PREFIX}/tasks${query({ workspace, includeStable: includeStable ? "1" : undefined })}`));
  }

  /**
   * v0.8-D approvals: evidence-passed procedures the exporter would write, split
   * into approved/pending. The server recomputes it from the same planner the
   * CLI uses, so a click here can never approve something `skill export` skips.
   */
  async approvals(workspace: string): Promise<{ items: ApprovalItem[] }> {
    return readJson(await fetch(`${API_PREFIX}/approvals${query({ workspace })}`));
  }

  async setApproval(workspace: string, id: string, action: "approve" | "revoke", note?: string): Promise<{ items: ApprovalItem[] }> {
    return readJson(
      await fetch(`${API_PREFIX}/approvals`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workspace, id, action, note }),
      }),
    );
  }

  /** Real tool-call rollup over recent session logs (host /toolstats). */
  async toolStats(days = 14): Promise<ToolStats> {
    return readJson(await fetch(`${API_PREFIX}/toolstats?days=${days}`));
  }

  async createTask(workspace: string, name: string, description = ""): Promise<{ task: TaskRecord }> {
    return readJson(
      await fetch(`${API_PREFIX}/tasks`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workspace, name, description }),
      }),
    );
  }

  async closeTask(
    workspace: string,
    id: string,
    evidence: { artifact?: string; evaluation?: string; memoryRefs?: string[] },
  ): Promise<{ ok: boolean; state: "active" | "stable"; gaps?: string[]; artifactReason?: string }> {
    return readJson(
      await fetch(`${API_PREFIX}/tasks/close`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          workspace,
          id,
          artifact: evidence.artifact ?? "",
          evaluation: evidence.evaluation ?? "",
          memory_refs: evidence.memoryRefs ?? [],
        }),
      }),
    );
  }

  async dropTask(
    workspace: string,
    id: string,
    force = false,
  ): Promise<{ ok: boolean; id: string; state: string; archived: boolean }> {
    return readJson(
      await fetch(`${API_PREFIX}/tasks/drop`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workspace, id, force }),
      }),
    );
  }

  async links(workspace: string): Promise<{ items: LinkRecord[] }> {
    return readJson(await fetch(`${API_PREFIX}/links${query({ workspace })}`));
  }

  async nodes(workspace: string): Promise<{ items: EntityRecord[] }> {
    return readJson(await fetch(`${API_PREFIX}/nodes${query({ workspace })}`));
  }

  async observations(workspace: string): Promise<{ items: ObservationRecord[] }> {
    return readJson(await fetch(`${API_PREFIX}/observations${query({ workspace })}`));
  }

  async model(workspace = ""): Promise<{ model: MentalModelRecord }> {
    // The standing summary is rendered server-side: ask for the GUI language.
    // The cached row and the esr_model tool output stay language-neutral (zh).
    const lang = activeLocale().toLowerCase().startsWith("ru") ? "ru" : "zh";
    return readJson(await fetch(`${API_PREFIX}/model${query({ workspace, lang })}`));
  }

  async stats(workspace?: string): Promise<EngramStats> {
    return readJson(await fetch(`${API_PREFIX}/stats${query({ workspace })}`));
  }

  async config(): Promise<EngramConfig> {
    return readJson(await fetch(`${API_PREFIX}/config`));
  }

  async preview(workspace: string): Promise<InjectPreview> {
    return readJson(await fetch(`${API_PREFIX}/preview${query({ workspace })}`));
  }

  async archive(id: string, workspace: string): Promise<void> {
    await readJson(
      await fetch(`${API_PREFIX}/memories/archive`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, workspace }),
      }),
    );
  }

  async confirm(id: string, workspace: string): Promise<void> {
    await readJson(
      await fetch(`${API_PREFIX}/memories/confirm`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, workspace }),
      }),
    );
  }

  async remove(id: string, workspace: string): Promise<void> {
    await readJson(
      await fetch(`${API_PREFIX}/memories/delete`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, workspace }),
      }),
    );
  }

  async gc(workspace: string | undefined, dryRun: boolean): Promise<{ report: GcReport }> {
    return readJson(
      await fetch(`${API_PREFIX}/gc`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...(workspace ? { workspace } : {}),
          dryRun,
        }),
      }),
    );
  }

  /**
   * Data contract (issue #3) — dump the selected workspace, or every
   * workspace when omitted, as a `dsh-engram/export` v1 payload. The same
   * format `POST /import` restores, so the dump is a portable backup.
   */
  async exportData(workspace?: string): Promise<unknown> {
    return readJson(await fetch(`${API_PREFIX}/export${query({ workspace })}`));
  }

  /**
   * Data contract (issue #3) — restore a dump. `merge` adds missing rows
   * (idempotent), `replace` wipes the target workspace first (the host then
   * requires `confirm: "restore"`). `dryRun` plans without writing.
   */
  async importData(body: {
    payload: unknown;
    mode: "merge" | "replace";
    dryRun?: boolean;
    workspace?: string;
    confirm?: "restore";
  }): Promise<ImportReport> {
    return readJson(
      await fetch(`${API_PREFIX}/import`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
    );
  }

  /** Settings card transport — read the `dsh-engram` namespace through our
   *  own HTTP API instead of the host connection/remote RPC. */
  async getSettings(): Promise<{ namespaces: SettingsNamespaceView[] }> {
    return readJson(await fetch(`${API_PREFIX}/settings`));
  }

  /** Settings card transport — persist one or more path ops into the
   *  `dsh-engram` namespace. Non-2xx surfaces the server's message. */
  async updateSettings(ops: SettingsMutation[], expectedRevision?: number): Promise<{ ok: boolean }> {
    const response = await fetch(`${API_PREFIX}/settings`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ops,
        ...(expectedRevision !== undefined ? { expectedRevision } : {}),
      }),
    });
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      // fall through to the status-line error below
    }
    if (!response.ok) {
      const err = body as { error?: unknown } | null;
      const message =
        typeof err?.error === "string"
          ? err.error
          : typeof err?.error === "object" && err.error !== null && typeof (err.error as { message?: unknown }).message === "string"
            ? (err.error as { message: string }).message
            : `HTTP ${response.status}`;
      throw new EngramApiError(message);
    }
    return (body ?? { ok: true }) as { ok: boolean };
  }
}
