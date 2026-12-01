# Graph Report - Savtech  (2026-12-02)

## Corpus Check
- 10 files · ~5,081 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 57 nodes · 91 edges · 7 communities (6 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c0cf6b89`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- ParticleHero.tsx
- layout.tsx
- [slug]/page.tsx
- app/page.tsx
- ProductOrbit.tsx

## God Nodes (most connected - your core abstractions)
1. `Planner()` - 8 edges
2. `POST()` - 5 edges
3. `ProductOrbit()` - 5 edges
4. `Layout()` - 4 edges
5. `ParticleHero()` - 4 edges
6. `recommend()` - 4 edges
7. `products` - 4 edges
8. `Home()` - 3 edges
9. `spine()` - 3 edges
10. `draft()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Home()` --calls--> `ParticleHero()`  [EXTRACTED]
  app/page.tsx → components/ParticleHero.tsx
- `Home()` --calls--> `ProductOrbit()`  [EXTRACTED]
  app/page.tsx → components/ProductOrbit.tsx
- `Layout()` --calls--> `SavLive()`  [EXTRACTED]
  app/layout.tsx → components/SavLive.tsx
- `Planner()` --calls--> `recommend()`  [EXTRACTED]
  components/Planner.tsx → components/planner-recommend.ts

## Import Cycles
- None detected.

## Communities (7 total, 1 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "ParticleHero.tsx"
Cohesion: 0.38
Nodes (4): cubic(), Grain, ParticleHero(), spine()

### Community 3 - "layout.tsx"
Cohesion: 0.33
Nodes (4): Brand(), Layout(), metadata, SavLive()

### Community 5 - "app/page.tsx"
Cohesion: 0.60
Nodes (3): Home(), products, services

### Community 6 - "ProductOrbit.tsx"
Cohesion: 0.60
Nodes (3): nearestIndex(), nearestRotation(), ProductOrbit()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Planner()` connect `Planner.tsx` to `layout.tsx`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Why does `products` connect `app/page.tsx` to `[slug]/page.tsx`, `ProductOrbit.tsx`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._