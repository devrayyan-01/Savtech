# Graph Report - Savtech  (2026-12-03)

## Corpus Check
- 27 files · ~10,139 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 163 nodes · 266 edges · 9 communities (8 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7457d299`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- [slug]/page.tsx
- layout.tsx
- ServiceStudies.tsx
- web
- web
- ParticleHero.tsx

## God Nodes (most connected - your core abstractions)
1. `HoverIcon()` - 15 edges
2. `HeaderNav()` - 9 edges
3. `Planner()` - 9 edges
4. `Layout()` - 8 edges
5. `ServiceStudies()` - 8 edges
6. `ParticleHero()` - 8 edges
7. `Home()` - 7 edges
8. `web` - 7 edges
9. `web` - 7 edges
10. `PortfolioGallery()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/layout.tsx → components/HoverIcon.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `ParticleHero()`  [EXTRACTED]
  app/page.tsx → components/ParticleHero.tsx
- `Home()` --calls--> `ServiceChapters()`  [EXTRACTED]
  app/page.tsx → components/ServiceChapters.tsx
- `ServiceStudies()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/services-preview/ServiceStudies.tsx → components/HoverIcon.tsx

## Import Cycles
- None detected.

## Communities (9 total, 1 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "[slug]/page.tsx"
Cohesion: 0.12
Nodes (17): Home(), ProductPage(), Props, ProductWorkflow(), Props, HoverIcon(), HoverIconName, beats (+9 more)

### Community 3 - "layout.tsx"
Cohesion: 0.10
Nodes (13): Brand(), Layout(), metadata, HeaderNav(), schedule(), update(), sectionId(), sections (+5 more)

### Community 4 - "ServiceStudies.tsx"
Cohesion: 0.18
Nodes (11): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+3 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ParticleHero.tsx"
Cohesion: 0.36
Nodes (7): makeProgram(), ParticleHero(), move(), sampleGrains(), clamp(), cutStrength(), PointerSample

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HoverIcon()` connect `[slug]/page.tsx` to `Planner.tsx`, `layout.tsx`, `ServiceStudies.tsx`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `[slug]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11693548387096774 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `layout.tsx` to `[slug]/page.tsx`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09885057471264368 - nodes in this community are weakly interconnected._
- **Why does `Planner()` connect `Planner.tsx` to `[slug]/page.tsx`, `layout.tsx`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `web` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._