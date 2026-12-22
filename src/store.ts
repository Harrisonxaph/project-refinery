export const levels = [
  "Unfamiliar",
  "Recognition",
  "Understanding",
  "Prediction",
  "Application",
  "Diagnosis",
  "Independent implementation",
  "Transfer to an unfamiliar problem",
];
export type Evidence = {
  station: number;
  fault?: string;
  mode: string;
  answer: string;
  correct: boolean;
  prediction: string;
  date: string;
};
export function readEvidence(raw: string): Evidence[] {
  const a = JSON.parse(raw);
  if (
    !Array.isArray(a) ||
    !a.every(
      (v) =>
        v &&
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].includes(
          v.station,
        ) &&
        (v.station < 14 ||
          v.station === 17 ||
          (["1", "2"].includes(v.fault) &&
            v.mode === (v.station === 14 ? "Guided" : "Independent") &&
            typeof v.answer === "string" &&
            v.answer.trim().length > 0 &&
            v.answer.length <= 4000 &&
            /^[0-5]$/.test(v.prediction))) &&
        ["Guided", "Independent"].includes(v.mode) &&
        typeof v.correct === "boolean" &&
        ["answer", "prediction", "date"].every((k) => typeof v[k] === "string"),
    )
  )
    throw Error("Invalid learning records");
  return a;
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function download(name: string, value: unknown) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
