/**
 * Interface-name canonicalization. IOS accepts many shorthands for the same
 * interface — "g0/1", "gi0/1", "gig 0/1", "GigabitEthernet0/1" all mean the
 * same thing. We resolve every form to a single canonical name so device state,
 * show output, and grading all compare on identity rather than the typed string.
 */

// Order matters: longer/more-specific type names are tried so a prefix like
// "e" resolves to Ethernet (not FastEthernet, which starts with "f").
const INTERFACE_TYPES = [
  "GigabitEthernet",
  "TenGigabitEthernet",
  "FastEthernet",
  "Ethernet",
  "Serial",
  "Loopback",
  "Vlan",
  "Tunnel",
  "Port-channel",
] as const;

function resolveType(alpha: string): string | null {
  const a = alpha.toLowerCase().replace(/-/g, "");
  const matches = INTERFACE_TYPES.filter((t) =>
    t.toLowerCase().replace(/-/g, "").startsWith(a)
  );
  if (matches.length === 0) return null;
  // Prefer an exact-ish shortest match; for typical CCNA abbreviations the set
  // is unambiguous (g, fa, e, s, lo, vl, te).
  return matches.sort((x, y) => x.length - y.length)[0];
}

/**
 * Canonicalize the interface argument tokens (e.g. ["g0/1"] or ["gig","0/1"]).
 * Returns the canonical name (e.g. "GigabitEthernet0/1") or null if unparseable.
 */
export function canonicalizeInterface(tokens: string[]): string | null {
  if (tokens.length === 0) return null;
  const joined = tokens.join("").trim();
  const match = joined.match(/^([a-zA-Z-]+)\s*([0-9]+(?:\/[0-9]+)*(?:\.[0-9]+)?)$/);
  if (!match) return null;

  const type = resolveType(match[1]);
  if (!type) return null;
  return `${type}${match[2]}`;
}

/** Short display form used by `show ip interface brief` (e.g. "Gig0/1"). */
export function shortInterfaceName(canonical: string): string {
  const match = canonical.match(/^([A-Za-z-]+)([0-9/.]+)$/);
  if (!match) return canonical;
  const type = match[1];
  const num = match[2];
  const abbrev: Record<string, string> = {
    GigabitEthernet: "Gig",
    TenGigabitEthernet: "Ten",
    FastEthernet: "Fa",
    Ethernet: "Eth",
    Serial: "Ser",
    Loopback: "Lo",
    Vlan: "Vlan",
    Tunnel: "Tun",
    "Port-channel": "Po",
  };
  return `${abbrev[type] ?? type}${num}`;
}
