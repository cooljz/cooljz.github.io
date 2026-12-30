# AGENTS.md

Operating guide for local coding agents and remote AI assistants working on **cooljz.github.io** (`cooljz/cooljz.github.io`).

## 1. Site Architecture & Invariants

- **Stack**: Astro 7 (static output), MDX, native CSS Design Tokens (no heavy frontend framework), GitHub Pages (`https://cooljz.github.io/`).
- **Theme**: Follows OS `prefers-color-scheme` by default with manual light/dark toggle.
- **Same-origin `localStorage` invariant**: All GitHub Pages project repos under `cooljz` (e.g. `cooljz.github.io/card-helper/`) share the `https://cooljz.github.io` origin. Every `localStorage` key owned by this site MUST use the `cooljz-site:` prefix (see `STORAGE_PREFIX` in `src/consts.ts`).
- **No root-path project collisions**: Project showcase pages live under `/projects/<slug>/` so they never collide with GitHub Pages project repos mounted at `/<repo-name>/`.
- **Single source of truth for projects**: By default, do NOT copy another repository's application code into this repo — showcase it in `src/content/projects/<slug>.mdx` and link/embed its live GitHub Pages URL via `demoUrl` + `embedDemo: true`. Exception: intentionally bundled single-repo static apps owned directly by this site (currently `public/dawn-loom/`, tested via `tests/dawn-loom/`).

## 2. Repository Map

```text
src/
  consts.ts                   # Site title, labels, STORAGE_PREFIX
  content.config.ts           # Strict Zod schemas for writing & projects
  content/
    writing/<slug>.mdx        # Essays, notes, logs, experiments
    projects/<slug>.mdx       # Project spec sheets & showcase pages
  data/now.json               # "Now / 近期状态" strip on the homepage
  components/mdx/             # Interactive MDX building blocks
  lib/cover.ts                # Deterministic geometric + PNG OG cover generator
  lib/content.ts              # Sorting, reading time, raw .md serializer
  pages/
    llms.txt.ts               # AI index (/llms.txt)
    llms-full.txt.ts          # Full plain-text corpus (/llms-full.txt)
    agent-spec.md.ts          # Hosted publishing spec (/agent-spec.md)
    search-index.json.ts      # Build-time search index for ⌘K palette
    og/[...slug].png.ts       # Build-time 1200x630 PNG OG cards via sharp
scripts/
  new-content.mjs             # Scaffold new writing/project MDX
  import-github-repo.mjs      # Import any GitHub repo into src/content/projects/
  check-content.mjs           # Schema, link, and privacy/secret validation
.github/workflows/
  deploy.yml                  # Auto verify + build + deploy to GitHub Pages
  ai-publish.yml              # Publish via GitHub Issue labeled `ai-publish`
  import-project.yml          # Import GitHub repo via workflow_dispatch
```

## 3. Content Schemas

### Writing (`src/content/writing/<slug>.mdx`)

```yaml
---
title: "标题"
description: "一句话概括核心问题或结论"
pubDate: 2026-12-24
updatedDate: 2026-12-24 # optional
kind: note # essay | note | log | experiment
epistemic: verified # verified | working | opinion | unverified
tags: ["tag"]
relatedProjects: ["card-helper"] # optional; must match existing project slugs
draft: false
---
```

### Projects (`src/content/projects/<slug>.mdx`)

```yaml
---
title: "项目名"
summary: "一句话说明解决什么问题"
status: active # active | shipped | wip | experiment | archived
featured: false
order: 100
pubDate: 2026-12-24
updatedDate: 2026-12-24 # optional
repoUrl: "https://github.com/cooljz/<repo>"
demoUrl: "https://cooljz.github.io/<repo>/" # optional
presentation: article # article | app (app opens the live app directly without prose)
embedDemo: true # lazy same-origin iframe on project page
demoHeight: 680
stack: ["HTML", "CSS", "JavaScript"]
tags: ["tool"]
highlights:
  - "核心亮点"
draft: false
---
```

### Now Strip (`src/data/now.json`)

Update `updated` (`YYYY-MM-DD`) and `items` (`[{ label, text, href? }]`) whenever the owner's current focus changes.

## 4. Interactive MDX Components

Import from `../../components/mdx/<Name>.astro` inside `.mdx` files when it genuinely improves clarity:

- `Sidenote.astro`: `<Sidenote label="1">补充说明（桌面端自动悬于右栏）</Sidenote>`
- `Callout.astro`: `<Callout type="verified|unverified|note|warning" title="标题">...</Callout>`
- `DecisionLog.astro`: `<DecisionLog title="设计取舍" items={[{ choice, rejected, reason, verified }]} />`
- `MetricStrip.astro`: `<MetricStrip items={[{ label, value, unit, note, tone }]} />`
- `DataChart.astro`: `<DataChart type="line|bar" title="..." unit="ms" labels={[...]} series={[{ name, values, tone }]} caption="..." />`
- `InteractiveFrame.astro`: `<InteractiveFrame src="https://..." title="..." height={680} repoUrl="https://..." />`

## 5. Voice, Style & Privacy Guardrails

- **Voice**: Direct, honest, concrete, low-noise. Clearly separate verified observations (`verified`) from working notes (`working`) or hypotheses (`unverified`).
- **Avoid**: Filler openers, hype slogans, excessive bolding or emoji, fabricated benchmarks, or corporate-sounding PR copy.
- **Privacy (Hard Rule)**: If drafting from the owner's private `Vault` or local engineering projects, NEVER copy notes marked `sensitive: true`, and NEVER publish private keys, API tokens, personal/server IP addresses, SSH details, or personal account/card numbers. `npm run check:content` enforces automated checks, but agents must also redact proactively.

## 6. Commands & Publishing Workflows

### Development

When starting the dev server, use background mode:

```bash
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

### Scaffolding, Importing & Verification

```bash
# Scaffold new writing or project
npm run new:post -- --slug my-note --title "标题" --kind note --epistemic working --tags "astro,notes"
npm run new:project -- --slug my-tool --title "工具名" --repo https://github.com/cooljz/my-tool

# Import an existing GitHub repository as a project page
npm run import:repo -- cooljz/<repo-name>

# Mandatory check before committing or pushing
npm run verify   # runs check:content + astro build
```

### Publishing from Stateless Web Chatbots (e.g. Gemini App, ChatGPT/Claude Web)

Direct web chatbots to `https://cooljz.github.io/agent-spec.md`. To publish without Git access, create a GitHub Issue labeled `ai-publish` containing:

```text
target: writing
slug: my-post-slug
```

followed by a single fenced `mdx` block with full YAML frontmatter and body. `.github/workflows/ai-publish.yml` will validate, build, and open a PR automatically.

## 7. Astro Documentation

Full documentation: https://docs.astro.build
