# ADR-0001 — Public repository boundary and privacy

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

The original working folder (`MEH/`) mixed the product brief, design exports, the new prototype and a large archive of real HND result workbooks containing student names, matricules, marks, contact details and dates of birth. The archive also has its own Git repository pointing at a private remote (`BebsYanski/mego-default`). The prototype is intended to be published as a public repository (`BebsYanski/cot-hnd-academic-result-manager`).

Publishing real student records would be a privacy breach and would be practically impossible to undo once pushed.

## Decision

1. The public repository contains **only fictional demonstration data** — every student, matricule, contact detail and mark in the app, tests and docs is invented.
2. The real archive is moved to `legacy/meh/` inside the working directory but is **excluded from the public repository** via `.gitignore`; the nested private Git repository is left untouched so its history remains only in the private remote.
3. Documentation derived from the archive (`docs/04-legacy-excel-migration.md`, this audit) describes **structure, formulas and aggregate data-quality findings only** — never names, matricules, marks or contact details.
4. Before publishing, `git ls-files` and `git grep` are checked to confirm no `legacy/` files or real records are tracked.

## Consequences

- The public repo is safe to share and demo.
- Anyone cloning the public repo cannot reproduce the legacy findings directly; the migration doc records what was learned.
- The `legacy/` folder exists only on the original machine, not in clones of the public repo.
- If historical data is ever migrated into a production build, it must stay outside the repository (see `docs/04-legacy-excel-migration.md`).
