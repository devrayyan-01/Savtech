# Graph Report - Savtech  (2026-12-04)

## Corpus Check
- 41 files · ~14,408 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 239 nodes · 421 edges · 15 communities (12 shown, 3 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dd83c11a`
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
- ref_next
- PortfolioGallery.tsx
- ServiceStudies.tsx
- app/page.tsx
- ParticleHero.tsx

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 18 edges
2. `listenForSteps()` - 12 edges
3. `HeaderNav()` - 11 edges
4. `Planner()` - 9 edges
5. `AgencyChapters()` - 8 edges
6. `ServiceReveal()` - 8 edges
7. `Layout()` - 7 edges
8. `Home()` - 7 edges
9. `ServiceStudies()` - 7 edges
10. `HoverIcon()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HeaderNav()`  [EXTRACTED]
  app/layout.tsx → components/HeaderNav.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `ParticleHero()`  [EXTRACTED]
  app/page.tsx → components/ParticleHero.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `PortfolioDeck()` --calls--> `listenForSteps()`  [EXTRACTED]
  app/portfolio/PortfolioDeck.tsx → components/scroll-step-gestures.ts

## Import Cycles
- None detected.

## Communities (15 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.12
Nodes (21): HeaderNav(), land(), measure(), schedule(), update(), sectionId(), sections, HoverIcon() (+13 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "products/[slug]/page.tsx"
Cohesion: 0.27
Nodes (5): ProductPage(), Props, ProductWorkflow(), Props, StackLogo()

### Community 3 - "layout.tsx"
Cohesion: 0.13
Nodes (11): Brand(), Layout(), metadata, viewport, OpeningScreen(), check(), dismiss(), SavLive() (+3 more)

### Community 4 - "PortfolioGallery.tsx"
Cohesion: 0.15
Nodes (9): designs, findDesign(), generateMetadata(), PortfolioDetailPage(), OrbitMark(), total, Props, ThemedPicture() (+1 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ref_next"
Cohesion: 0.18
Nodes (10): metadata, PortfolioPage(), Cover(), PortfolioDeck(), PortfolioFilter(), PreviewWall(), products, services (+2 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.29
Nodes (9): number(), PortfolioGallery(), onGesture(), onKey(), onUp(), render(), scrollToIndex(), select() (+1 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.18
Nodes (11): metadata, Page(), metadata, Page(), ServiceStudies(), ProductScreen(), Interface(), ServiceArtwork() (+3 more)

### Community 13 - "app/page.tsx"
Cohesion: 0.13
Nodes (17): Home(), AgencyChapters(), advance(), position(), select(), sync(), chapters, listenForSteps() (+9 more)

### Community 14 - "ParticleHero.tsx"
Cohesion: 0.39
Nodes (6): makeProgram(), ParticleHero(), move(), clamp(), cutStrength(), PointerSample

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `Planner.tsx`, `PortfolioGallery.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `Planner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11965811965811966 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `Planner.tsx` to `layout.tsx`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listenForSteps()` (e.g. with `move()` and `start()`) actually correct?**
  _`listenForSteps()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12857142857142856 - nodes in this community are weakly interconnected._
- **Why does `listenForSteps()` connect `app/page.tsx` to `ref_next`, `PortfolioGallery.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._