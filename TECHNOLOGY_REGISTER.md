# Technology register
|Technology|Responsibility|Execution|
|---|---|---|
|JavaScript|Map lookup, Set membership, row fate, presentation|Live browser|
|React / TypeScript / Vite|Interface, checked contracts, static build|React runs in browser|
|SVG|Machines and signed error plot|Live rendering of recorded errors|
|Python|Programming logic, random.Random, dataset generation|Offline generator|
|MicroPython|Learner functions in a WebAssembly worker|M12 live browser Python, PyScript port 1.29.0-6|
|Pandas|DataFrame, duplicated, loc, copy|Recorded benchmark|
|Scikit-learn|LinearRegression.fit, predict and regression metrics|Recorded benchmark|
|NumPy|Numerical operations, independent least squares check|Python tests and dependencies|
|Polars|Efficient tabular processing|M4 Python expression parity|
|SQL|Database query language|M5 controlled queries|
|DuckDB|Analytical database execution|M5 live WebAssembly and native Python checks|
|PyArrow|Typed tables, file generation, equality and profiling|M10 recorded Python|
|Parquet|Columnar storage format with Snappy compression|M10 PyArrow writes and reads, hyparquet reads in browser|
|Papa Parse and hyparquet|CSV and Parquet decoding|M10 live JavaScript worker|
|Plotly|Interactive visualisation|Candidate|
|MLflow|Experiment tracking|M11 optional Python file tracking via mlflow-skinny 2.22.2|
|Great Expectations|Data validation|Candidate|

A later optional local Python runtime must be labelled live only after executing the operation. Never attribute browser counts to Pandas.

M2 uses File.arrayBuffer, TextDecoder, Papa.parse and JSON.parse live in browser JavaScript. Python csv.reader, json.loads, datetime and re run in reference generation and tests. The Python view displays the actual parser from src/intake/read_delivery.py.

M3 uses Python random.Random.sample for reproducible positions, statistics.median for training-only fitting and the M1 Pandas and Scikit-learn benchmark. JavaScript selects recorded results and computes displayed differences. NumPy verifies the regression scores independently.

M4 uses JavaScript fit and transform for interactive values and SVG for the plot. Python NumPy calculates training statistics, Pandas builds the reference matrix and Polars independently evaluates expressions with the same parameters. Scikit-learn generates the paired regression scores offline.

M5 SQL runs in DuckDB-Wasm. JavaScript counts repeated IDs and checks result agreement. Python Pandas performs equivalent selection, aggregation and merge operations offline. Native DuckDB checks the generated fixtures before publication.

M6 uses JavaScript Math.sin, Math.cos and multiplication for live previews. Python Pandas selects a fresh table, NumPy computes circular coordinates, and Scikit-learn LinearRegression fits four recorded models. NumPy least squares provides an independent numerical check.

M7 uses Python random.Random for sampling and noise, Pandas for group selection and Scikit-learn for training and metrics. JavaScript computes score changes, weighted MAE and live audit evidence. Python sets independently check the isolated toy fixtures.

M8 uses Python Pandas and Scikit-learn DummyRegressor, LinearRegression and DecisionTreeRegressor for recorded fits. Python perf_counter and statistics.median measure fitting time. JavaScript evaluates the fitted parameters for selected records and SVG displays recorded validation errors.

The introductory mean and error example runs in JavaScript. Its Python snippet illustrates the same arithmetic. M9 Python random.Random and the existing Scikit-learn benchmark produce the paired scores offline. JavaScript computes paired changes and sample spread. Python statistics.mean and stdev provide an independent summary.
