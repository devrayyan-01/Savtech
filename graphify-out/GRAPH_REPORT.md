# Graph Report - Savtech  (2026-12-08)

## Corpus Check
- 41 files · ~14,616 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 245 nodes · 438 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c8e8e33e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- products/[slug]/page.tsx
- layout.tsx
- products/[slug]/page.tsx
- web
- web
- ref_react
- PortfolioGallery.tsx
- ServiceStudies.tsx
- listenForSteps

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 21 edges
2. `listenForSteps()` - 12 edges
3. `HeaderNav()` - 11 edges
4. `AgencyChapters()` - 9 edges
5. `HoverIcon()` - 9 edges
6. `Planner()` - 9 edges
7. `ServiceReveal()` - 9 edges
8. `PortfolioDeck()` - 8 edges
9. `Layout()` - 7 edges
10. `Home()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HeaderNav()`  [EXTRACTED]
  app/layout.tsx → components/HeaderNav.tsx
- `Layout()` --calls--> `OpeningScreen()`  [EXTRACTED]
  app/layout.tsx → components/OpeningScreen.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `AgencyChapters()`  [EXTRACTED]
  app/page.tsx → components/AgencyChapters.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx

## Import Cycles
- None detected.

## Communities (14 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.12
Nodes (21): HeaderNav(), land(), measure(), schedule(), update(), sectionId(), sections, HoverIcon() (+13 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "products/[slug]/page.tsx"
Cohesion: 0.21
Nodes (10): Home(), makeProgram(), ParticleHero(), move(), ScrollMain(), rows, StackStrip(), clamp() (+2 more)

### Community 3 - "layout.tsx"
Cohesion: 0.13
Nodes (8): Brand(), Layout(), metadata, viewport, SavLive(), Drag, Region, ScrollHandles()

### Community 4 - "products/[slug]/page.tsx"
Cohesion: 0.13
Nodes (13): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), ProductPage(), Props, ProductWorkflow(), Props (+5 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ref_react"
Cohesion: 0.22
Nodes (9): metadata, PortfolioPage(), Cover(), PortfolioDeck(), PreviewWall(), products, services, portfolioEntries (+1 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.14
Nodes (17): setHomepageMotion(), OpeningScreen(), check(), dismiss(), OrbitMark(), number(), PortfolioGallery(), onGesture() (+9 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.19
Nodes (10): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+2 more)

### Community 13 - "listenForSteps"
Cohesion: 0.14
Nodes (17): AgencyChapters(), advance(), position(), select(), sync(), chapters, watchHomepageMotion(), reset() (+9 more)

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `Planner.tsx`, `products/[slug]/page.tsx`, `products/[slug]/page.tsx`, `listenForSteps`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Should `Planner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11965811965811966 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `Planner.tsx` to `ref_react`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12857142857142856 - nodes in this community are weakly interconnected._
- **Why does `listenForSteps()` connect `listenForSteps` to `ref_react`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._