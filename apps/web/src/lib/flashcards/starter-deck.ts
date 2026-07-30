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

  { slug: "tcp-handshake", topicCode: "1.5", front: "What are the three steps of the TCP connection handshake?", back: "SYN → SYN-ACK → ACK (the three-way handshake)." },
  { slug: "osi-order", topicCode: "1.1", front: "List the OSI layers 1 through 7.", back: "Physical, Data Link, Network, Transport, Session, Presentation, Application." },
  { slug: "collision-broadcast", topicCode: "1.13", front: "What bounds a collision domain vs a broadcast domain?", back: "Each switch port is its own collision domain; a router interface (or VLAN) bounds a broadcast domain." },
  { slug: "private-ranges", topicCode: "1.7", front: "Name the three private IPv4 address ranges.", back: "10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16." },
  { slug: "apipa", topicCode: "1.10", front: "What address does a host self-assign when DHCP fails (APIPA)?", back: "An address from 169.254.0.0/16." },
  { slug: "eui64", topicCode: "1.9", front: "How does modified EUI-64 build an IPv6 interface ID?", back: "Split the 48-bit MAC, insert FFFE in the middle, and flip the 7th bit of the first byte." },
  { slug: "dns-port", topicCode: "4.3", front: "Which port does DNS use?", back: "Port 53 (UDP for queries, TCP for zone transfers/large responses)." },
  { slug: "dhcp-ports", topicCode: "4.3", front: "Which ports does DHCP use?", back: "UDP 67 (server) and UDP 68 (client)." },
  { slug: "ssh-telnet-ports", topicCode: "2.8", front: "Which ports do SSH and Telnet use?", back: "SSH = TCP 22, Telnet = TCP 23." },
  { slug: "http-https-ports", topicCode: "2.8", front: "Which ports do HTTP and HTTPS use?", back: "HTTP = TCP 80, HTTPS = TCP 443." },
  { slug: "ntp-port", topicCode: "4.2", front: "Which port does NTP use?", back: "UDP 123." },
  { slug: "snmp-ports", topicCode: "4.4", front: "Which ports does SNMP use?", back: "UDP 161 (agent polling) and UDP 162 (traps)." },
  { slug: "ad-values", topicCode: "3.1", front: "Give the default administrative distances for connected, static, EIGRP, OSPF, and RIP.", back: "Connected 0, static 1, EIGRP 90, OSPF 110, RIP 120." },
  { slug: "ospf-cost", topicCode: "3.4", front: "What is OSPF's metric based on?", back: "Cost = reference bandwidth ÷ interface bandwidth (lower cost is preferred)." },
  { slug: "stp-root-port", topicCode: "2.5", front: "How does a switch choose its root port?", back: "The port with the lowest cumulative path cost to the root bridge." },
  { slug: "native-vlan-untagged", topicCode: "2.2", front: "How is native-VLAN traffic sent across a trunk?", back: "Untagged. Both switches must agree on the native VLAN." },
  { slug: "dtp", topicCode: "2.2", front: "What does DTP do, and what's the best practice?", back: "Dynamic Trunking Protocol negotiates trunk formation; best practice is to disable it and set trunk/access modes manually." },
  { slug: "etherchannel-protocols", topicCode: "2.4", front: "Which two protocols negotiate an EtherChannel?", back: "LACP (802.3ad, open standard) and PAgP (Cisco-proprietary)." },
  { slug: "rstp-states", topicCode: "2.5", front: "What are the Rapid PVST+ / RSTP port states?", back: "Discarding, Learning, and Forwarding." },
  { slug: "bpdu-guard", topicCode: "2.5", front: "What does BPDU guard do?", back: "It err-disables a PortFast-enabled port if that port ever receives a BPDU." },
  { slug: "nat-terms", topicCode: "4.1", front: "What's the difference between an inside local and an inside global address?", back: "Inside local = the host's private address on the LAN; inside global = the public address it's translated to." },
  { slug: "wildcard-mask", topicCode: "5.6", front: "What is a wildcard mask in an ACL?", back: "The inverse of a subnet mask: 0 = must match, 1 = ignore. 0.0.0.255 matches a whole /24." },
  { slug: "standard-vs-extended-acl", topicCode: "5.6", front: "How do standard and extended ACLs differ?", back: "Standard matches source IP only; extended matches source, destination, protocol, and port." },
  { slug: "aaa-parts", topicCode: "5.8", front: "What do the three A's in AAA stand for?", back: "Authentication (who you are), Authorization (what you can do), Accounting (what you did)." },
  { slug: "wpa2-enterprise", topicCode: "5.9", front: "How does WPA2-Enterprise authenticate clients?", back: "With 802.1X and a RADIUS server, rather than a shared pre-shared key." },
  { slug: "crud-verbs", topicCode: "6.5", front: "Map CRUD operations to HTTP methods.", back: "Create = POST, Read = GET, Update = PUT/PATCH, Delete = DELETE." },
  { slug: "json-types", topicCode: "6.7", front: "What value types can appear in JSON?", back: "String, number, boolean, null, array, and object." },
  { slug: "syslog-mnemonic", topicCode: "4.5", front: "What are the 8 syslog severity levels (0–7)?", back: "0 Emergency, 1 Alert, 2 Critical, 3 Error, 4 Warning, 5 Notice, 6 Informational, 7 Debug." },
];
