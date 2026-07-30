// Original concept flashcards used to seed a learner's starter deck. Concise
// front/back pairs across the CCNA 200-301 domains — original wording, no Cisco
// content reproduced. `slug` keys each card so re-seeding is idempotent.

export interface StarterCard {
  slug: string;
  topicCode: string;
  front: string;
  back: string;
}

export const STARTER_DECK: StarterCard[] = [
  { slug: "ad-ospf", topicCode: "3.1", front: "What is the default administrative distance of OSPF?", back: "110. (EIGRP is 90, RIP is 120.)" },
  { slug: "hosts-26", topicCode: "1.6", front: "How many usable host addresses are in a /26 subnet?", back: "62 — that's 2^6 − 2 (6 host bits, minus network and broadcast)." },
  { slug: "arp", topicCode: "1.1", front: "Which protocol maps an IP address to a MAC address?", back: "ARP — the Address Resolution Protocol." },
  { slug: "vlan-name", topicCode: "2.1", front: "What does VLAN stand for, and what does it do?", back: "Virtual LAN — it logically segments one physical switch into separate broadcast domains." },
  { slug: "native-vlan", topicCode: "2.2", front: "What is the default native VLAN on a Cisco switch?", back: "VLAN 1. Traffic on the native VLAN crosses a trunk untagged." },
  { slug: "stp-forwarding", topicCode: "2.5", front: "Which STP port state both forwards traffic and learns MAC addresses?", back: "Forwarding. (Listening and Learning are transitional; Blocking does neither.)" },
  { slug: "trunk-purpose", topicCode: "2.2", front: "What is the purpose of a trunk port?", back: "It carries traffic for multiple VLANs between switches, tagging frames with 802.1Q." },
  { slug: "broadcast-24", topicCode: "1.6", front: "What is the broadcast address of 172.16.10.0/24?", back: "172.16.10.255 — all host bits set to 1." },
  { slug: "ospf-dr", topicCode: "3.4", front: "On which OSPF network type are a DR and BDR elected?", back: "Broadcast (multi-access) networks, to reduce the number of adjacencies." },
  { slug: "pat", topicCode: "4.1", front: "How does PAT (NAT overload) distinguish many inside hosts sharing one public IP?", back: "By tracking unique source port numbers per session." },
  { slug: "syslog-levels", topicCode: "4.5", front: "What is the range of syslog severity levels?", back: "0 (Emergencies, most severe) through 7 (Debugging, least severe)." },
  { slug: "show-ip-int-brief", topicCode: "2.8", front: "Which command shows a quick summary of interface IPs and up/down status?", back: "show ip interface brief" },
  { slug: "ipv6-linklocal", topicCode: "1.9", front: "What is the IPv6 link-local address prefix?", back: "FE80::/10 — used only on the local link and never routed." },
  { slug: "aaa-accounting", topicCode: "5.8", front: "In AAA, which component records what an authenticated user did?", back: "Accounting. (Authentication = who; Authorization = what they may do.)" },
  { slug: "standard-acl", topicCode: "5.6", front: "A standard IPv4 ACL can match on which field?", back: "The source IP address only. Extended ACLs add destination, protocol, and ports." },
  { slug: "wpa3", topicCode: "5.9", front: "Of WEP, WPA2, and WPA3, which is the most secure?", back: "WPA3 — the newest standard, replacing the deprecated WEP and WPA." },
  { slug: "dhcp-provides", topicCode: "4.3", front: "What does DHCP dynamically provide to a client?", back: "An IP address, subnet mask, default gateway, and DNS server address." },
  { slug: "rest-get", topicCode: "6.5", front: "Which HTTP method retrieves a resource in a REST API?", back: "GET. (POST creates, PUT/PATCH update, DELETE removes.)" },
  { slug: "sdn-planes", topicCode: "6.2", front: "What architecture separates the control plane from the data plane?", back: "Software-defined networking (SDN) — a controller centralizes the control plane." },
  { slug: "conf-t", topicCode: "2.8", front: "From privileged EXEC mode, which command enters global configuration?", back: "configure terminal (often abbreviated 'conf t')." },
  { slug: "mask-30", topicCode: "1.6", front: "What is the dotted-decimal subnet mask for a /30?", back: "255.255.255.252 — leaving 2 usable host addresses." },
  { slug: "unknown-mac-flood", topicCode: "1.13", front: "How does a switch handle a frame with an unknown destination MAC?", back: "It floods the frame out every port except the one it arrived on." },
];
