/**
 * dsh-engram client: the Settings → "Engram 记忆" page (settings.section).
 *
 * Reads the real store through the /api/dsh-engram route family and renders:
 *   - overview stat cards (counts, capture totals, per-workspace index cost)
 *   - memory search/filter table with archive/delete actions
 *   - the ESR task board (state + evidence gaps) and the relation list
 *   - the interactive force-directed relation graph (EngramGraph)
 *   - the plugin settings card (设置 tab) — the same card DSH's older
 *     Plugins → 配置 tab hosted through `settings.plugin.item`; DSH 0.2.1
 *     dropped that slot, so the knobs live here now
 *
 * Plain React + inline styles — no UI-primitives import (bundle-purity gate).
 */

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { EngramGraph } from "./EngramGraph";
import { EngramPreview } from "./EngramPreview";
import { EvidenceRing } from "./EvidenceRing";
import { EngramTelemetry } from "./EngramTelemetry";
import { EngramConfigCard, type EngramConfigValue } from "./EngramConfigCard";
import type { EngramScope } from "./scope";
import { EngramDetail, type DetailTarget } from "./EngramDetail";
import type { EngramApi, EngramConfig, EngramOverview, ImportReport, MemoryRecord, TaskRecord, LinkRecord, EntityRecord, GcReport, ApprovalItem } from "./api";
import { useEngramTheme } from "./theme";
import { POLL_MS, taskGaps } from "./esrModel";

import { tr } from "./i18n";
export interface EngramSectionFace {
  api: EngramApi;
  t: (key: string) => string;
  /** Settings transport for the 设置 tab (the plugin's own namespace seam). */
  scope?: EngramScope<EngramConfigValue>;
}

/** Compact signed token count for the ledger stat card (+saved / −spent). */
function signedTokens(n: number): string {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  const abs = Math.abs(n);
  return abs >= 1000 ? `${sign}${(abs / 1000).toFixed(1)}k` : `${sign}${abs}`;
}

const KIND_COLORS: Record<string, string> = {
  preference: "#b45309",
  episode: "#0e7490",
  decision: "#2563eb",
  error: "#dc2626",
  procedure: "#7c3aed",
  fact: "#059669",
  insight: "#d97706",
  handoff: "#0891b2",
  task: "#4f46e5",
};

const KIND_LABEL: Record<string, string> = {
  preference: tr("偏好"),
  decision: tr("决定"),
  error: tr("错误"),
  procedure: tr("流程"),
  fact: tr("事实"),
  insight: tr("洞察"),
  handoff: tr("交接"),
  task: tr("任务"),
};
const kindLabel = (kind: string): string => tr(KIND_LABEL[kind] ?? kind);

const s = {
  root: { padding: "2px 4px 40px" },
  h1: { fontSize: 20, fontWeight: 700, margin: "0 0 4px" },
  sub: { color: "var(--dsh-color-muted, #6b7280)", fontSize: 12, margin: "0 0 16px" },
  stats: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8, marginBottom: 16 },
  card: {
    border: "1px solid var(--dsh-color-border, #e5e7eb)",
    borderRadius: 12,
    padding: "10px 12px",
    background: "var(--dsh-color-surface, #ffffff)",
    boxShadow: "0 1px 2px rgba(15,23,42,.04), 0 2px 8px rgba(15,23,42,.03)",
  },
  cardNum: { fontSize: 22, fontWeight: 700, lineHeight: 1.2 },
  cardLabel: { color: "var(--dsh-color-muted, #6b7280)", fontSize: 11, marginTop: 2 },
  row: { display: "flex", gap: 8, flexWrap: "wrap" as const, alignItems: "center", marginBottom: 12 },
  input: {
    border: "1px solid var(--dsh-color-border, #d1d5db)",
    borderRadius: 6,
    padding: "5px 8px",
    fontSize: 13,
    background: "var(--dsh-color-surface, #fff)",
    color: "inherit",
  },
  btn: {
    border: "1px solid var(--dsh-color-border, #d1d5db)",
    borderRadius: 8,
    padding: "5px 11px",
    fontSize: 12,
    cursor: "pointer",
    background: "var(--dsh-color-surface, #fff)",
    transition: "background .15s ease, border-color .15s ease",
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
    transition: "opacity .15s ease",
  },
  table: { width: "100%", borderCollapse: "collapse" as const, fontSize: 12.5, tableLayout: "fixed" as const },
  clamp3: { display: "-webkit-box" as const, WebkitLineClamp: 3, WebkitBoxOrient: "vertical" as const, overflow: "hidden", maxHeight: 60, minHeight: 18, lineHeight: 1.5, wordBreak: "break-word" as const, whiteSpace: "normal" as const },
  expanded: { whiteSpace: "pre-wrap" as const, wordBreak: "break-word" as const, lineHeight: 1.5 },
  linkBtn: { border: "none", background: "none", padding: 0, fontSize: 11.5, cursor: "pointer", color: "var(--dsh-color-primary, #2563eb)", textDecoration: "underline" as const },
  pageBar: { display: "flex", alignItems: "center", gap: 8, marginTop: 8, fontSize: 12.5, color: "var(--dsh-color-muted, #6b7280)", flexWrap: "wrap" as const },
  tabBar: {
    display: "inline-flex",
    gap: 4,
    padding: 3,
    background: "var(--dsh-color-hover-bg, #f3f4f6)",
    borderRadius: 999,
    marginBottom: 14,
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
    transition: "background .16s ease, color .16s ease",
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
    boxShadow: "0 1px 3px rgba(15,23,42,.10)",
  },
  th: {
    textAlign: "left" as const,
    padding: "6px 8px",
    borderBottom: "1px solid var(--dsh-color-border, #e5e7eb)",
    color: "var(--dsh-color-muted, #6b7280)",
    fontWeight: 600,
    whiteSpace: "nowrap" as const,
  },
  td: { padding: "6px 8px", borderBottom: "1px solid var(--dsh-color-border, #f3f4f6)", verticalAlign: "top" as const },
  wsHead: {
    padding: "8px 8px 4px",
    fontSize: 12.5,
    fontWeight: 600,
    color: "var(--dsh-color-muted, #4b5563)",
    background: "var(--dsh-color-hover-bg, #f3f4f6)",
    borderBottom: "1px solid var(--dsh-color-border, #e5e7eb)",
  },
  badge: { display: "inline-block", borderRadius: 5, padding: "1px 6px", fontSize: 11, color: "#fff", whiteSpace: "nowrap" as const },
  tag: {
    display: "inline-block",
    borderRadius: 4,
    padding: "0 5px",
    fontSize: 11,
    marginRight: 4,
    background: "var(--dsh-color-hover-bg, #f3f4f6)",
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
    boxShadow: "0 1px 2px rgba(15,23,42,.03)",
  },
  relRow: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap" as const,
    padding: "5px 8px",
    borderRadius: 10,
    border: "1px solid var(--dsh-color-border, #f3f4f6)",
    background: "var(--dsh-color-hover-bg, #f8fafc)",
  },
  nodePill: {
    display: "inline-flex",
    alignItems: "center",
    maxWidth: 220,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
    borderRadius: 8,
    padding: "2px 9px",
    fontSize: 12,
    fontWeight: 600,
    background: "rgba(99,102,241,.12)",
    color: "#4338ca",
  },
};

function fmtDate(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}-${dd} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Memories per page in the memory table (workspace pager stays separate). */
const MEM_PAGE_SIZE = 20;

/** 0.123 -> "12.3%"; null -> "–"（无样本）。 */

type MemRow = { kind: "head"; ws: string; count: number } | { kind: "row"; m: MemoryRecord };

function daysLeft(ts: number | null): string {
  if (ts === null || ts === void 0) return "∞";
  const days = Math.ceil((ts - Date.now()) / 86400000);
  return days > 0 ? `${days}d` : "expired";
}

function StatCard({ num, label }: { num: string; label: string }) {
  return (
    <div style={s.card}>
      <div style={s.cardNum}>{num}</div>
      <div style={s.cardLabel}>{label}</div>
    </div>
  );
}

/** Group workspace-tagged rows (memories/tasks/links), most rows first. */
function groupByWorkspace<T extends { workspace: string }>(items: T[]): Array<[string, T[]]> {
  const groups = new Map<string, T[]>();
  for (const m of items) {
    const list = groups.get(m.workspace) ?? [];
    list.push(m);
    groups.set(m.workspace, list);
  }
  return [...groups.entries()].sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]),
  );
}

export function EngramSection({ api, t, scope }: EngramSectionFace) {
  const [overview, setOverview] = useState<EngramOverview | null>(null);
  const [memories, setMemories] = useState<MemoryRecord[]>([]);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [links, setLinks] = useState<LinkRecord[]>([]);
  const [nodes, setNodes] = useState<EntityRecord[]>([]);
  /** v0.8-D: procedures whose evidence passed and that wait for a human yes. */
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [approvalBusy, setApprovalBusy] = useState<string | null>(null);
  const [detail, setDetail] = useState<DetailTarget | null>(null);
  const [detailNotice, setDetailNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<string>("");
  const [kind, setKind] = useState<string>("");
  const [status, setStatus] = useState<string>("active");
  const [q, setQ] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [memPage, setMemPage] = useState(0);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  /** 批量操作（issue #19）：已勾选记忆，键为 `${workspace}\u0000${id}`（同 id 不会跨工作区冲突）。 */
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [batchBusy, setBatchBusy] = useState(false);
  const [view, setView] = useState<"mem" | "esr" | "preview" | "telemetry" | "config">("mem");
  const [esrGraph, setEsrGraph] = useState(false);
  const [gcDryRun, setGcDryRun] = useState(true);
  const [gcReport, setGcReport] = useState<GcReport | null>(null);
  const [gcRunning, setGcRunning] = useState(false);
  // ESR GUI 新建 / 关闭表单
  const [newTaskWs, setNewTaskWs] = useState("");
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskBusy, setNewTaskBusy] = useState(false);
  const [closeFor, setCloseFor] = useState<string | null>(null);
  const [closeArtifact, setCloseArtifact] = useState("");
  const [closeEval, setCloseEval] = useState("");
  const [closeRefs, setCloseRefs] = useState("");
  const [closeBusy, setCloseBusy] = useState(false);
  // 数据备份（issue #3）：GET /export 下载 / POST /import 恢复（merge 幂等、replace 需二次确认）
  const [importDump, setImportDump] = useState<unknown>(null);
  const [importName, setImportName] = useState<string>("");
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [importDryRun, setImportDryRun] = useState(true);
  const [importReplaceOk, setImportReplaceOk] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const ov = await api.overview();
      setOverview(ov);
      // workspace === "" → 全部工作区：stat 卡显示全局总数，表格按工作区分组
      // 完整展示所有记忆（默认视图）；选中某个工作区时各卡片与表格跟随该工作区。
      const wsList = workspace ? [workspace] : Object.keys(ov.workspaces);
      const approvalGroups = await Promise.all(wsList.map((w) => api.approvals(w).catch(() => ({ items: [] as ApprovalItem[] }))));
      const [mem, taskGroups, linkGroups, nodeGroups] = await Promise.all([
        api.memories({
          workspace: workspace || undefined,
          q: q || undefined,
          kind: kind || undefined,
          status: status === "all" ? undefined : status,
        }),
        Promise.all(wsList.map((w) => api.tasks(w, true))),
        Promise.all(wsList.map((w) => api.links(w))),
        Promise.all(wsList.map((w) => api.nodes(w))),
      ]);
      setMemories(mem.items);
      setTasks(taskGroups.flatMap((x) => x.items));
      setLinks(linkGroups.flatMap((x) => x.items));
      setNodes(nodeGroups.flatMap((x) => x.items));
      setApprovals(approvalGroups.flatMap((x) => x.items));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [api, workspace, q, kind, status]);

  useEffect(() => {
    void refresh();
    // Keep the settings lists current while the agent works elsewhere (agent
    // may add tasks/memories at any moment). Same shared interval as the
    // board/dock so the surfaces can't drift apart (see esrModel POLL_MS).
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  const workspaces = useMemo(() => (overview ? Object.keys(overview.workspaces) : []), [overview]);
  const kindsPresent = useMemo(() => (overview ? Object.keys(overview.kinds) : []), [overview]);
  /** 注入预览默认挑「内容最多」的工作区——否则默认会落到 Object.keys 第一个（可能是空区），
   * 导致 [ENGRAM] 块空白误导为「没有记忆」。显式选中工作区时跟随用户选择。 */
  const previewDefault = useMemo(() => {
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

  // Resolve node/task ids to display names for graph-style relation rows.
  const nameOf = useMemo(() => {
    const map = new Map<string, string>();
    for (const n of nodes) map.set(n.id, n.name);
    for (const t of tasks) map.set(t.id, t.name);
    return (id: string) => map.get(id) ?? id;
  }, [nodes, tasks]);

  /**
   * 替换 / 冲突链（issue #3）：m.supersedes 指向被替代的旧行。在已加载列表里
   * 反查一次，表格行挂「已替换」徽标，详情页沿链双向跳转。
   */
  const supersedeIndex = useMemo(() => {
    const replacedBy = new Map<string, MemoryRecord[]>();
    const contradictedBy = new Map<string, MemoryRecord[]>();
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

  // 新建任务的默认工作区：未选具体工作区且未手动选过时，取第一个。
  useEffect(() => {
    if (!newTaskWs && workspaces.length > 0 && !workspace) setNewTaskWs(workspaces[0]);
  }, [newTaskWs, workspaces, workspace]);
  const cfg: EngramConfig | null = overview?.config ?? null;

  const act = async (fn: () => Promise<void>) => {
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  /** Inline full-text toggle for a memory row. */
  const toggleExpand = (id: string) => {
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
      const { report } = await api.gc(workspace || undefined, gcDryRun);
      setGcReport(report);
      if (!gcDryRun) await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setGcRunning(false);
    }
  };

  /** 数据备份（issue #3）：下载当前工作区（或全部）的 export 转储。 */
  const downloadExport = async () => {
    setDataError(null);
    try {
      const dump = await api.exportData(workspace || undefined);
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safe = (workspace || "all").replace(/[^a-zA-Z0-9._-]+/g, "_");
      a.href = url;
      a.download = `dsh-engram-export-${safe}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setDataError(e instanceof Error ? e.message : String(e));
    }
  };

  /** 数据备份：选中导出文件（先解析，不写入）。 */
  const pickImportFile = async (file: File | null) => {
    setDataError(null);
    setImportReport(null);
    setImportDump(null);
    setImportName("");
    if (!file) return;
    try {
      const text = await file.text();
      setImportDump(JSON.parse(text) as unknown);
      setImportName(file.name);
    } catch (e) {
      setDataError(tr("无法解析 {0}：{1}", { "0": file.name, "1": e instanceof Error ? e.message : String(e) }));
    }
  };

  /** 数据备份：执行导入（dry-run 先看报告；replace 需勾选确认）。 */
  const runImport = async () => {
    if (importDump === null) return;
    if (importMode === "replace" && !importReplaceOk) {
      setDataError(tr("替换模式会先清空目标工作区 — 请先勾选确认"));
      return;
    }
    setImportBusy(true);
    setDataError(null);
    try {
      const report = await api.importData({
        payload: importDump,
        mode: importMode,
        dryRun: importDryRun,
        workspace: workspace || undefined,
        confirm: importMode === "replace" ? "restore" : undefined,
      });
      setImportReport(report);
      if (!report.dryRun) await refresh();
    } catch (e) {
      setDataError(e instanceof Error ? e.message : String(e));
    } finally {
      setImportBusy(false);
    }
  };

  /** Page through workspaces one at a time (prev/next pager, 按工作区分页). */
  /** Table rows: grouped by workspace in the 全部工作区 view, flat otherwise. */
  const groupedRows: Array<[string, MemoryRecord[]]> =
    workspace === "" ? groupByWorkspace(memories) : [[workspace, memories]];
  const taskGroups: Array<[string, TaskRecord[]]> = workspace === "" ? groupByWorkspace(tasks) : [[workspace, tasks]];
  const linkGroups: Array<[string, LinkRecord[]]> = workspace === "" ? groupByWorkspace(links) : [[workspace, links]];
  const nodeGroups: Array<[string, EntityRecord[]]> = workspace === "" ? groupByWorkspace(nodes) : [[workspace, nodes]];

  /** Flatten grouped memories into paged table rows (workspace header + rows). */
  const flatRows: MemRow[] = [];
  for (const [ws, items] of groupedRows) {
    if (workspace === "") flatRows.push({ kind: "head", ws, count: items.length });
    for (const m of items) flatRows.push({ kind: "row", m });
  }
  const memPageCount = Math.max(1, Math.ceil(flatRows.length / MEM_PAGE_SIZE));
  const memPageSafe = Math.min(memPage, memPageCount - 1);
  const memPageRows = flatRows.slice(memPageSafe * MEM_PAGE_SIZE, (memPageSafe + 1) * MEM_PAGE_SIZE);

  const selKey = (m: MemoryRecord) => `${m.workspace}\u0000${m.id}`;
  const filteredMems: MemoryRecord[] = [];
  for (const r of flatRows) if (r.kind === "row") filteredMems.push(r.m);
  const pageMems: MemoryRecord[] = [];
  for (const r of memPageRows) if (r.kind === "row") pageMems.push(r.m);
  const selectedMems = filteredMems.filter((m) => selected.has(selKey(m)));
  const pageAllSelected = pageMems.length > 0 && pageMems.every((m) => selected.has(selKey(m)));

  const toggleSelect = (m: MemoryRecord) =>
    setSelected((prev) => {
      const next = new Set(prev);
      const k = selKey(m);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  const selectMany = (list: MemoryRecord[], on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const m of list) {
        if (on) next.add(selKey(m));
        else next.delete(selKey(m));
      }
      return next;
    });

  /** 对勾选项批量归档/删除：只弹一次确认；逐条调用现有接口，汇总失败数。 */
  const isPending = (m: MemoryRecord) => m.tags.includes("pending");
  const selectedPending = selectedMems.filter(isPending);
  const pendingMems = filteredMems.filter(isPending);

  /** 待确认区：确认后移除 pending 标签，才会进入 [ENGRAM] 索引。逐条调用，免弹窗。 */
  const confirmMems = async (list: MemoryRecord[]) => {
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
    setSelected(new Set());
    setBatchBusy(false);
    if (failed > 0) setError(tr("批量操作失败 {0}/{1} 条：{2}", { "0": failed, "1": list.length, "2": lastErr }));
    await refresh();
  };

  const runBatch = async (op: "archive" | "delete") => {
    const targets = selectedMems;
    if (targets.length === 0 || batchBusy) return;
    const sample = targets.slice(0, 3).map((m) => `- ${m.text.slice(0, 40)}`).join("\n");
    const msg =
      op === "delete"
        ? tr("永久删除选中的 {0} 条记忆?\n{1}", { "0": targets.length, "1": sample })
        : tr("归档选中的 {0} 条记忆?\n{1}", { "0": targets.length, "1": sample });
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
    setSelected(new Set());
    setBatchBusy(false);
    if (failed > 0) setError(tr("批量操作失败 {0}/{1} 条：{2}", { "0": failed, "1": targets.length, "2": lastErr }));
    await refresh();
  };

  // 记忆分页：筛选条件变化回到第 1 页；数据变化后越界则收拢到最后一页。
  useEffect(() => {
    setMemPage(0);
    setSelected(new Set());
  }, [workspace, status, kind, q]);
  useEffect(() => {
    if (memPage >= memPageCount) setMemPage(Math.max(0, memPageCount - 1));
  }, [memPage, memPageCount]);

  /** v0.8-D: 人在 GUI 里点头/收回——写文件给宿主广告的只有这一步。 */
  const toggleApproval = async (item: ApprovalItem) => {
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

  /** GUI 新建任务（POST /api/dsh-engram/tasks），默认落到当前选中的工作区。 */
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

  /** GUI 关闭任务：填 artifact/evaluation/memory_refs 后交给宿主证据门。 */
  const submitClose = async (task: TaskRecord) => {
    setCloseBusy(true);
    setError(null);
    try {
      const refs = closeRefs.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
      const out = await api.closeTask(task.workspace, task.id, {
        artifact: closeArtifact,
        evaluation: closeEval,
        memoryRefs: refs,
      });
      if (out.state === "active") {
        setError(tr("证据仍有缺口：{0}{1} — 任务保持 ACTIVE，补齐后再提交", { "0": (out.gaps ?? []).join(", "), "1": out.artifactReason ? `（${out.artifactReason}）` : "" }));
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

  const openMemory = (id: string) => {
    const m = memories.find((mem) => mem.id === id);
    if (m) {
      setDetail({ kind: "memory", memory: m });
      setDetailNotice(null);
    } else {
      setDetailNotice(tr("记忆 {0} 不在当前加载列表 — 切换到「记忆」页加载后可用", { "0": id }));
    }
  };
  const openTask = (id: string) => {
    setDetail({ kind: "task", id });
    setDetailNotice(null);
  };
  const openNode = (id: string) => {
    setDetail({ kind: "node", id });
    setDetailNotice(null);
  };

  const indexCost = workspace && overview ? overview.indexes[workspace] : null;
  const gc = overview?.gc ?? null;
  const wsCounts = workspace && overview ? overview.workspaces[workspace] ?? null : null;
  const { vars } = useEngramTheme();

  return (
    <div style={{ ...s.root, ...vars }}>
      <h1 style={s.h1}>{tr("Engram 记忆")}</h1>
      <p style={s.sub}>
        {tr("跨会话记忆 · 零 LLM 自动捕获 · 符号索引渐进披露 — 数据源 ~/.dsh/storages/dsh_engram.json")}</p>

      {error && <div style={s.error}>{t("error")}: {error}</div>}

      <div style={s.tabBar}>
        <button style={view === "mem" ? s.tabActive : s.tab} onClick={() => setView("mem")}>{tr("记忆")}</button>
        <button style={view === "esr" ? s.tabActive : s.tab} onClick={() => setView("esr")}>{tr("ESR（任务 · 节点 · 关系）")}</button>
        <button style={view === "preview" ? s.tabActive : s.tab} onClick={() => setView("preview")}>{tr("注入预览")}</button>
        <button style={view === "telemetry" ? s.tabActive : s.tab} onClick={() => setView("telemetry")}>{tr("遥测")}</button>
        <button style={view === "config" ? s.tabActive : s.tab} onClick={() => setView("config")}>{tr("设置")}</button>
      </div>

      {view !== "config" && (
      <div style={{ ...s.row, marginTop: 2 }}>
        <span style={{ fontWeight: 700, fontSize: 13 }}>{tr("工作区：")}</span>
        <select style={s.input} value={workspace} onChange={(e) => setWorkspace(e.target.value)}>
          <option value="">{tr("全部工作区")}</option>
          {workspaces.map((ws) => (
            <option key={ws} value={ws}>{ws}（{overview?.workspaces[ws]?.memories ?? 0} {tr(" 条）")}</option>
          ))}
        </select>
      </div>
      )}

      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 auto", minWidth: 0 }}>

      {view === "mem" && approvals.length > 0 && (
        <div style={{ ...s.card, marginBottom: 12, borderColor: "#f0c36d" }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            {tr("Playbook 待批准（{0} 条 / 共 {1}）", { "0": approvals.filter((a) => !a.approved).length, "1": approvals.length })}</div>
          <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>
            {tr("证据已过关（≥3 次验证、14 天内）。写文件给宿主广告需要你点头 —— 证据证明命令跑通过，不证明指令是对的。 批准后：")}<code>npx dsh-engram skill export</code>。
          </div>
          {approvals.map((item) => (
            <div key={item.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 0", fontSize: 12 }}>
              <code style={{ fontWeight: 600 }}>{item.name}</code>
              <span style={{ opacity: 0.7 }}>{item.id.slice(0, 8)} {tr(" · 证据 {0} 次", { "0": item.evidence })}</span>
              <span style={{ opacity: 0.7, flex: "1 1 auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.description}
              </span>
              <button
                style={s.btn}
                disabled={approvalBusy === item.id}
                onClick={() => void toggleApproval(item)}
              >
                {item.approved ? tr("撤销") : tr("批准")}
              </button>
            </div>
          ))}
        </div>
      )}

      {view === "mem" && (
        <>
      {overview && (() => {
        // Per-workspace cards so the numbers always match the table below;
        // global totals when no workspace is picked.
        const memNum = wsCounts ? wsCounts.memories : overview.totals.memories;
        const taskNum = wsCounts ? wsCounts.tasks : overview.totals.tasks;
        const linkNum = wsCounts ? wsCounts.links : overview.totals.links;
        const ledgerBucket = overview.ledger
          ? (workspace && overview.ledger.byWorkspace[workspace]) || overview.ledger.totals
          : null;
        return (
        <div style={s.stats}>
          <StatCard num={String(memNum)} label={wsCounts ? tr("记忆 (active)") : tr("记忆 (active, 全局)")} />
          <StatCard num={String(taskNum)} label={wsCounts ? tr("任务 (active)") : tr("任务 (active, 全局)")} />
          <StatCard num={String(linkNum)} label={wsCounts ? tr("关系") : tr("关系 (全局)")} />
          <StatCard num={String(wsCounts ? (wsCounts.nodes ?? 0) : (overview.totals.nodes ?? 0))} label={wsCounts ? tr("节点") : tr("节点 (全局)")} />
          <StatCard num={String(workspaces.length)} label={tr("工作区")} />
          <StatCard num={String(overview.captures.total)} label={tr("自动捕获")} />
          <StatCard num={String(overview.captures.preference ?? 0)} label={tr("偏好捕获")} />
          <StatCard
            num={indexCost ? `~${indexCost.tokens}` : "–"}
            label={tr("[ENGRAM] 索引 token / 工作区")}
          />
          {gc && (
            <StatCard
              num={String(gc.archivedMemories + gc.archivedTasks)}
              label={tr("GC 已归档 · 链接-{0}", { "0": gc.removedLinks })}
            />
          )}
          {ledgerBucket && (
            <StatCard
              num={signedTokens(ledgerBucket.netTokens)}
              label={tr("上下文净 token · 请求 {0}", { "0": ledgerBucket.requests })}
            />
          )}
        </div>
        );
      })()}

      <div style={s.subPanel}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 700, fontSize: 13 }}>{tr("记忆 GC（pi-esr 约束）")}</span>
          <label style={{ fontSize: 12, display: "inline-flex", gap: 4, alignItems: "center" }}>
            <input type="checkbox" checked={gcDryRun} onChange={(e) => setGcDryRun(e.target.checked)} />
            {tr("仅预览（dry run）")}</label>
          <button style={s.btnPrimary} onClick={() => void runGc()} disabled={gcRunning || !workspace}>
            {gcRunning ? "…" : tr("运行 GC")}
          </button>
          {gc && gc.lastRun > 0 && (
            <span style={s.mono}>{tr("上次 {0}", { "0": fmtDate(gc.lastRun) })}</span>
          )}
        </div>
        <div style={{ fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)", marginTop: 4 }}>
          {tr("工作集（active 任务引用 / 任务记忆 / 已入索引命中）永不驱逐；TTL 过期归档、超容量淘汰、stable 任务超窗归档、悬空链接清理。只归档不硬删——条目 id 保持可重取。")}</div>
        {gcReport && (
          <div style={{ marginTop: 8, fontSize: 12.5 }}>
            <div>
              {gcReport.dryRun ? tr("dry-run 预览：") : tr("已执行：")}
              {" "}{tr("归档记忆 ")}<b>{gcReport.archivedMemories.length}</b> {tr(" · 归档任务 ")}<b>{gcReport.archivedTasks.length}</b> {tr(" · 清理链接 ")}<b>{gcReport.removedLinks.length}</b> {tr(" · 保护 ")}<b>{gcReport.protectedMemories}</b>
            </div>
            {gcReport.archivedMemories.slice(0, 5).map((e) => (
              <div key={e.id} style={s.mono}>- {e.id.slice(0, 8)} {e.reason}: {e.text}</div>
            ))}
            {gcReport.archivedTasks.slice(0, 3).map((t) => (
              <div key={t.id} style={s.mono}>- {t.id.slice(0, 6)} {t.reason}: {t.name}</div>
            ))}
            {gcReport.removedLinks.slice(0, 3).map((l) => (
              <div key={l.id} style={s.mono}>- link {(l.source ?? "?").slice(0, 8)} --{(l.relation ?? "")}--&gt; {(l.target ?? "?").slice(0, 8)}</div>
            ))}
          </div>
        )}
      </div>

      <div style={s.subPanel}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 700, fontSize: 13 }}>{tr("数据备份（export / import）")}</span>
          <button style={s.btn} title={tr("下载当前工作区（或全部）的 dsh-engram/export v1 转储")} onClick={() => void downloadExport()}>
            {tr("导出 JSON")}</button>
          <label style={{ ...s.btn, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            {tr("选择导入文件…")}<input
              type="file"
              accept="application/json,.json"
              style={{ display: "none" }}
              onChange={(e) => { void pickImportFile(e.target.files?.[0] ?? null); e.currentTarget.value = ""; }}
            />
          </label>
          {importName && <span style={s.mono}>{importName}</span>}
        </div>
        <div style={{ fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)", marginTop: 4 }}>
          {tr("导出即可移植备份（记忆/任务/关系/节点，含归档）；")}<b>merge</b> {tr(" 只补缺失（幂等），")}<b>replace</b> {tr(" 先清空目标工作区再恢复。记忆正文与所有写入路径一样过脱敏。")}</div>
        {importDump !== null && (
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", fontSize: 12.5 }}>
              <label style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
                <input type="checkbox" checked={importDryRun} onChange={(e) => setImportDryRun(e.target.checked)} />
                {tr("仅预览（dry run）")}</label>
              <select
                style={s.input}
                value={importMode}
                onChange={(e) => {
                  const mode = e.target.value as "merge" | "replace";
                  setImportMode(mode);
                  if (mode !== "replace") setImportReplaceOk(false);
                }}
              >
                <option value="merge">{tr("合并（merge，幂等）")}</option>
                <option value="replace">{tr("替换（replace，先清空工作区）")}</option>
              </select>
              {importMode === "replace" && (
                <label style={{ display: "inline-flex", gap: 4, alignItems: "center", color: "#b45309" }}>
                  <input type="checkbox" checked={importReplaceOk} onChange={(e) => setImportReplaceOk(e.target.checked)} />
                  {tr("我确认替换{0}", { "0": workspace ? `（${workspace}）` : tr("（需先选工作区）") })}</label>
              )}
              <button
                style={s.btnPrimary}
                disabled={importBusy || (importMode === "replace" && (!importReplaceOk || !workspace))}
                onClick={() => void runImport()}
              >
                {importBusy ? "…" : importDryRun ? tr("预览导入") : tr("执行导入")}
              </button>
            </div>
            {importReport && (
              <div style={{ fontSize: 12.5 }}>
                <div>
                  {importReport.dryRun ? tr("dry-run 预览：") : tr("已导入：")}
                  {" "}{Object.entries(importReport.written).map(([k, v]) => `${k} ${v}`).join(" · ") || "—"}
                  {importReport.skipped.length > 0 ? tr(" · 跳过 {0}", { "0": importReport.skipped.length }) : ""}
                </div>
                {importReport.skipped.slice(0, 5).map((x, i) => (
                  <div key={`${x.table}-${x.id ?? i}`} style={s.mono}>- {x.table} {x.id ? x.id.slice(0, 8) : "?"}: {x.reason}</div>
                ))}
              </div>
            )}
            {dataError && <div style={{ fontSize: 12, color: "#dc2626", fontWeight: 600 }}>{dataError}</div>}
          </div>
        )}
      </div>

      <div style={s.row}>
        <select style={s.input} value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="">{tr("全部类型")}</option>
          {kindsPresent.map((k) => (
            <option key={k} value={k}>{kindLabel(k)}</option>
          ))}
        </select>
        <select style={s.input} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">{tr("仅活动")}</option>
          <option value="all">{tr("全部状态")}</option>
          <option value="archived">{tr("已归档")}</option>
        </select>
        <input
          style={{ ...s.input, width: 180 }}
          placeholder={tr("搜索记忆…")}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") void refresh(); }}
        />
        <button style={s.btnPrimary} onClick={() => void refresh()} disabled={busy}>
          {busy ? "…" : t("refresh")}
        </button>
      </div>

      {cfg && (
        <div style={s.row}>
          <span style={s.tag}>autoCapture {cfg.autoCapture ? "on" : "off"}</span>
          <span style={s.tag}>sessionSearch {cfg.sessionSearch ? "on" : "off"}</span>
          <span style={s.tag}>TTL {cfg.expireDays}d</span>
          <span style={s.tag}>index {cfg.indexMaxLines} {tr(" 行 / {0} 字符", { "0": cfg.indexMaxChars })}</span>
          <span style={s.tag}>promote ≥{cfg.promoteHits} hits</span>
        </div>
      )}

      {filteredMems.length > 0 && (
        <div style={{ ...s.row, marginBottom: 6 }}>
          <label style={{ fontSize: 12.5, display: "flex", alignItems: "center", gap: 4 }}>
            <input type="checkbox" checked={pageAllSelected} onChange={(e) => selectMany(pageMems, e.target.checked)} />
            {tr("全选当前页")}
          </label>
          <button style={s.btn} title={tr("选中当前筛选结果的全部记忆（含其他页）")} onClick={() => selectMany(filteredMems, true)}>
            {tr("选中全部筛选结果（{0}）", { "0": filteredMems.length })}
          </button>
          {pendingMems.length > 0 && (
            <button style={s.btn} title={tr("待确认的自动捕获偏好不会进入 [ENGRAM] 索引，确认后才生效")} onClick={() => setSelected(new Set(pendingMems.map(selKey)))}>
              {tr("选中待确认（{0}）", { "0": pendingMems.length })}
            </button>
          )}
          {selectedMems.length > 0 && (
            <>
              <span style={{ fontSize: 12.5 }}>{tr("已选 {0} 条", { "0": selectedMems.length })}</span>
              {selectedPending.length > 0 && (
                <button style={s.btnPrimary} disabled={batchBusy} onClick={() => void confirmMems(selectedPending)}>{tr("确认选中（{0}）", { "0": selectedPending.length })}</button>
              )}
              <button style={s.btn} disabled={batchBusy} onClick={() => void runBatch("archive")}>{tr("批量归档")}</button>
              <button style={s.btn} disabled={batchBusy} onClick={() => void runBatch("delete")}>{tr("批量删除")}</button>
              <button style={s.linkBtn} onClick={() => setSelected(new Set())}>{tr("清除选择")}</button>
            </>
          )}
        </div>
      )}

      <table style={s.table}>
        <colgroup>
          <col style={{ width: 58 }} />
          <col />
          <col style={{ width: 72 }} />
        </colgroup>
        <thead>
          <tr>
            <th style={s.th}>{tr("类型")}</th>
            <th style={s.th}>{tr("内容")}</th>
            <th style={s.th} />
          </tr>
        </thead>
        <tbody>
          {flatRows.length === 0 && (
            <tr><td colSpan={3} style={s.empty}>{tr("暂无记忆 — 使用 engram_store 显式记录，或让自动捕获工作（git 提交 / 关键文件编辑 / 工具错误）")}</td></tr>
          )}
          {memPageRows.map((r) =>
            r.kind === "head" ? (
              <tr key={`h-${r.ws}`}><td colSpan={3} style={s.wsHead}>{r.ws} · {r.count} {tr(" 条")}</td></tr>
            ) : (
              <tr key={r.m.id}>
                <td style={{ ...s.td, whiteSpace: "nowrap" }}>
                  <input type="checkbox" style={{ marginRight: 4 }} checked={selected.has(selKey(r.m))} onChange={() => toggleSelect(r.m)} aria-label={tr("选择")} />
                  <span style={{ ...s.badge, background: KIND_COLORS[r.m.kind] ?? "#6b7280" }}>{kindLabel(r.m.kind)}</span>
                  {isPending(r.m) && (
                    <span style={{ ...s.tag, color: "#b45309", background: "#fef3c7" }} title={tr("待确认：确认前不会进入 [ENGRAM] 索引")}>{tr("待确认")}</span>
                  )}
                  {r.m.status === "archived" && <span style={{ ...s.tag, color: "#b45309", background: "#fef3c7" }}>archived</span>}
                  {supersedeIndex.replacedBy.has(r.m.id) && (
                    <span style={{ ...s.tag, color: "#b45309", background: "#fef3c7" }} title={tr("已被 {0} 替代（旧行保留、召回降级）", { "0": (supersedeIndex.replacedBy.get(r.m.id) ?? []).map((x) => `#${x.id.slice(0, 8)}`).join(", ") })}>
                      {tr("已替换")}</span>
                  )}
                </td>
                <td style={{ ...s.td, minWidth: 0 }}>
                  <div title={r.m.text} style={expandedRows.has(r.m.id) ? s.expanded : s.clamp3}>{r.m.text}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 2, flexWrap: "wrap" }}>
                    <div style={{ ...s.mono, flex: "1 1 160px" }} title={`${fmtDate(r.m.createdAt)} · ${r.m.id} · ${r.m.entity ?? ""} · signal ${r.m.signal.toFixed(2)} · hits ${r.m.hits} · TTL ${daysLeft(r.m.expiresAt)}`}>
                      {fmtDate(r.m.createdAt)} · {r.m.id.slice(0, 8)}{r.m.entity ? ` · ${r.m.entity}` : ""} · {r.m.signal.toFixed(2)} · hits {r.m.hits} · {daysLeft(r.m.expiresAt)}
                    </div>
                    <button style={s.linkBtn} onClick={() => toggleExpand(r.m.id)}>{expandedRows.has(r.m.id) ? tr("收起") : tr("展开全文")}</button>
                    {r.m.supersedes && (
                      <button style={s.linkBtn} title={tr("打开被替代的旧记忆 {0}", { "0": r.m.supersedes })} onClick={() => openMemory(r.m.supersedes as string)}>
                        {tr("替代 #{0}", { "0": r.m.supersedes.slice(0, 8) })}</button>
                    )}
                  </div>
                  {r.m.tags.length > 0 && (
                    <div style={{ marginTop: 3, display: "flex", flexWrap: "wrap", gap: 4 }}>{r.m.tags.map((tag) => <span key={tag} style={s.tag}>{tag}</span>)}</div>
                  )}
                </td>
                <td style={s.td}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-start" }}>
                    <button style={s.linkBtn} title={tr("在侧栏打开详情")} onClick={() => { setDetail({ kind: "memory", memory: r.m }); setDetailNotice(null); }}>{tr("详情")}</button>
                    {isPending(r.m) && (
                      <button style={s.btnPrimary} title={tr("确认后进入 [ENGRAM] 索引")} disabled={batchBusy} onClick={() => void act(() => api.confirm(r.m.id, r.m.workspace))}>{tr("确认")}</button>
                    )}
                    <button style={s.btn} title={tr("归档（TTL/软删，可恢复不载入索引）")} onClick={() => void act(() => api.archive(r.m.id, r.m.workspace))}>{tr("归档")}</button>
                    <button style={s.btn} title={tr("永久删除")} onClick={() => { if (window.confirm(tr("删除这条记忆?\n{0}", { "0": r.m.text.slice(0, 60) }))) void act(() => api.remove(r.m.id, r.m.workspace)); }}>{tr("删除")}</button>
                  </div>
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>

      {flatRows.length > 0 && (
        <div style={s.pageBar}>
          <button style={s.btn} disabled={memPageSafe === 0} onClick={() => setMemPage(memPageSafe - 1)}>{tr("‹ 上一页")}</button>
          <span>{tr("第 {0} / {1} 页 · 共 {2} 条", { "0": memPageSafe + 1, "1": memPageCount, "2": flatRows.length })}</span>
          <button style={s.btn} disabled={memPageSafe >= memPageCount - 1} onClick={() => setMemPage(memPageSafe + 1)}>{tr("下一页 ›")}</button>
        </div>
      )}
        </>
      )}

      {view === "esr" && (
        <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
        <span style={{ fontSize: 11.5, color: "var(--dsh-color-muted, #6b7280)" }}>
          {tr("工具调用与命中统计见「遥测」tab；[ESR] 注入块的 escalate 提醒依据真实数据动态出现。")}</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", gap: 6 }}>
          <button type="button" style={esrGraph ? s.tab : s.tabActive} onClick={() => setEsrGraph(false)}>{tr("列表")}</button>
          <button type="button" style={esrGraph ? s.tabActive : s.tab} onClick={() => setEsrGraph(true)}>{tr("图谱")}</button>
        </span>
      </div>
      {esrGraph ? (
        <div style={s.subPanel}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontWeight: 700, fontSize: 13 }}>{tr("关系图谱（esr_link 力导向图）")}</span>
            <span style={{ fontSize: 11.5, fontWeight: 400, color: "var(--dsh-color-muted, #6b7280)" }}>
              {workspace === "" ? tr("全部工作区") : tr("工作区：{0}", { "0": workspace })} {tr(" · 实体为圆形节点，任务为勾选徽标；点选节点查看关系明细")}</span>
          </div>
          <EngramGraph
            workspace={workspace}
            entities={nodes}
            tasks={tasks}
            links={links}
            nameOf={nameOf}
          />
        </div>
      ) : (
        <>
      <div style={s.panelTitle}>{tr("ESR 任务（证据闭环）")}{workspace === "" && <span style={{ fontSize: 12, fontWeight: 400, color: "var(--dsh-color-muted, #9ca3af)" }}>{tr("· 全部工作区")}</span>}</div>

      {/* GUI 新建任务：把 esr_task 触发器直接放到面板里 */}
      <div style={s.subPanel}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <select style={s.input} value={newTaskWs} onChange={(e) => setNewTaskWs(e.target.value)}>
            {workspaces.length === 0 && <option value="">(no workspaces)</option>}
            {workspaces.map((ws) => <option key={ws} value={ws}>{ws}</option>)}
          </select>
          <input style={{ ...s.input, width: 170 }} placeholder={tr("任务名…")} value={newTaskName} onChange={(e) => setNewTaskName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void createNewTask(); }} />
          <input style={{ ...s.input, width: 240 }} placeholder={tr("要产出 / 满足什么（可选）")} value={newTaskDesc} onChange={(e) => setNewTaskDesc(e.target.value)} />
          <button style={s.btnPrimary} disabled={newTaskBusy || newTaskName.trim() === ""} onClick={() => void createNewTask()}>
            {newTaskBusy ? "…" : tr("新建任务")}
          </button>
        </div>
      </div>

      {tasks.length === 0 && <div style={s.empty}>{tr("暂无任务 — 用上方「新建任务」或 esr_task 工具创建")}</div>}
      {taskGroups.map(([ws, items]) => (
        <Fragment key={ws}>
          {workspace === "" && <div style={s.groupLabel}>{ws} · {items.length} {tr(" 个任务")}</div>}
          {items.map((task) => {
            const gaps = taskGaps(task);
            const isStable = task.state === "stable";
            return (
              <div key={task.id} style={s.subPanel}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  <span style={s.mono}>{task.id.slice(0, 6)}</span>{" "}
                  <EvidenceRing
                    artifact={Boolean(task.artifact)}
                    evaluation={Boolean(task.evaluation)}
                    refs={(task.memoryRefs?.length ?? 0) > 0}
                    size={22}
                  />
                  {" "}
                  {task.name}{" "}
                  <span style={{ ...s.badge, background: isStable ? "#059669" : gaps.length === 0 ? "#2563eb" : "#d97706" }}>
                    {isStable ? "STABLE" : gaps.length === 0 ? "READY" : "ACTIVE"}
                  </span>
                  {!isStable && (
                    <button style={s.btn} onClick={() => setCloseFor(closeFor === task.id ? null : task.id)}>
                      {closeFor === task.id ? tr("收起") : tr("填写证据关闭…")}
                    </button>
                  )}
                  <button style={s.linkBtn} title={tr("在侧栏打开详情")} onClick={() => openTask(task.id)}>{tr("详情")}</button>
                </div>
                {!isStable && gaps.length > 0 && (
                  <div style={{ fontSize: 12, color: "var(--dsh-color-muted, #6b7280)", marginTop: 4 }}>
                    {tr("缺口：{0} — 提供 artifact / evaluation / memory_ref 后转为 STABLE", { "0": gaps.join(", ") })}</div>
                )}
                {task.description && <div style={{ fontSize: 12, color: "var(--dsh-color-muted-strong, #4b5563)", marginTop: 4 }}>{task.description}</div>}
                {task.memoryRefs.length > 0 && (
                  <div style={{ fontSize: 12, marginTop: 4 }}>{tr("记忆引用：")}{task.memoryRefs.map((r) => <span key={r} style={s.tag}>{r.slice(0, 8)}</span>)}</div>
                )}
                {closeFor === task.id && (
                  <div style={{ marginTop: 8, padding: 8, border: "1px solid var(--dsh-color-border, #e5e7eb)", borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: "var(--dsh-color-muted, #6b7280)", marginBottom: 6 }}>{tr("提供证据后关闭（三项全齐才转 STABLE）")}</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <input style={{ ...s.input, width: 150 }} placeholder={tr("artifact 路径/URL")} value={closeArtifact} onChange={(e) => setCloseArtifact(e.target.value)} />
                      <input style={{ ...s.input, width: 150 }} placeholder={tr("evaluation 验证证据")} value={closeEval} onChange={(e) => setCloseEval(e.target.value)} />
                      <input style={{ ...s.input, width: 150 }} placeholder={tr("memory_refs 逗号分隔")} value={closeRefs} onChange={(e) => setCloseRefs(e.target.value)} />
                      <button style={s.btnPrimary} disabled={closeBusy} onClick={() => void submitClose(task)}>{closeBusy ? "…" : tr("提交关闭")}</button>
                      <button style={s.btn} onClick={() => setCloseFor(null)}>{tr("取消")}</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </Fragment>
      ))}

      <div style={s.panelTitle}>{tr("节点与关系（esr_node / esr_link）")}{workspace === "" && <span style={{ fontSize: 12, fontWeight: 400, color: "var(--dsh-color-muted, #9ca3af)" }}>{tr("· 全部工作区")}</span>}</div>
      {nodes.length === 0 && <div style={s.empty}>{tr("暂无节点 — 模型会为反复出现的领域对象主动登记（esr_node），此处也可查看关系")}</div>}
      {nodeGroups.map(([ws, items]) => (
        <Fragment key={ws}>
          {workspace === "" && <div style={s.groupLabel}>{ws} · {items.length} {tr(" 个节点")}</div>}
          {items.map((n: EntityRecord) => (
            <div key={n.id} style={{ fontSize: 12.5, padding: "2px 0", cursor: "pointer", borderRadius: 6 }} title={tr("在侧栏打开节点详情")} onClick={() => openNode(n.id)}>
              <span className="mono" style={{ ...s.mono, color: "#4338ca" }}>{n.id.slice(0, 24)}</span>{" "}
              <span style={{ fontWeight: 600 }}>{n.name}</span>
              {n.kind && <span style={{ ...s.tag, color: "#4338ca", background: "#eef2ff" }}>{n.kind}</span>}
              {n.description && <span style={{ color: "var(--dsh-color-muted, #6b7280)" }}> — {n.description.slice(0, 48)}</span>}
            </div>
          ))}
        </Fragment>
      ))}
      <div style={{ fontSize: 12, color: "var(--dsh-color-muted, #6b7280)", marginTop: 6 }}>{tr("关系：")}</div>
      {links.length === 0 && <div style={s.empty}>{tr("暂无关系 — esr_link 创建")}</div>}
      {linkGroups.map(([ws, items]) => (
        <Fragment key={ws}>
          {workspace === "" && <div style={s.groupLabel}>{ws} · {items.length} {tr(" 条关系")}</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }}>
            {items.map((l: LinkRecord) => (
              <div key={l.id} style={{ ...s.relRow, cursor: "pointer" }} title={tr("在侧栏打开关系详情")} onClick={() => { setDetail({ kind: "link", link: l }); setDetailNotice(null); }}>
                <span className="mono" style={s.nodePill} title={l.source}>{nameOf(l.source)}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 11, color: "var(--dsh-color-muted, #6b7280)" }}>
                  <span style={{ border: "1px dashed var(--dsh-color-border, #cbd5e1)", borderRadius: 999, padding: "1px 7px" }}>{l.relation}</span>
                  <span aria-hidden>→</span>
                </span>
                <span className="mono" style={s.nodePill} title={l.target}>{nameOf(l.target)}</span>
                <span style={{ fontSize: 11, color: "var(--dsh-color-muted-weak, #9ca3af)" }}>· {fmtDate(l.createdAt)}</span>
              </div>
            ))}
          </div>
        </Fragment>
      ))}
        </>
      )}
        </>
      )}

      {view === "preview" && (
        <div style={s.subPanel}>
          <EngramPreview
            api={api}
            workspace={workspace}
            defaultWorkspace={previewDefault}
            workspaces={workspaces}
          />
        </div>
      )}

      {view === "telemetry" && (
        <div style={s.subPanel}>
          <EngramTelemetry api={api} workspace={workspace} />
        </div>
      )}

      {view === "config" && (
        <div style={s.subPanel}>
          {scope ? (
            <EngramConfigCard scope={scope} defaultOpen />
          ) : (
            <div style={s.error}>
              {tr("设置面板不可用：host 没有为 dsh-engram 提供设置命名空间（旧版 DSH 走「插件」→ 配置 tab）。")}</div>
          )}
        </div>
      )}

        </div>
        {detail && (
          <div style={{ flex: "0 0 320px", maxWidth: "38%", position: "sticky", top: 8 }}>
            {detailNotice && (
              <div style={{ fontSize: 11.5, padding: "6px 10px", marginBottom: 6, borderRadius: 8, background: "rgba(245,158,11,.14)", color: "#b45309", border: "1px solid rgba(245,158,11,.35)" }}>
                {detailNotice}
              </div>
            )}
            <EngramDetail
              target={detail}
              api={api}
              tasks={tasks}
              nodes={nodes}
              links={links}
              memories={memories}
              onClose={() => setDetail(null)}
              onNavigateMemory={openMemory}
              onChanged={() => void refresh()}
            />
          </div>
        )}
      </div>
    </div>
  );
}
