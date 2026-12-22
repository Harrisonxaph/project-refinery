# Acceptance gates
Each station inherits the seven views, reproducible paired run, provenance, beginner Python explanation, accessibility and offline checks in AGENTS.md. Future gates describe planned work.

## Beginner learning path
Each milestone starts with an AI question that can be explored before learning the library names or formulas. Parcel delivery is the example domain. No domain science is required. The learner chooses when to open deeper explanations or move on.

|Milestone|Question the learner should be able to answer|
|---|---|
|M0–M1|How does a model learn from examples, and what happens if it sees a copy?|
|M2|How could reading one value incorrectly change the examples?|
|M3|What information do we lose when we remove or fill a missing value?|
|M4|How do we give a model numbers it can use consistently?|
|M5|Can combining two tables accidentally give some examples more influence?|
|M6|Which clues will we really have when we make a prediction?|
|M7|Whose errors are hidden by an average, and could the model have seen the answer?|
|M8|Why can a model that remembers training examples fail on new ones?|
|M9|How do we know a change helped rather than getting lucky?|
|M10|Can we store and load examples faster without changing what they mean?|
|M11|Can someone repeat our result and tell when it stops working?|
|M12|Can I choose, explain and implement a solution for a new problem?|
|M13|How can I make an honest final claim about performance?|

## M0 · Foundation
- Fresh install builds static assets and can regenerate seeded fixtures without credentials.
- Document contracts, integrity, technology, pedagogy, decisions, verification and progress. Connect eight destinations with explicit planned states.
- Verify keyboard, responsive shell, offline reload and local evidence round trip.
## M1 · Interactive Data Factory
- Switch scale, select a copy and trace its original, bypass and removal through the four stations. Reset exactly restores the default working state.
- Require a prediction before assessed comparison. Check ID selection and sample weighting separately from leakage. Preserve marked answers and export snapshots.
- Recompute both fixed fits, verify group/time isolation, compare MAE, RMSE and R² with independent calculations and display the benchmark source.
## M2 · Raw Materials and Data Ingestion
- Open the Dataset Explorer and parse local CSV and JSON fixtures with explicit units, types and row counts. Preserve raw bytes and row provenance.
- Demonstrate malformed lines, missing fields, encoding and type inference failures with recoverable diagnostics. Confirm equivalent Python parsing.
- Preview schema and partition eligibility before committing. Cancel and retry without changing the baseline or uploading data.
## M3 · Data Cleaning Station
- Inject seeded missing, invalid, duplicate, mislabeled, outlier and mixed-unit cases individually. Record affected IDs and reversible repairs.
- Compare dropping, flagging and training-fitted imputation. Test untouched validation statistics and disclose lost rows.
## M4 · Numerical and Tabular Transformation
- Trace vector operations, scaling and encoding through NumPy and Pandas. Handle constants and unknown categories.
- Verify fitted training parameters replay unchanged on validation and compare equivalent Polars output.
## M5 · SQL and Database Engine
- Execute local DuckDB queries for filtering, grouping and joining. Show SQL and equivalent Python results.
- Detect join multiplication and null mismatches on known fixtures. Prevent partition-crossing joins.
## M6 · Feature Engineering Workshop
- Derive hour cycles and distance interactions with units and prediction-time availability.
- Compare paired feature ablations on fixed validation routes. Reject target-derived inputs.
## M7 · Quality Control, Bias and Leakage
- Inject sampling bias, distribution shifts and irrelevant features under recorded seeds. Compare subgroup sizes and errors.
- Confine intentional leakage to a labelled sandbox. Detect shared IDs, routes, future fields and fitted-statistic leaks in adversarial fixtures.
## M8 · Machine Learning Training Facility
- Compare mean baseline, linear and nonlinear regression with fixed splits, parameters, runtimes and residual plots.
- Audit training-only fit and deterministic reruns. Reserve final scoring for a locked evaluation protocol.
## M9 · Controlled Experiment Chamber
- Restore versioned run manifests and compare paired conditions side by side. Flag incompatible data, split or model versions.
- Run repeated seeds, display uncertainty and reproduce exported summaries from source.
## M10 · Storage and Performance Engineering
- Round-trip typed tables through PyArrow and Parquet. Check nulls, types and values against CSV.
- Measure size, read time and memory on stated devices. Move costly work off the UI thread and test cancellation.
## M11 · Reproducibility, Monitoring and MLOps
- Rebuild a run from versioned artifacts offline and optionally log it locally with MLflow.
- Trigger validation and drift alerts on controlled changes, inspect causes and verify rollback.
## M12 · Independent Engineering Academy
- Complete an unfamiliar pipeline task without hints and submit executable Python against held-out examples.
- Record rubric evidence separately for diagnosis, implementation and transfer. Test retries and portable progress.
## M13 · Final Qualification and Release Readiness
- Freeze the candidate and score once on sealed data. Audit access and bar tuning against final scores.
- Verify physical phone/tablet use, assistive technology, offline upgrades, recovery and migration. Record limitations and obtain release approval.
