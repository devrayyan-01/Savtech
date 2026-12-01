# Graph Report - Savtech  (2026-12-02)

## Corpus Check
- 18 files · ~6,393 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 109 nodes · 164 edges · 12 communities (9 shown, 3 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4b91373a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- PortfolioGallery.tsx
- layout.tsx
- app/page.tsx
- web
- HeaderNav
- PortfolioGallery.tsx
- ScrollHandles.tsx
- ThemeSwitch
- ref_next

## God Nodes (most connected - your core abstractions)
1. `Planner()` - 8 edges
2. `Layout()` - 7 edges
3. `HeaderNav()` - 7 edges
4. `web` - 7 edges
5. `ParticleHero()` - 6 edges
6. `PortfolioGallery()` - 6 edges
7. `healthcheck` - 6 edges
8. `POST()` - 5 edges
9. `Home()` - 5 edges
10. `ScrollMain()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HeaderNav()`  [EXTRACTED]
  app/layout.tsx → components/HeaderNav.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Layout()` --calls--> `ScrollHandles()`  [EXTRACTED]
  app/layout.tsx → components/ScrollHandles.tsx
- `Layout()` --calls--> `ThemeSwitch()`  [EXTRACTED]
  app/layout.tsx → components/ThemeSwitch.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx

## Import Cycles
- None detected.

## Communities (12 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "PortfolioGallery.tsx"
Cohesion: 0.27
Nodes (4): ProductPage(), Props, ProductWorkflow(), Props

### Community 3 - "layout.tsx"
Cohesion: 0.27
Nodes (4): Brand(), Layout(), metadata, SavLive()

### Community 4 - "app/page.tsx"
Cohesion: 0.24
Nodes (8): Home(), ParticleHero(), draw(), onVideoFrame(), sync(), ScrollMain(), rows, StackStrip()

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "HeaderNav"
Cohesion: 0.50
Nodes (3): HeaderNav(), schedule(), update()

### Community 8 - "PortfolioGallery.tsx"
Cohesion: 0.27
Nodes (7): cards, PortfolioGallery(), draw(), resize(), tick(), products, services

### Community 9 - "ScrollHandles.tsx"
Cohesion: 0.33
Nodes (3): Drag, Region, ScrollHandles()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Planner()` connect `Planner.tsx` to `layout.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `web` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `HeaderNav` to `ref_next`, `layout.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `app/page.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._