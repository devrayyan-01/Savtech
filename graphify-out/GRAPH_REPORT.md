# Graph Report - Savtech  (2026-12-08)

## Corpus Check
- 40 files · ~14,502 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 239 nodes · 420 edges · 16 communities (13 shown, 3 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a43c1da7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- products/[slug]/page.tsx
- layout.tsx
- portfolio/[slug]/page.tsx
- web
- web
- ref_react
- PortfolioGallery.tsx
- ServiceStudies.tsx
- app/page.tsx
- products/[slug]/page.tsx
- PortfolioGallery.tsx

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 20 edges
2. `listenForSteps()` - 12 edges
3. `HeaderNav()` - 11 edges
4. `HoverIcon()` - 9 edges
5. `Planner()` - 9 edges
6. `PortfolioDeck()` - 8 edges
7. `AgencyChapters()` - 8 edges
8. `ServiceReveal()` - 8 edges
9. `Layout()` - 7 edges
10. `Home()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HeaderNav()`  [EXTRACTED]
  app/layout.tsx → components/HeaderNav.tsx
- `Layout()` --calls--> `OpeningScreen()`  [EXTRACTED]
  app/layout.tsx → components/OpeningScreen.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `Home()` --calls--> `ServiceReveal()`  [EXTRACTED]
  app/page.tsx → components/ServiceReveal.tsx

## Import Cycles
- None detected.

## Communities (16 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.12
Nodes (21): HeaderNav(), land(), measure(), schedule(), update(), sectionId(), sections, HoverIcon() (+13 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "products/[slug]/page.tsx"
Cohesion: 0.17
Nodes (15): Home(), AgencyChapters(), advance(), position(), select(), sync(), makeProgram(), ParticleHero() (+7 more)

### Community 3 - "layout.tsx"
Cohesion: 0.13
Nodes (8): Brand(), Layout(), metadata, viewport, SavLive(), Drag, Region, ScrollHandles()

### Community 4 - "portfolio/[slug]/page.tsx"
Cohesion: 0.23
Nodes (7): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), Props, ThemedPicture(), ThemedPictureProps

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ref_react"
Cohesion: 0.27
Nodes (7): metadata, PortfolioPage(), Cover(), PortfolioDeck(), PreviewWall(), portfolioEntries, PortfolioEntry

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.25
Nodes (11): number(), PortfolioGallery(), onGesture(), onKey(), onUp(), render(), scrollToIndex(), select() (+3 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.17
Nodes (13): metadata, Page(), metadata, Page(), ServiceStudies(), ProductScreen(), Interface(), ServiceArtwork() (+5 more)

### Community 13 - "app/page.tsx"
Cohesion: 0.19
Nodes (8): chapters, listenForSteps(), sequenceNumber(), ServiceReveal(), playNext(), render(), settle(), smooth()

### Community 14 - "products/[slug]/page.tsx"
Cohesion: 0.27
Nodes (5): ProductPage(), Props, ProductWorkflow(), Props, StackLogo()

### Community 15 - "PortfolioGallery.tsx"
Cohesion: 0.29
Nodes (5): OpeningScreen(), check(), dismiss(), OrbitMark(), total

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `Planner.tsx`, `products/[slug]/page.tsx`, `portfolio/[slug]/page.tsx`, `app/page.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `Planner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11965811965811966 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `Planner.tsx` to `ref_react`, `PortfolioGallery.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12857142857142856 - nodes in this community are weakly interconnected._
- **Why does `listenForSteps()` connect `app/page.tsx` to `ref_react`, `PortfolioGallery.tsx`, `products/[slug]/page.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._