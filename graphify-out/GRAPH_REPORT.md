# Graph Report - Savtech  (2026-12-08)

## Corpus Check
- 44 files · ~17,212 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 263 nodes · 474 edges · 15 communities (13 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b6b0218d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- PortfolioGallery.tsx
- layout.tsx
- products/[slug]/page.tsx
- web
- web
- ref_react
- PortfolioGallery.tsx
- ServiceStudies.tsx
- render_product_dashboards.py
- listenForSteps
- HeaderNav

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 21 edges
2. `listenForSteps()` - 12 edges
3. `HeaderNav()` - 11 edges
4. `Planner()` - 10 edges
5. `AgencyChapters()` - 9 edges
6. `HoverIcon()` - 9 edges
7. `ServiceReveal()` - 9 edges
8. `PortfolioDeck()` - 8 edges
9. `Layout()` - 7 edges
10. `Home()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HeaderNav()`  [EXTRACTED]
  app/layout.tsx → components/HeaderNav.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `AgencyChapters()`  [EXTRACTED]
  app/page.tsx → components/AgencyChapters.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `Home()` --calls--> `ServiceReveal()`  [EXTRACTED]
  app/page.tsx → components/ServiceReveal.tsx

## Import Cycles
- None detected.

## Communities (15 total, 2 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.21
Nodes (13): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+5 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "PortfolioGallery.tsx"
Cohesion: 0.12
Nodes (13): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), OrbitMark(), productEntries, total, focusDetails (+5 more)

### Community 3 - "layout.tsx"
Cohesion: 0.12
Nodes (11): Brand(), Layout(), metadata, viewport, OpeningScreen(), check(), dismiss(), SavLive() (+3 more)

### Community 4 - "products/[slug]/page.tsx"
Cohesion: 0.12
Nodes (16): Home(), ProductPage(), Props, ProductWorkflow(), Props, makeProgram(), ParticleHero(), move() (+8 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ref_react"
Cohesion: 0.29
Nodes (6): metadata, PortfolioPage(), Cover(), PortfolioDeck(), PreviewWall(), PortfolioEntry

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.24
Nodes (11): setHomepageMotion(), number(), PortfolioGallery(), onGesture(), onKey(), onUp(), render(), scrollToIndex() (+3 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.18
Nodes (12): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+4 more)

### Community 11 - "render_product_dashboards.py"
Cohesion: 0.14
Nodes (6): avatar(), backlinks(), recruiting(), stats(), status_pill(), table()

### Community 13 - "listenForSteps"
Cohesion: 0.13
Nodes (19): AgencyChapters(), advance(), position(), select(), sync(), chapters, watchHomepageMotion(), reset() (+11 more)

### Community 14 - "HeaderNav"
Cohesion: 0.23
Nodes (9): HeaderNav(), land(), measure(), schedule(), update(), sectionId(), sections, HoverIcon() (+1 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `PortfolioGallery.tsx`, `products/[slug]/page.tsx`, `listenForSteps`, `HeaderNav`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12318840579710146 - nodes in this community are weakly interconnected._
- **Why does `SERVICES` connect `Planner.tsx` to `route.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `HeaderNav` to `ref_react`, `Planner.tsx`, `PortfolioGallery.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._