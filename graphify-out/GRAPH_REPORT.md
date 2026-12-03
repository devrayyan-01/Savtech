# Graph Report - Savtech  (2026-12-03)

## Corpus Check
- 28 files · ~10,465 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 177 nodes · 302 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c7ffdad4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- [slug]/page.tsx
- layout.tsx
- ServiceStudies.tsx
- web
- web
- ParticleHero.tsx
- PortfolioGallery.tsx

## God Nodes (most connected - your core abstractions)
1. `HoverIcon()` - 15 edges
2. `PortfolioGallery()` - 15 edges
3. `ProductScreen()` - 10 edges
4. `HeaderNav()` - 9 edges
5. `Planner()` - 9 edges
6. `Layout()` - 8 edges
7. `ServiceStudies()` - 8 edges
8. `ParticleHero()` - 8 edges
9. `Home()` - 7 edges
10. `web` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/layout.tsx → components/HoverIcon.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `ParticleHero()`  [EXTRACTED]
  app/page.tsx → components/ParticleHero.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `Home()` --calls--> `ServiceChapters()`  [EXTRACTED]
  app/page.tsx → components/ServiceChapters.tsx

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "[slug]/page.tsx"
Cohesion: 0.16
Nodes (11): Home(), ProductPage(), Props, ProductWorkflow(), Props, HoverIcon(), HoverIconName, ScrollMain() (+3 more)

### Community 3 - "layout.tsx"
Cohesion: 0.10
Nodes (13): Brand(), Layout(), metadata, HeaderNav(), schedule(), update(), sectionId(), sections (+5 more)

### Community 4 - "ServiceStudies.tsx"
Cohesion: 0.18
Nodes (12): metadata, Page(), metadata, Page(), ServiceStudies(), Interface(), ServiceArtwork(), stages (+4 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ParticleHero.tsx"
Cohesion: 0.36
Nodes (7): makeProgram(), ParticleHero(), move(), sampleGrains(), clamp(), cutStrength(), PointerSample

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.15
Nodes (14): beats, outline(), PortfolioGallery(), onKey(), render(), scrollToIndex(), select(), setup() (+6 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HoverIcon()` connect `[slug]/page.tsx` to `Planner.tsx`, `PortfolioGallery.tsx`, `layout.tsx`, `ServiceStudies.tsx`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0989247311827957 - nodes in this community are weakly interconnected._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `[slug]/page.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `ProductScreen()` (e.g. with `currentTheme()` and `initialTheme()`) actually correct?**
  _`ProductScreen()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `web` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `layout.tsx` to `[slug]/page.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._