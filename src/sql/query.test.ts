import { expect, it } from "vitest";
import { trials, agrees, audit } from "./query";
it("checks order, shape, nulls and tolerance", () => {
  const source = [
    { a: 1, b: null },
    { a: 2, b: "South" },
  ];
  expect(agrees(source, source)).toBe(true);
  expect(agrees([...source].reverse(), source)).toBe(false);
  expect(agrees([{ a: 1, b: 0 }, source[1]], source)).toBe(false);
  expect(agrees([{ a: 1 + 1e-11, b: null }, source[1]], source)).toBe(true);
  expect(agrees([{ a: 1 + 1e-8, b: null }, source[1]], source)).toBe(false);
});
it("detects changes to delivery membership and multiplicity", () => {
  expect(trials).toHaveLength(30);
  for (const t of trials.filter((r) => r.task === "Join")) {
    const a = audit(t, t.expected);
    expect(a.lost).toBe(
      Number(
        t.join === "inner" && t.fault === "Null keys" && t.minimum <= 32.7,
      ),
    );
    expect(a.blocked).toBe(Number(t.fault === "Other partition"));
    expect(a.repeated.length).toBe(
      t.fault === "Duplicate key"
        ? t.minimum === 0
          ? 4
          : t.minimum === 20
            ? 2
            : 0
        : 0,
    );
    expect(t.expected.some((r) => "zone" in r && r.zone === "Blocked")).toBe(
      false,
    );
  }
});
