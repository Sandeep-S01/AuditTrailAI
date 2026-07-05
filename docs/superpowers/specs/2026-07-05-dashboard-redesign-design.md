# Dashboard Redesign Design

## Design Goal

Redesign the main dashboard overview into an executive-grade operations board that remains functional for engineers. The page should communicate trust and system health first, explain trends second, and present actionable operational items third.

The redesign should:

- Preserve the current dark brand direction.
- Improve chart readability and perceived product quality.
- Reduce visual noise and dead space.
- Make all major dashboard surfaces responsive across desktop, tablet, and mobile.
- Create a reusable visual system that can be extended to the rest of the app.

## Audience

Primary audience: mixed.

- Leadership users need a fast health summary and understandable trend context.
- Operational users need quick access to alerts, agents, logs, and settings.

The design must support both `10-second scanning` and `2-minute investigation`.

## Success Criteria

- Users can identify current health, recent change, and next action without decoding the page.
- Charts are easier to read than the current custom visuals.
- The dashboard feels intentionally designed rather than developer-oriented.
- Mobile and tablet views preserve core workflows without collapsing into unusable density.
- The visual rules introduced on the overview page can be applied consistently to logs, agents, and keys pages.

## Recommended Direction

Use an `Executive operations board` approach.

Why:

- Best fit for a mixed audience.
- Keeps risk and alerting visible without turning the product into a security-only command center.
- Supports a stronger professional tone with calmer surfaces and clearer hierarchy.

Rejected alternatives:

- `Risk command center`: too tactical and noisy for non-operator audiences.
- `Data-heavy analyst workspace`: too dense for responsive use and weak as a first impression.

## User Flow

The overview page should answer three questions in order:

1. `Are we healthy right now?`
2. `What changed recently?`
3. `What needs action next?`

The page should support two scan patterns:

- `Leadership scan`: KPI band, trend chart, risk distribution.
- `Operator scan`: recent alerts, agent status, search logs, Slack/webhook actions.

## Information Architecture

The overview page should be structured into five bands.

### 1. Header Band

Purpose:

- Establish context and trust immediately.
- Expose the most important actions without crowding the summary.

Contents:

- Page title
- Short status-oriented subtitle
- Optional last-updated / live-state note
- Primary actions:
  - Search logs
  - Seed data in non-production/demo states

Rules:

- Actions should wrap cleanly below the heading on tablet/mobile.
- The header should not dominate the page vertically.

### 2. Health Summary Band

Purpose:

- Provide immediate health signals for mixed audiences.

Contents:

- Total logs ingested
- Active AI agents
- Average risk score
- Security alerts

Rules:

- Cards must have equal visual weight.
- Labels should be short and operational.
- Supporting copy should explain meaning, not repeat the label.
- Use color sparingly:
  - neutral by default
  - blue for healthy activity
  - red only for attention states

### 3. Insight Band

Purpose:

- Show recent system behavior in a way that is easy to compare and interpret.

Contents:

- Left: ingestion activity trend chart
- Right: risk distribution chart

Rules:

- Trend chart is the primary analytic surface.
- Risk distribution is secondary but should still be immediately legible.
- Both cards should share a common chart language: quieter grids, consistent labeling, similar header treatment.

### 4. Action Band

Purpose:

- Present the next operational actions after the summary and trend context.

Contents:

- Recent high-risk alerts
- AI agents overview
- Slack / alerting configuration

Rules:

- These are action cards, not informational cards.
- Stronger row structure and clearer CTAs than summary cards.
- Alert content should be scannable by item title, agent, time, and severity.

### 5. Mobile Adaptation Band

Purpose:

- Define how the page reflows rather than relying on shrink-only behavior.

Rules:

- Desktop: wide content grid with strong proportional balance.
- Tablet: two-column flow with wrapped header actions.
- Mobile: single-column stack in this order:
  - header
  - KPI cards
  - trend chart
  - risk distribution
  - alerts
  - agents
  - integrations/settings

## Visual System

### Brand Direction

Preserve the dark product identity, but make it more disciplined and premium.

### Background and Depth

Use three clear depth layers:

- base canvas
- content plane
- elevated card surfaces

This resolves the current issue where too many surfaces feel visually flat or equal in priority.

### Typography

Use the display font selectively:

- page titles
- major KPI values
- high-importance card headers

Use quieter body typography for:

- labels
- filter controls
- metadata
- tables
- helper text

Result:

- stronger emphasis hierarchy
- less decorative noise
- more professional tone

### Color Strategy

Color should carry meaning, not ornament.

Rules:

- Neutral tones should handle most layout and surface work.
- Blue should communicate positive activity and primary interaction.
- Amber should communicate caution and medium severity.
- Red should communicate high-severity issues and attention.
- Purple should be used carefully for critical state, not as a general accent.

### Card Language

Card improvements:

- cleaner headers
- stronger spacing rhythm
- more deliberate padding
- less empty vertical space
- clearer distinction between display cards and action cards

### Motion

Use restrained motion:

- mild hover elevation
- smoother chart transitions where already practical
- no distracting decorative animation loops

The dashboard should feel stable and trustworthy.

## Chart Design

### Trend Chart

Current issue:

- feels hand-built and visually noisy
- labels compete with the line itself
- available width is not used as clearly as it could be

Redesign rules:

- simplify axis treatment
- soften grid lines
- remove always-on data labels except where needed
- emphasize the line path and current period
- improve legend readability
- improve padding and vertical balance

Interaction:

- point emphasis on hover/focus
- readable tooltip or focused value display
- mobile version should reduce clutter rather than compress all labels

### Risk Distribution Chart

Current issue:

- donut is readable, but the relationship between chart and legend can be cleaner
- center labeling is too generic

Redesign rules:

- improve donut thickness and balance
- tie legend labels more closely to percentages/counts
- make center text more informative
- tighten alignment between legend and chart

### Chart Consistency Rules

All charts should share:

- the same header style
- the same axis text tone
- the same surface padding rules
- the same empty-state treatment
- the same hover/focus language

## Interaction and States

### KPI Cards

- Compact, comparable, and easy to scan
- Short contextual line under each metric
- Avoid oversized icon treatment

### Recent Alerts

- Strong row rhythm
- Severity pill should be immediately recognizable
- Time, agent, and score should remain readable on narrow screens

### Agents Overview

- Improve density and truncation behavior
- Separate status badge from descriptive metadata more clearly
- Maintain direct path to management action

### Settings / Integrations Panel

- Inputs and buttons should feel more structured and less isolated
- Form should remain usable on narrow widths
- Save/test actions should wrap and stack cleanly

### Empty / Loading / Error States

These states must feel designed, not fallback.

Rules:

- consistent spacing
- consistent tone
- clear next step
- no abrupt visual collapse when data is missing

## Accessibility

Requirements:

- visible keyboard focus states
- sufficient contrast between labels, values, and surfaces
- touch targets large enough for tablet/mobile
- chart meaning not dependent on color alone
- headings and card structure readable by assistive technologies

## Responsiveness

### Desktop

- Use a controlled max-width for content comfort
- Avoid overly stretched chart areas
- Maintain stable sidebar and content proportions

### Tablet

- Collapse wide three-column patterns into balanced two-column arrangements
- Wrap action controls below titles when necessary
- Prevent cards from becoming too shallow or too wide

### Mobile

- Single-column stack
- Preserve top actions
- Reduce chart labeling density
- Prevent horizontal overflow in data-heavy sections
- Replace dense side-by-side control layouts with vertical or wrapped layouts

## Implementation Notes

Suggested implementation order:

1. Refresh dashboard layout structure and spacing system
2. Redesign KPI cards
3. Redesign trend and risk charts
4. Redesign action panels
5. Add responsive breakpoints for tablet/mobile
6. Extend the visual language to logs, agents, and keys pages

Technical guidance:

- Keep the current app architecture and dark theme foundation.
- Prefer reusable CSS utility patterns or reusable component classes for dashboard sections.
- Avoid introducing a charting library unless the current SVG implementation cannot meet the quality bar.
- If current chart code becomes too complex to maintain, consider a small chart abstraction layer before introducing new dependencies.

## Testing and Validation

Validation should include:

- Desktop review at standard laptop and wide desktop widths
- Tablet review around 768px to 1024px
- Mobile review around 360px to 430px
- Keyboard navigation across action areas
- Visual regression review of chart readability with low-data and high-data states

Success checks:

- No horizontal overflow on supported widths
- Core actions remain visible and usable
- Charts remain understandable with sparse and dense datasets
- Operational cards stay readable without truncation failures

## Trade-offs

- A stronger executive layout reduces raw information density slightly on the overview page.
- Cleaner charts may show fewer always-visible labels, relying more on hierarchy and interaction.
- Responsive usability requires some desktop density to be intentionally reduced.

These trade-offs are acceptable because clarity and decision speed are the primary product goals.

## Out of Scope

- Full navigation architecture rewrite
- New brand identity
- New data model or analytics definitions
- Replacing every table in the app during the first pass

## Self-Review

Checked for:

- placeholders: none
- internal contradictions: none found
- scope: focused on overview-first redesign with explicit extension path
- ambiguity: priority order, audience, and responsive behavior are explicit
