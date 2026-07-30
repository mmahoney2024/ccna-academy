import type { CreateDeviceOptions, DeviceSpec } from "@ccna/core/ios-sim";

export interface CliLab {
  id: string;
  title: string;
  summary: string;
  /** Human objectives shown alongside the terminal. */
  objectives: string[];
  device: CreateDeviceOptions;
  spec: DeviceSpec;
  hints: string[];
}

export const CLI_LABS: CliLab[] = [
  {
    id: "interface-ip",
    title: "Configure an interface",
    summary: "Bring up a router interface with an IPv4 address.",
    objectives: [
      "Set the hostname to R1",
      "Give GigabitEthernet0/1 the address 10.0.0.1 /24",
      "Enable the interface (no shutdown)",
    ],
    device: {
      hostname: "Router",
      interfaces: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
    },
    spec: {
      hostname: "R1",
      interfaces: [
        { name: "GigabitEthernet0/1", ip: "10.0.0.1", mask: "255.255.255.0", shutdown: false },
      ],
    },
    hints: [
      "enable → configure terminal to start.",
      "Abbreviations work: 'int g0/1' is 'interface GigabitEthernet0/1'.",
      "Interfaces start administratively down — use 'no shutdown'.",
    ],
  },
  {
    id: "default-route",
    title: "Hostname and default route",
    summary: "Name the device and add a gateway of last resort.",
    objectives: [
      "Set the hostname to EDGE",
      "Add a default route (0.0.0.0/0) via 203.0.113.1",
    ],
    device: {
      hostname: "Router",
      interfaces: ["GigabitEthernet0/0"],
    },
    spec: {
      hostname: "EDGE",
      routes: [{ network: "0.0.0.0", mask: "0.0.0.0", nextHop: "203.0.113.1" }],
    },
    hints: [
      "A default route uses the all-zeros network and mask.",
      "ip route 0.0.0.0 0.0.0.0 <next-hop>",
    ],
  },
  {
    id: "vlan-access",
    title: "Create a VLAN and assign a port",
    summary: "Add VLAN 10 and place an access port into it.",
    objectives: [
      "Create VLAN 10 named SALES",
      "Make GigabitEthernet0/0 an access port in VLAN 10",
    ],
    device: {
      hostname: "SW1",
      interfaces: ["GigabitEthernet0/0", "GigabitEthernet0/1"],
    },
    spec: {
      vlans: [{ id: 10, name: "SALES" }],
      interfaces: [
        { name: "GigabitEthernet0/0", switchportMode: "access", accessVlan: 10 },
      ],
    },
    hints: [
      "Create the VLAN in global config: 'vlan 10', then 'name SALES'.",
      "On the interface: 'switchport mode access' then 'switchport access vlan 10'.",
    ],
  },
];

export function getLab(id: string): CliLab | undefined {
  return CLI_LABS.find((l) => l.id === id);
}
