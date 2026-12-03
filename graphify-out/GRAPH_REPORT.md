# Graph Report - Savtech  (2026-12-03)

## Corpus Check
- 29 files · ~10,787 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 181 nodes · 305 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1fcca7d3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- [slug]/page.tsx
- layout.tsx
- PortfolioGallery.tsx
- web
- web
- ParticleHero.tsx
- PortfolioGallery.tsx
- HoverIcon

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
- `Home()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/page.tsx → components/HoverIcon.tsx
- `Home()` --calls--> `ParticleHero()`  [EXTRACTED]
  app/page.tsx → components/ParticleHero.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx

## Import Cycles
- None detected.

## Communities (11 total, 1 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "[slug]/page.tsx"
Cohesion: 0.16
Nodes (10): Home(), ProductPage(), Props, ProductWorkflow(), Props, ScrollMain(), ServiceChapters(), StackLogo() (+2 more)

### Community 3 - "layout.tsx"
Cohesion: 0.10
Nodes (13): Brand(), Layout(), metadata, HeaderNav(), schedule(), update(), sectionId(), sections (+5 more)

### Community 4 - "PortfolioGallery.tsx"
Cohesion: 0.13
Nodes (13): metadata, beats, currentTheme(), initialTheme(), ProductScreen(), Props, subscribeToTheme(), Interface() (+5 more)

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
Cohesion: 0.29
Nodes (7): PortfolioGallery(), onKey(), onWheel(), render(), scrollToIndex(), select(), setup()

### Community 10 - "HoverIcon"
Cohesion: 0.26
Nodes (7): metadata, Page(), metadata, Page(), ServiceStudies(), HoverIcon(), HoverIconName

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HoverIcon()` connect `HoverIcon` to `Planner.tsx`, `[slug]/page.tsx`, `layout.tsx`, `PortfolioGallery.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0989247311827957 - nodes in this community are weakly interconnected._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `[slug]/page.tsx`, `HoverIcon`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `ProductScreen()` (e.g. with `currentTheme()` and `initialTheme()`) actually correct?**
  _`ProductScreen()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12666666666666668 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `layout.tsx` to `HoverIcon`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._