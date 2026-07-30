import {
  intToIp,
  ipToInt,
  maskToPrefix,
  networkAddress,
} from "../subnetting/ipv4.js";
import type { DeviceState, InterfaceState } from "./state.js";

function interfaceList(state: DeviceState): InterfaceState[] {
  return Object.values(state.interfaces);
}

export function showRunningConfig(state: DeviceState): string[] {
  const lines: string[] = ["Building configuration...", "", "!"];
  lines.push(`hostname ${state.hostname}`, "!");

  if (state.enableSecret) {
    lines.push(`enable secret ${state.enableSecret}`, "!");
  }

  // VLAN database
  for (const vlan of Object.values(state.vlans)) {
    if (vlan.id === 1) continue;
    lines.push(`vlan ${vlan.id}`);
    if (vlan.name) lines.push(` name ${vlan.name}`);
    lines.push("!");
  }

  for (const iface of interfaceList(state)) {
    lines.push(`interface ${iface.name}`);
    if (iface.description) lines.push(` description ${iface.description}`);
    if (iface.switchportMode) lines.push(` switchport mode ${iface.switchportMode}`);
    if (iface.accessVlan) lines.push(` switchport access vlan ${iface.accessVlan}`);
    if (iface.ip && iface.mask) {
      lines.push(` ip address ${iface.ip} ${iface.mask}`);
    }
    if (iface.shutdown) lines.push(" shutdown");
    lines.push("!");
  }

  for (const route of state.routes) {
    lines.push(`ip route ${route.network} ${route.mask} ${route.nextHop}`);
  }
  if (state.routes.length > 0) lines.push("!");

  lines.push("end");
  return lines;
}

export function showIpInterfaceBrief(state: DeviceState): string[] {
  const header =
    "Interface".padEnd(23) +
    "IP-Address".padEnd(16) +
    "OK? Method Status".padEnd(22) +
    "Protocol";
  const lines = [header];

  for (const iface of interfaceList(state)) {
    const ip = iface.ip ?? "unassigned";
    const method = iface.ip ? "manual" : "unset";
    const status = iface.shutdown ? "administratively down" : "up";
    const protocol = iface.shutdown ? "down" : iface.ip ? "up" : "down";
    lines.push(
      iface.name.padEnd(23) +
        ip.padEnd(16) +
        "YES ".padEnd(4) +
        method.padEnd(7) +
        status.padEnd(22) +
        protocol
    );
  }
  return lines;
}

export function showIpRoute(state: DeviceState): string[] {
  const lines = [
    "Codes: C - connected, S - static, L - local",
    "",
  ];

  const defaultRoute = state.routes.find((r) => r.network === "0.0.0.0");
  if (defaultRoute) {
    lines.push(
      `Gateway of last resort is ${defaultRoute.nextHop} to network 0.0.0.0`,
      ""
    );
  }

  // Connected networks from up interfaces with an address.
  for (const iface of interfaceList(state)) {
    if (iface.shutdown || !iface.ip || !iface.mask) continue;
    const prefix = maskToPrefix(ipToInt(iface.mask));
    const net = intToIp(networkAddress(ipToInt(iface.ip), prefix));
    lines.push(`C    ${net}/${prefix} is directly connected, ${iface.name}`);
  }

  for (const route of state.routes) {
    const prefix = maskToPrefix(ipToInt(route.mask));
    const net = route.network === "0.0.0.0" ? "0.0.0.0" : route.network;
    const code = route.network === "0.0.0.0" ? "S*" : "S ";
    lines.push(`${code}   ${net}/${prefix} [1/0] via ${route.nextHop}`);
  }

  return lines;
}

export function showVlanBrief(state: DeviceState): string[] {
  const lines = [
    "VLAN Name                             Status    Ports",
    "---- -------------------------------- --------- -------------------------------",
  ];
  const vlans = Object.values(state.vlans).sort((a, b) => a.id - b.id);
  for (const vlan of vlans) {
    const ports = interfaceList(state)
      .filter((i) => i.accessVlan === vlan.id)
      .map((i) => i.name)
      .join(", ");
    lines.push(
      String(vlan.id).padEnd(5) +
        (vlan.name ?? `VLAN${vlan.id}`).padEnd(33) +
        "active".padEnd(10) +
        ports
    );
  }
  return lines;
}
