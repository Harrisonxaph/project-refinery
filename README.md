# Project Refinery
Interactive AI Data Engineering Laboratory · Academy application 02

## Start here · How does AI learn from examples?

Open **Start here** on the Factory screen. A model learns a guess from two completed jobs. Check it against a third job, then give it a repeated example. Watch the guess change. No physics, statistics or Python setup is needed to begin.

Each station introduces one AI question and a first action. Open **Words you’ll see** for unfamiliar terms. Use the Reference Library to choose a question and jump to its experiment. Explore the maths or line-by-line Python when you want more detail.

[First model on a phone](evidence/first-model.png)

Explore one question in M1. If a training delivery appears twice, will removing the copy make predictions better? Inspect a delivery, make a prediction under Challenge, switch the operation and compare real validation errors. Save a snapshot in Experiment Lab. Reset restores the 2,000-delivery bypass without clearing history.

![Factory at desktop width](evidence/1440.png)

## Run locally
Use Node 22.12+ or Node 24 and npm. Run `npm ci`, then `npm run dev`. Fixtures ship with the app. For offline use run `npm run build` and `npm run preview`, load the root over localhost or HTTPS and let the worker install before disconnecting. Static output is dist at the origin root. No credentials or backend required.

For regeneration use Python 3.12 in a virtual environment, `python -m pip install -r requirements.txt`, then `npm run data`. Review fixture changes and run [verification](TESTING.md). See [architecture](ARCHITECTURE.md), [dataset](DATASET_SPEC.md), [teaching](EDUCATIONAL_SPEC.md) and [milestones](ROADMAP.md). MIT.

## M2 · Dataset Explorer
Open Navigation → Dataset Explorer. Inspect the decoded source and parsed record, then commit the practice CSV. Try Broken line and inspect the source to find the extra cell. Restore the sample or select a corrected local file. Under Experiment, change one condition at a time and export the trial history. Challenge checks why identifiers should stay text.

The Explorer accepts small fictional UTF-8 files using the [five-field schema](DATASET_SPEC.md). A commit lasts until reload and never changes Factory scores. Regenerate the sample and Python reference with `python samples.py`.

[Phone](evidence/intake-390.png) · [Tablet](evidence/intake-820.png) · [Desktop](evidence/intake-1440.png)

## M3 · Cleaning station
Open **Cleaning station** from Factory. Pick one fault, follow an affected ID from source to output and change only the repair. Compare row losses and validation scores. Save paired trials, undo the repair, or choose Reset to clean. Open Cleaning history to restore or export trials. Challenge collects a prediction before giving feedback.

The station uses Python traces from the 2,000-delivery synthetic benchmark. Run `npm run cleaning` after changing the generator or repair code. Local Explorer files stay separate.

[Phone](evidence/cleaning-390.png) · [Tablet](evidence/cleaning-820.png) · [Desktop](evidence/cleaning-1440.png)

## M4 · Transformations
Open Transformations on the Factory toolbar. Trace one delivery through standardisation, min–max scaling and vehicle indicators. Use Compare to keep one choice fixed. Try the unseen bike, then a constant column. Save trials for offline replay or export.

Install updated requirements before running `npm run transform`. Polars is only needed for Python generation and verification. [Phone](evidence/transform-390.png) · [Tablet](evidence/transform-820.png) · [Desktop](evidence/transform-1440.png)

## M5 · SQL Lab
Open SQL Lab on the Factory toolbar. Filter by distance, group deliveries by vehicle and join routes to zones. Compare live local DuckDB rows with a recorded Pandas result. Try Duplicate key, Null keys and Other partition, then restore Clean. Save queries for replay or export.

Run `npm ci` and reinstall requirements before regeneration with `npm run sql`. Production caching includes an approximately 38 MB uncompressed WebAssembly module. Allow the first online load to finish before disconnecting. No remote database or API key is required.

[Phone](evidence/sql-390.png) · [Tablet](evidence/sql-820.png) · [Desktop](evidence/sql-1440.png)

## M6 · Feature Engineering Workshop
Open **Features** from the Factory toolbar. Select a training delivery and inspect its clock coordinates and congestion exposure. Toggle either feature group to compare two models that differ only by that group. Try actual speed to see why prediction time matters. Use Experiment to explore midnight, then Challenge to make a prediction.

Run `npm run features` to regenerate the recorded comparisons. [Phone](evidence/features-390.png) · [Tablet](evidence/features-820.png) · [Desktop](evidence/features-1440.png)

## M7 · Quality Control
Open **Quality** on the Factory toolbar. Compare sampling bias, a wetter validation population and a random input against a fixed reference. Inspect group counts before interpreting overall error. Use the isolated Leakage sandbox to trigger and repair four kinds of boundary failure.

Run `npm run quality` to regenerate the recorded measurements. [Phone](evidence/quality-390.png) · [Tablet](evidence/quality-820.png) · [Desktop](evidence/quality-1440.png) · [Leakage sandbox](evidence/leakage.png)

## M8 · Training Facility
Select **Training** on the Factory toolbar. Compare the mean, linear regression and three decision trees. Look for changes in the gap between training and validation MAE. Pick a validation delivery to locate it on the residual plot. Expand the prediction to inspect the fitted mean, weighted contributions or individual tree decisions.

Run `npm run training` to regenerate deterministic model traces. Use `npm run timing` only when intentionally refreshing the machine-dependent timing record. [Phone](evidence/training-390.png) · [Tablet](evidence/training-820.png) · [Desktop](evidence/training-1440.png)

## M9 · Controlled Experiment Chamber
Open **Experiments**. Compare two versions on the same examples, then repeat with five or ten batches. Check how often the change helps, inspect the spread and export a comparison. Importing the file verifies the recipe and results before restoring it. Older Factory snapshots remain separate.

Run `npm run experiments` to regenerate the recorded pairs. To recompute a downloaded recipe with Python, run `python experiments.py --verify refinery-comparison.json` from the repository with requirements installed.

[Phone](evidence/chamber-390.png) · [Tablet](evidence/chamber-820.png) · [Desktop](evidence/chamber-1440.png)

## M10 · Data Storage

Open **Factory → Storage**. Can a model learn from the right answers if we lose the IDs used to match them? Run **Check both files**. Change **Read CSV IDs as** to **Numbers**, check again and inspect the first ID. Repair it with **Text**. Keep that rule fixed while changing the table size. Compare file bytes, reading time and loaded memory separately.

The live comparison works offline after the production app caches its assets. Save a completed trial and open Storage history to restore or export it. The sample files are available to download. Run `npm run storage` with the pinned Python dependencies to regenerate files. Only `npm run storage-profile` replaces the machine-specific measurements.

## M11 · Monitoring

Open **Factory → Monitoring**. Try one negative distance. Then add 20 km to every reported distance. Watch PX-1142 switch groups. Compare its guess with its actual time and inspect the average miss. Roll back to restore all 40 predictions. Export a run and import it through Run history to check it offline.

Run `python monitoring.py` from the repository root to verify the versioned Python reference without installing MLflow. Optional local tracking uses a separate Python 3.12 virtual environment with `python -m pip install mlflow-skinny==2.22.2` followed by `python monitoring.py --log`. This writes to the ignored mlruns directory. No tracking server is needed.

## M12 · Independent Engineering Academy

Open **Factory → Academy** or **Navigation → Challenges**. Start with Parcel weights for a hint and a worked function. Try Library loans independently, then adapt the idea to repeated readings in Solar output. Predict the count, diagnose a mistake and submit your own Python. Retry keeps your code. Select another task whenever you like.

After the first successful production cache, MicroPython can run offline. Use your own trusted code only. A browser worker keeps the interface responsive but cannot safely isolate hostile code. Learning Progress saves submitted source locally and includes it in learning exports. Keep personal data and secrets out of the editor. Importing records displays source as text and never runs it.

## M13 · Final qualification

Open **Factory → Final report** to compare the practice and final scores for one frozen model. The report reads a saved result. Try changing one miss in Experiment to see why two ways of measuring errors give different answers. This example never uses the final deliveries.

Use **Settings → Check offline files** before disconnecting. Connect and choose **Repair missing files** if needed. After an update, close all Refinery tabs and reopen online. Learning Progress can export a portable copy of your answers and Academy submissions.

See [the evaluation record](QUALIFICATION.md) and [release checklist](RELEASE.md). Final scoring is closed. Physical device verification and release approval remain pending.

## GitHub Pages

Pages uses the GitHub Actions source. After release approval, use **Actions → Publish Refinery to GitHub Pages → Run workflow** on **main**. The first manual run publishes the site at https://harrisonxaph.github.io/project-refinery/ if the repository has Pages access. Treat the site as public. The workflow uploads only the compiled app. It never runs the closed model evaluation.

Automatic publishing is off by default. To enable it for future pushes to main, set the repository Actions variable `PAGES_AUTO_DEPLOY` to `true` under **Settings → Secrets and variables → Actions → Variables**. Remove that variable to return to manual publishing.

In Safari open the published URL, choose **Share → Add to Home Screen**, then open Refinery from the new icon online. Use **Settings → Check offline files** before disconnecting. Browser storage may differ between the private preview, Safari and the installed app. Export learning before switching and import it once in the destination. Run only trusted Python. GitHub Pages project sites under the same hostname share a browser origin.
