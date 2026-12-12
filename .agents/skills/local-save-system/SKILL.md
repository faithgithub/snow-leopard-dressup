---
name: local-save-system
description: >-
  Resilient single-device local save architecture for family task & dress-up games:
  versioned schema, daily task auto-reset, PIN-protected parent state, and JSON backup/restore.
---

# Local Save & Family Data Integrity

## Storage Design
- Store versioned state (`schemaVersion: 1`) in `localStorage` (with `IndexedDB` for saved Princess Photo Album PNGs so photos never hit the 5MB `localStorage` quota).
- Never lose a child's earned Star Diamonds or unlocked outfits:
  - Validate and migrate state safely on load; fall back gracefully per field instead of wiping save data.
  - Provide one-click **Export Backup (.json)** and **Import Backup** inside the PIN-protected Parent Center.

## Daily Task Reset Rules
- Track `lastDailyResetDate` in local YYYY-MM-DD format.
- On app launch / day rollover, reset recurring daily tasks (`frequency: 'daily'`) back to `todo` while preserving historical completion logs, streaks, and pending parent approvals.

## Parent Center Protection
- Protect task creation, approval, manual star adjustment, and backup/reset behind a configurable 4-digit PIN (default e.g. `1234`, changeable anytime in Parent Center, with a recovery hint).
