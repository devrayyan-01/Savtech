# Graph Report - Savtech  (2026-12-08)

## Corpus Check
- 42 files · ~15,620 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 254 nodes · 453 edges · 14 communities (12 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0fed0fea`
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
- render_product_dashboards.py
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
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `Home()` --calls--> `ScrollMain()`  [EXTRACTED]
  app/page.tsx → components/ScrollMain.tsx
- `Home()` --calls--> `ServiceReveal()`  [EXTRACTED]
  app/page.tsx → components/ServiceReveal.tsx

## Import Cycles
- None detected.

## Communities (14 total, 2 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.12
Nodes (21): HeaderNav(), land(), measure(), schedule(), update(), sectionId(), sections, HoverIcon() (+13 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "products/[slug]/page.tsx"
Cohesion: 0.18
Nodes (14): Home(), AgencyChapters(), advance(), position(), select(), sync(), makeProgram(), ParticleHero() (+6 more)

### Community 3 - "layout.tsx"
Cohesion: 0.12
Nodes (11): Brand(), Layout(), metadata, viewport, OpeningScreen(), check(), dismiss(), SavLive() (+3 more)

### Community 4 - "products/[slug]/page.tsx"
Cohesion: 0.12
Nodes (14): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), ProductPage(), Props, ProductWorkflow(), Props (+6 more)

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
Cohesion: 0.16
Nodes (14): setHomepageMotion(), OrbitMark(), number(), PortfolioGallery(), onGesture(), onKey(), onUp(), render() (+6 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.19
Nodes (10): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+2 more)

### Community 11 - "render_product_dashboards.py"
Cohesion: 0.15
Nodes (5): avatar(), backlinks(), recruiting(), stats(), table()

### Community 13 - "listenForSteps"
Cohesion: 0.16
Nodes (12): chapters, watchHomepageMotion(), reset(), update(), watchHomepageScene(), listenForSteps(), sequenceNumber(), ServiceReveal() (+4 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `Planner.tsx`, `products/[slug]/page.tsx`, `products/[slug]/page.tsx`, `listenForSteps`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Should `Planner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11965811965811966 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `Planner.tsx` to `ref_react`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
- **Why does `listenForSteps()` connect `listenForSteps` to `ref_react`, `PortfolioGallery.tsx`, `products/[slug]/page.tsx`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._