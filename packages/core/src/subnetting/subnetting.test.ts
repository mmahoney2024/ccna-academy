import { describe, expect, it } from "vitest";
import { createRng } from "../rng/index.js";
import {
  broadcastAddress,
  firstUsable,
  intToIp,
  ipToInt,
  isInSubnet,
  lastUsable,
  maskToPrefix,
  networkAddress,
  prefixToMask,
  usableHosts,
} from "./ipv4.js";
import { SUBNET_GENERATORS, SUBNET_GENERATOR_KINDS } from "./generators.js";

describe("ipv4 math", () => {
  it("round-trips ip <-> int", () => {
    expect(ipToInt("192.168.1.10")).toBe(3232235786);
    expect(intToIp(3232235786)).toBe("192.168.1.10");
    expect(intToIp(ipToInt("255.255.255.255"))).toBe("255.255.255.255");
    expect(intToIp(ipToInt("0.0.0.0"))).toBe("0.0.0.0");
  });

  it("converts prefix <-> mask", () => {
    expect(intToIp(prefixToMask(24))).toBe("255.255.255.0");
    expect(intToIp(prefixToMask(26))).toBe("255.255.255.192");
    expect(intToIp(prefixToMask(30))).toBe("255.255.255.252");
    expect(intToIp(prefixToMask(8))).toBe("255.0.0.0");
    expect(maskToPrefix(ipToInt("255.255.255.192"))).toBe(26);
    expect(maskToPrefix(ipToInt("255.255.0.0"))).toBe(16);
  });

  it("rejects a non-contiguous mask", () => {
    expect(() => maskToPrefix(ipToInt("255.0.255.0"))).toThrow();
  });

  it("computes network, broadcast, range for a /24", () => {
    const ip = ipToInt("192.168.1.200");
    expect(intToIp(networkAddress(ip, 24))).toBe("192.168.1.0");
    expect(intToIp(broadcastAddress(ip, 24))).toBe("192.168.1.255");
    expect(intToIp(firstUsable(ip, 24))).toBe("192.168.1.1");
    expect(intToIp(lastUsable(ip, 24))).toBe("192.168.1.254");
    expect(usableHosts(24)).toBe(254);
  });

  it("handles a /26 correctly", () => {
    const ip = ipToInt("10.1.1.200");
    expect(intToIp(networkAddress(ip, 26))).toBe("10.1.1.192");
    expect(intToIp(broadcastAddress(ip, 26))).toBe("10.1.1.255");
    expect(usableHosts(26)).toBe(62);
  });

  it("usable hosts for small blocks", () => {
    expect(usableHosts(30)).toBe(2);
    expect(usableHosts(29)).toBe(6);
    expect(usableHosts(16)).toBe(65534);
  });

  it("tests subnet membership", () => {
    const net = ipToInt("172.16.32.0");
    expect(isInSubnet(ipToInt("172.16.32.55"), net, 20)).toBe(true);
    expect(isInSubnet(ipToInt("172.16.48.1"), net, 20)).toBe(false);
  });
});

describe("subnet problem generators", () => {
  it("are deterministic for a seed", () => {
    for (const kind of SUBNET_GENERATOR_KINDS) {
      const a = SUBNET_GENERATORS[kind](createRng(`k-${kind}`));
      const b = SUBNET_GENERATORS[kind](createRng(`k-${kind}`));
      expect(a).toEqual(b);
    }
  });

  it("usable-hosts answer matches the prompt's prefix", () => {
    for (let s = 0; s < 25; s++) {
      const p = SUBNET_GENERATORS["usable-hosts"](createRng(s));
      const prefix = Number(p.prompt.match(/\/(\d+)\?/)![1]);
      expect(p.answer).toBe(String(usableHosts(prefix)));
      expect(p.distractors).not.toContain(p.answer);
    }
  });

  it("network-address answer is the true network of the shown host", () => {
    for (let s = 0; s < 25; s++) {
      const p = SUBNET_GENERATORS["network-address"](createRng(s));
      const m = p.prompt.match(/host (\d+\.\d+\.\d+\.\d+)\/(\d+)/)!;
      const ip = ipToInt(m[1]);
      const prefix = Number(m[2]);
      expect(p.answer).toBe(intToIp(networkAddress(ip, prefix)));
    }
  });
});
