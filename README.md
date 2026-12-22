# Project Refinery
Interactive AI Data Engineering Laboratory · Academy application 02

Explore one question in M1. If a training delivery appears twice, will removing the copy make predictions better? Inspect a delivery, make a prediction under Challenge, switch the operation and compare real validation errors. Save a snapshot in Experiment Lab. Reset restores the 2,000-delivery bypass without clearing history.

![Factory at desktop width](evidence/1440.png)

## Run locally
Use Node 22.12+ or Node 24 and npm. Run `npm ci`, then `npm run dev`. Fixtures ship with the app. For offline use run `npm run build` and `npm run preview`, load the root over localhost or HTTPS and let the worker install before disconnecting. Static output is dist at the origin root. No credentials or backend required.

For regeneration use Python 3.12 in a virtual environment, `python -m pip install -r requirements.txt`, then `npm run data`. Review fixture changes and run [verification](TESTING.md). See [architecture](ARCHITECTURE.md), [dataset](DATASET_SPEC.md), [teaching](EDUCATIONAL_SPEC.md) and [milestones](ROADMAP.md). MIT.

## M2 · Dataset Explorer
Open Navigation → Dataset Explorer. Inspect the decoded source and parsed record, then commit the practice CSV. Try Broken line and inspect the source to find the extra cell. Restore the sample or select a corrected local file. Under Experiment, change one condition at a time and export the trial history. Challenge checks why identifiers should stay text.

The Explorer accepts small fictional UTF-8 files using the [five-field schema](DATASET_SPEC.md). A commit lasts until reload and never changes Factory scores. Regenerate the sample and Python reference with `python samples.py`.

[Phone](evidence/intake-390.png) · [Tablet](evidence/intake-820.png) · [Desktop](evidence/intake-1440.png)
