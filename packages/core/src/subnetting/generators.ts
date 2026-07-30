import type { Rng } from "../rng/index.js";
import {
  broadcastAddress,
  firstUsable,
  intToIp,
  ipToInt,
  networkAddress,
  prefixToMask,
  totalAddresses,
  usableHosts,
} from "./ipv4.js";

export type SubnetGeneratorKind =
  | "usable-hosts"
  | "network-address"
  | "broadcast-address"
  | "subnet-mask"
  | "prefix-length"
  | "first-usable";

export interface SubnetProblem {
  kind: SubnetGeneratorKind;
  prompt: string;
  answer: string;
  distractors: string[];
  explanation: string;
}

const FIRST_OCTETS = [10, 172, 192, 100, 45, 203, 150, 88] as const;

/** A random, sensible-looking IPv4 host address as an integer. */
function randomIp(rng: Rng): number {
  const a = rng.pick(FIRST_OCTETS);
  const b = rng.int(0, 255);
  const c = rng.int(0, 255);
  const d = rng.int(1, 254);
  return ipToInt(`${a}.${b}.${c}.${d}`);
}

function uniqueStrings(answer: string, candidates: string[], count = 3): string[] {
  const out: string[] = [];
  for (const c of candidates) {
    if (c !== answer && !out.includes(c) && out.length < count) out.push(c);
  }
  return out;
}

function genUsableHosts(rng: Rng): SubnetProblem {
  const prefix = rng.int(16, 30);
  const ip = randomIp(rng);
  const net = networkAddress(ip, prefix);
  const hosts = usableHosts(prefix);
  const total = totalAddresses(prefix);
  return {
    kind: "usable-hosts",
    prompt: `How many usable host addresses are in the subnet ${intToIp(net)}/${prefix}?`,
    answer: String(hosts),
    distractors: uniqueStrings(String(hosts), [
      String(total),
      String(hosts + 2),
      String(usableHosts(prefix - 1)),
      String(usableHosts(prefix + 1)),
      String(total - 1),
    ]),
    explanation: `A /${prefix} leaves ${32 - prefix} host bits: 2^${32 - prefix} = ${total} addresses, minus the network and broadcast addresses = ${hosts} usable hosts.`,
  };
}

function genNetworkAddress(rng: Rng): SubnetProblem {
  const prefix = rng.int(17, 29);
  const ip = randomIp(rng);
  const net = networkAddress(ip, prefix);
  const bcast = broadcastAddress(ip, prefix);
  const block = totalAddresses(prefix);
  return {
    kind: "network-address",
    prompt: `Which network address does the host ${intToIp(ip)}/${prefix} belong to?`,
    answer: intToIp(net),
    distractors: uniqueStrings(intToIp(net), [
      intToIp(ip),
      intToIp(bcast),
      intToIp((net + block) >>> 0),
      intToIp((net - block) >>> 0),
    ]),
    explanation: `Applying the /${prefix} mask (${intToIp(prefixToMask(prefix))}) to ${intToIp(ip)} clears the host bits, giving the network address ${intToIp(net)}.`,
  };
}

function genBroadcastAddress(rng: Rng): SubnetProblem {
  const prefix = rng.int(17, 29);
  const ip = randomIp(rng);
  const net = networkAddress(ip, prefix);
  const bcast = broadcastAddress(ip, prefix);
  return {
    kind: "broadcast-address",
    prompt: `What is the broadcast address of the subnet containing ${intToIp(ip)}/${prefix}?`,
    answer: intToIp(bcast),
    distractors: uniqueStrings(intToIp(bcast), [
      intToIp(net),
      intToIp(ip),
      intToIp((bcast - 1) >>> 0),
      intToIp((bcast + 1) >>> 0),
    ]),
    explanation: `The broadcast address sets all host bits: network ${intToIp(net)} with the /${prefix} host bits set gives ${intToIp(bcast)}.`,
  };
}

function genSubnetMask(rng: Rng): SubnetProblem {
  const prefix = rng.int(8, 30);
  const mask = prefixToMask(prefix);
  return {
    kind: "subnet-mask",
    prompt: `What is the dotted-decimal subnet mask for a /${prefix} prefix?`,
    answer: intToIp(mask),
    distractors: uniqueStrings(intToIp(mask), [
      intToIp(prefixToMask(prefix + 1)),
      intToIp(prefixToMask(prefix - 1)),
      intToIp(prefixToMask(Math.min(32, prefix + 2))),
      intToIp(prefixToMask(Math.max(0, prefix - 2))),
    ]),
    explanation: `/${prefix} means ${prefix} leading 1-bits, which in dotted decimal is ${intToIp(mask)}.`,
  };
}

function genPrefixLength(rng: Rng): SubnetProblem {
  const prefix = rng.int(8, 30);
  const mask = prefixToMask(prefix);
  return {
    kind: "prefix-length",
    prompt: `Which CIDR prefix length matches the subnet mask ${intToIp(mask)}?`,
    answer: `/${prefix}`,
    distractors: uniqueStrings(`/${prefix}`, [
      `/${prefix + 1}`,
      `/${prefix - 1}`,
      `/${Math.min(32, prefix + 2)}`,
      `/${Math.max(0, prefix - 2)}`,
    ]),
    explanation: `${intToIp(mask)} has ${prefix} contiguous 1-bits, so it is a /${prefix}.`,
  };
}

function genFirstUsable(rng: Rng): SubnetProblem {
  const prefix = rng.int(17, 29);
  const ip = randomIp(rng);
  const net = networkAddress(ip, prefix);
  const first = firstUsable(ip, prefix);
  const bcast = broadcastAddress(ip, prefix);
  return {
    kind: "first-usable",
    prompt: `What is the first usable host address in the subnet ${intToIp(net)}/${prefix}?`,
    answer: intToIp(first),
    distractors: uniqueStrings(intToIp(first), [
      intToIp(net),
      intToIp(bcast),
      intToIp((bcast - 1) >>> 0),
      intToIp((first + 1) >>> 0),
    ]),
    explanation: `The network address ${intToIp(net)} is unusable; the first usable host is the next address, ${intToIp(first)}.`,
  };
}

export const SUBNET_GENERATORS: Record<
  SubnetGeneratorKind,
  (rng: Rng) => SubnetProblem
> = {
  "usable-hosts": genUsableHosts,
  "network-address": genNetworkAddress,
  "broadcast-address": genBroadcastAddress,
  "subnet-mask": genSubnetMask,
  "prefix-length": genPrefixLength,
  "first-usable": genFirstUsable,
};

export const SUBNET_GENERATOR_KINDS = Object.keys(
  SUBNET_GENERATORS
) as SubnetGeneratorKind[];
