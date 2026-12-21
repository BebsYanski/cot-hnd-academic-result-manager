# ADR-0003 — Design synthesis: Stitch v2 visuals, Magic Patterns v2 interactions

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

Three generations of Google Stitch design exports and two generations of Magic Patterns prototypes were supplied, alongside a detailed product brief. They disagree in places: Stitch v0/v1 are looser early explorations; the Stitch v2 HTML embeds some one-off colours and spacing that differ slightly from its own design-system document; Magic Patterns v2 is a functional React prototype focused on interaction, not a visual system. Building straight from raw mockup HTML would have produced inconsistent tokens and static data.

## Decision

1. **Visual source of truth:** Stitch v2 design-system document (`design/stitch/v2/academic_results_manager_design_system.md`) and its 12 screen mockups. Tokens live once in Tailwind v4 `@theme` in `apps/desktop/src/index.css`:
   - navy `#002046` navigation, action blue `#0051D5`, canvas `#F4F6F9`, surface `#FFFFFF`, ink `#0D1C2E`;
   - semantic success `#15803D`/`#DCFCE7`, warning `#B45309`/`#FEF3C7`, error `#BA1A1A`/`#FFDAD6`;
   - Afacad Flux (display), Instrument Sans (body/UI), Spline Sans Mono (codes/marks/matricules), tabular numerals in tables.
2. **Interaction reference:** Magic Patterns v2 (and the brief) for spreadsheet mark entry (keyboard navigation, paste, undo), the 4-step import wizard, approval dialogs, transcript preview and guided help.
3. **Dynamic by default:** every card, table, badge and chart derives from the store and `@srm/core` — no hard-coded counts from mockups.
4. **Reusable primitives:** one `shared/ui.tsx` (buttons, badges, panels, dialogs, fields, tables) and one `shared/AppShell.tsx` so all 12 screens share consistent spacing, states and accessibility attributes.
5. Earlier design versions remain in `design/` for provenance only.

## Consequences

- All screens look like one product and can be restyled centrally by changing theme tokens.
- Intentional deviations (dynamic data, disabled Communication composer, help content as a full page) are documented in `docs/01-design-decisions.md`.
- Designers can compare implementation against Stitch v2 mockups screen by screen using the mapping table in `docs/01-design-decisions.md`.
