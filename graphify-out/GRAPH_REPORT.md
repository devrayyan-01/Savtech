# Graph Report - Savtech  (2026-12-04)

## Corpus Check
- 37 files · ~12,878 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 218 nodes · 382 edges · 15 communities (12 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 16 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4d57e5e3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- HoverIcon
- layout.tsx
- PortfolioGallery.tsx
- web
- web
- HoverIcon
- PortfolioGallery.tsx
- ServiceStudies.tsx
- HeaderNav
- PortfolioGallery.tsx

## God Nodes (most connected - your core abstractions)
1. `HoverIcon()` - 19 edges
2. `PortfolioGallery()` - 17 edges
3. `HeaderNav()` - 11 edges
4. `Planner()` - 9 edges
5. `Layout()` - 8 edges
6. `ServiceStudies()` - 8 edges
7. `ThemedPicture()` - 8 edges
8. `Home()` - 7 edges
9. `ParticleHero()` - 7 edges
10. `web` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HeaderNav()`  [EXTRACTED]
  app/layout.tsx → components/HeaderNav.tsx
- `Layout()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/layout.tsx → components/HoverIcon.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/page.tsx → components/HoverIcon.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx

## Import Cycles
- None detected.

## Communities (15 total, 3 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "HoverIcon"
Cohesion: 0.22
Nodes (7): ProductPage(), Props, ProductWorkflow(), Props, ProductScreen(), ScrollMain(), StackLogo()

### Community 3 - "layout.tsx"
Cohesion: 0.13
Nodes (11): Brand(), Layout(), metadata, viewport, OpeningScreen(), check(), dismiss(), SavLive() (+3 more)

### Community 4 - "PortfolioGallery.tsx"
Cohesion: 0.16
Nodes (10): metadata, PortfolioPage(), PortfolioFilter(), designs, findDesign(), generateMetadata(), PortfolioDetailPage(), HoverIcon() (+2 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "HoverIcon"
Cohesion: 0.17
Nodes (13): Home(), makeProgram(), ParticleHero(), move(), sequenceNumber(), ServiceReveal(), render(), smooth() (+5 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.29
Nodes (9): number(), PortfolioGallery(), onKey(), onUp(), onWheel(), render(), scrollToIndex(), select() (+1 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.15
Nodes (14): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+6 more)

### Community 13 - "HeaderNav"
Cohesion: 0.29
Nodes (7): HeaderNav(), land(), measure(), schedule(), update(), sectionId(), sections

### Community 14 - "PortfolioGallery.tsx"
Cohesion: 0.24
Nodes (4): OrbitMark(), total, Props, ThemedPictureProps

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HoverIcon()` connect `PortfolioGallery.tsx` to `Planner.tsx`, `HoverIcon`, `layout.tsx`, `HoverIcon`, `PortfolioGallery.tsx`, `ServiceStudies.tsx`, `HeaderNav`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12857142857142856 - nodes in this community are weakly interconnected._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `HoverIcon`, `PortfolioGallery.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `web` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `HeaderNav` to `layout.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._