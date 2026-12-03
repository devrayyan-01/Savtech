# Graph Report - Savtech  (2026-12-04)

## Corpus Check
- 32 files · ~11,949 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 193 nodes · 338 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `01030f15`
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
- ParticleHero.tsx
- PortfolioGallery.tsx
- ServiceStudies.tsx

## God Nodes (most connected - your core abstractions)
1. `HoverIcon()` - 19 edges
2. `PortfolioGallery()` - 16 edges
3. `HeaderNav()` - 9 edges
4. `Planner()` - 9 edges
5. `ServiceStudies()` - 8 edges
6. `ParticleHero()` - 8 edges
7. `ThemedPicture()` - 8 edges
8. `Layout()` - 7 edges
9. `Home()` - 7 edges
10. `web` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/layout.tsx → components/HoverIcon.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/page.tsx → components/HoverIcon.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `Home()` --calls--> `ServiceChapters()`  [EXTRACTED]
  app/page.tsx → components/ServiceChapters.tsx

## Import Cycles
- None detected.

## Communities (11 total, 1 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "products/[slug]/page.tsx"
Cohesion: 0.17
Nodes (9): ProductPage(), Props, ProductWorkflow(), Props, StackLogo(), products, DashboardRecords, productRecords (+1 more)

### Community 3 - "layout.tsx"
Cohesion: 0.10
Nodes (12): Brand(), Layout(), metadata, HeaderNav(), schedule(), update(), sectionId(), sections (+4 more)

### Community 4 - "PortfolioGallery.tsx"
Cohesion: 0.14
Nodes (14): metadata, PortfolioPage(), designs, findDesign(), generateMetadata(), PortfolioDetailPage(), HoverIcon(), HoverIconName (+6 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ParticleHero.tsx"
Cohesion: 0.20
Nodes (11): Home(), makeProgram(), ParticleHero(), move(), sampleGrains(), ScrollMain(), rows, StackStrip() (+3 more)

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.29
Nodes (9): number(), PortfolioGallery(), onKey(), onUp(), onWheel(), render(), scrollToIndex(), select() (+1 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.18
Nodes (12): metadata, Page(), metadata, Page(), ServiceStudies(), ProductScreen(), Interface(), ServiceArtwork() (+4 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HoverIcon()` connect `PortfolioGallery.tsx` to `Planner.tsx`, `products/[slug]/page.tsx`, `layout.tsx`, `ParticleHero.tsx`, `PortfolioGallery.tsx`, `ServiceStudies.tsx`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `ParticleHero.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13538461538461538 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `layout.tsx` to `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._