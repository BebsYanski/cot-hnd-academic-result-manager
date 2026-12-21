# ADR-0007 — Communication is future-ready, disabled and approved-only

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

The brief lists Communication as the tenth sidebar destination and connects it to distributing approved results by e-mail, WhatsApp or a student portal. The prototype has no backend, mail/WhatsApp credentials, student portal or verified contact data — and real delivery in a prototype would risk sending messages to fictitious or real recipients. Leaving the screen out would break navigation and the brief; building fake sending would be misleading.

## Decision

1. Build **Communication** as a complete, navigable screen:
   - a clear **"Coming soon"** banner explaining the channels are not connected yet;
   - channel choices (Email, WhatsApp, Student Portal) and message templates (results published, transcript ready, resit notice);
   - recipient/audience controls and message composer shown in a **disabled** state, with the rule that only **approved and published** results may be included in any message;
   - a sample delivery history clearly labelled as sample/illustrative data;
   - quick links to Results & Transcripts and Settings.
2. No network call is made and no message can be sent.
3. When providers are integrated later, sending must: verify the target course(s) are published, render the template from official data only, require an explicit confirmation, record delivery events in history with retry status, and respect contact preferences.

## Consequences

- The screen satisfies navigation and future-readiness without misleading anyone into thinking messages were delivered.
- No secrets, provider SDKs or background jobs are needed in the prototype.
- The approved-only rule is explained to stakeholders now and encoded as a precondition for the future integration.
