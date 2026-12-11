# Graph Report - Savtech  (2026-12-12)

## Corpus Check
- 48 files · ~17,245 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 5)

## Summary
- 296 nodes · 533 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `77e9ae66`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- layout.tsx
- PortfolioGallery.tsx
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
2. `AgencyChapters()` - 11 edges
3. `HeaderNav()` - 10 edges
4. `Planner()` - 10 edges
5. `Layout()` - 8 edges
6. `ServiceReveal()` - 8 edges
7. `watchHomepageMotion()` - 8 edges
8. `listenForSteps()` - 8 edges
9. `web` - 8 edges
10. `web` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `AgencyChapters()`  [EXTRACTED]
  app/page.tsx → components/AgencyChapters.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `Home()` --calls--> `ScrollMain()`  [EXTRACTED]
  app/page.tsx → components/ScrollMain.tsx
- `move()` --calls--> `cutStrength()`  [EXTRACTED]
  components/ParticleHero.tsx → lib/grain-gesture.ts

## Import Cycles
- None detected.

## Communities (13 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.19
Nodes (13): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+5 more)

### Community 1 - "layout.tsx"
Cohesion: 0.07
Nodes (29): Brand(), Layout(), metadata, viewport, FilteredPortfolio(), metadata, lanes, PortfolioDeck() (+21 more)

### Community 2 - "PortfolioGallery.tsx"
Cohesion: 0.12
Nodes (21): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), ProductPage(), Props, ProductWorkflow(), ProjectFacts() (+13 more)

### Community 5 - "web"
Cohesion: 0.07
Nodes (30): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, dockerfile, inquiries, SAVTECH_INQUIRY_ORIGIN, interval (+22 more)

### Community 6 - "web"
Cohesion: 0.06
Nodes (32): inquiries, web, SAVTECH_INQUIRY_ORIGIN, interval, retries, start_period, test, timeout (+24 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.10
Nodes (21): DashboardMoment(), setHomepageMotion(), HoverIcon(), HoverIconName, OrbitMark(), number(), PortfolioGallery(), onDown() (+13 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.16
Nodes (13): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+5 more)

### Community 11 - "render_product_dashboards.py"
Cohesion: 0.14
Nodes (6): avatar(), backlinks(), recruiting(), stats(), status_pill(), table()

### Community 13 - "ServiceReveal.tsx"
Cohesion: 0.11
Nodes (19): Home(), chapters, deliverables, watchHomepageMotion(), reset(), update(), watchHomepageScene(), makeProgram() (+11 more)

### Community 14 - "AgencyChapters"
Cohesion: 0.67
Nodes (7): AgencyChapters(), advance(), alignRule(), position(), select(), selectDeliverable(), sync()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `layout.tsx`, `PortfolioGallery.tsx`, `ServiceReveal.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0660377358490566 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `PortfolioGallery.tsx` to `Planner.tsx`, `layout.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11942959001782531 - nodes in this community are weakly interconnected._
- **Why does `AgencyChapters()` connect `AgencyChapters` to `PortfolioGallery.tsx`, `ServiceReveal.tsx`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._