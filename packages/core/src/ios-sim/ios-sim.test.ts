import { describe, expect, it } from "vitest";
import { canonicalizeInterface } from "./interfaces.js";
import { IosSession } from "./session.js";
import { gradeDevice, type DeviceSpec } from "./grader.js";

function device() {
  return new IosSession({
    hostname: "R1",
    interfaces: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
  });
}

describe("interface canonicalization", () => {
  it("resolves shorthands to one canonical name", () => {
    expect(canonicalizeInterface(["g0/1"])).toBe("GigabitEthernet0/1");
    expect(canonicalizeInterface(["gi0/1"])).toBe("GigabitEthernet0/1");
    expect(canonicalizeInterface(["gig", "0/1"])).toBe("GigabitEthernet0/1");
    expect(canonicalizeInterface(["GigabitEthernet0/1"])).toBe("GigabitEthernet0/1");
    expect(canonicalizeInterface(["fa0/0"])).toBe("FastEthernet0/0");
    expect(canonicalizeInterface(["lo0"])).toBe("Loopback0");
    expect(canonicalizeInterface(["vlan10"])).toBe("Vlan10");
    expect(canonicalizeInterface(["nonsense"])).toBeNull();
  });
});

describe("modes and prompts", () => {
  it("transitions through the mode hierarchy", () => {
    const s = device();
    expect(s.prompt()).toBe("R1>");
    s.exec("enable");
    expect(s.prompt()).toBe("R1#");
    s.exec("configure terminal");
    expect(s.prompt()).toBe("R1(config)#");
    s.exec("interface g0/1");
    expect(s.prompt()).toBe("R1(config-if)#");
    s.exec("exit");
    expect(s.prompt()).toBe("R1(config)#");
    s.exec("end");
    expect(s.prompt()).toBe("R1#");
  });

  it("accepts abbreviations equivalently to full commands", () => {
    const full = device();
    ["enable", "configure terminal", "interface GigabitEthernet0/1",
      "ip address 10.0.0.1 255.255.255.0", "no shutdown"].forEach((c) => full.exec(c));

    const abbr = device();
    ["en", "conf t", "int g0/1", "ip addr 10.0.0.1 255.255.255.0", "no shut"].forEach(
      (c) => abbr.exec(c)
    );

    expect(abbr.device.interfaces).toEqual(full.device.interfaces);
    expect(abbr.device.interfaces["GigabitEthernet0/1"]).toMatchObject({
      ip: "10.0.0.1",
      mask: "255.255.255.0",
      shutdown: false,
    });
  });
});

describe("configuration commands", () => {
  it("sets hostname, routes, vlans, switchport", () => {
    const s = device();
    ["enable", "conf t", "hostname CORE", "ip route 0.0.0.0 0.0.0.0 10.0.0.2",
      "vlan 10", "name SALES", "exit", "interface g0/0",
      "switchport mode access", "switchport access vlan 10"].forEach((c) => s.exec(c));

    expect(s.device.hostname).toBe("CORE");
    expect(s.device.routes).toContainEqual({
      network: "0.0.0.0",
      mask: "0.0.0.0",
      nextHop: "10.0.0.2",
    });
    expect(s.device.vlans[10]).toEqual({ id: 10, name: "SALES" });
    expect(s.device.interfaces["GigabitEthernet0/0"]).toMatchObject({
      switchportMode: "access",
      accessVlan: 10,
    });
  });

  it("negates with 'no'", () => {
    const s = device();
    ["enable", "conf t", "interface g0/1", "shutdown"].forEach((c) => s.exec(c));
    expect(s.device.interfaces["GigabitEthernet0/1"].shutdown).toBe(true);
    s.exec("no shutdown");
    expect(s.device.interfaces["GigabitEthernet0/1"].shutdown).toBe(false);
  });
});

describe("error reporting", () => {
  it("marks invalid input with a caret index", () => {
    const s = device();
    s.exec("enable");
    s.exec("conf t");
    const r = s.exec("hostnam"); // valid abbrev of hostname but no arg
    expect(r.output[0]).toContain("Incomplete");

    const bad = s.exec("banana");
    expect(bad.errorCaretIndex).toBe(0);
    expect(bad.output[0]).toContain("Invalid input");

    const badArg = s.exec("ip nonsense 1 2 3");
    expect(badArg.errorCaretIndex).toBe(3); // caret under "nonsense"
  });

  it("reports incomplete commands", () => {
    const s = device();
    s.exec("enable");
    s.exec("conf t");
    s.exec("interface g0/1");
    const r = s.exec("ip address 10.0.0.1"); // missing mask
    expect(r.output[0]).toContain("Incomplete");
  });
});

describe("show renderers", () => {
  it("renders ip interface brief over state", () => {
    const s = device();
    ["enable", "conf t", "interface g0/1", "ip address 10.0.0.1 255.255.255.0",
      "no shutdown", "end"].forEach((c) => s.exec(c));
    const out = s.exec("show ip interface brief").output.join("\n");
    expect(out).toContain("GigabitEthernet0/1");
    expect(out).toContain("10.0.0.1");
    expect(out).toMatch(/GigabitEthernet0\/0\s+unassigned/);
  });

  it("renders running-config", () => {
    const s = device();
    ["enable", "conf t", "hostname R2", "interface g0/1",
      "ip address 192.168.1.1 255.255.255.0", "no shutdown", "end"].forEach((c) =>
      s.exec(c)
    );
    const cfg = s.exec("show running-config").output.join("\n");
    expect(cfg).toContain("hostname R2");
    expect(cfg).toContain("interface GigabitEthernet0/1");
    expect(cfg).toContain("ip address 192.168.1.1 255.255.255.0");
  });
});

describe("grading device state", () => {
  const spec: DeviceSpec = {
    hostname: "R1",
    interfaces: [
      { name: "g0/1", ip: "10.0.0.1", mask: "255.255.255.0", shutdown: false },
    ],
  };

  it("passes when the target state is reached (any input form)", () => {
    const s = device();
    ["en", "conf t", "int gi0/1", "ip addr 10.0.0.1 255.255.255.0", "no shut"].forEach(
      (c) => s.exec(c)
    );
    const result = gradeDevice(s.device, spec);
    expect(result.passed).toBe(true);
    expect(result.checks.every((c) => c.passed)).toBe(true);
  });

  it("fails and reports which checks are unmet", () => {
    const s = device();
    ["en", "conf t", "int g0/1", "ip addr 10.0.0.1 255.255.255.0"].forEach((c) =>
      s.exec(c)
    ); // forgot 'no shutdown'
    const result = gradeDevice(s.device, spec);
    expect(result.passed).toBe(false);
    const shutdownCheck = result.checks.find((c) => c.description.includes("enabled"));
    expect(shutdownCheck?.passed).toBe(false);
  });
});
