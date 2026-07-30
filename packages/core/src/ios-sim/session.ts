import { ipToInt } from "../subnetting/ipv4.js";
import { canonicalizeInterface } from "./interfaces.js";
import {
  createDevice,
  ensureInterface,
  type CreateDeviceOptions,
  type DeviceState,
} from "./state.js";
import {
  showIpInterfaceBrief,
  showIpRoute,
  showRunningConfig,
  showVlanBrief,
} from "./show.js";

export type IosMode = "user" | "priv" | "config" | "config-if" | "config-vlan";

export interface ExecResult {
  output: string[];
  /** When set, an IOS "^ marker" points at this char index in the input. */
  errorCaretIndex?: number;
  /** Friendlier explanation shown under the IOS error. */
  hint?: string;
}

interface Token {
  text: string;
  index: number;
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input)) !== null) {
    tokens.push({ text: m[0], index: m.index });
  }
  return tokens;
}

/** Prefix-expand a token against a set of keywords (IOS-style abbreviation). */
function expand(token: string, options: string[]): string | null {
  const t = token.toLowerCase();
  if (options.includes(t)) return t;
  const matches = options.filter((o) => o.startsWith(t));
  return matches.length > 0 ? matches[0] : null;
}

function isIp(value: string): boolean {
  try {
    ipToInt(value);
    return true;
  } catch {
    return false;
  }
}

const MODE_SUFFIX: Record<IosMode, string> = {
  user: ">",
  priv: "#",
  config: "(config)#",
  "config-if": "(config-if)#",
  "config-vlan": "(config-vlan)#",
};

export class IosSession {
  device: DeviceState;
  mode: IosMode = "user";
  private currentIf: string | null = null;
  private currentVlan: number | null = null;

  constructor(options: CreateDeviceOptions = {}) {
    this.device = createDevice(options);
  }

  prompt(): string {
    return `${this.device.hostname}${MODE_SUFFIX[this.mode]}`;
  }

  private invalid(index: number, hint?: string): ExecResult {
    return {
      output: ["% Invalid input detected at '^' marker."],
      errorCaretIndex: index,
      hint,
    };
  }

  private incomplete(): ExecResult {
    return { output: ["% Incomplete command."], hint: "This command needs more arguments." };
  }

  exec(input: string): ExecResult {
    const tokens = tokenize(input);
    if (tokens.length === 0) return { output: [] };

    switch (this.mode) {
      case "user":
        return this.execUser(tokens);
      case "priv":
        return this.execPriv(tokens);
      case "config":
        return this.execConfig(tokens);
      case "config-if":
        return this.execConfigIf(tokens);
      case "config-vlan":
        return this.execConfigVlan(tokens);
    }
  }

  // -- helpers ---------------------------------------------------------------

  private restText(tokens: Token[], fromIndex: number): string {
    return tokens
      .slice(fromIndex)
      .map((t) => t.text)
      .join(" ");
  }

  // -- exec: user ------------------------------------------------------------

  private execUser(tokens: Token[]): ExecResult {
    const cmd = expand(tokens[0].text, ["enable", "disable", "exit", "show", "ping"]);
    switch (cmd) {
      case "enable":
        this.mode = "priv";
        return { output: [] };
      case "disable":
      case "exit":
        return { output: [] };
      case "show":
        return this.handleShow(tokens);
      case "ping":
        return { output: ["Sending 5, 100-byte ICMP Echos, timeout is 2 seconds:"] };
      default:
        return this.invalid(tokens[0].index, "Enter 'enable' to reach privileged mode.");
    }
  }

  // -- exec: priv ------------------------------------------------------------

  private execPriv(tokens: Token[]): ExecResult {
    const cmd = expand(tokens[0].text, [
      "configure",
      "show",
      "disable",
      "enable",
      "exit",
      "write",
      "copy",
      "ping",
    ]);
    switch (cmd) {
      case "configure": {
        if (tokens.length < 2) return this.incomplete();
        const t = expand(tokens[1].text, ["terminal"]);
        if (t !== "terminal") return this.invalid(tokens[1].index);
        this.mode = "config";
        return { output: ["Enter configuration commands, one per line. End with CNTL/Z."] };
      }
      case "show":
        return this.handleShow(tokens);
      case "disable":
      case "exit":
        this.mode = "user";
        return { output: [] };
      case "enable":
        return { output: [] };
      case "write":
      case "copy":
        return { output: ["Building configuration...", "[OK]"] };
      case "ping":
        return { output: ["!!!!!", "Success rate is 100 percent (5/5)"] };
      default:
        return this.invalid(tokens[0].index, "Enter 'configure terminal' to make changes.");
    }
  }

  // -- exec: global config ---------------------------------------------------

  private execConfig(tokens: Token[]): ExecResult {
    let idx = 0;
    let negate = false;
    if (expand(tokens[0].text, ["no"]) === "no") {
      negate = true;
      idx = 1;
      if (tokens.length < 2) return this.incomplete();
    }

    const cmd = expand(tokens[idx].text, [
      "hostname",
      "interface",
      "enable",
      "ip",
      "vlan",
      "exit",
      "end",
    ]);

    switch (cmd) {
      case "hostname": {
        if (tokens.length <= idx + 1) return this.incomplete();
        this.device.hostname = negate ? "Router" : tokens[idx + 1].text;
        return { output: [] };
      }
      case "interface": {
        if (tokens.length <= idx + 1) return this.incomplete();
        const name = canonicalizeInterface(tokens.slice(idx + 1).map((t) => t.text));
        if (!name) {
          return this.invalid(
            tokens[idx + 1].index,
            "Interface name not recognised — try e.g. 'GigabitEthernet0/1' or 'g0/1'."
          );
        }
        ensureInterface(this.device, name);
        this.currentIf = name;
        this.mode = "config-if";
        return { output: [] };
      }
      case "enable": {
        if (tokens.length <= idx + 1) return this.incomplete();
        const kind = expand(tokens[idx + 1].text, ["secret", "password"]);
        if (!kind) return this.invalid(tokens[idx + 1].index);
        if (negate) {
          if (kind === "secret") this.device.enableSecret = undefined;
          else this.device.enablePassword = undefined;
          return { output: [] };
        }
        if (tokens.length <= idx + 2) return this.incomplete();
        const value = tokens[idx + 2].text;
        if (kind === "secret") this.device.enableSecret = value;
        else this.device.enablePassword = value;
        return { output: [] };
      }
      case "ip": {
        if (tokens.length <= idx + 1) return this.incomplete();
        const sub = expand(tokens[idx + 1].text, ["route"]);
        if (sub !== "route") return this.invalid(tokens[idx + 1].index);
        // ip route <net> <mask> <nexthop>
        if (tokens.length < idx + 5) return this.incomplete();
        const [net, mask, hop] = [tokens[idx + 2], tokens[idx + 3], tokens[idx + 4]];
        if (!isIp(net.text)) return this.invalid(net.index, "Expected a network address.");
        if (!isIp(mask.text)) return this.invalid(mask.index, "Expected a subnet mask.");
        if (negate) {
          this.device.routes = this.device.routes.filter(
            (r) => !(r.network === net.text && r.mask === mask.text && r.nextHop === hop.text)
          );
          return { output: [] };
        }
        this.device.routes.push({ network: net.text, mask: mask.text, nextHop: hop.text });
        return { output: [] };
      }
      case "vlan": {
        if (tokens.length <= idx + 1) return this.incomplete();
        const id = Number(tokens[idx + 1].text);
        if (!Number.isInteger(id) || id < 1 || id > 4094) {
          return this.invalid(tokens[idx + 1].index, "VLAN id must be 1–4094.");
        }
        if (negate) {
          if (id !== 1) delete this.device.vlans[id];
          return { output: [] };
        }
        if (!this.device.vlans[id]) this.device.vlans[id] = { id };
        this.currentVlan = id;
        this.mode = "config-vlan";
        return { output: [] };
      }
      case "exit":
        this.mode = "priv";
        return { output: [] };
      case "end":
        this.mode = "priv";
        return { output: [] };
      default:
        return this.invalid(tokens[idx].index, "Unknown global-configuration command.");
    }
  }

  // -- exec: interface config ------------------------------------------------

  private execConfigIf(tokens: Token[]): ExecResult {
    const iface = this.currentIf ? this.device.interfaces[this.currentIf] : null;
    if (!iface) {
      this.mode = "config";
      return this.invalid(tokens[0].index);
    }

    let idx = 0;
    let negate = false;
    if (expand(tokens[0].text, ["no"]) === "no") {
      negate = true;
      idx = 1;
      if (tokens.length < 2) return this.incomplete();
    }

    const cmd = expand(tokens[idx].text, [
      "ip",
      "description",
      "shutdown",
      "switchport",
      "exit",
      "end",
    ]);

    switch (cmd) {
      case "ip": {
        if (tokens.length <= idx + 1) return this.incomplete();
        const sub = expand(tokens[idx + 1].text, ["address"]);
        if (sub !== "address") return this.invalid(tokens[idx + 1].index);
        if (negate) {
          iface.ip = undefined;
          iface.mask = undefined;
          return { output: [] };
        }
        if (tokens.length < idx + 4) return this.incomplete();
        const ip = tokens[idx + 2];
        const mask = tokens[idx + 3];
        if (!isIp(ip.text)) return this.invalid(ip.index, "Expected an IP address.");
        if (!isIp(mask.text)) return this.invalid(mask.index, "Expected a subnet mask.");
        iface.ip = ip.text;
        iface.mask = mask.text;
        return { output: [] };
      }
      case "description": {
        if (negate) {
          iface.description = undefined;
          return { output: [] };
        }
        if (tokens.length <= idx + 1) return this.incomplete();
        iface.description = this.restText(tokens, idx + 1);
        return { output: [] };
      }
      case "shutdown": {
        iface.shutdown = !negate;
        return { output: [] };
      }
      case "switchport": {
        if (tokens.length <= idx + 1) return this.incomplete();
        const sub = expand(tokens[idx + 1].text, ["mode", "access"]);
        if (sub === "mode") {
          if (tokens.length <= idx + 2) return this.incomplete();
          const m = expand(tokens[idx + 2].text, ["access", "trunk"]);
          if (m !== "access" && m !== "trunk") return this.invalid(tokens[idx + 2].index);
          iface.switchportMode = negate ? undefined : m;
          return { output: [] };
        }
        if (sub === "access") {
          // switchport access vlan <id>
          if (tokens.length <= idx + 2) return this.incomplete();
          if (expand(tokens[idx + 2].text, ["vlan"]) !== "vlan") {
            return this.invalid(tokens[idx + 2].index);
          }
          if (negate) {
            iface.accessVlan = undefined;
            return { output: [] };
          }
          if (tokens.length <= idx + 3) return this.incomplete();
          const id = Number(tokens[idx + 3].text);
          if (!Number.isInteger(id) || id < 1 || id > 4094) {
            return this.invalid(tokens[idx + 3].index, "VLAN id must be 1–4094.");
          }
          iface.accessVlan = id;
          return { output: [] };
        }
        return this.invalid(tokens[idx + 1].index);
      }
      case "exit":
        this.mode = "config";
        this.currentIf = null;
        return { output: [] };
      case "end":
        this.mode = "priv";
        this.currentIf = null;
        return { output: [] };
      default:
        return this.invalid(tokens[idx].index, "Unknown interface command.");
    }
  }

  // -- exec: vlan config -----------------------------------------------------

  private execConfigVlan(tokens: Token[]): ExecResult {
    const vlan = this.currentVlan ? this.device.vlans[this.currentVlan] : null;
    if (!vlan) {
      this.mode = "config";
      return this.invalid(tokens[0].index);
    }
    const cmd = expand(tokens[0].text, ["name", "exit", "end", "no"]);
    switch (cmd) {
      case "name":
        if (tokens.length < 2) return this.incomplete();
        vlan.name = this.restText(tokens, 1);
        return { output: [] };
      case "no":
        if (tokens.length >= 2 && expand(tokens[1].text, ["name"]) === "name") {
          vlan.name = undefined;
          return { output: [] };
        }
        return this.invalid(tokens[0].index);
      case "exit":
        this.mode = "config";
        this.currentVlan = null;
        return { output: [] };
      case "end":
        this.mode = "priv";
        this.currentVlan = null;
        return { output: [] };
      default:
        return this.invalid(tokens[0].index);
    }
  }

  // -- show ------------------------------------------------------------------

  private handleShow(tokens: Token[]): ExecResult {
    if (tokens.length < 2) return this.incomplete();
    const what = expand(tokens[1].text, [
      "running-config",
      "startup-config",
      "ip",
      "vlan",
      "version",
      "interfaces",
    ]);
    switch (what) {
      case "running-config":
      case "startup-config":
        return { output: showRunningConfig(this.device) };
      case "version":
        return { output: [`Cisco IOS Software (simulated), ${this.device.hostname}`] };
      case "interfaces":
        return { output: showIpInterfaceBrief(this.device) };
      case "vlan": {
        // show vlan [brief]
        return { output: showVlanBrief(this.device) };
      }
      case "ip": {
        if (tokens.length < 3) return this.incomplete();
        const sub = expand(tokens[2].text, ["interface", "route"]);
        if (sub === "route") return { output: showIpRoute(this.device) };
        if (sub === "interface") {
          // show ip interface brief
          if (tokens.length < 4 || expand(tokens[3].text, ["brief"]) !== "brief") {
            return this.incomplete();
          }
          return { output: showIpInterfaceBrief(this.device) };
        }
        return this.invalid(tokens[2].index);
      }
      default:
        return this.invalid(tokens[1].index, "Unknown show command.");
    }
  }
}
