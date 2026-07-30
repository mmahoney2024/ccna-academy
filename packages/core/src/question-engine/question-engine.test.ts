import { describe, expect, it } from "vitest";
import {
  GENERATOR_KEYS,
  hasGenerator,
  renderGenerated,
} from "./index.js";

describe("question engine", () => {
  it("registers subnetting, routing, and ipv6 generators", () => {
    expect(GENERATOR_KEYS).toContain("subnet:usable-hosts");
    expect(GENERATOR_KEYS).toContain("subnet:network-address");
    expect(GENERATOR_KEYS).toContain("routing:admin-distance");
    expect(GENERATOR_KEYS).toContain("ipv6:type");
    expect(hasGenerator("nope")).toBe(false);
  });

  it("throws on an unknown generator", () => {
    expect(() => renderGenerated("does-not-exist", 1)).toThrow();
  });

  it("renders deterministically for the same seed", () => {
    for (const key of GENERATOR_KEYS) {
      const a = renderGenerated(key, `seed-${key}`);
      const b = renderGenerated(key, `seed-${key}`);
      expect(a).toEqual(b);
    }
  });

  it("produces structurally valid MCQs", () => {
    for (const key of GENERATOR_KEYS) {
      const q = renderGenerated(key, 42);
      expect(q.format).toBe("MCQ_SINGLE");
      expect(q.prompt.length).toBeGreaterThan(0);
      expect(q.explanation.length).toBeGreaterThan(0);
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.options.length).toBeLessThanOrEqual(4);

      // Unique ids and texts.
      const ids = q.options.map((o) => o.id);
      const texts = q.options.map((o) => o.text);
      expect(new Set(ids).size).toBe(ids.length);
      expect(new Set(texts).size).toBe(texts.length);

      // Exactly one correct answer, and it references a real option.
      expect(q.correctOptionIds).toHaveLength(1);
      expect(ids).toContain(q.correctOptionIds[0]);
    }
  });

  it("varies output across seeds", () => {
    const prompts = new Set(
      Array.from({ length: 8 }, (_, i) =>
        renderGenerated("subnet:network-address", i).prompt
      )
    );
    expect(prompts.size).toBeGreaterThan(1);
  });
});
