# Local verification
1. Follow README setup, including the Python dependencies. Run `python -m unittest discover -s tests` for seeded replay, immutability, time/route/ID isolation, trace regeneration and numerical checks. Run `npm run data` and inspect any fixture diff.
2. Run `npm test` for exact JavaScript flag, identity and count parity against Python fixtures, intake explanations and rejected learning records.
3. Run `npm run build` then `npm run preview` on port 4173. From another terminal run `python tests/browser.py`. Set CHROMIUM to your installed Chromium executable if outside /usr/bin/chromium. The script writes screenshots to evidence. Review these before committing.
4. Browser checks cover overflow and interaction at 375, 390, 430, 768, 820, 1024 and 1440 CSS pixels. Axe runs on initial Factory at 390, 820 and 1440. Test keyboard activation, copy tracking, prediction gating, reset, assessment, saved history, offline reload, learning export/import and rejection. Emulated widths do not certify Safari, touch or screen reader use.
5. Before release verify on physical iPhone and iPad in both orientations with VoiceOver and increased text size. Confirm native row selection, switch announcements, chart alternatives, reduced motion, cache upgrades and storage eviction.

Counts, flags, IDs and ordering require exact agreement. Browser scores come directly from Python. NumPy independently fits a design matrix including an intercept and checks all three stored metrics to nine decimal places. Signed plot errors allow 0.000501 minute absolute error due to rounding. No final test examples are scored.

## M2 checks
Run the same unit suites and production preview, then `python tests/explorer.py`. The script disconnects before first opening Explorer, checks seven widths, runs axe on three Observe layouts, captures screenshots, inspects a rejected source, checks partition blocking, commit/cancel/retry, byte-exact BOM download, practice resets, learning recognition and Factory isolation. Regenerate with `python samples.py` and check for fixture changes. Browser and Python fixture rows must match exactly. This does not establish universal parity for nonstandard CSV dialects, repeated JSON keys or unusual numeric representations.

## M3 checks
Regenerate with `npm run cleaning`. Run the full unit suites and production browser checks above plus `python tests/station.py`. Check the six fault logs, counts, replay, undo, baseline reset, training-only median, disabled missing fit, export, prediction gate, learning persistence and offline navigation. The NumPy reference checks all 16 feasible fits to nine decimal places. Verify in the screenshots that small changes remain readable in the table even if the bars look identical.

## M4 checks
Install pinned Python requirements. Run `npm run transform` and check for fixture drift. Run the existing suites plus `python tests/transformation.py` against the production preview. Vitest compares every live value to Python at 11 decimal places and indicators exactly. Generation requires Polars and Pandas maximum absolute difference ≤ 1e-12 with identical column order. Python checks state replay, immutable validation, constant and unknown cases and score reproduction to nine places. Browser tests cover the isolated comparison, offline first visit after caching, assessment, reset, history and export.

## M5 checks
Run `npm run sql`, the unit suites, production build and existing browser checks. Against the production preview run `python tests/sql_browser.py` and `python tests/sql_recovery.py`. The first compares all 30 live queries against Pandas offline. Strings, nulls, key sets, row counts and ordering must agree. Numeric tolerance is 1e-10 absolute. Native tests add a non-training delivery and an extra lookup key to check both partition guards. The recovery test deletes only the SQL binary from a fresh browser profile, checks core access and retry, reconnects and verifies a second offline launch.

## M6 checks
Run `npm run features`, verify fixture stability and run both unit suites. Add `python tests/workshop.py` to production browser verification. Compare all 24 clock probes to NumPy at 12 decimal places and all four fits to independent least squares at nine places. Verify every pairing holds the other feature fixed, target changes cannot affect the matrix, blocked choices leave the trial unchanged, the active column follows the switch, and saved trials restore offline.

## M7 checks
Regenerate with `npm run quality`. Run both unit suites and `python tests/quality_browser.py` against the production preview. NumPy least squares verifies four sets of overall and subgroup errors to nine decimal places. Verify membership counts, unique IDs, route isolation, deterministic regeneration, all 16 audit combinations and parity with Python. Browser checks exercise offline controls, reset, prediction gating, persistence, exclusion of sandbox data from export and accessibility with all four faults active.

## M8 checks
Run `npm run training` and inspect the fixture diff. Keep the timing file separate from reproducibility checks. Run the unit suites and `python tests/facility.py` against the production preview. Verify that final or reordered rows fail the manifest audit. Changing validation answers must leave parameters and predictions unchanged. Recompute validation metrics independently, compare repeated fits and replay all 2,000 browser predictions within 1e-9 minutes. Check parameter explanations, plot selection, prediction gating, reset, offline restoration and export.

The full local browser regression command from the repository root with a preview on port 4173 is

```sh
for suite in browser explorer station transformation sql_browser sql_recovery workshop quality_browser facility
do
  python "tests/$suite.py" || exit 1
done
```

## Beginner entry and M9 checks
Run `npm run experiments` and check fixture stability. Run `PYTHONPATH=. python tests/chamber.py` against the production preview in addition to the previous suites. Verify the opening example, held-back answer, repeated-row arithmetic, Reference Library navigation, comparison controls, prediction gate, offline history and export/import round trip. The browser test recomputes the exported file using the Python generator. Incompatible data, split or model identifiers must leave the current comparison unchanged. The numeric replay tolerance is 1e-9 absolute. The M9 unit tests cover the exact paired membership, spread and rejection of altered values.

## M10 storage verification
Run `npm run storage` and check for a clean fixture diff with pinned dependencies. Python unittest discovery checks immutability, exact bytes, types, missing positions, buffer counts and the default CSV inference failure. Vitest checks every cell at all three scales with both ID rules, invalid files and unexpected counts. Require exact equality for decoded values. Timings vary and have no speed threshold.

Run `python tests/storage_browser.py` against the production preview on localhost port 4173. It checks offline reads, cancellation and retry, seven viewport widths, axe on Observe, downloads, assessment, reset and restored history. Reference timings use the median of 11 single-threaded in-memory decodes on Linux x86_64, Intel Xeon Platinum 8573C, Python 3.12.14, PyArrow 22.0.0. Buffer bytes exclude process overhead and peak temporary memory.

## M11
Run `python monitoring.py` to compare regenerated results with the fixture. Reserve `--generate` for intentional fixture builds. Python checks group and time boundaries, immutability, blocking, both drift directions and exact threshold behaviour. Vitest checks Python parity below 1e-9 absolute difference, strict status agreement, rollback and altered exports. Run `python tests/monitor_browser.py` against the production preview for offline interaction, screenshots, axe, seven widths, progress and import recovery. Optional local MLflow smoke testing should produce Original_mae and Offset_mae plus both artifacts. Blocked predictions have no score.

## M12 Academy
Run `python tests/academy_browser.py` against the local production preview. It runs the annotated parcel example offline, rejects a hard-coded sample and input mutation, retries with correct loan and sensor functions, cancels a loop, checks syntax feedback and automatic timeout, verifies indentation, checks seven widths and runs axe at three widths. Export, clear and restore learning records to check independent outcomes. Vitest checks the expected batches, assistance labels and retry import. Physical touch keyboards, WebKit and assistive technology require separate testing.

## M13 release checks
Use the normal production build and preview at localhost port 4173. Run `python tests/final_browser.py` for report, export, practice, challenge and offline repair. Run `python tests/webkit.py` with Playwright WebKit installed. WEBKIT may specify the local executable. It serves dist on loopback and stops the server before the offline reload. Run `python tests/upgrade.py /path/to/m12/dist` with a separately built copy of revision 46f029b and this release's dist. The test changes which directory the same local origin serves and waits for worker installation and activation.

Unittest discovery checks candidate selection, aggregate schema, refusal before accessing the split, overlapping partitions and a toy calculation. Never regenerate the final score. See RELEASE.md for hardware and approval requirements.

## Project site paths

Run `npm run build` and `npm run build:pages`, then `python tests/pages.py`. The test serves each static build on loopback, checks the worker scope, shuts down the server and exercises the manifest, icons, Academy Python, SQL and cache status offline. Set WEBKIT to a Playwright WebKit executable to include a simulated touch device on the project path. These checks do not publish the site.
