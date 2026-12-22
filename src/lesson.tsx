import data from "./data.json";
export const names = [
  "Data intake",
  "Deduplication",
  "Model training",
  "Evaluation",
];
export const tabs = [
  "Observe",
  "Explain",
  "Mathematics",
  "Python",
  "Technology",
  "Experiment",
  "Challenge",
];
export const explanations = [
  "Start with fictional deliveries ordered by date. We hold back later routes before adding exact copies to training. A row number identifies one occurrence. The parcel ID connects copies to their original.",
  "Check each parcel ID in order. Keep its first appearance and flag every later one. This works because an ID means one delivery here. Two different deliveries can have identical weights and distances. Removing copies changes how much influence a journey has during training.",
  "Linear regression learns a starting value and one multiplier per input. It adds their contributions to predict minutes. Training chooses numbers that minimise the sum of squared mistakes. An extra copy counts as another vote, even though it adds no new information.",
  "Compare predictions with known times on the same later routes each run. A training copy changes weighting. A delivery shared across training and evaluation leaks information and can make results misleading. Cleaning just the training table cannot fix a compromised split. The final 10% stays outside this experiment.",
];
export const math = [
  "For 2,000 deliveries, 70% × 2,000 = 1,400 training rows. The next 400 validate the model and the last 200 stay outside this experiment. Copying every tenth training row adds 140 occurrences.",
  "If IDs are A, B, A then A has 2 of 3 votes. Keeping the first of each gives A just 1 of 2. A 3-minute mistake contributes 3² + 3² = 18 to the training loss before repair and 9 after, at the same prediction.",
  "With distance alone, a starting value of 5 minutes and 2 minutes per km predict 5 + 2 × 8 = 21 minutes for 8 km. If the actual time is 24, squared error is (24 − 21)² = 9. Our fitted model uses four inputs.",
  "Worked example in minutes. Actual [10, 20], predicted [12, 16]. MAE averages absolute errors (2 + 4) / 2 = 3 min. RMSE gives large errors extra weight, √((4 + 16) / 2) ≈ 3.162 min. Lower is better for both. R² compares squared errors with guessing the actual mean, 15. We get 1 − 20 / (25 + 25) = 0.6. Higher is better. Negative means worse than that mean.",
];
export const tech = [
  "Python builds repeatable records ahead of time. JavaScript uses Map to look up IDs and copies rows into memory. Arrays work well at this size. DuckDB could query larger tables with SQL.",
  "Live JavaScript uses Set.has to spot IDs seen earlier. The Python benchmark uses Pandas duplicated for a readable row-by-row flag. Both require reliable IDs and miss near matches. Polars offers an alternative for larger tables.",
  "Scikit-learn LinearRegression.fit gives a fast, deterministic baseline. It can miss interactions such as congestion amplifying distance. A decision tree could capture more complex patterns.",
  "Scikit-learn predict and its metric functions use standard regression definitions. NumPy could implement the formulas directly. Averages can hide bad results on particular routes.",
];
const notes = [
  "def defines a reusable function. rows and validation are lists of delivery dictionaries. enabled is a true or false switch.",
  "Import Pandas under the short name pd to work with tables.",
  "Bring in the class that builds a straight-line prediction model.",
  "Import three functions to measure prediction error and fit.",
  "DataFrame turns the input list into a new table called train, with one column per key.",
  "duplicated returns a Boolean series, one true or false per row. subset checks just id. keep marks later occurrences, leaving the first unmarked.",
  "~ reverses those flags. loc selects rows where the reversed flag is true. If disabled we keep everything. copy creates a separate table either way.",
  "features is a list of four column names. Exclude the answer, ID, route and date.",
  "Create a fresh model object with default settings, including a starting offset.",
  "fit learns from a table of inputs and a series of target minutes. It updates and returns the model, leaving the table alone.",
  "Make a separate table for the unseen validation routes.",
  "Select the known minutes as a numeric series for scoring only.",
  "predict uses the same column order and returns an array of estimated minutes without learning again.",
  "Compare known and estimated arrays. Store the average absolute miss as a number.",
  "Store the square root of the average squared miss, in minutes.",
  "Store the unitless R² score relative to predicting the validation mean.",
  "Subtract observed times from predictions, round to three decimals and convert to a list for the chart. Positive means too slow.",
  "Return a dictionary containing the integer row count from len and three numeric scores plus chart data.",
];
export const intakeNotes = [
  "Load Python calendar tools for observation dates.",
  "Load the standard library for repeatable pseudo-random draws.",
  "Define a generator. size counts deliveries. seed defaults to the integer 42.",
  "Create a private random number generator. The same seed repeats its sequence.",
  "Loop through integers from zero to size minus one.",
  "Draw a floating-point distance between 2 and 50 km. Round to one decimal.",
  "Draw and round the weight in kilograms.",
  "Pick a whole departure hour. The upper limit of 21 is excluded.",
  "Draw a congestion percentage up to 100. Rush hours start at 60 instead of 5.",
  "Pick a whole number of stops from 1 through 12.",
  "Pick one string. Clear appears twice, giving it half the probability.",
  "Choose a vehicle type with equal probability.",
  "Add a six-minute start, traffic-adjusted distance, handling time and three minutes per stop.",
  "True comparisons count as one and false as zero. Add seven minutes for rain and three for trucks.",
  "Add random variation with mean zero and standard deviation four minutes.",
  "yield gives the caller one new dictionary at a time. Insert the sequence number into the ID string.",
  "Store the other inputs under named keys.",
  "Clamp duration to at least five minutes. Integer division groups four records per route. Pad to three digits.",
  "Start on 1 January 2025. Advance a day every twenty rows and store the date as text.",
  "Define a function returning three separate groups for a requested size.",
  "Check that size is a positive multiple of 200 so both boundaries fall between full days and routes.",
  "Collect the generated dictionaries in an ordered list.",
  "Slice at 70% and 90%. Slices are new lists sharing unchanged source records.",
  "Build the browser fixture for one size.",
  "Unpack the three lists. The underscore names the unused final group.",
  "Step through training in tens starting at zero. Copy each selected dictionary.",
  "Concatenate into a new list without extending the source.",
  "Return a dictionary with the source size, training records and number of validation rows.",
  "Store copied IDs so JavaScript can reconstruct the same occurrences.",
  "Call the benchmark twice on identical inputs, first bypassed and then enabled.",
];
export function Python({ intake }: { intake: boolean }) {
  return (
    <>
      {intake && (
        <>
          <h3>Recorded Python · intake</h3>
          {data.intake
            .trim()
            .split("\n")
            .map((line, i) => (
              <section key={i}>
                <code>
                  {i + 1} {line}
                </code>
                <p>{intakeNotes[i]}</p>
              </section>
            ))}
        </>
      )}
      <p>Recorded Python · exact benchmark source. Read from top to bottom.</p>
      {data.code
        .trim()
        .split("\n")
        .map((line, i) => (
          <section key={i}>
            <code>
              {i + 1} {line}
            </code>
            <p>{notes[i]}</p>
          </section>
        ))}
    </>
  );
}
export const questions = [
  [
    "Which rows can receive copies here?",
    "Training only",
    "Every split",
    "Keep validation independent.",
  ],
  [
    "Which key identifies the same delivery?",
    "Parcel ID",
    "Weight alone",
    "Two parcels can weigh the same.",
  ],
  [
    "What does a second copy change?",
    "Its weight in fitting",
    "The number of features",
    "Each row adds one squared error.",
  ],
  [
    "Does training deduplication alone rule out leakage?",
    "No, check boundaries too",
    "Yes, always",
    "Look for related deliveries across splits.",
  ],
];
