# M0 and M1 review
Foundation, navigation, offline static build and first delivery lesson implemented. The benchmark, Python teaching source, charts, marked recognition, local history and export work without a live Python service. M2–M13 remain planned.

With seed 42, the full case has 1,400 clean training deliveries, 140 added copies and 400 validation rows. Removing copies raised validation MAE from 5.53159 to 5.55003 minutes. This small difference is specific to the sample and model. It gives no general rule for the direction of a change.

Local review used Node 24, Python 3.12 and Chromium. Four Vitest and three unittest cases passed. The production build and simulated browser checks are described in TESTING.md. Review found a cache variation miss on offline reload and a possible partial-day boundary for custom sizes. Restricted worker matching to bundled assets and generator sizes to complete partition blocks. No physical Apple hardware, screen reader session, deployment or paid CI was used.

See [phone](evidence/390.png), [tablet](evidence/820.png), [desktop](evidence/1440.png) and [assessment](evidence/assessment.png). Next gate is local ingestion with schema inspection and recoverable errors.

## M2 · Raw Materials and Data Ingestion
Branched from merged PR #1. Dataset Explorer now previews local CSV and JSON, preserves source bytes and record positions, diagnoses practice faults, checks proposed partitions and commits only to session memory. The seven views include an independent Python reference and a prediction-first ID exercise.

Production build, eight Vitest cases, five Python tests, Factory regression and offline Explorer Chromium checks passed. Reviewed screenshots at 390, 820 and 1440 CSS pixels. Axe found no violations on those initial Explorer layouts. No physical iOS or screen reader verification. M3 cleaning remains planned.

## M3 · Data Cleaning Station
Built from merged PR #2. Six reproducible faults, 17 action combinations, 16 scored fits and one explicitly blocked missing-input fit. Seed 73 marks 70 training deliveries. Dropping missing rows gave validation MAE 5.54944 minutes and training median fill gave 5.58996 minutes. Clean MAE was 5.55003 minutes. These differences are sample-specific.

Production build, 15 Vitest cases, seven Python tests and all three Chromium suites passed. Reviewed mobile, tablet and desktop evidence. Corrected heading order and a narrow Factory dataset selector. Axe found no violations on the tested Observe screens at 390, 820 and 1440 pixels. Physical iOS and VoiceOver remain untested. M4 is planned.

## M4 · Numerical and Tabular Transformation
Built from merged PR #3. Live vectors, standard and min–max scaling, training-only vehicle encoding, constant and unseen probes, paired validation comparisons and Python inspection are available from Factory. Scaling alone left validation MAE unchanged at five decimals. Adding vehicle indicators changed MAE from 6.25792 to 6.40461 minutes on this sample. Maximum Pandas vs Polars difference was 2.22 × 10⁻¹⁶.

Build, 22 Vitest tests, nine Python tests and all four Chromium suites passed. Reviewed screenshots and separated the scale and encoding comparisons. Axe reported no violations on the tested initial transformation screens. Physical Apple hardware and VoiceOver remain unverified. M5 is planned.

## M5 · SQL and Database Engine
Built from merged PR #4. SQL Lab executes 30 predefined queries locally. All matched recorded Pandas output. The duplicate route scenario expands 12 rows to 16. A null-key inner join keeps 11. An injected lookup from a different partition is excluded.

Production build, 24 Vitest cases, 12 Python tests, five Chromium lesson suites and the isolated cache-recovery check passed. Reviewed simulated layouts at 390, 820 and 1440 pixels. Axe reported no violations on the tested SQL join screens. Corrected missing-engine recovery and mobile toolbar spacing. The engine requires approximately 38 MB uncached. Physical iOS and VoiceOver remain unverified. M6 is planned.

## M6 · Feature Engineering Workshop
Built from merged PR #5. Four fixed fits compare the hour pair and traffic exposure. With the hour group off, the interaction lowered validation MAE from 5.55003 to 4.42999 minutes. Adding the hour group on top raised MAE slightly to 4.43380. The direction is sample-specific.

Production build, 27 Vitest cases, 14 Python tests, six Chromium lesson suites and SQL cache recovery passed. Reviewed simulated phone, tablet and desktop screenshots. Added an active-column label after review and reran the Workshop suite. Axe returned no violations on the tested initial Workshop layouts. Physical iOS and VoiceOver remain unverified. M7 is planned.

## M7 · Quality Control, Bias and Leakage
Built from merged PR #6. Four recorded scenarios and an isolated four-check sandbox are available from Quality. Underrepresenting rainy trips raised rain MAE by 0.98187 minutes while overall MAE rose by 0.08928. The shift experiment changes evaluation membership and cannot rank models.

Production build and deterministic regeneration passed. 30 Vitest and 17 Python cases passed, including all 16 leakage combinations. All seven Chromium lesson suites and SQL recovery passed. The first recovery run stalled during a rebuild and passed on the stable build. Reviewed phone, tablet and desktop screenshots, corrected the sandbox live heading and reran accessibility checks. Physical Apple devices and VoiceOver remain unverified. M8 is planned.

## M8 · Training Facility
Built from merged PR #7. Compare five model configurations on the original clean split. Linear validation MAE was 5.550 minutes versus 22.311 for the mean. Increasing tree depth from 7 to 10 lowered training MAE from 4.199 to 1.401 but raised validation MAE from 6.232 to 6.407. Depth choices were informed by exploratory validation comparisons. Final scoring remains locked.

Production build, deterministic regeneration, 35 Vitest tests, 20 Python tests, all eight Chromium lesson suites and SQL recovery passed. Browser inference matched all 2,000 recorded predictions to within 1e-9 minutes. Reviewed phone, tablet and desktop screenshots. Axe found no violations on the tested Training Observe screens. Physical iOS and VoiceOver remain unverified. M9 is planned.

## M9 and beginner learning review
Built from merged PR #8. The opening example now teaches prediction, training, held-back answers and repeated examples with simple numbers. Added plain-language principles, terminology and first actions to all twelve lesson contexts. The Reference Library links each question to its experiment. The feature clock introduces repeating patterns before optional trigonometry. The roadmap and contributor contract carry these expectations forward.

Experiment Lab runs paired comparisons from real Python traces. Repeated examples reduced validation MAE in the first batch but increased it in seven of ten batches. Shuffling training answers increased the average miss in all ten. Versioned export, verification and restoration preserve each comparison.

Production build, fixture regeneration, 37 Vitest cases, 23 Python tests, nine Chromium lesson suites and SQL cache recovery passed. Reviewed simulated phone, tablet and desktop screenshots. Physical iOS, VoiceOver and a study with beginner learners remain unverified. M10 is planned.

## M10 · Storage and performance
Built from merged PR #9. Learners check whether IDs and missing values survive a file round trip, deliberately change one reading rule and repair the result. Python verified all six files. On 12 rows CSV used 347 bytes and Parquet used 1,739. On 20,000 rows CSV used 525,749 bytes and Parquet used 198,225. Loaded buffer sizes were within 1% on the largest sample.

Production build, deterministic file regeneration, 41 Vitest cases, 25 Python tests and 11 Chromium suites including SQL recovery passed. Reviewed simulated phone, tablet and desktop screenshots. Storage tests include offline worker cancellation, downloads, restoration, progress, seven viewport widths and automated axe checks. Physical iOS and VoiceOver remain unverified. M11 reproducibility and monitoring are next.

## M11 · Reproducibility, monitoring and MLOps
Built on merged PR #10. The monitoring lesson rebuilds a two-group model offline, blocks impossible input and demonstrates drift with a controlled reporting error. On the same 40 later deliveries, mean absolute error rose from 14.52 to 24.87 minutes. Rollback restores the unmodified readings and checks all predictions against Python.

Production build, 46 Vitest cases, 28 Python tests and 12 Chromium suites passed. Verified optional local MLflow metrics and artifacts. Reviewed phone, tablet and desktop screenshots and reran monitoring after correcting the increased error colour. Physical iOS and VoiceOver remain unverified. The single mean check has blind spots. M12 independent practice remains planned.

## M12 · Independent Engineering Academy
Built on merged PR #11. Challenges runs learner-written Python locally in MicroPython. Parcel weights includes optional assistance. Library loans and Solar output assess independent implementation and transfer. The progress register separates count predictions, fault diagnosis and executable work with portable retry history.

Production build, 51 Vitest cases, 28 Python tests and 13 Chromium suites passed. Verified offline execution, mutation and hard-coded answer rejection, syntax feedback, cancellation, timeout, learning round trip and seven simulated widths. Reviewed phone, tablet and desktop screenshots. These are inspectable practice checks for trusted code. Authorship, physical iOS, VoiceOver and final qualification remain unverified. M13 is pending.

## M13 · Final qualification and release readiness
Built from merged PR #12. The frozen linear candidate was evaluated once on 200 later deliveries. MAE was 5.12 minutes, RMSE 6.43 minutes and R² 0.944. See QUALIFICATION.md. The offline report teaches the limit of that claim and uses separate practice examples.

Production build, 51 Vitest cases, 32 Python tests and 14 Chromium suites passed. WebKit passed simulated phone and tablet checks with the server stopped. An additional Chromium upgrade test preserved M12 learning and experiment records and removed the previous cache. Reviewed simulated screenshots. Release is on hold for physical iPhone, iPad Pro, VoiceOver and owner approval. See RELEASE.md.

## Pages preparation after PR #13
Added a project-path build, Home Screen manifest and icons, scoped offline caching and a manual GitHub Pages workflow with optional automatic publishing. Both builds and 51 Vitest cases passed. Local offline checks passed on the Pages path in Chromium and Linux WebKit and at the root in Chromium, including Python and SQL execution. No deployment or physical iOS installation was performed.
