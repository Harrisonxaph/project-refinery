import reference from "./reference.json";
import data from "../data.json";
export const records = data.sets.find(
  (s) => s.train.length === reference.training,
)!.train;
export const groups = ["cycle", "interaction"] as const;
export type Group = (typeof groups)[number];
export type Plan = {
  cycle: boolean;
  interaction: boolean;
  focus: Group;
  index: number;
};
export const baseline: Plan = {
  cycle: false,
  interaction: false,
  focus: "interaction",
  index: 0,
};
export function derive({
  hour,
  km,
  traffic,
}: {
  hour: number;
  km: number;
  traffic: number;
}) {
  const angle = hour * ((2 * Math.PI) / 24);
  return {
    hour_sin: Math.sin(angle),
    hour_cos: Math.cos(angle),
    traffic_km: km * (traffic / 100),
  };
}
export function select(p: Plan, name: string): Plan {
  if (name !== "cycle" && name !== "interaction")
    throw Error(
      "Blocked · actual speed uses delivery minutes. That answer is unavailable at departure. The model is unchanged.",
    );
  return { ...p, [name]: !p[name], focus: name };
}
export function pair(p: Plan) {
  const fixed = p.focus === "cycle" ? "interaction" : "cycle";
  function trial(on: boolean) {
    return reference.trials.find(
      (t) =>
        t.groups.includes(fixed) === p[fixed] &&
        t.groups.includes(p.focus) === on,
    )!;
  }
  return { fixed, off: trial(false), on: trial(true) } as const;
}
export function report(p: Plan) {
  const { id, km, kg, traffic, stops, hour } = records[p.index];
  return {
    plan: p,
    seed: reference.seed,
    training: reference.training,
    validation: reference.validation,
    record: { id, km, kg, traffic, stops, hour },
    candidateValues: derive({ km, traffic, hour }),
    ...pair(p),
  };
}
export function loadTrials(): Plan[] {
  try {
    const list = JSON.parse(localStorage.getItem("features1") || "[]");
    if (
      Array.isArray(list) &&
      list.every(
        (p) =>
          p &&
          typeof p.cycle === "boolean" &&
          typeof p.interaction === "boolean" &&
          groups.includes(p.focus) &&
          Number.isInteger(p.index) &&
          records[p.index],
      )
    )
      return list;
  } catch {}
  return [];
}
