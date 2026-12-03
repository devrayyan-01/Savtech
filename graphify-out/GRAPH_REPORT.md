# Graph Report - Savtech  (2026-12-03)

## Corpus Check
- 28 files · ~10,825 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 179 nodes · 305 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8cd6780b`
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
- ProductScreen.tsx

## God Nodes (most connected - your core abstractions)
1. `PortfolioGallery()` - 16 edges
2. `HoverIcon()` - 15 edges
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

## Communities (11 total, 1 thin omitted)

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
Cohesion: 0.19
Nodes (10): beats, outline(), PortfolioGallery(), onKey(), onWheel(), render(), scrollToIndex(), select() (+2 more)

### Community 10 - "ProductScreen.tsx"
Cohesion: 0.43
Nodes (5): currentTheme(), initialTheme(), ProductScreen(), Props, subscribeToTheme()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HoverIcon()` connect `[slug]/page.tsx` to `Planner.tsx`, `PortfolioGallery.tsx`, `layout.tsx`, `ServiceStudies.tsx`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0989247311827957 - nodes in this community are weakly interconnected._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `[slug]/page.tsx`, `ProductScreen.tsx`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `ProductScreen()` (e.g. with `currentTheme()` and `initialTheme()`) actually correct?**
  _`ProductScreen()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `web` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `layout.tsx` to `[slug]/page.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._