# Dashboard Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the dashboard into a professional, responsive executive operations board with cleaner charts, clearer hierarchy, and reusable UI patterns for the rest of the app.

**Architecture:** Keep the current Next.js app structure and dark brand, but introduce a more disciplined dashboard visual system through focused component extraction and shared CSS classes. Implement the overview page first, then extend the responsive and visual cleanup to the logs, agents, keys, and shared shell so the app feels consistent instead of page-by-page patched.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Prisma, custom SVG charts, global CSS, Node test runner, ESLint

---

## File Structure

### Existing files to modify

- `src/app/dashboard/page.tsx`
  - Replace inline dashboard composition with a clearer section structure and smaller reusable presentational components.
- `src/app/dashboard/layout.tsx`
  - Improve shell responsiveness, mobile header behavior, and content width handling.
- `src/app/globals.css`
  - Add reusable layout, card, chart, and responsive classes for the redesign.
- `src/components/SettingsManager.tsx`
  - Bring the integrations panel in line with the new action-card layout and responsive button behavior.
- `src/components/LogsManager.tsx`
  - Apply the new filter-bar and table responsiveness rules from the redesign system.
- `src/components/AgentsManager.tsx`
  - Apply improved spacing, card density, and responsive actions.
- `src/components/KeysManager.tsx`
  - Apply improved spacing, key card density, and responsive actions.

### New files to create

- `src/lib/dashboard-ui.ts`
  - Pure helpers for chart labels, percentages, and dashboard presentation state.
- `src/lib/dashboard-ui.test.ts`
  - Unit tests for the presentation helpers.
- `src/components/dashboard/DashboardMetricCard.tsx`
  - Reusable KPI summary card.
- `src/components/dashboard/DashboardSectionHeader.tsx`
  - Shared header row for chart and action cards.
- `src/components/dashboard/TrendChart.tsx`
  - Refined SVG trend chart with cleaner labeling.
- `src/components/dashboard/RiskDistributionChart.tsx`
  - Refined donut chart with better legend and center summary.
- `src/components/dashboard/AlertsPanel.tsx`
  - Recent alerts action panel.
- `src/components/dashboard/AgentsOverviewPanel.tsx`
  - Agent status summary panel.

---

### Task 1: Add dashboard presentation helpers

**Files:**
- Create: `src/lib/dashboard-ui.ts`
- Create: `src/lib/dashboard-ui.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import test from "node:test";
import assert from "node:assert/strict";

import {
  buildRiskSegments,
  getHealthStatusCopy,
  getTrendSummary,
} from "./dashboard-ui.ts";

test("buildRiskSegments returns percentages and totals for donut rendering", () => {
  assert.deepEqual(
    buildRiskSegments({ LOW: 5, MEDIUM: 3, HIGH: 4, CRITICAL: 0 }),
    {
      total: 12,
      alertTotal: 4,
      segments: [
        { key: "LOW", count: 5, percentage: 41.67 },
        { key: "MEDIUM", count: 3, percentage: 25 },
        { key: "HIGH", count: 4, percentage: 33.33 },
        { key: "CRITICAL", count: 0, percentage: 0 },
      ],
    },
  );
});

test("getTrendSummary returns human-readable summary for sparse series", () => {
  assert.deepEqual(
    getTrendSummary([
      { label: "Mon", count: 0 },
      { label: "Tue", count: 0 },
      { label: "Wed", count: 1 },
      { label: "Thu", count: 4 },
    ]),
    {
      peakLabel: "Thu",
      peakCount: 4,
      deltaFromPrevious: 3,
      direction: "up",
    },
  );
});

test("getHealthStatusCopy maps risk and alert state to dashboard subtitle copy", () => {
  assert.deepEqual(getHealthStatusCopy({ avgRiskScore: 22, alertLogs: 4 }), {
    tone: "watch",
    title: "Stable with active alerts",
    detail: "Average risk is controlled, but recent high-severity activity needs review.",
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
```

Expected: FAIL with module not found or missing exported functions.

- [ ] **Step 3: Write minimal implementation**

```ts
export type RiskCounts = {
  LOW: number;
  MEDIUM: number;
  HIGH: number;
  CRITICAL: number;
};

export function buildRiskSegments(counts: RiskCounts) {
  const order: Array<keyof RiskCounts> = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
  const total = order.reduce((sum, key) => sum + counts[key], 0);
  const alertTotal = counts.HIGH + counts.CRITICAL;

  return {
    total,
    alertTotal,
    segments: order.map((key) => ({
      key,
      count: counts[key],
      percentage: total === 0 ? 0 : Number(((counts[key] / total) * 100).toFixed(2)),
    })),
  };
}

export function getTrendSummary(points: Array<{ label: string; count: number }>) {
  const peak = points.reduce(
    (best, point) => (point.count > best.count ? point : best),
    points[0] ?? { label: "", count: 0 },
  );
  const previous = points.at(-2)?.count ?? 0;
  const current = points.at(-1)?.count ?? 0;

  return {
    peakLabel: peak.label,
    peakCount: peak.count,
    deltaFromPrevious: current - previous,
    direction: current > previous ? "up" : current < previous ? "down" : "flat",
  } as const;
}

export function getHealthStatusCopy({
  avgRiskScore,
  alertLogs,
}: {
  avgRiskScore: number;
  alertLogs: number;
}) {
  if (alertLogs > 0 && avgRiskScore <= 30) {
    return {
      tone: "watch",
      title: "Stable with active alerts",
      detail: "Average risk is controlled, but recent high-severity activity needs review.",
    } as const;
  }

  if (avgRiskScore > 40) {
    return {
      tone: "risk",
      title: "Elevated operational risk",
      detail: "Risk trends are above the safe baseline and need inspection.",
    } as const;
  }

  return {
    tone: "healthy",
    title: "Healthy operational posture",
    detail: "Risk, agent activity, and alerting are within expected bounds.",
  } as const;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
```

Expected: PASS with 3 passing tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/dashboard-ui.ts src/lib/dashboard-ui.test.ts
git commit -m "feat: add dashboard presentation helpers"
```

### Task 2: Extract reusable overview components

**Files:**
- Create: `src/components/dashboard/DashboardMetricCard.tsx`
- Create: `src/components/dashboard/DashboardSectionHeader.tsx`
- Create: `src/components/dashboard/TrendChart.tsx`
- Create: `src/components/dashboard/RiskDistributionChart.tsx`
- Create: `src/components/dashboard/AlertsPanel.tsx`
- Create: `src/components/dashboard/AgentsOverviewPanel.tsx`
- Modify: `src/app/dashboard/page.tsx`

- [ ] **Step 1: Write the failing test**

Add a focused helper assertion to keep the extracted chart contract stable:

```ts
test("buildRiskSegments keeps zero-count categories for legends", () => {
  const result = buildRiskSegments({ LOW: 0, MEDIUM: 0, HIGH: 2, CRITICAL: 0 });

  assert.equal(result.segments.length, 4);
  assert.equal(result.alertTotal, 2);
  assert.deepEqual(
    result.segments.map((segment) => segment.key),
    ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
```

Expected: FAIL because the new test is not satisfied yet.

- [ ] **Step 3: Implement the extraction and page rewrite**

Create the overview components with focused props and move the current inline dashboard sections into them.

Use these component signatures:

```tsx
// src/components/dashboard/DashboardMetricCard.tsx
export function DashboardMetricCard(props: {
  label: string;
  value: string;
  supportingText: string;
  tone?: "default" | "positive" | "watch" | "danger";
  icon: React.ReactNode;
}) { /* card markup */ }

// src/components/dashboard/DashboardSectionHeader.tsx
export function DashboardSectionHeader(props: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) { /* shared header */ }

// src/components/dashboard/TrendChart.tsx
export function TrendChart(props: {
  points: Array<{ label: string; dateLabel: string; count: number }>;
  maxCount: number;
}) { /* refined SVG */ }

// src/components/dashboard/RiskDistributionChart.tsx
export function RiskDistributionChart(props: {
  counts: { LOW: number; MEDIUM: number; HIGH: number; CRITICAL: number };
}) { /* donut + legend */ }
```

Refactor `src/app/dashboard/page.tsx` so the main render roughly becomes:

```tsx
<div className="dashboard-page">
  <section className="dashboard-hero">
    {/* title, subtitle, actions */}
  </section>

  <section className="dashboard-metrics-grid">
    <DashboardMetricCard ... />
    <DashboardMetricCard ... />
    <DashboardMetricCard ... />
    <DashboardMetricCard ... />
  </section>

  <section className="dashboard-insight-grid">
    <TrendChart ... />
    <RiskDistributionChart ... />
  </section>

  <section className="dashboard-action-grid">
    <AlertsPanel ... />
    <AgentsOverviewPanel ... />
    <SettingsManager ... />
  </section>
</div>
```

- [ ] **Step 4: Run tests and build checks**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
npm run lint
```

Expected:

- tests PASS
- lint PASS

- [ ] **Step 5: Commit**

```bash
git add src/app/dashboard/page.tsx src/components/dashboard src/lib/dashboard-ui.test.ts
git commit -m "feat: extract redesigned dashboard overview components"
```

### Task 3: Implement the redesigned visual system in global CSS

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add a minimal CSS verification target**

Add a quick string assertion test:

```ts
import { readFileSync } from "node:fs";

test("globals.css contains dashboard redesign layout classes", () => {
  const css = readFileSync("src/app/globals.css", "utf8");

  assert.match(css, /\.dashboard-hero/);
  assert.match(css, /\.dashboard-metrics-grid/);
  assert.match(css, /\.dashboard-insight-grid/);
  assert.match(css, /\.dashboard-action-grid/);
});
```

Place this in `src/lib/dashboard-ui.test.ts`.

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
```

Expected: FAIL because the class names are not yet present.

- [ ] **Step 3: Add the CSS system**

Add and use these class groups in `src/app/globals.css`:

```css
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.dashboard-hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}

.dashboard-metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.dashboard-insight-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(320px, 0.95fr);
  gap: 18px;
}

.dashboard-action-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1.15fr) minmax(320px, 0.95fr);
  gap: 18px;
}

.dashboard-panel {
  min-height: 100%;
}

.metric-card-refined {
  min-height: 172px;
  justify-content: space-between;
}

.chart-panel {
  min-height: 380px;
}

.action-panel {
  min-height: 100%;
}

@media (max-width: 1280px) {
  .dashboard-metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-action-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 960px) {
  .dashboard-insight-grid,
  .dashboard-action-grid,
  .dashboard-metrics-grid {
    grid-template-columns: 1fr;
  }
}
```

Also refine:

- card padding rhythm
- chart title spacing
- button wrapping
- table container spacing
- filter bar wrapping

- [ ] **Step 4: Run tests and lint**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
npm run lint
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/globals.css src/lib/dashboard-ui.test.ts
git commit -m "feat: add refined dashboard layout and responsive design system"
```

### Task 4: Improve the dashboard shell responsiveness

**Files:**
- Modify: `src/app/dashboard/layout.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add CSS verification for shell breakpoints**

Extend the CSS assertion test:

```ts
assert.match(css, /\.mobile-header/);
assert.match(css, /\.sidebar-toggle/);
assert.match(css, /@media \(max-width: 960px\)/);
```

- [ ] **Step 2: Run test to verify behavior is still incomplete**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
```

Expected: either FAIL on new expectation or PASS before shell CSS is refined. If it already passes, proceed with implementation and verify visually in later steps.

- [ ] **Step 3: Update shell structure and responsive rules**

In `src/app/dashboard/layout.tsx`, keep the checkbox-driven sidebar approach, but add classes for:

```tsx
<main className="main-wrapper dashboard-shell-main">
  <div className="content-container">
    {children}
  </div>
</main>
```

Add CSS rules for:

- controlled content max-width
- less wasted width on large screens
- improved mobile header spacing
- sidebar slide-in on mobile
- main content full-width on smaller screens

Core CSS to add:

```css
.dashboard-shell-main {
  width: 100%;
}

.content-container {
  width: min(100%, 1440px);
  margin: 0 auto;
}

@media (max-width: 960px) {
  .main-wrapper {
    margin-left: 0;
    padding: 88px 16px 24px;
  }

  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.25s ease;
  }

  .sidebar-toggle:checked ~ .sidebar {
    transform: translateX(0);
  }
}
```

- [ ] **Step 4: Run verification**

Run:

```bash
npm run lint
npm run build
```

Expected:

- lint PASS
- build PASS

- [ ] **Step 5: Commit**

```bash
git add src/app/dashboard/layout.tsx src/app/globals.css
git commit -m "feat: improve dashboard shell responsiveness"
```

### Task 5: Redesign the logs page filters and table responsiveness

**Files:**
- Modify: `src/components/LogsManager.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add a lightweight UI regression test**

Add a CSS-level assertion:

```ts
assert.match(css, /\.logs-toolbar/);
assert.match(css, /\.logs-summary-row/);
assert.match(css, /\.table-container/);
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
```

Expected: FAIL until the new classes are added.

- [ ] **Step 3: Refactor logs page structure**

Update `src/components/LogsManager.tsx` to replace ad-hoc inline layout with named wrappers:

```tsx
<div className="glass-card logs-toolbar">
  <div className="logs-toolbar-main">
    {/* search, select, export, apply */}
  </div>
  <div className="logs-summary-row">
    {/* result count and clear button */}
  </div>
  <div className="logs-risk-filters">
    {/* risk toggles */}
  </div>
</div>
```

Add CSS so:

- controls wrap naturally on tablet
- action buttons stack cleanly on mobile
- the table keeps horizontal scrolling but with better edge padding
- summary copy and clear action stay readable below 768px

- [ ] **Step 4: Run verification**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
npm run lint
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/LogsManager.tsx src/app/globals.css src/lib/dashboard-ui.test.ts
git commit -m "feat: improve logs filter bar and responsive table layout"
```

### Task 6: Bring agents, keys, and settings surfaces into the new card system

**Files:**
- Modify: `src/components/AgentsManager.tsx`
- Modify: `src/components/KeysManager.tsx`
- Modify: `src/components/SettingsManager.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add a stable class-name test**

Add:

```ts
assert.match(css, /\.manager-header/);
assert.match(css, /\.manager-list/);
assert.match(css, /\.stack-actions/);
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
```

Expected: FAIL until the new classes exist.

- [ ] **Step 3: Refactor manager card layouts**

Update each manager component to use shared wrappers:

```tsx
<div className="manager-header">
  <div>
    <h2>...</h2>
    <p className="manager-subtitle">...</p>
  </div>
  <div className="stack-actions">
    {/* primary and secondary actions */}
  </div>
</div>
```

For settings:

```tsx
<div className="glass-card action-panel settings-panel">
  <DashboardSectionHeader ... />
  <form className="settings-form">
    {/* input */}
    <div className="stack-actions">
      {/* save/test buttons */}
    </div>
  </form>
</div>
```

CSS goals:

- better header rhythm
- more controlled button wrapping
- better density for lists
- mobile-friendly actions

- [ ] **Step 4: Run verification**

Run:

```bash
node --test src/lib/dashboard-ui.test.ts
npm run lint
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/AgentsManager.tsx src/components/KeysManager.tsx src/components/SettingsManager.tsx src/app/globals.css src/lib/dashboard-ui.test.ts
git commit -m "feat: align management panels with redesigned dashboard system"
```

### Task 7: Full verification and responsive QA pass

**Files:**
- Modify if needed: `src/app/globals.css`
- Modify if needed: `src/app/dashboard/page.tsx`
- Modify if needed: `src/components/LogsManager.tsx`
- Modify if needed: `src/components/SettingsManager.tsx`

- [ ] **Step 1: Run the full automated checks**

Run:

```bash
node --test src/lib/env.test.ts src/lib/ui-feedback.test.ts src/lib/dashboard-data.test.ts src/lib/dashboard-ui.test.ts src/lib/api-guards.test.ts src/lib/security.test.ts
npm run lint
npm run build
```

Expected:

- all tests PASS
- lint PASS
- build PASS

- [ ] **Step 2: Run manual responsive review**

Review these routes at desktop, tablet, and mobile widths:

```text
/dashboard
/dashboard/logs
/dashboard/agents
/dashboard/keys
```

Manual checklist:

- no horizontal overflow
- header actions wrap cleanly
- KPI cards stack correctly
- charts remain legible
- filter toolbar remains usable
- settings actions remain tappable
- sidebar opens and closes correctly on mobile

- [ ] **Step 3: Apply minimal corrective polish**

Only fix issues found in Step 2. Typical acceptable adjustments:

```css
@media (max-width: 640px) {
  .chart-panel {
    min-height: 300px;
  }

  .metric-value {
    font-size: 28px;
  }

  .btn {
    width: 100%;
  }
}
```

- [ ] **Step 4: Re-run final verification**

Run:

```bash
node --test src/lib/env.test.ts src/lib/ui-feedback.test.ts src/lib/dashboard-data.test.ts src/lib/dashboard-ui.test.ts src/lib/api-guards.test.ts src/lib/security.test.ts
npm run lint
npm run build
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/globals.css src/app/dashboard/page.tsx src/components src/lib/dashboard-ui.test.ts
git commit -m "feat: complete responsive dashboard redesign"
```

---

## Self-Review

### Spec coverage

- Overview information hierarchy: covered by Tasks 2 and 3.
- Cleaner charts and smoother visual behavior: covered by Tasks 1 and 2.
- Responsive shell and mobile behavior: covered by Tasks 3, 4, and 7.
- Operational panels and action clarity: covered by Tasks 2 and 6.
- Logs page downstream cleanup: covered by Task 5.
- Reusable visual system for the rest of the app: covered by Tasks 3 and 6.

### Placeholder scan

- Removed generic “improve UI” language and replaced it with exact files, classes, and commands.
- Every task contains explicit run commands and expected outcomes.

### Type consistency

- Shared helper names are consistent across tasks:
  - `buildRiskSegments`
  - `getTrendSummary`
  - `getHealthStatusCopy`
- Shared class names are consistent across tasks:
  - `dashboard-hero`
  - `dashboard-metrics-grid`
  - `dashboard-insight-grid`
  - `dashboard-action-grid`
