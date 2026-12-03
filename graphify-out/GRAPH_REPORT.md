# Graph Report - Savtech  (2026-12-03)

## Corpus Check
- 25 files · ~8,050 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 155 nodes · 235 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f8cc4e64`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- PortfolioGallery.tsx
- layout.tsx
- ServiceStudies.tsx
- web
- web
- PortfolioGallery.tsx
- HeaderNav

## God Nodes (most connected - your core abstractions)
1. `HeaderNav()` - 8 edges
2. `Planner()` - 8 edges
3. `Layout()` - 7 edges
4. `ServiceStudies()` - 7 edges
5. `ParticleHero()` - 7 edges
6. `web` - 7 edges
7. `web` - 7 edges
8. `Home()` - 6 edges
9. `PortfolioGallery()` - 6 edges
10. `ServiceArtwork()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HeaderNav()`  [EXTRACTED]
  app/layout.tsx → components/HeaderNav.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `ServiceChapters()`  [EXTRACTED]
  app/page.tsx → components/ServiceChapters.tsx
- `ProductPage()` --calls--> `ScrollMain()`  [EXTRACTED]
  app/products/[slug]/page.tsx → components/ScrollMain.tsx
- `Layout()` --calls--> `SavLive()`  [EXTRACTED]
  app/layout.tsx → components/SavLive.tsx

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "PortfolioGallery.tsx"
Cohesion: 0.17
Nodes (7): ProductPage(), Props, ProductWorkflow(), Props, cards, StackLogo(), products

### Community 3 - "layout.tsx"
Cohesion: 0.14
Nodes (8): Brand(), Layout(), metadata, SavLive(), Drag, Region, ScrollHandles(), ThemeSwitch()

### Community 4 - "ServiceStudies.tsx"
Cohesion: 0.17
Nodes (11): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+3 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "PortfolioGallery.tsx"
Cohesion: 0.19
Nodes (13): Home(), makeProgram(), ParticleHero(), locatePointer(), move(), sampleGrains(), PortfolioGallery(), draw() (+5 more)

### Community 9 - "HeaderNav"
Cohesion: 0.32
Nodes (5): HeaderNav(), schedule(), update(), sectionId(), sections

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HeaderNav()` connect `HeaderNav` to `layout.tsx`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1368421052631579 - nodes in this community are weakly interconnected._
- **Why does `Planner()` connect `Planner.tsx` to `layout.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `web` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `web` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._