# Graph Report - Savtech  (2026-12-04)

## Corpus Check
- 38 files · ~13,271 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 225 nodes · 398 edges · 15 communities (12 shown, 3 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `093ee888`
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
- ParticleHero.tsx
- PortfolioGallery.tsx
- ServiceStudies.tsx
- ServiceReveal.tsx
- PortfolioGallery.tsx

## God Nodes (most connected - your core abstractions)
1. `HoverIcon()` - 19 edges
2. `PortfolioGallery()` - 18 edges
3. `HeaderNav()` - 11 edges
4. `Planner()` - 9 edges
5. `Layout()` - 8 edges
6. `ServiceStudies()` - 8 edges
7. `ThemedPicture()` - 8 edges
8. `ServiceReveal()` - 8 edges
9. `listenForSteps()` - 8 edges
10. `Home()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `HoverIcon()`  [EXTRACTED]
  app/layout.tsx → components/HoverIcon.tsx
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `ParticleHero()`  [EXTRACTED]
  app/page.tsx → components/ParticleHero.tsx
- `Home()` --calls--> `PortfolioGallery()`  [EXTRACTED]
  app/page.tsx → components/PortfolioGallery.tsx
- `Home()` --calls--> `ServiceReveal()`  [EXTRACTED]
  app/page.tsx → components/ServiceReveal.tsx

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
Cohesion: 0.15
Nodes (11): Home(), ProductPage(), Props, ProductWorkflow(), Props, HoverIcon(), HoverIconName, ScrollMain() (+3 more)

### Community 3 - "layout.tsx"
Cohesion: 0.09
Nodes (18): Brand(), Layout(), metadata, viewport, HeaderNav(), land(), measure(), schedule() (+10 more)

### Community 4 - "PortfolioGallery.tsx"
Cohesion: 0.14
Nodes (12): metadata, PortfolioPage(), PortfolioFilter(), designs, findDesign(), generateMetadata(), PortfolioDetailPage(), ThemedPicture() (+4 more)

### Community 5 - "web"
Cohesion: 0.10
Nodes (20): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, interval, retries, start_period, test (+12 more)

### Community 6 - "web"
Cohesion: 0.08
Nodes (23): web, interval, retries, start_period, test, timeout, name, services (+15 more)

### Community 8 - "ParticleHero.tsx"
Cohesion: 0.39
Nodes (6): makeProgram(), ParticleHero(), move(), clamp(), cutStrength(), PointerSample

### Community 9 - "PortfolioGallery.tsx"
Cohesion: 0.29
Nodes (9): number(), PortfolioGallery(), onGesture(), onKey(), onUp(), render(), scrollToIndex(), select() (+1 more)

### Community 10 - "ServiceStudies.tsx"
Cohesion: 0.18
Nodes (11): metadata, Page(), metadata, Page(), ServiceStudies(), ProductScreen(), Interface(), ServiceArtwork() (+3 more)

### Community 13 - "ServiceReveal.tsx"
Cohesion: 0.26
Nodes (7): listenForSteps(), sequenceNumber(), ServiceReveal(), playNext(), render(), settle(), smooth()

### Community 14 - "PortfolioGallery.tsx"
Cohesion: 0.24
Nodes (4): OrbitMark(), total, Props, ThemedPictureProps

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HoverIcon()` connect `HoverIcon` to `Planner.tsx`, `layout.tsx`, `PortfolioGallery.tsx`, `PortfolioGallery.tsx`, `ServiceStudies.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `PortfolioGallery()` (e.g. with `onClick()` and `onDown()`) actually correct?**
  _`PortfolioGallery()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09247311827956989 - nodes in this community are weakly interconnected._
- **Why does `PortfolioGallery()` connect `PortfolioGallery.tsx` to `HoverIcon`, `PortfolioGallery.tsx`, `ServiceReveal.tsx`, `PortfolioGallery.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `HeaderNav()` (e.g. with `closeOutside()` and `escape()`) actually correct?**
  _`HeaderNav()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `PortfolioGallery.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14130434782608695 - nodes in this community are weakly interconnected._
- **Why does `HeaderNav()` connect `layout.tsx` to `HoverIcon`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._