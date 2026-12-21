---
name: "Academic Results Manager"
description: "Restrained, trustworthy academic administration design system for the University of Buea College of Technology."
---

## Overview

Academic Results Manager is a calm, guided desktop application designed for academic administrators transitioning from complex Excel workbooks to a reliable, structured workflow. The visual identity communicates institutional trust, accuracy, organisation, and clarity without unnecessary decoration, gradients, or visual noise.

The aesthetic is **Corporate / Modern** with an academic institutional restraint: a deep navy navigation rail anchors the workspace, crisp white cards and tables sit on a soft light-grey canvas, and high-contrast semantic colors (blue for primary actions, green for saved/approved states, amber for incomplete/attention states, and red for validation errors) guide the user through every step without guesswork.

## Colors

The palette pairs a deep academic navy (`primary` / `primary-container`) for institutional authority and persistent navigation with a clear action blue (`secondary`) for primary controls. Neutral surfaces stay light and uncluttered, while semantic status colors (`success`, `warning`, `error`) are reserved strictly for operational feedback and record states.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#002046"
    on-primary: "#FFFFFF"
    primary-container: "#1B365D"
    on-primary-container: "#FFFFFF"
    secondary: "#0051D5"
    on-secondary: "#FFFFFF"
    secondary-container: "#DBE1FF"
    on-secondary-container: "#00174B"
    tertiary: "#475569"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#E2E8F0"
    on-tertiary-container: "#0F172A"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F4F6F9"
    on-background: "#0D1C2E"
    surface: "#F4F6F9"
    surface-dim: "#E2E8F0"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8FAFC"
    surface-container: "#EFF4FF"
    surface-container-high: "#E6EEFF"
    surface-container-highest: "#D5E3FC"
    on-surface: "#0D1C2E"
    surface-variant: "#E2E8F0"
    on-surface-variant: "#44474E"
    outline: "#74777F"
    outline-variant: "#CBD5E1"
    inverse-surface: "#1B365D"
    inverse-on-surface: "#F8FAFC"
    inverse-primary: "#AEC7F7"
  dark:
    primary: "#AEC7F7"
    on-primary: "#143057"
    primary-container: "#1B365D"
    on-primary-container: "#FFFFFF"
    secondary: "#B4C5FF"
    on-secondary: "#002A78"
    secondary-container: "#0053DB"
    on-secondary-container: "#FFFFFF"
    tertiary: "#94A3B8"
    on-tertiary: "#0F172A"
    tertiary-container: "#334155"
    on-tertiary-container: "#F1F5F9"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#051425"
    on-background: "#D5E3FC"
    surface: "#051425"
    surface-dim: "#051425"
    surface-bright: "#2C3A4D"
    surface-container-lowest: "#010F20"
    surface-container-low: "#0D1C2E"
    surface-container: "#122032"
    surface-container-high: "#1D2B3D"
    surface-container-highest: "#283648"
    on-surface: "#D5E3FC"
    surface-variant: "#334155"
    on-surface-variant: "#CBD5E1"
    outline: "#8E9099"
    outline-variant: "#334155"
    inverse-surface: "#D5E3FC"
    inverse-on-surface: "#233144"
    inverse-primary: "#465F88"
```

## Typography

Typography uses **Afacad Flux** for clear, approachable institutional headings, **Instrument Sans** for highly legible UI labels, forms, and table cells, and **Spline Sans Mono** for student registration numbers, course codes, and tabular marks. Numeric figures in tables and metric cards always use `tabular-nums` so columns align vertically.

```yaml
typography:
  display-md:
    fontFamily: "Afacad Flux"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Afacad Flux"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Desktop App Shell** with a fixed 256px left navigation sidebar (`primary-container` deep navy), a 64px top context header (`surface-container-lowest`), and a fluid main workspace (`surface`, max-width 1440px, 24px page padding). Spacing follows a strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is conveyed through **low-contrast outlines** (`outline-variant`) and subtle **tonal surface steps** (`surface` → `surface-container-lowest` for cards and data tables) rather than heavy drop shadows. Only modal dialogs and confirmation overlays use soft elevation shadows.

## Shapes

Corners are crisp and restrained to communicate precision and reliability. Buttons and inputs use `8px` (`DEFAULT`), cards and panels use `12px` (`md`), and status pills use `full`.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is understated, fast, and purposeful. Interactive state changes (hover, focus rings, cell selection) respond within 100ms. Dialogs and panels enter smoothly without bounce. Nothing loops or animates decoratively.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, plain-spoken, helpful, and reassuring. Never use database, engineering, or ERP jargon (e.g., say "Import Excel File" instead of "Bulk CSV Ingestion", "Check Marks" instead of "Run Schema Validation").
- **Capitalisation:** Sentence case for headings, descriptions, and empty states; Title Case for primary navigation items and descriptive action buttons (`Enter Marks`, `Generate Transcripts`, `Review Results`).
- **Safety & Guidance:** Every destructive or final action (such as approving or publishing results, or restoring a backup) requires explicit confirmation and clearly states what will happen. Autosave status is always visible.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
