# Technology register
|Technology|Responsibility|M1 execution|
|---|---|---|
|JavaScript|Map lookup, Set membership, row fate, presentation|Live browser|
|React / TypeScript / Vite|Interface, checked contracts, static build|React runs in browser|
|SVG|Machines and signed error plot|Live rendering of recorded errors|
|Python|Programming logic, random.Random, dataset generation|Offline generator|
|Pandas|DataFrame, duplicated, loc, copy|Recorded benchmark|
|Scikit-learn|LinearRegression.fit, predict and regression metrics|Recorded benchmark|
|NumPy|Numerical operations, independent least squares check|Python tests and dependencies|
|Polars|Efficient tabular processing|M4 Python expression parity|
|SQL|Database query language|Planned|
|DuckDB|Analytical database execution|Planned|
|PyArrow|Columnar processing|Planned|
|Parquet|Storage format|Planned|
|Plotly|Interactive visualisation|Candidate|
|MLflow|Experiment tracking|Optional future local integration|
|Great Expectations|Data validation|Candidate|

A later optional local Python runtime must be labelled live only after executing the operation. Never attribute browser counts to Pandas.

M2 uses File.arrayBuffer, TextDecoder, Papa.parse and JSON.parse live in browser JavaScript. Python csv.reader, json.loads, datetime and re run in reference generation and tests. The Python view displays the actual parser from src/intake/read_delivery.py.

M3 uses Python random.Random.sample for reproducible positions, statistics.median for training-only fitting and the M1 Pandas and Scikit-learn benchmark. JavaScript selects recorded results and computes displayed differences. NumPy verifies the regression scores independently.

M4 uses JavaScript fit and transform for interactive values and SVG for the plot. Python NumPy calculates training statistics, Pandas builds the reference matrix and Polars independently evaluates expressions with the same parameters. Scikit-learn generates the paired regression scores offline.
