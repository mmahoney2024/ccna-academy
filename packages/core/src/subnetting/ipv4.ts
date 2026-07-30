/**
 * IPv4 subnetting math. All addresses are handled as 32-bit UNSIGNED integers.
 * JS bitwise operators are signed 32-bit, so results are normalised with
 * `>>> 0` and masks are built with multiplication to stay unsigned.
 */

export function ipToInt(ip: string): number {
  const parts = ip.split(".");
  if (parts.length !== 4) throw new Error(`Invalid IPv4 address: ${ip}`);
  let value = 0;
  for (const part of parts) {
    const octet = Number(part);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) {
      throw new Error(`Invalid IPv4 octet in ${ip}`);
    }
    value = value * 256 + octet;
  }
  return value >>> 0;
}

export function intToIp(value: number): string {
  const n = value >>> 0;
  return [
    (n >>> 24) & 0xff,
    (n >>> 16) & 0xff,
    (n >>> 8) & 0xff,
    n & 0xff,
  ].join(".");
}

/** Subnet mask (as an int) for a prefix length 0–32. */
export function prefixToMask(prefix: number): number {
  if (prefix < 0 || prefix > 32) throw new Error(`Invalid prefix: /${prefix}`);
  if (prefix === 0) return 0;
  // 2^32 - 2^(32-prefix), computed with arithmetic to stay unsigned.
  return (0xffffffff - (2 ** (32 - prefix) - 1)) >>> 0;
}

export function maskToPrefix(mask: number): number {
  const m = mask >>> 0;
  let prefix = 0;
  let seenZero = false;
  for (let bit = 31; bit >= 0; bit--) {
    if ((m & (1 << bit)) !== 0) {
      if (seenZero) throw new Error("Non-contiguous subnet mask");
      prefix++;
    } else {
      seenZero = true;
    }
  }
  return prefix;
}

/** True if the dotted-decimal string is a valid contiguous subnet mask. */
export function isValidMask(mask: string): boolean {
  try {
    maskToPrefix(ipToInt(mask));
    return true;
  } catch {
    return false;
  }
}

export function networkAddress(ipInt: number, prefix: number): number {
  return (ipInt & prefixToMask(prefix)) >>> 0;
}

export function broadcastAddress(ipInt: number, prefix: number): number {
  const wildcard = (~prefixToMask(prefix)) >>> 0;
  return (networkAddress(ipInt, prefix) | wildcard) >>> 0;
}

/** Total addresses in the block (2^host-bits). */
export function totalAddresses(prefix: number): number {
  return 2 ** (32 - prefix);
}

/** Usable host addresses. Defined for /0–/30 (2^h − 2). */
export function usableHosts(prefix: number): number {
  if (prefix >= 31) return prefix === 32 ? 1 : 2; // special cases
  return 2 ** (32 - prefix) - 2;
}

export function firstUsable(ipInt: number, prefix: number): number {
  return (networkAddress(ipInt, prefix) + 1) >>> 0;
}

export function lastUsable(ipInt: number, prefix: number): number {
  return (broadcastAddress(ipInt, prefix) - 1) >>> 0;
}

export function isInSubnet(ipInt: number, networkInt: number, prefix: number): boolean {
  return networkAddress(ipInt, prefix) === networkAddress(networkInt, prefix);
}
