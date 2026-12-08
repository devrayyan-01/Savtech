# Graph Report - Savtech  (2026-12-09)

## Corpus Check
- 49 files · ~18,047 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 5)

## Summary
- 301 nodes · 559 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2656a438`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- PortfolioDeck.tsx
- PortfolioGallery.tsx
- layout.tsx
- ParticleHero.tsx
- web
- web
- route.ts
- PortfolioGallery.tsx
- ServiceStudies.tsx
- render_product_dashboards.py
- ServiceReveal.tsx

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 24 edges
2. `listenForSteps()` - 12 edges
3. `PortfolioDeck()` - 10 edges
4. `AgencyChapters()` - 10 edges
5. `HeaderNav()` - 10 edges
6. `Planner()` - 10 edges
7. `HoverIcon()` - 9 edges
8. `ServiceReveal()` - 9 edges
9. `Layout()` - 8 edges
10. `watchHomepageMotion()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `ParticleHero()`  [EXTRACTED]
  app/page.tsx → components/ParticleHero.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `PortfolioDeck()` --calls--> `listenForSteps()`  [EXTRACTED]
  app/portfolio/PortfolioDeck.tsx → components/scroll-step-gestures.ts
- `PortfolioDetailPage()` --calls--> `ScrollMain()`  [EXTRACTED]
  app/portfolio/[slug]/page.tsx → components/ScrollMain.tsx

## Import Cycles
- None detected.

## Communities (14 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.19
Nodes (13): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+5 more)

### Community 1 - "PortfolioDeck.tsx"
Cohesion: 0.14
Nodes (18): Cover(), PortfolioDeck(), PreviewWall(), HeaderNav(), land(), measure(), schedule(), update() (+10 more)

### Community 2 - "PortfolioGallery.tsx"
Cohesion: 0.11
Nodes (21): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), ProductPage(), Props, ProductWorkflow(), ProjectFacts() (+13 more)

### Community 3 - "layout.tsx"
Cohesion: 0.09
Nodes (15): Brand(), Layout(), metadata, viewport, FilteredPortfolio(), metadata, PortfolioListing(), SiteNavigation() (+7 more)

### Community 4 - "ParticleHero.tsx"
Cohesion: 0.39
Nodes (6): makeProgram(), ParticleHero(), move(), clamp(), cutStrength(), PointerSample

### Community 5 - "web"
Cohesion: 0.07
Nodes (30): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, dockerfile, inquiries, SAVTECH_INQUIRY_ORIGIN, interval (+22 more)

### Community 6 - "web"
Cohesion: 0.06
Nodes (32): inquiries, web, SAVTECH_INQUIRY_ORIGIN, interval, retries, start_period, test, timeout (+24 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.13
Nodes (18): DashboardMoment(), setHomepageMotion(), OrbitMark(), number(), PortfolioGallery(), onDown(), onGesture(), onKey() (+10 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.18
Nodes (12): metadata, Page(), metadata, Page(), ServiceStudies(), ProductScreen(), Interface(), ServiceArtwork() (+4 more)

### Community 11 - "render_product_dashboards.py"
Cohesion: 0.14
Nodes (6): avatar(), backlinks(), recruiting(), stats(), status_pill(), table()

### Community 13 - "ServiceReveal.tsx"
Cohesion: 0.10
Nodes (24): Home(), AgencyChapters(), advance(), position(), select(), selectDeliverable(), sync(), chapters (+16 more)

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `PortfolioDeck.tsx`, `PortfolioGallery.tsx`, `ServiceReveal.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioDeck.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14039408866995073 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `PortfolioDeck.tsx` to `Planner.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11051693404634581 - nodes in this community are weakly interconnected._
- **Why does `listenForSteps()` connect `ServiceReveal.tsx` to `PortfolioDeck.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._