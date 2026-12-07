# Graph Report - Savtech  (2026-12-08)

## Corpus Check
- 45 files · ~17,351 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 266 nodes · 494 edges · 13 communities (11 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c145a8b5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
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

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 22 edges
2. `listenForSteps()` - 12 edges
3. `HeaderNav()` - 11 edges
4. `Planner()` - 10 edges
5. `PortfolioDeck()` - 9 edges
6. `AgencyChapters()` - 9 edges
7. `HoverIcon()` - 9 edges
8. `ServiceReveal()` - 9 edges
9. `Layout()` - 7 edges
10. `Home()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `OpeningScreen()`  [EXTRACTED]
  app/layout.tsx → components/OpeningScreen.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `AgencyChapters()`  [EXTRACTED]
  app/page.tsx → components/AgencyChapters.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `Home()` --calls--> `ScrollMain()`  [EXTRACTED]
  app/page.tsx → components/ScrollMain.tsx

## Import Cycles
- None detected.

## Communities (13 total, 2 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.12
Nodes (20): allow(), calls, field(), POST(), readBody(), response(), runtime, Mode (+12 more)

### Community 2 - "PortfolioGallery.tsx"
Cohesion: 0.12
Nodes (17): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), ProductPage(), Props, ProductWorkflow(), Props (+9 more)

### Community 3 - "layout.tsx"
Cohesion: 0.09
Nodes (15): Brand(), Layout(), metadata, viewport, HeaderNav(), land(), measure(), schedule() (+7 more)

### Community 4 - "products/[slug]/page.tsx"
Cohesion: 0.23
Nodes (9): Home(), makeProgram(), ParticleHero(), move(), rows, StackStrip(), clamp(), cutStrength() (+1 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ref_react"
Cohesion: 0.13
Nodes (16): metadata, PortfolioPage(), Cover(), PortfolioDeck(), PreviewWall(), HoverIcon(), HoverIconName, OpeningScreen() (+8 more)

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

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `ref_react`, `PortfolioGallery.tsx`, `products/[slug]/page.tsx`, `listenForSteps`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Should `Planner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1164021164021164 - nodes in this community are weakly interconnected._
- **Why does `HoverIcon()` connect `ref_react` to `Planner.tsx`, `PortfolioGallery.tsx`, `layout.tsx`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12473118279569892 - nodes in this community are weakly interconnected._
- **Are the 4 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 4 INFERRED edges - model-reasoned connections that need verification._