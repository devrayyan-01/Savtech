# Graph Report - Savtech  (2026-12-09)

## Corpus Check
- 49 files · ~18,163 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 5)

## Summary
- 302 nodes · 561 edges · 15 communities (12 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `18faab3d`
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
- AgencyChapters

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 24 edges
2. `listenForSteps()` - 12 edges
3. `AgencyChapters()` - 11 edges
4. `PortfolioDeck()` - 10 edges
5. `HeaderNav()` - 10 edges
6. `Planner()` - 10 edges
7. `HoverIcon()` - 9 edges
8. `ServiceReveal()` - 9 edges
9. `Layout()` - 8 edges
10. `watchHomepageMotion()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `SiteNavigation()`  [EXTRACTED]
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

## Communities (15 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.19
Nodes (13): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+5 more)

### Community 1 - "PortfolioDeck.tsx"
Cohesion: 0.12
Nodes (19): Cover(), PortfolioDeck(), PreviewWall(), HeaderNav(), land(), measure(), schedule(), update() (+11 more)

### Community 2 - "PortfolioGallery.tsx"
Cohesion: 0.12
Nodes (18): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), ProductPage(), Props, ProductWorkflow(), ProjectFacts() (+10 more)

### Community 3 - "layout.tsx"
Cohesion: 0.11
Nodes (11): Brand(), Layout(), metadata, viewport, FilteredPortfolio(), metadata, PortfolioListing(), SavLive() (+3 more)

### Community 4 - "ParticleHero.tsx"
Cohesion: 0.21
Nodes (10): Home(), makeProgram(), ParticleHero(), move(), ScrollMain(), rows, StackStrip(), clamp() (+2 more)

### Community 5 - "web"
Cohesion: 0.07
Nodes (30): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, dockerfile, inquiries, SAVTECH_INQUIRY_ORIGIN, interval (+22 more)

### Community 6 - "web"
Cohesion: 0.06
Nodes (32): inquiries, web, SAVTECH_INQUIRY_ORIGIN, interval, retries, start_period, test, timeout (+24 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.11
Nodes (21): DashboardMoment(), setHomepageMotion(), OpeningScreen(), check(), dismiss(), OrbitMark(), number(), PortfolioGallery() (+13 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.16
Nodes (14): metadata, Page(), metadata, Page(), ServiceStudies(), ProductScreen(), Interface(), ServiceArtwork() (+6 more)

### Community 11 - "render_product_dashboards.py"
Cohesion: 0.14
Nodes (6): avatar(), backlinks(), recruiting(), stats(), status_pill(), table()

### Community 13 - "ServiceReveal.tsx"
Cohesion: 0.14
Nodes (15): chapters, deliverables, watchHomepageMotion(), reset(), update(), watchHomepageScene(), listenForSteps(), featuredWork (+7 more)

### Community 14 - "AgencyChapters"
Cohesion: 0.67
Nodes (7): AgencyChapters(), advance(), alignRule(), position(), select(), selectDeliverable(), sync()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `PortfolioDeck.tsx`, `PortfolioGallery.tsx`, `ParticleHero.tsx`, `ServiceReveal.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioDeck.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `PortfolioDeck.tsx` to `Planner.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12413793103448276 - nodes in this community are weakly interconnected._
- **Why does `listenForSteps()` connect `ServiceReveal.tsx` to `PortfolioDeck.tsx`, `AgencyChapters`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._