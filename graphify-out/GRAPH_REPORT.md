# Graph Report - Savtech  (2026-12-08)

## Corpus Check
- 48 files · ~17,718 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 279 nodes · 525 edges · 12 communities (10 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e3dfe427`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- PortfolioDeck.tsx
- PortfolioGallery.tsx
- layout.tsx
- web
- web
- PortfolioGallery.tsx
- ServiceStudies.tsx
- render_product_dashboards.py
- app/page.tsx

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 22 edges
2. `listenForSteps()` - 12 edges
3. `PortfolioDeck()` - 10 edges
4. `HeaderNav()` - 10 edges
5. `Planner()` - 10 edges
6. `AgencyChapters()` - 9 edges
7. `HoverIcon()` - 9 edges
8. `Layout()` - 8 edges
9. `ServiceReveal()` - 8 edges
10. `portfolioImageSources()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `SiteNavigation()`  [EXTRACTED]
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

## Communities (12 total, 2 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.12
Nodes (20): allow(), calls, field(), POST(), readBody(), response(), runtime, Mode (+12 more)

### Community 1 - "PortfolioDeck.tsx"
Cohesion: 0.10
Nodes (22): FilteredPortfolio(), metadata, Cover(), PortfolioDeck(), PortfolioListing(), PreviewWall(), HeaderNav(), land() (+14 more)

### Community 2 - "PortfolioGallery.tsx"
Cohesion: 0.12
Nodes (18): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), ProductPage(), Props, ProductWorkflow(), Props (+10 more)

### Community 3 - "layout.tsx"
Cohesion: 0.13
Nodes (11): Brand(), Layout(), metadata, viewport, OpeningScreen(), check(), dismiss(), SavLive() (+3 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.08
Nodes (27): chapters, setHomepageMotion(), watchHomepageMotion(), reset(), update(), watchHomepageScene(), OrbitMark(), number() (+19 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.16
Nodes (13): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+5 more)

### Community 11 - "render_product_dashboards.py"
Cohesion: 0.14
Nodes (6): avatar(), backlinks(), recruiting(), stats(), status_pill(), table()

### Community 13 - "app/page.tsx"
Cohesion: 0.18
Nodes (14): Home(), AgencyChapters(), advance(), position(), select(), sync(), makeProgram(), ParticleHero() (+6 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `PortfolioDeck.tsx`, `PortfolioGallery.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Should `Planner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1164021164021164 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `PortfolioDeck.tsx` to `Planner.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioDeck.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09871794871794871 - nodes in this community are weakly interconnected._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12096774193548387 - nodes in this community are weakly interconnected._