# Simplified Chinese preview: verification checklist

This is a development branch, not an official release. UI and game-data languages are separate. The UI dictionary contains editor copy; game-specific names come from the local game installation. Do not distribute the original game localisation files.

## Automated review

From `app`, run `npm ci`, `npm test`, `npm run build` and `node scripts/audit-ui-text.mjs`. The audit is advisory: it lists direct JSX text, literal attributes and missing literal translation calls. It does not measure a translation percentage and cannot find all dynamic or Rust messages.

## Windows acceptance checks

- Start both a clean profile and an existing profile, switch each language independently, then reopen the application.
- Open a disposable copy of a save. Inspect the galaxy, a nebula, a system, a planet, a country and a fleet.
- Check all menus, tooltips, right-click actions, selection counts, search, feature pickers, and error states.
- Move systems, add/cut lanes, change planet data and undo/redo. Export to a new file and reload it in the game.
- Check Chinese fonts, truncation and keyboard shortcuts at multiple window sizes.
- Ensure player-entered names, raw source, IDs, script keys, paths and mod names remain unmodified.
- Review remaining English and terminology before requesting upstream review. Keep the original MIT notice.

Known gaps: dynamic backend messages, less common dialogs, map label copy and full layout verification. English fallback is intentional for untranslated content.
