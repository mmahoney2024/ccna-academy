import { describe, expect, it } from "vitest";
import { createRng, hashSeed } from "./index.js";

describe("seeded rng", () => {
  it("is deterministic for a given seed", () => {
    const a = createRng("seed-1");
    const b = createRng("seed-1");
    const seqA = Array.from({ length: 10 }, () => a.next());
    const seqB = Array.from({ length: 10 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it("differs across seeds", () => {
    const a = Array.from({ length: 10 }, (() => { const r = createRng(1); return () => r.next(); })());
    const b = Array.from({ length: 10 }, (() => { const r = createRng(2); return () => r.next(); })());
    expect(a).not.toEqual(b);
  });

  it("produces integers within range", () => {
    const r = createRng("x");
    for (let i = 0; i < 200; i++) {
      const n = r.int(3, 7);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(7);
    }
  });

  it("shuffles deterministically and preserves elements", () => {
    const base = [1, 2, 3, 4, 5, 6];
    const s1 = createRng("s").shuffle(base);
    const s2 = createRng("s").shuffle(base);
    expect(s1).toEqual(s2);
    expect([...s1].sort()).toEqual(base);
  });

  it("hashSeed normalises to uint32", () => {
    expect(hashSeed(5)).toBe(5);
    expect(hashSeed("abc")).toBe(hashSeed("abc"));
    expect(hashSeed("abc")).not.toBe(hashSeed("abd"));
  });
});
