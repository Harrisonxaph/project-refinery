import { useState } from "react";
import "./principles.css";

export const guides: Record<number, string[]> = {
  0: [
    "What counts as one example?",
    "Each row is one past delivery. The model learns from the details we knew at departure and the time we later measured.",
    "Inspect a row. Which details would you know before the parcel arrives?",
    "A record is a row. A column holds the same detail for every row. An ID is a name tag that helps us follow the same example.",
  ],
  1: [
    "Why can a repeated example change a prediction?",
    "When the same delivery appears twice, its mistake counts twice during learning. A copy adds influence without adding new evidence.",
    "Inspect the original and its copy. Switch on Remove duplicates and follow the row count.",
    "Deduplication means keeping one copy of each real event. Two different parcels can have the same weight and distance, so check the ID.",
  ],
  2: [
    "What does training change?",
    "A model is a rule for turning clues into a prediction. Training adjusts that rule using examples with known answers.",
    "Follow one delivery. Does it still influence the rule after you remove its copy?",
    "Linear regression starts with a number and adds an amount for each clue. The amounts are called weights or coefficients. Fitting is another word for training.",
  ],
  3: [
    "Will the rule work on new examples?",
    "A model can remember old patterns and still make poor predictions on new deliveries. We check it on later routes it never trained on.",
    "Read the average miss in minutes. Compare both versions on the same deliveries.",
    "Validation is practice on unseen examples. The final test is another group saved for one later check after all choices are fixed.",
  ],
  4: [
    "Why does a file need a set of rules?",
    "The computer needs to know what each column means. Treating an ID like a quantity can make two different examples look identical.",
    "Compare the source and parsed columns. Try Mixed types to see where reading stops.",
    "A schema is the list of expected fields and types. Parsing turns text into usable values. CSV uses rows of separated values. JSON uses named fields. UTF-8 tells the computer how to read letters from bytes.",
  ],
  5: [
    "Should we remove a bad example or keep part of it?",
    "Throwing away a row loses all its clues. Filling a gap keeps the row but adds a guess. We can measure the effect of each choice.",
    "Compare Drop and Median. Look at how many rows remain and how far predictions miss.",
    "Flag marks a problem. Drop removes a row. The median is the middle of a sorted list. Imputation means filling a gap with an estimate learned from training examples alone.",
  ],
  6: [
    "How do we turn details into useful numbers?",
    "The model needs numeric inputs. We can change how numbers are expressed and give each category its own yes-or-no column.",
    "Try vehicle indicators. Then try a vehicle the model has never seen.",
    "Scaling changes the size of numbers. Standard scaling measures distance from the average in typical spreads. Min–max places the training extremes at 0 and 1. Encoding turns names into numbers. A vector is an ordered list of numbers.",
  ],
  7: [
    "Can combining tables change what AI learns?",
    "A delivery can appear twice when two lookup entries match. If both copies reach training, that delivery gets more influence.",
    "Choose Join and Duplicate key. Which deliveries appear more than once?",
    "SQL is a language for asking questions about tables. Filter keeps matching rows. Group summarises similar rows. Join combines tables using a shared key. NULL means a value is missing. DuckDB runs the query.",
  ],
  8: [
    "Which clues can we give the model?",
    "A feature is a clue available when we predict. Combining two clues can reveal a pattern that is hard to learn from either clue alone.",
    "Switch Distance × traffic off and on. Find the change in average error.",
    "An interaction lets the effect of one clue depend on another. A cycle describes something that repeats, such as time of day. The clock is a way to represent a pattern. No trigonometry is needed to use it.",
  ],
  9: [
    "Who gets the biggest errors?",
    "A small average mistake can hide much larger mistakes for a group that rarely appears. Check how many examples each group contributes.",
    "Compare Reference and Sampling bias. Look at rainy deliveries before reading the overall score.",
    "Bias here means some examples are underrepresented. A shift means the mix of cases changes. Leakage happens when the model gets information that should have been kept separate.",
  ],
  10: [
    "Does a more complicated model learn better?",
    "A model can memorise details that only matter in training. This is called overfitting. Good predictions on new deliveries matter more than a perfect memory.",
    "Compare Tree 7 and Tree 10. Check both the training and validation columns.",
    "The mean always guesses the training average. Linear adds up weighted clues. A decision tree asks yes-or-no questions. Depth is the most questions it can ask along one path.",
  ],
  11: [
    "How do we know a change helped?",
    "A lucky set of examples can make a weak idea look good. Change one thing, compare the same deliveries, then repeat with fresh examples.",
    "Start with one comparison. Repeat it ten times and count how often the new input helps.",
    "A baseline is the starting version. A paired experiment gives both versions the same examples. A seed is a number that lets us recreate the same fictional data.",
  ],
  15: [
    "What can we honestly claim about a model?",
    "We need examples that played no part in choosing the model. They show how it handles new cases.",
    "Compare the two average misses. Did the model change, or did the deliveries change?",
    "Validation helps choose a model. The final test checks the chosen model once. Freezing means keeping the rules and learned numbers fixed.",
  ],
  14: [
    "Can I decide which examples belong in training?",
    "Your Python decides what a model gets to learn. Losing a valid zero can hide an important pattern.",
    "Choose a task, predict the output count and write prepare(rows).",
    "A batch is a list of records. Diagnosis means finding what went wrong. Transfer means applying a skill to a different problem.",
  ],
  13: [
    "Can we repeat a result and spot when something changes?",
    "A model uses the clues we give it. Even a working model can make worse guesses if the clues change.",
    "Add 20 km to all distances. Watch the prediction for PX-1142, then roll back.",
    "A run is one experiment. Validation checks individual values here. Drift means a pattern has changed. Rolling back restores a known version.",
  ],
  12: [
    "Will the model get the same examples back?",
    "Saving a file can change how a value is read. If a delivery loses its identity, the model could learn from the wrong answer.",
    "Check both files, then read CSV IDs as numbers. What happened to the first ID?",
    "A type tells the reader whether a value is text or a number. CSV saves plain text. Parquet stores typed columns. A round trip means saving a table and reading it back. A missing value is also called a null.",
  ],
};
export function Guide({ id }: { id: number }) {
  const [question, idea, action, words] = guides[id];
  return (
    <section className="principle" key={id}>
      <small>AI principle</small>
      <h2>{question}</h2>
      <p>{idea}</p>
      <p>
        <b>Try it</b>　{action}
      </p>
      <details>
        <summary>Words you’ll see</summary>
        <p>{words}</p>
        <p>
          <b>Training</b> uses past examples with answers. <b>Validation</b>{" "}
          checks predictions against answers the model did not learn from.
        </p>
        <p>
          <b>MAE</b> is the average size of a mistake. Lower is better.{" "}
          <b>RMSE</b> gives big mistakes more weight. <b>R²</b> compares squared
          mistakes with guessing the average. Higher is better.
        </p>
        <p>
          The Python view shows how the computer did the work. Mathematics is
          optional. You can start by observing what changes.
        </p>
      </details>
    </section>
  );
}

export function FirstModel() {
  const [duplicate, copy] = useState(false),
    [checked, check] = useState(false);
  const examples = duplicate ? [20, 40, 20] : [20, 40];
  const total = examples.reduce((a, b) => a + b, 0),
    prediction = total / examples.length;
  return (
    <details className="first-model">
      <summary>Start here · Train your first model</summary>
      <div className="first-body">
        <p>
          Artificial intelligence (AI) includes systems that learn a prediction
          rule from examples. This is <b>machine learning</b>. When each example
          includes the right answer, we call it <b>supervised learning</b>.
        </p>
        <h2>1 · Learn from two deliveries</h2>
        <p>
          Imagine two completed jobs. The first took 20 minutes and the second
          took 40. Our simplest model learns one number, the average. It will
          guess that number for every new job.
        </p>
        <div className="example-strip">
          {examples.map((m, i) => (
            <div key={i}>
              <small>{["Job A", "Job B", "A again"][i]}</small>
              <strong>{m} min</strong>
            </div>
          ))}
          <div>
            <small>Prediction</small>
            <strong>{Number(prediction.toFixed(2))} min</strong>
          </div>
        </div>
        <p>
          We added the times to get {total} and divided by {examples.length}{" "}
          entries. The model only needs to remember that average to make a
          guess.
        </p>
        <h2>2 · Check a new delivery</h2>
        <p>
          Job C was kept out of training. The model has already guessed its
          time. Now we can check the real answer.
        </p>
        {!checked && <button onClick={() => check(true)}>Reveal Job C</button>}
        {checked && (
          <>
            <p role="status">
              Job C took 32 minutes. The guess missed by{" "}
              {Number(Math.abs(32 - prediction).toFixed(2))} minutes. That gap
              is the size of the prediction error.
            </p>
            <h2>3 · Change what the model sees</h2>
            <p>
              What happens if Job A is accidentally recorded twice? Predict
              whether the guess will rise or fall, then try it.
            </p>
            <button onClick={() => copy(!duplicate)}>
              {duplicate ? "Remove the copy" : "Add a copy of Job A"}
            </button>
            {duplicate && (
              <p>
                The guess fell to 26.67 minutes. The shorter job now has two
                votes. One new example is too little evidence to decide which
                model is better.
              </p>
            )}
          </>
        )}
        <p>
          <b>Back in the Factory</b> the model also uses clues such as the
          number of stops. We call those clues features. The answer it tries to
          predict is the target. Predicting a number is called regression.
        </p>
        <details>
          <summary>See the same idea in beginner Python</summary>
          <code>times = [{examples.join(", ")}]</code>
          <p>
            Square brackets make a list. We give it the name times so we can use
            it again.
          </p>
          <code>guess = sum(times) / len(times)</code>
          <p>
            sum adds the times. len counts them. The slash divides the total by
            the count. The equals sign saves the answer in guess.
          </p>
          {checked && (
            <>
              <code>miss = abs(guess - 32)</code>
              <p>
                Subtract the real answer. abs removes the minus sign so an early
                or late guess counts equally.
              </p>
            </>
          )}
        </details>
        <small>Illustrative examples · live JavaScript · no score</small>
      </div>
    </details>
  );
}
