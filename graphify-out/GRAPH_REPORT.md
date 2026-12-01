# Graph Report - Savtech  (2026-12-02)

## Corpus Check
- 13 files · ~4,478 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 85 nodes · 119 edges · 8 communities (6 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `92ccd2cf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Planner.tsx
- route.ts
- ProductOrbit.tsx
- layout.tsx
- [slug]/page.tsx
- web
- args

## God Nodes (most connected - your core abstractions)
1. `Planner()` - 8 edges
2. `ParticleHero()` - 7 edges
3. `web` - 7 edges
4. `healthcheck` - 6 edges
5. `POST()` - 5 edges
6. `Layout()` - 5 edges
7. `ProductOrbit()` - 5 edges
8. `ThemeSwitch()` - 5 edges
9. `recommend()` - 4 edges
10. `products` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `Planner()`  [EXTRACTED]
  app/layout.tsx → components/Planner.tsx
- `Layout()` --calls--> `SavLive()`  [EXTRACTED]
  app/layout.tsx → components/SavLive.tsx
- `Layout()` --calls--> `ThemeSwitch()`  [EXTRACTED]
  app/layout.tsx → components/ThemeSwitch.tsx
- `Home()` --calls--> `ParticleHero()`  [EXTRACTED]
  app/page.tsx → components/ParticleHero.tsx
- `Home()` --calls--> `ProductOrbit()`  [EXTRACTED]
  app/page.tsx → components/ProductOrbit.tsx

## Import Cycles
- None detected.

## Communities (8 total, 2 thin omitted)

### Community 0 - "Planner.tsx"
Cohesion: 0.23
Nodes (12): Mode, Planner(), download(), draft(), send(), showPlan(), PROJECTS, ProjectSlug (+4 more)

### Community 1 - "route.ts"
Cohesion: 0.25
Nodes (7): allow(), calls, field(), POST(), readBody(), response(), runtime

### Community 2 - "ProductOrbit.tsx"
Cohesion: 0.19
Nodes (10): Home(), Grain, ParticleHero(), paint(), playback(), nearestIndex(), nearestRotation(), ProductOrbit() (+2 more)

### Community 3 - "layout.tsx"
Cohesion: 0.21
Nodes (5): Brand(), Layout(), metadata, SavLive(), ThemeSwitch()

### Community 5 - "web"
Cohesion: 0.12
Nodes (15): interval, retries, start_period, test, timeout, name, services, web (+7 more)

### Community 6 - "args"
Cohesion: 0.40
Nodes (5): NEXT_PUBLIC_SAV_LIVE_ORIGIN, NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY, args, context, build

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Planner()` connect `Planner.tsx` to `layout.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `ParticleHero()` (e.g. with `move()` and `paint()`) actually correct?**
  _`ParticleHero()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `web` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `web` connect `web` to `args`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._