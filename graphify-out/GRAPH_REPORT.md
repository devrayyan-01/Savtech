# Graph Report - Savtech  (2026-12-04)

## Corpus Check
- 39 files · ~13,794 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 233 nodes · 422 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6ae83554`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- products/[slug]/page.tsx
- layout.tsx
- PortfolioGallery.tsx
- web
- web
- PortfolioGallery.tsx
- ServiceStudies.tsx
- app/page.tsx
- PortfolioGallery.tsx

## God Nodes (most connected - your core abstractions)
1. `HoverIcon()` - 21 edges
2. `PortfolioGallery()` - 18 edges
3. `HeaderNav()` - 11 edges
4. `listenForSteps()` - 10 edges
5. `AgencyChapters()` - 9 edges
6. `Planner()` - 9 edges
7. `Layout()` - 8 edges
8. `Home()` - 8 edges
9. `ServiceStudies()` - 8 edges
10. `ThemedPicture()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/layout.tsx → components/HoverIcon.tsx
- `Layout()` --calls--> `OpeningScreen()`  [EXTRACTED]
  app/layout.tsx → components/OpeningScreen.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `AgencyChapters()`  [EXTRACTED]
  app/page.tsx → components/AgencyChapters.tsx
- `Home()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/page.tsx → components/HoverIcon.tsx

## Import Cycles
- None detected.

## Communities (14 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "products/[slug]/page.tsx"
Cohesion: 0.12
Nodes (15): Home(), ProductPage(), Props, ProductWorkflow(), Props, makeProgram(), ParticleHero(), move() (+7 more)

### Community 3 - "layout.tsx"
Cohesion: 0.10
Nodes (14): Brand(), Layout(), metadata, viewport, HeaderNav(), land(), measure(), schedule() (+6 more)

### Community 4 - "PortfolioGallery.tsx"
Cohesion: 0.15
Nodes (11): metadata, PortfolioPage(), PortfolioFilter(), designs, findDesign(), generateMetadata(), PortfolioDetailPage(), sections (+3 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.29
Nodes (9): number(), PortfolioGallery(), onGesture(), onKey(), onUp(), render(), scrollToIndex(), select() (+1 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.15
Nodes (15): metadata, Page(), metadata, Page(), ServiceStudies(), ProductScreen(), Interface(), ServiceArtwork() (+7 more)

### Community 13 - "app/page.tsx"
Cohesion: 0.17
Nodes (13): AgencyChapters(), advance(), position(), select(), sync(), chapters, listenForSteps(), sequenceNumber() (+5 more)

### Community 14 - "PortfolioGallery.tsx"
Cohesion: 0.20
Nodes (7): OpeningScreen(), check(), dismiss(), OrbitMark(), total, Props, ThemedPictureProps

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HoverIcon()` connect `PortfolioGallery.tsx` to `Planner.tsx`, `products/[slug]/page.tsx`, `layout.tsx`, `PortfolioGallery.tsx`, `ServiceStudies.tsx`, `app/page.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.151) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `products/[slug]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1206896551724138 - nodes in this community are weakly interconnected._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `products/[slug]/page.tsx`, `PortfolioGallery.tsx`, `app/page.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10461538461538461 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `layout.tsx` to `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._