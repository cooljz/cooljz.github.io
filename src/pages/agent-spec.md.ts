import type { APIRoute } from 'astro';
import { REPO_URL, SITE_TITLE, SITE_URL } from '../consts';

const SPEC = `# ${SITE_TITLE} — AI Publishing Specification

This file is the live publishing contract for **${SITE_URL}** (repo: ${REPO_URL}).
Any local coding agent or stateless web chatbot (ChatGPT, Claude, Gemini) can follow this spec to draft or publish articles and project showcases.

## 1. Content Collections & Frontmatter Schema

### A. Writing (\`src/content/writing/<slug>.mdx\`)
\`\`\`yaml
---
title: "文章标题"
description: "一句话说清核心问题或结论，不写空话"
pubDate: 2026-12-24
updatedDate: 2026-12-24 # optional
kind: note # essay | note | log | experiment
epistemic: verified # verified | working | opinion | unverified
tags: ["tag-a", "tag-b"]
relatedProjects: ["card-helper"] # optional project slugs
draft: false
---
\`\`\`

### B. Projects (\`src/content/projects/<slug>.mdx\`)
\`\`\`yaml
---
title: "项目名称"
summary: "一句话说明这个项目解决什么问题"
status: active # active | shipped | wip | experiment | archived
featured: false
order: 100
pubDate: 2026-12-24
repoUrl: "https://github.com/cooljz/<repo>"
demoUrl: "https://cooljz.github.io/<repo>/" # optional
embedDemo: true # true to show lazy same-origin InteractiveFrame
demoHeight: 680 # optional px height
stack: ["HTML", "CSS", "JavaScript"]
tags: ["tool"]
highlights:
  - "核心亮点一"
  - "核心亮点二"
draft: false
---
\`\`\`

## 2. Built-in Interactive MDX Components

Import only what the post actually uses (paths relative to \`src/content/writing/<slug>.mdx\` or \`src/content/projects/<slug>.mdx\`):

- \`import Sidenote from '../../components/mdx/Sidenote.astro';\`
  Usage: \`正文句子<Sidenote label="1">补充说明或细节，桌面端自动浮在右侧边栏。</Sidenote>\`
- \`import Callout from '../../components/mdx/Callout.astro';\`
  Usage: \`<Callout type="verified" title="实测结果">...</Callout>\` (\`type\`: \`note | verified | unverified | warning\`)
- \`import DecisionLog from '../../components/mdx/DecisionLog.astro';\`
  Usage: \`<DecisionLog items={[{ choice: "采用方案", rejected: "放弃方案", reason: "原因", verified: true }]} />\`
- \`import MetricStrip from '../../components/mdx/MetricStrip.astro';\`
  Usage: \`<MetricStrip items={[{ label: "延迟", value: "42", unit: "ms", tone: "signal" }]} />\`
- \`import DataChart from '../../components/mdx/DataChart.astro';\`
  Usage: \`<DataChart type="line" title="标题" unit="ms" labels={["T1", "T2"]} series={[{ name: "A", values: [40, 38], tone: "accent" }]} />\`
- \`import InteractiveFrame from '../../components/mdx/InteractiveFrame.astro';\`
  Usage: \`<InteractiveFrame src="https://cooljz.github.io/card-helper/" title="在线演示" height={680} />\`

## 3. Voice & Redaction Guardrails

- **Voice**: Direct, honest, concrete, low-noise. Clearly distinguish verified facts from working hypotheses or personal trade-offs. Avoid filler openers, AI-slop slogans, or excessive bolding/emoji.
- **Privacy**: Never include private keys, tokens, personal/server IP addresses, ISP credentials, or anything marked \`sensitive: true\` in the owner's private Vault.

## 4. Publishing from a Web Chatbot (No Git Access)

If you cannot edit the repository directly (e.g. Gemini App / web chat):
1. Output the full MDX document inside a single \`\`\`mdx fenced code block, including valid YAML frontmatter.
2. Provide the owner with a metadata header so they can paste it into a GitHub Issue labeled \`ai-publish\`:

\`\`\`text
target: writing   # or projects
slug: my-post-slug
\`\`\`

Followed by the \`\`\`mdx ... \`\`\` block. The repository's \`.github/workflows/ai-publish.yml\` Action will validate the content, run \`astro build\`, and open a Pull Request automatically.

To import an existing GitHub repository as a project page, the owner can run the \`Import GitHub Project\` GitHub Action (\`workflow_dispatch\`) with \`cooljz/<repo>\`, or locally run \`npm run import:repo cooljz/<repo>\`.
`;

export const GET: APIRoute = () => {
	return new Response(SPEC, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
	});
};
