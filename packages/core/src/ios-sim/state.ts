/** Device state model — a CCNA-relevant subset of a Cisco router/switch. */

export type SwitchportMode = "access" | "trunk";

export interface InterfaceState {
  /** Canonical name, e.g. "GigabitEthernet0/1". */
  name: string;
  ip?: string;
  mask?: string;
  description?: string;
  /** Administratively down until `no shutdown`. */
  shutdown: boolean;
  switchportMode?: SwitchportMode;
  accessVlan?: number;
}

export interface VlanState {
  id: number;
  name?: string;
}

export interface RouteState {
  network: string;
  mask: string;
  nextHop: string;
}

export interface DeviceState {
  hostname: string;
  enableSecret?: string;
  enablePassword?: string;
  /** Keyed by canonical interface name, in insertion order. */
  interfaces: Record<string, InterfaceState>;
  vlans: Record<number, VlanState>;
  routes: RouteState[];
}

export interface CreateDeviceOptions {
  hostname?: string;
  /** Pre-existing (physical) interfaces so `show` lists them. */
  interfaces?: string[];
}

export function createDevice(options: CreateDeviceOptions = {}): DeviceState {
  const interfaces: Record<string, InterfaceState> = {};
  for (const name of options.interfaces ?? []) {
    interfaces[name] = { name, shutdown: true };
  }
  return {
    hostname: options.hostname ?? "Router",
    interfaces,
    vlans: { 1: { id: 1, name: "default" } },
    routes: [],
  };
}

/** Get an interface, creating it (as a virtual interface) if absent. */
export function ensureInterface(
  state: DeviceState,
  name: string
): InterfaceState {
  const existing = state.interfaces[name];
  if (existing) return existing;
  const created: InterfaceState = { name, shutdown: true };
  state.interfaces[name] = created;
  return created;
}
