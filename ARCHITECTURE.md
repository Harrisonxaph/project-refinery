# Architecture
Python 3.12 generates a versioned-by-Git fixture in src/data.json. Vite bundles the fixture and the React TypeScript shell into hashed local assets. src/pipeline.ts infers Dataset from JSON. processRows returns a one-based row, record, duplicate flag and kept flag per occurrence. The UI keeps dataset, occurrence, station and switch state separate. The same switch indexes the recorded trace. No browser regression fit takes place.

## Storage and offline behaviour
The build script generates a worker with the asset list. Installation waits for the whole cache. Normal worker activation waits for old tabs to close, then removes older Refinery caches. Serve at a dedicated origin root. First load requires connectivity. Clearing site data or browser eviction can remove both cache and history.

Small JSON snapshots use localStorage runs1 and learning1. Snapshots store size, seed, prediction, switch, ISO date and results. Restore uses current M1 fixtures. Bump keys or migrate before changing benchmark semantics. Malformed learning imports fail before replacement. Future large datasets belong in IndexedDB with cancellation and worker processing. A later optional Python adapter must emit the same contracts and identify its runtime.

## Interface
Graphite #0d1116 and slate #161c23 support high-contrast labels. Amber marks selection and actions, teal marks flow and retained results. Reserve red for errors. Use native controls, visible focus, headings, text alternatives, status regions and motion preferences. The horizontal factory becomes a vertical line with collapsible inspection at 740px. Decorative SVG machines are hidden from assistive technology. Chart values come from validation residuals.

## M2 local import
Lazy-load Explorer on its first visit and keep it mounted for the tab session. The production worker precaches its chunks for offline navigation. inspect reads a bounded File into memory, decodes strictly and parses CSV or JSON. convert creates typed rows. audit previews candidate groups. Preserve the source File separately for download. Source excerpts decode at most 4 KiB with replacement characters for inspection only.

A request counter prevents stale reads from replacing a newer preview. Only explicit eligible commits replace session state. Errors and cancellation leave active data unchanged. No local file contents enter storage or network requests. intakeTrials stores practice outcomes only. learning1 adds a fifth station.

## M3 cleaning traces
cleaning.py imports src/cleaning/repair.py for injection and repair, and generate.py for partitioning and scoring. A lazily loaded React station reads traces.json. The Python view splits actual source lines from inline teaching comments. The browser selects a trace, renders lineage and compares validation errors without fitting. Production precaching includes the station. Local cleaning1 stores method, fault and timestamp. Restoration resolves this version of the trace. Bump the key before changing the protocol. JSON export includes seeds, affected rows, scores and output values.

## M4 · Transformation replay
transform.py calls src/transform/operations.py. Compare NumPy and Pandas output to Polars expressions with identical fitted state before writing reference.json. The live browser vector in vector.ts learns from the training prefix and applies one state to all records. Scores use the recorded Scikit-learn runs. The lazy station is included in offline precaching. vectors1 stores scale, encoding, practice switch and selected row index. Migrate the key before changing fixture order. Export includes IDs, scale parameters, flags, selected result and matched comparisons.

## M5 · Embedded database
SQL Lab loads the single-thread DuckDB WebAssembly bundle from Vite assets. A dedicated worker serves only the mounted lesson. Each query uses a new connection with temporary tables populated from internal fixtures. The connection closes in a finally block. React ignores obsolete results after a query change. Browser history sql1 stores the query index and live results. Bump this key before reordering fixtures. Export includes actual rows, reference rows, SQL and inputs.

The production worker caches core assets first and treats the larger wasm binary separately. A failed binary write does not invalidate core assets. Cache misses retry the network and attempt to store the response. The client explicitly fetches the module before instantiation so missing network access reaches the retry UI. SQL Lab does not execute external files or arbitrary SQL.

## M6 · Feature pairing
features.py creates four traces from src/features/engineering.py and 24 numeric probes. JavaScript derives a live row preview from the existing training fixture. The selected group is switched off and on for a paired lookup with the other group fixed. The chosen trial determines which column is active. The separate practice clock cannot affect scoring.

The features1 storage key holds the two Boolean choices, comparison group and training index. Change the key before reordering training data. Exports include the seed, departure inputs, candidate values and both recorded results. Changing a displayed ID never refits the model.

## M7 · Quality Control
quality.py builds four aggregate traces from measure.py and 16 isolated audit fixtures from checks.py. The live browser recomputes weighted means and set comparisons. Its audit reads ID, route, availability and fit provenance from each toy case. The Python findings provide test references. The leakage sandbox has no model or export path. The local quality1 history stores trial indexes only. Migrate it if the scenario order changes. Exports include seeds, group order, reference and selected measurements.

## M8 · Recorded fitting and live inference
training.py checks the fixed partition manifest and calls src/training/fit.py. Each run starts with a fresh estimator. The trace includes validation records in input order, scores on both partitions, validation predictions, and learned parameters. A tree node stores the feature index, threshold, left and right child indexes, mean minutes and number of training rows. A negative left index identifies a leaf. JavaScript uses Math.fround for tree input comparisons to match Scikit-learn's float32 traversal. Linear and mean prediction use double precision. The SVG uses recorded predictions and fixed axes across models.

The training1 history stores model and delivery indexes. Migrate the key before changing their order. Export resolves each index to the configuration name, delivery, steps, prediction, scores and timing. The worker precaches the lazy station for offline use. No local training service is needed.

## M9 · Reproducible comparisons
src/principles.tsx provides the opening lesson and question-based station guides. The Reference Library uses the same definitions. The delivery fixture is emitted as a separate static chunk. The comparison workspace loads lazily inside Experiment Lab.

experiments.py records paired.py results. The versioned recipe carries format, generator, split and model identifiers, the chosen change, ordered seed/score pairs and a summary. The browser computes summaries live from recorded pairs. Restore checks every version, supported change, count, seed and measurement against the current fixture before replacing state. Stored comparisons use paired1. Existing runs1 Factory snapshots are kept separate. Bump version identifiers and storage keys when protocols change. File verification is a consistency check, not proof of authorship.

## M10 file checks
`storage.py` uses the lesson's `src/storage/roundtrip.py` to produce paired files and an optional reference profile. Vite emits all six as versioned assets even for tiny tables. The offline cache includes the files and the dedicated worker. Only the first row preview and chart use the recorded profile. Check both files fetches the actual bytes inside a fresh worker, decodes both tables and compares rows in order. Cancel, navigation and setting changes terminate the worker. Only the active job can publish. Local key storage1 stores completed settings and results. Restoring a result displays its previous timing. Export includes the reference profile.

## M11 replay contract
The offline asset src/monitor/v1.json contains distance-v1 data, seed, model means, per-row guesses, alerts, average misses and a null blocked result. watch.py implements the recorded Python function. run.ts independently learns both means in JavaScript. The small run executes synchronously. Import accepts only the exact known JSON structure, key order and replay values after parsing. It compares against a fresh run and checks Python parity before replacing state. Files never supply executable code. Local monitor-v1 history keeps scenario names. New data or rules require a new version and separate history key. Rollback rebuilds the baseline from unchanged inputs.

## M12 executable submissions

Challenges (page 4) loads Academy on demand. Each submission starts a module worker and a fresh MicroPython WebAssembly instance. The production cache contains the runtime module and independently cacheable binary. The UI terminates the worker on result, navigation, cancellation or a six-second deadline. The editor accepts at most 4,000 characters. Runtime load failures, cancellation and timeout leave progress unchanged. Only a completed attempt writes a learning record.

JavaScript builds deterministic fixtures and expected lists. The worker converts the fixed dictionaries to Python literals, calls prepare on each batch and reads comparison results through interpreter globals. The final input must equal its original and output must be an ordered list of numbers. The worker provides responsiveness for trusted personal practice. It has browser capabilities and the assessment fixtures ship with the client. This is unsuitable for untrusted submissions or certification.

## Final report and upgrades
Final qualification reads the stored candidate, access receipt, aggregate results and annotated Python source. No scoring endpoint ships. The practice slider computes two illustrative errors in JavaScript. The worker refreshes the home screen on installation and checks that the entry script belongs to the current manifest. Old caches expire on activation. Settings asks the active worker about missing URLs through a MessageChannel. Repair re-fetches missing entries. Presence checks cannot detect every form of corruption. Browser storage eviction can still remove data.
