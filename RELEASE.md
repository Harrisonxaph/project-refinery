# Release decision

**Hold for device verification and owner approval.** The model evaluation is complete. No public deployment has been made. Merging code alone does not authorise a release.

## Verified locally

- Production static build, Vitest and Python unittest suites.
- Chromium at 375, 390, 430, 768, 820, 1024 and 1440 CSS pixels. Automated axe checks on the final Observe view at three widths, plus keyboard and reduced-motion checks.
- Linux Playwright WebKit at simulated 390 × 844 and 820 × 1180, with touch input, landscape rotation, keyboard slider adjustment and a reload after shutting down the HTTP server.
- M12 to M13 service worker upgrade with a saved Factory experiment and Monitoring answer. The active cache changed and both storage values survived byte for byte. No schema conversion was necessary.
- Deliberate loss of a MicroPython binary, detection and online repair followed by offline reload. The SQL recovery and Academy progress round-trip checks also passed.

## Pending before release

|Check|Evidence needed|Status|
|---|---|---|
|Physical iPhone Safari|Record model and OS. Open the report, use both orientations, complete Academy with the touch keyboard, export and restore a learning backup.|Pending|
|Physical iPad Pro Safari|Record model and OS. Check touch, hardware keyboard focus, rotation, split view, update and offline reopen.|Pending|
|VoiceOver on both devices|Check navigation, heading and table reading, selected tabs, form labels, challenge feedback, editor and recovery announcements.|Pending|
|Recovery on Apple devices|Export first. Check Settings online, reopen in airplane mode, run Python and SQL, reconnect and verify saved work after upgrading.|Pending|
|Owner decision|Record approver, reviewed revision, device evidence, remaining issues, decision and date.|Pending|

If a check fails, keep the release on hold. Record the failing device, steps and expected result. Fix the application and repeat the affected checks. The evaluation remains closed. For an application rollback restore the last approved static build, preserve learning backups and verify the active version before offline use. M12 cannot read M13 station 17 records, so retain the M13 export and avoid writing to older storage during rollback.
