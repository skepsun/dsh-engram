# dsh-engram

> **[English](README.md) · [中文](README.zh.md) · [Full reference](docs/REFERENCE.md)**

[![CI](https://github.com/skepsun/dsh-engram/actions/workflows/ci.yml/badge.svg)](https://github.com/skepsun/dsh-engram/actions/workflows/ci.yml)

A **long-term memory plugin** for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH).

## The problem

Every new session, an AI coding assistant starts from zero. It forgets what you decided last time,
which pitfalls you already hit, and that you told it "don't use X". You end up repeating yourself.

dsh-engram lets the assistant **remember these things**, while spending as few tokens as possible:

- Memories are **collected automatically**. No model is called to summarize anything.
- The prompt only carries a **very short index** (about 175 tokens). When the assistant needs details, it looks them up on demand instead of having every memory stuffed into context.
- A task can only be called "done" if there is evidence for it. Saying so is not enough.

## What it remembers

| Situation | What gets remembered | How |
| --- | --- | --- |
| You corrected the assistant | "don't use X", "switch to Y", "always use Z from now on" | Recognizes the phrasing and stores a **preference**. It lands in a *pending* area first and only takes effect after you confirm it |
| An important action happened | `git commit` with a message, merges, tags, edits to key config files | Read from tool results, recorded automatically |
| A command failed | The error, plus the fix once the same command later succeeds | Failure and fix are paired automatically |
| A session ended | Files touched, commands run, what is still unfinished | A short summary is generated, so the next session can say "here is where we left off" |
| You or the assistant wants to save something | Any conclusion, decision or lesson | The assistant calls `engram_store` |

All of the above is **plain pattern matching, with no model call**. Before anything is written, API keys,
tokens and private keys are replaced with `<REDACTED:…>`, so secrets never reach disk.

## How it works

```
You start a new session
   │
   ├─ The assistant sees a short [ENGRAM] index up front: key decisions, preferences,
   │  active tasks (one line each)
   ├─ Your first message triggers an automatic lookup; the top ≤3 relevant memories go into [RECALL]
   │
   ├─ Need details? The assistant calls:
   │     engram_recall  search memories
   │     engram_detail  read one memory in full
   │
   └─ While working, new decisions, errors and preferences are captured for next time
```

The index stays **unchanged for the whole session**, so the model provider's cache keeps hitting.
That is the main reason it saves tokens.

## Tasks need evidence to count as done (ESR)

The assistant can create tasks with `esr_task` and close them with `esr_close`. Closing requires three things:

1. **Artifact**: which file changed, what was produced.
2. **Evaluation**: how it was verified to be correct.
3. **Memory reference**: which memory it relates to.

If any is missing, the task stays "active" and says what is missing. That avoids "I'm done" claims nobody can check.

## Install

```sh
dsh plugin --profile web add dsh-engram
```

Then **restart `dsh web`** and **start a new session** (prompts and tools are assembled per session, so existing sessions won't see the plugin).

- Requires Node.js ≥ 22.19.
- **DSH compatibility** (current version `0.9.9`): `>=0.1.2-alpha.2 <0.4.0-0`, so the 0.1.x, 0.2.x and **0.3.0-rc.2** lines are all covered. It has been checked on a live `0.3.0-rc.2` host (plugin loads, engine mounts); index injection, recall and the GUI have not been clicked through on 0.3 yet. Older published plugin versions (≤ `0.4.0`) only support older DSH: see the [version matrix](docs/REFERENCE.md#compatibility).
- Data lives in a single file, `~/.dsh/storages/dsh_engram.json`, which you can inspect or back up at any time.
- To install from GitHub or local source, see the [full reference](docs/REFERENCE.md#install).

## What you see in the UI

- **The "Tasks" bar above the input box**: the current session plan plus persistent ESR tasks, showing at a glance which evidence is still missing.
- **"ESR board" in the sidebar**: four columns (draft / active / ready / closed). You can add evidence and close tasks right on the cards.
- **Settings → Engram Memory**:
  - browse, search, archive and delete memories, with batch actions;
  - confirm pending preferences;
  - see what the assistant sees (injection preview), the relationship graph and telemetry;
  - a "Settings" tab for the main switches.

## Tools the assistant can use

| Tool | Purpose |
| --- | --- |
| `engram_store` | Save a memory |
| `engram_recall` | Search memories by keyword |
| `engram_detail` | Read one memory in full |
| `esr_task` / `esr_close` | Create a task / close it with evidence |
| `esr_claim` / `esr_ready` / `esr_status` | Claim a task / list what is available / get current task state |
| `esr_node` / `esr_link` / `esr_dep` | Register an object, link things, declare task dependencies |
| `esr_gc` / `esr_model` | Clean up memories manually / get a workspace summary |

Full parameters are in the [reference](docs/REFERENCE.md#tools).

## Privacy and security

- **No network access**: no outbound connections, telemetry or update checks.
- **One file written**, no shell commands run, no other paths touched.
- **Secrets are redacted before they are written**.
- The web API only accepts requests from the local machine.

It is a memory layer, not a sandbox: what the assistant can do is still decided by your DSH profile permissions. See the [security model](docs/REFERENCE.md#security-model).

## Backup and migration

Memories can be exported as JSON and imported again after reinstalling or moving machines:

```sh
curl -s "http://127.0.0.1:3080/api/dsh-engram/export?workspace=$PWD" -o engram-backup.json
```

Import supports "merge" (safe to repeat, no duplicates) and "replace" (requires confirmation). Details are in the [reference](docs/REFERENCE.md#data-contract-export--import).

## Advanced features

All of these have sensible defaults, so you can usually ignore them. For more, see the [full reference](docs/REFERENCE.md):

- **Memory GC**: periodically archives expired or low-value memories. It only archives, never hard-deletes, so anything can be recovered.
- **Context GC** (off by default): replaces DSH's whole-conversation summary compaction with "evict + pointer".
- **Boundary pruning / result archive**: trims old oversized tool output at task boundaries; it can be fetched back page by page.
- **Context Ledger**: tracks how many tokens the plugin injects versus saves, and reports the net effect.
- **Full configuration options** and **troubleshooting**.

## Development

```sh
npm test              # unit tests
npm run eval          # offline recall benchmark (deterministic, reproducible)
npm run build:client  # rebuild the browser side after editing client/src
```

## Related projects

- [symbolic-index](https://github.com/skepsun/symbolic-index): the earlier cross-session symbolic index this plugin grew from.
- [pi-esr](https://github.com/skepsun/pi-esr): evidence-driven task state; the prototype of the ESR closure protocol.

## License

MIT
