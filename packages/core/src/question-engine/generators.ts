import { createRng, type Rng } from "../rng/index.js";
import {
  SUBNET_GENERATORS,
  SUBNET_GENERATOR_KINDS,
} from "../subnetting/generators.js";
import { buildMcq } from "./mcq.js";
import type { GeneratedQuestion } from "./types.js";

/** A generator turns a seed into a fully-rendered question. */
export type QuestionGenerator = (seed: string | number) => GeneratedQuestion;

// --- Subnetting generators (wrap the subnetting problem generators) ---------

function subnetGenerator(
  kind: (typeof SUBNET_GENERATOR_KINDS)[number]
): QuestionGenerator {
  return (seed) => {
    const rng = createRng(seed);
    const problem = SUBNET_GENERATORS[kind](rng);
    const { options, correctOptionIds } = buildMcq(
      rng,
      problem.answer,
      problem.distractors
    );
    return {
      format: "MCQ_SINGLE",
      prompt: problem.prompt,
      options,
      correctOptionIds,
      explanation: problem.explanation,
    };
  };
}

// --- Routing: default administrative distance -------------------------------

const ADMIN_DISTANCES: { name: string; ad: number }[] = [
  { name: "a directly connected interface", ad: 0 },
  { name: "a static route", ad: 1 },
  { name: "EIGRP (internal)", ad: 90 },
  { name: "OSPF", ad: 110 },
  { name: "RIP", ad: 120 },
  { name: "EIGRP (external)", ad: 170 },
];

function adminDistanceGenerator(seed: string | number): GeneratedQuestion {
  const rng = createRng(seed);
  const target = rng.pick(ADMIN_DISTANCES);
  const distractors = ADMIN_DISTANCES.filter((d) => d.ad !== target.ad).map((d) =>
    String(d.ad)
  );
  const { options, correctOptionIds } = buildMcq(
    rng,
    String(target.ad),
    distractors
  );
  return {
    format: "MCQ_SINGLE",
    prompt: `What is the default administrative distance of ${target.name} on a Cisco router?`,
    options,
    correctOptionIds,
    explanation: `The default administrative distance of ${target.name} is ${target.ad}.`,
  };
}

// --- IPv6 address types -----------------------------------------------------

const IPV6_TYPES: { prefix: string; type: string }[] = [
  { prefix: "FE80::/10", type: "Link-local unicast" },
  { prefix: "FC00::/7", type: "Unique local unicast" },
  { prefix: "2000::/3", type: "Global unicast" },
  { prefix: "FF00::/8", type: "Multicast" },
  { prefix: "::1/128", type: "Loopback" },
];

function ipv6TypeGenerator(seed: string | number): GeneratedQuestion {
  const rng = createRng(seed);
  const target = rng.pick(IPV6_TYPES);
  const distractors = IPV6_TYPES.filter((t) => t.type !== target.type).map(
    (t) => t.type
  );
  const { options, correctOptionIds } = buildMcq(rng, target.type, distractors);
  return {
    format: "MCQ_SINGLE",
    prompt: `An IPv6 address in the ${target.prefix} range is which type of address?`,
    options,
    correctOptionIds,
    explanation: `Addresses in ${target.prefix} are ${target.type} addresses.`,
  };
}

// --- Registry ---------------------------------------------------------------

export const GENERATORS: Record<string, QuestionGenerator> = {
  ...Object.fromEntries(
    SUBNET_GENERATOR_KINDS.map((kind) => [
      `subnet:${kind}`,
      subnetGenerator(kind),
    ])
  ),
  "routing:admin-distance": adminDistanceGenerator,
  "ipv6:type": ipv6TypeGenerator,
};

export const GENERATOR_KEYS = Object.keys(GENERATORS);

export const SUBNET_GENERATOR_QUESTION_KEYS = SUBNET_GENERATOR_KINDS.map(
  (kind) => `subnet:${kind}`
);
