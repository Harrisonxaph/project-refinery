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
