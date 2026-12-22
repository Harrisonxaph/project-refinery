# Parcel delivery v1
All data is fictional. Python random.Random(42) draws independent uniform distance (2–50 km), mass (0.2–25 kg), integer departure hour (6–20), stops (1–12), weather (clear half, cloud and rain a quarter each) and van or truck with equal probability. Traffic is an integer congestion index from 5 to 100 with a minimum of 60 at hours 8, 9, 17 and 18.

Minutes = 6 + km × (1 + traffic/100) + 0.2 × kg + 3 × stops + 7 if raining + 3 if truck + Gaussian noise (mean 0, standard deviation 4 minutes). Apply both bonuses independently. Clamp at five minutes and round to tenths. Distance and mass are rounded to tenths before use. This teaches relationships and has no operational forecasting validity.

## Contract
- Top-level seed, code and sets. Each set carries size, train, validation count, ordered copies (IDs) and traces indexed by bypass then enabled.
- Each clean record carries id (unique PX string), km, kg, traffic, weather, vehicle, hour, stops, minutes (target), route (one per four records) and date (ISO day from 2025-01-01, twenty per day).
- Only use sizes divisible by 200. Use 200 or 2,000 in the UI. For performance checks call `generate.split(20000)`. The smaller source is a prefix, so compare paired runs only within size.
- Chronological blocks 70/20/10 preserve routes. Append copies of training rows 1, 11, 21 and so on in separate working storage. Copy identity is its input row plus original ID. No other corruption in M1.
- Traces store count, MAE and RMSE in minutes, R2 dimensionless and signed prediction errors in validation order rounded to 0.001 minutes for plotting only. Training uses km, kg, traffic and stops. No learned preprocessing. Validation and final rows stay outside the bundle. The synthetic generator is public, so isolation is procedural.

## M2 · Explorer contract
This separate teaching fixture uses generate.source(200, 73), every twentieth row, three-digit string IDs and one quoted comma in a route. The ten rows come from ten different days. src/intake/sample.csv and reference.json represent the same records.

Use UTF-8 with optional BOM, up to 512 KiB. CSV has a unique header, comma separators and standard double-quote escaping. JSON is an array of objects with unique keys. Supply exactly these fields in any order.

|Name|Requirement|
|---|---|
|id|Nonblank text, including leading zeros|
|route|Nonblank text|
|date|Real YYYY-MM-DD calendar date|
|km|Positive finite decimal in kilometres|
|minutes|Positive finite decimal in minutes|

Use ordinary decimal notation for measurements. In JSON use numbers or decimal strings. The source File is immutable. Row provenance uses the one-based CSV record after the header or zero-based JSON array position. Quoted newlines do not create new records.

Proposed boundaries are floor(0.7n) and floor(0.9n). Block commitment below ten records, on repeated IDs, nonchronological dates, shared routes or shared days across groups. Compare IDs and routes after trimming outer whitespace without changing stored values. These are candidate groups for teaching only. No test scores or model results are computed here.

## M3 · Controlled faults
Source seed 42, 1,400 training deliveries, 400 validation deliveries, 200 sealed final deliveries. Python random.Random(73).sample chooses the same 70 training positions without replacement in each scenario. Only one fault is present. Each run begins from fresh dictionaries.

|Fault|Injection|Available responses beyond flagging and dropping|
|---|---|---|
|Missing|Set km to None|Training median|
|Invalid|Negate km|Training median|
|Duplicate|Append a copy and mark only the appended occurrence|Drop copies|
|Incorrect label|Increase minutes by 60|Subtract verified offset|
|Outlier|Increase km by 300|Training median|
|Mixed units|Store metres in km|Divide confirmed metre readings by 1,000|

The trace log stores one-based affected occurrence positions, IDs and source and damaged field values. Output values follow log order. Drop produces an empty affected-value list. Flag attaches metadata excluded from fitting. Missing distances cannot pass unchanged to LinearRegression. Their flag-only metrics are null. No learned repair uses validation or final rows.

## M4 · Transformation contract
Use the seed 42 small fixture. Fit only on 140 clean training deliveries. Replay on 40 validation deliveries. The last 20 are excluded from fitting, display and scoring. A separate hypothetical 60 km Bike probe inherits other inputs from one validation example for conversion checks only. Constant practice sets every distance to 8 km and suppresses scoring.

The reference carries ordered IDs, kilometres and vehicle names. Each scale has two trials. The unencoded trial stores the expected distance vector. The encoded trial adds the expected binary matrix under flags. Both carry a training offset, width, ordered vocabulary, maximum Pandas/Polars difference and validation metrics. Model inputs are kg, traffic, stops, transformed km and optionally Truck and Van indicators.

## M5 · Route lookup fixture
Use the first 12 training deliveries from split(200) at seed 42. Each of R001, R002 and R003 has four deliveries. The fictional lookup maps them to North, West and South. Distance thresholds of 0, 20 and 35 km are inclusive. The source partition is always train. Filter and Group use clean rows only. Join has left and inner modes and four isolated fixtures.

- Clean has unique non-null lookup keys.
- Duplicate key adds a second R001 entry for East.
- Null keys removes the route value from PX-1001 and adds a null lookup key for East. SQL equality leaves these unmatched.
- Other partition adds a synthetic R001 validation lookup labelled Blocked. The composite join condition excludes it. No real validation observations or test data enter this lesson.

Every query has deterministic ordering. The exercise measures membership, multiplicity and aggregation rather than fitting a model.

## M6 · Departure features
Use the full seed 42 clean source with 1,400 training deliveries, 400 later validation deliveries and 200 sealed final deliveries. At departure we assume known planned distance (km), weight (kg), estimated traffic (%), planned stops and local departure hour (0–23). Training rows in this generator cover 06–20. The separate practice clock covers all 24 hours. No observed journey duration or completed-trip speed is available at prediction time.

The base matrix uses km, kg, traffic and stops. Add either, both or neither of the following groups.

- Hour cycle adds unitless sine and cosine of hour × 2π / 24.
- Distance interaction adds traffic_km = km × traffic / 100. This is an exposure measure in kilometres.

The generator deliberately includes a distance and traffic product in duration. The workshop demonstrates this relationship on fictional data. No fitted transformations are needed. Both partitions use identical formulas. Each comparison refits ordinary least squares with an intercept on the same training rows and reports validation MAE, RMSE and R².

## M7 · Weather composition
Start from the full seed 42 chronological split. Shuffle separate rain and other lists within each partition. Use the first requested number from each list, without replacement, then restore ID order. Training seed 73 and validation seed 74 keep overlapping observations fixed wherever possible. Other includes Clear and Cloud. Weather is a reporting group, excluded from regression inputs.

|Trial|Training rain / total|Validation rain / total|Changed condition|
|---|---|---|---|
|Reference|250 / 1,000|50 / 200|None|
|Bias|50 / 1,000|50 / 200|Training membership|
|Shift|250 / 1,000|110 / 200|Validation membership|
|Noise|250 / 1,000|50 / 200|One random input from seed 75|

The shift trial replaces 60 validation observations to measure sensitivity to a new population. It keeps the training sample and model fixed. Its error cannot rank competing models. These subsets have a separate baseline from M1. The final test partition is never sampled.

The teaching sandbox contains two toy training records and two toy validation records. Each of four independent switches alters one ID, route, field availability or statistic fit log. No sandbox rows enter the measured trials.

## M8 · Model comparison manifest
The facility generates only the first 1,800 rows of the 2,000-row seed 42 sequence. Training uses PX-1001 through PX-2400 and validation uses PX-2401 through PX-2800. The manifest rejects any change in membership, order or values. ID, route and chronological separation are checked before fitting. The final 200 rows are absent. There is no final prediction or scoring path in the facility. The lock is procedural for this public synthetic generator. A future final evaluation must freeze the candidate and use a separate one-time scoring protocol.

All estimators receive km, kg, traffic and stops in that order. Targets are delivery minutes. No learned preprocessing is used. The mean regressor ignores its inputs. Linear regression includes an intercept. Squared-error trees use maximum depths 3, 7 and 10, random state 42 and remaining Scikit-learn 1.8.0 defaults. The plot uses prediction minus actual, so positive error means the estimate was too long.

## M9 · Experiment recipes
For each generator seed 42 through 51, create the first 180 examples from the small 200-delivery design. The first 140 are training and the next 40 are validation. The last 20 never enter this station. Pairs use identical validation rows and the same four inputs. Between pairs fresh data are generated, so IDs are local to a seed.

The repeat condition adds one copy of every tenth training row. The shuffle condition permutes the original training answers using a local generator with the recorded seed. Some positions can coincide by chance. The starting version always uses the clean training table. Different numbers of repeats select nested prefixes of one, five or ten seeds.

Each pair stores the original and changed validation MAE in minutes. The difference is changed minus original. Across paired differences the report gives a mean, observed range and sample standard deviation with denominator n − 1. One pair has no spread estimate. These describe the sampled batches and do not give a confidence interval or a guarantee about other populations.

## M10 storage fixtures
Generate 12, 1,400 and 20,000 fictional rows with seed 81. Copy each delivery, assign a five-character sequential text ID starting at 00001 and mask kg at zero-based positions divisible by ten. Store id and vehicle as strings, kg and minutes as float64 and stops as int32. An empty CSV weight represents null. Parquet preserves the type list. Files are independent teaching samples and never enter the model evaluation pipeline.

## M11 distance-v1
Use split(200), seed 42. Keep ID, kilometres and actual minutes for 140 training and 40 later validation deliveries. Omit the 20 final records. Fit mean minutes in groups below 25 km and at least 25 km. Change only the validation distance copy. Negative sets row one to −1 and blocks the batch. Offset adds 20 km to every reading while preserving observed times. Flag an absolute difference in mean distance above 10 km relative to training. This teaches one limited drift check and cannot detect every pattern change.

## M12 assessment fixtures
Each task uses one displayed list of fictional dictionaries and five additional deterministic batches, including empty input, missing values, boundaries and repeats. Library loan days allow 0 through 30 inclusive. Solar readings keep the first nonnegative value per ID in encounter order. Parcel weights must be positive. The client contains these practice fixtures. They are independent of the model's sealed final partition.

## M13 closed partition
The parcel-v1 seed 42 stream uses rows 1–1,400 for fitting, 1,401–1,800 for validation and 1,801–2,000 for the completed single final check. The report contains aggregate metrics only. See QUALIFICATION.md for the access boundary and limitations.
