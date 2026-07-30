import { canonicalizeInterface } from "./interfaces.js";
import type { DeviceState, SwitchportMode } from "./state.js";

export interface InterfaceSpec {
  /** Any interface form; canonicalized before comparison. */
  name: string;
  ip?: string;
  mask?: string;
  shutdown?: boolean;
  description?: string;
  switchportMode?: SwitchportMode;
  accessVlan?: number;
}

export interface DeviceSpec {
  hostname?: string;
  enableSecretSet?: boolean;
  interfaces?: InterfaceSpec[];
  vlans?: { id: number; name?: string }[];
  routes?: { network: string; mask: string; nextHop: string }[];
}

export interface GradeCheck {
  description: string;
  passed: boolean;
}

export interface GradeResult {
  passed: boolean;
  checks: GradeCheck[];
}

export function gradeDevice(state: DeviceState, spec: DeviceSpec): GradeResult {
  const checks: GradeCheck[] = [];
  const add = (description: string, passed: boolean) =>
    checks.push({ description, passed });

  if (spec.hostname !== undefined) {
    add(`Hostname is "${spec.hostname}"`, state.hostname === spec.hostname);
  }

  if (spec.enableSecretSet !== undefined) {
    add("An enable secret is set", Boolean(state.enableSecret) === spec.enableSecretSet);
  }

  for (const want of spec.interfaces ?? []) {
    const canonical = canonicalizeInterface([want.name]) ?? want.name;
    const iface = state.interfaces[canonical];
    const label = canonical;

    if (!iface) {
      if (want.ip) add(`${label} has IP ${want.ip}`, false);
      else add(`${label} is configured`, false);
      continue;
    }
    if (want.ip !== undefined) add(`${label} has IP ${want.ip}`, iface.ip === want.ip);
    if (want.mask !== undefined) add(`${label} mask is ${want.mask}`, iface.mask === want.mask);
    if (want.shutdown !== undefined) {
      add(
        `${label} is ${want.shutdown ? "shut down" : "enabled (no shutdown)"}`,
        iface.shutdown === want.shutdown
      );
    }
    if (want.description !== undefined) {
      add(`${label} description set`, iface.description === want.description);
    }
    if (want.switchportMode !== undefined) {
      add(`${label} switchport mode ${want.switchportMode}`, iface.switchportMode === want.switchportMode);
    }
    if (want.accessVlan !== undefined) {
      add(`${label} access VLAN ${want.accessVlan}`, iface.accessVlan === want.accessVlan);
    }
  }

  for (const want of spec.vlans ?? []) {
    const vlan = state.vlans[want.id];
    add(`VLAN ${want.id} exists`, Boolean(vlan));
    if (want.name !== undefined) {
      add(`VLAN ${want.id} named "${want.name}"`, vlan?.name === want.name);
    }
  }

  for (const want of spec.routes ?? []) {
    const found = state.routes.some(
      (r) =>
        r.network === want.network &&
        r.mask === want.mask &&
        r.nextHop === want.nextHop
    );
    add(`Route to ${want.network} ${want.mask} via ${want.nextHop}`, found);
  }

  return { passed: checks.length > 0 && checks.every((c) => c.passed), checks };
}
