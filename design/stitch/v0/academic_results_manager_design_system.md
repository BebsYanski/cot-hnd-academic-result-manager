---
name: "Academic Results Manager"
description: "A calm, trustworthy, guided desktop design system for university academic administration and results management."
---

## Overview

**Academic Results Manager** is designed for non-technical academic administrators at the University of Buea College of Technology who are transitioning from manual Excel workbooks to a guided desktop application. The visual language is **Corporate / Modern** with an institutional, restrained academic character: deep navy navigation anchors the workspace, while crisp white and cool light-grey surfaces keep marks, student records, and validation states effortlessly legible.

Every design decision prioritizes **clarity over density** and **guidance over configuration**. There are no decorative gradients, no flashy animations, and no cryptic technical jargon. The interface communicates accuracy, organization, and calm reliability.

## Colors

The palette pairs a deep institutional navy (`primary` / `primary-container`) for the persistent navigation sidebar and formal headers with neutral light-grey workspace canvases (`surface`, `surface-container-low`) and pure white data cards (`surface-container-lowest`). Primary interactive actions use a clear academic blue (`action-blue`), while semantic status colors (`success`, `warning`, `error`) are reserved strictly for operational feedback, validation, and approval states. Color is always paired with an icon and a plain-English label.

```yaml
colors:
  action-blue: "#1D5BB8"
  on-action-blue: "#FFFFFF"
  action-blue-container: "#DCE8FA"
  on-action-blue-container: "#0E3570"
  success: "#166534"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#00244F"
    on-primary: "#FFFFFF"
    primary-container: "#163A6C"
    on-primary-container: "#D6E3FF"
    secondary: "#545F75"
    on-secondary: "#FFFFFF"
    secondary-container: "#D5E0FA"
    on-secondary-container: "#263145"
    tertiary: "#3D1C00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#5D2E00"
    on-tertiary-container: "#FFDCC4"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F4F5F8"
    on-background: "#1A1B1F"
    surface: "#F4F5F8"
    surface-dim: "#DAD9DE"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8F9FC"
    surface-container: "#EEEDF2"
    surface-container-high: "#E8E7EC"
    surface-container-highest: "#E3E2E7"
    on-surface: "#1A1B1F"
    surface-variant: "#E0E2ED"
    on-surface-variant: "#43474F"
    outline: "#747780"
    outline-variant: "#D0D4DF"
    inverse-surface: "#2F3034"
    inverse-on-surface: "#F1F0F5"
    inverse-primary: "#AAC7FF"
  dark:
    primary: "#AAC7FF"
    on-primary: "#063061"
    primary-container: "#163A6C"
    on-primary-container: "#D6E3FF"
    secondary: "#BBC7E0"
    on-secondary: "#263145"
    secondary-container: "#3E495E"
    on-secondary-container: "#D7E3FD"
    tertiary: "#FFB780"
    on-tertiary: "#4E2600"
    tertiary-container: "#5D2E00"
    on-tertiary-container: "#FFDCC4"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121317"
    on-background: "#E3E2E7"
    surface: "#121317"
    surface-dim: "#121317"
    surface-bright: "#38393D"
    surface-container-lowest: "#0D0E12"
    surface-container-low: "#1A1B1F"
    surface-container: "#1E2023"
    surface-container-high: "#292A2E"
    surface-container-highest: "#333539"
    on-surface: "#E3E2E7"
    surface-variant: "#43474F"
    on-surface-variant: "#C4C6D0"
    outline: "#8D909A"
    outline-variant: "#43474F"
    inverse-surface: "#E3E2E7"
    inverse-on-surface: "#2F3034"
    inverse-primary: "#3F5F93"
```

## Typography

**Schibsted Grotesk** provides authoritative, clean headings with crisp geometric proportions. **Commissioner** handles all UI labels, table cells, and instructional copy with high x-height legibility at comfortable desktop sizes. **Source Code Pro** is used exclusively for student numbers, course codes, and numeric marks in spreadsheet-like tables so figures align cleanly (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Schibsted Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Schibsted Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Schibsted Grotesk"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Schibsted Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Schibsted Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop application uses a fixed `256px` left navigation sidebar paired with a `64px` top context bar and a fluid main workspace (`max-w-[1440px]`). A strict `4px`/`8px` spacing scale ensures predictable alignment across KPI grids, action cards, and spreadsheet-style mark-entry tables. On narrower viewports (`< 1024px`), the sidebar collapses behind a menu toggle and multi-column grids stack cleanly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** and **crisp 1px `outline-variant` borders** rather than heavy drop shadows. Primary cards sit on `surface-container-lowest` (`#FFFFFF`) over a `surface` (`#F4F5F8`) canvas. Sticky table headers and top bars use subtle 1px bottom borders. No glassmorphism, backdrop blurs, or decorative gradients are used.

## Shapes

Corner radii are disciplined and functional—soft enough to feel approachable, sharp enough to feel institutional and organized.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are understated and immediate so data entry never feels sluggish. Interactive hover and focus states respond in `100ms`; drawers, dialogs, and toast confirmations enter in `200ms`. Nothing loops or animates decoratively.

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

- **Tone of voice:** Warm, calm, plain-spoken, and supportive—like a knowledgeable academic assistant. Avoids database, server, or technical jargon ("Record saved automatically" instead of "200 OK: Row committed").
- **Capitalisation:** Sentence case for headings, instructions, and status messages; clear title-style verb phrases for primary action buttons ("Enter Marks", "Import Excel File", "Generate Transcripts", "Review Results").
- **Helpful warnings & reversibility:** Errors explain what happened and how to fix it ("CA mark must be between 0 and 30. Please check row 14."). Destructive or bulk actions always require confirmation.
- **Formatting:** Student numbers (`CT24A014`), course codes (`CSN3102`), and numeric marks use `tabular-nums` for vertical alignment.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
