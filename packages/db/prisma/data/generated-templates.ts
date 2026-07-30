// Generated-question TEMPLATES (Milestone 6).
//
// Each row is a Question of kind GENERATED: it names a generator in
// @ccna/core/question-engine but carries no fixed prompt/answers. At delivery
// the exam service renders it with a fresh per-attempt seed, so every delivery
// is a distinct, reproducible instance. `label` is a human description shown
// only in admin/debug contexts — the real prompt comes from the generator.

export interface GeneratedTemplate {
  slug: string;
  topicCode: string;
  generatorKey: string;
  label: string;
}

export const GENERATED_TEMPLATES: GeneratedTemplate[] = [
  { slug: "gen-subnet-usable-hosts", topicCode: "1.6", generatorKey: "subnet:usable-hosts", label: "Subnetting: usable hosts" },
  { slug: "gen-subnet-network", topicCode: "1.6", generatorKey: "subnet:network-address", label: "Subnetting: network address" },
  { slug: "gen-subnet-broadcast", topicCode: "1.6", generatorKey: "subnet:broadcast-address", label: "Subnetting: broadcast address" },
  { slug: "gen-subnet-mask", topicCode: "1.6", generatorKey: "subnet:subnet-mask", label: "Subnetting: prefix to mask" },
  { slug: "gen-subnet-prefix", topicCode: "1.6", generatorKey: "subnet:prefix-length", label: "Subnetting: mask to prefix" },
  { slug: "gen-subnet-first-usable", topicCode: "1.6", generatorKey: "subnet:first-usable", label: "Subnetting: first usable host" },
  { slug: "gen-routing-ad", topicCode: "3.1", generatorKey: "routing:admin-distance", label: "Routing: administrative distance" },
  { slug: "gen-ipv6-type", topicCode: "1.9", generatorKey: "ipv6:type", label: "IPv6: address type" },
];
