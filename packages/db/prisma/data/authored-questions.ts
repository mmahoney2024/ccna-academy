// Placeholder authored question bank (Milestone 5).
//
// These are ORIGINAL, conceptual questions written to exercise the exam engine
// before the full question engine (Milestone 6) lands. They state widely-known
// networking facts in original wording — no Cisco exam content is reproduced.
// Each is keyed to a blueprint subtopic by `topicCode` and has a stable `slug`
// so re-seeding upserts in place.

export interface AuthoredOption {
  text: string;
  correct: boolean;
}

export interface AuthoredQuestion {
  slug: string;
  /** Blueprint topic code this question is filed under (e.g. "1.5"). */
  topicCode: string;
  format: "MCQ_SINGLE" | "MCQ_MULTI";
  difficulty: number;
  prompt: string;
  explanation: string;
  options: AuthoredOption[];
}

export const AUTHORED_QUESTIONS: AuthoredQuestion[] = [
  // ---- Domain 1: Network Fundamentals ----
  {
    slug: "q-tcp-reliable",
    topicCode: "1.5",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt:
      "Which transport-layer protocol provides connection-oriented, reliable delivery using sequence numbers and acknowledgments?",
    explanation:
      "TCP is connection-oriented and reliable; UDP is connectionless and best-effort.",
    options: [
      { text: "UDP", correct: false },
      { text: "TCP", correct: true },
      { text: "ICMP", correct: false },
      { text: "ARP", correct: false },
    ],
  },
  {
    slug: "q-slash29-hosts",
    topicCode: "1.6",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "How many usable host addresses does a /29 IPv4 subnet provide?",
    explanation:
      "A /29 leaves 3 host bits (2^3 = 8 addresses); subtracting the network and broadcast addresses leaves 6 usable hosts.",
    options: [
      { text: "6", correct: true },
      { text: "8", correct: false },
      { text: "14", correct: false },
      { text: "30", correct: false },
    ],
  },
  {
    slug: "q-ipv6-linklocal",
    topicCode: "1.9",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "An IPv6 address in the FE80::/10 range is what type of address?",
    explanation:
      "FE80::/10 is the link-local range, used for communication on a single link and never routed off it.",
    options: [
      { text: "Global unicast", correct: false },
      { text: "Link-local", correct: true },
      { text: "Unique local", correct: false },
      { text: "Multicast", correct: false },
    ],
  },
  {
    slug: "q-l2-mac-forwarding",
    topicCode: "1.1",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt:
      "Which device forwards frames within a LAN based on destination MAC addresses?",
    explanation:
      "A Layer 2 switch builds a MAC address table and forwards frames based on destination MAC.",
    options: [
      { text: "Router", correct: false },
      { text: "Layer 2 switch", correct: true },
      { text: "Firewall", correct: false },
      { text: "Access point", correct: false },
    ],
  },

  // ---- Domain 2: Network Access ----
  {
    slug: "q-dot1q-tagging",
    topicCode: "2.2",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt:
      "Which standard inserts a tag into an Ethernet frame to identify its VLAN on a trunk link?",
    explanation:
      "IEEE 802.1Q inserts a 4-byte VLAN tag into the frame header on trunk links.",
    options: [
      { text: "ISL", correct: false },
      { text: "802.1Q", correct: true },
      { text: "802.1X", correct: false },
      { text: "802.11", correct: false },
    ],
  },
  {
    slug: "q-lacp-etherchannel",
    topicCode: "2.4",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "Which protocol is the IEEE (open-standard) option for dynamically negotiating an EtherChannel?",
    explanation:
      "LACP (802.3ad) is the open standard; PAgP is the Cisco-proprietary equivalent.",
    options: [
      { text: "PAgP", correct: false },
      { text: "LACP", correct: true },
      { text: "CDP", correct: false },
      { text: "VTP", correct: false },
    ],
  },
  {
    slug: "q-stp-root-port",
    topicCode: "2.5",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "In Rapid PVST+, which port role provides the single best path toward the root bridge?",
    explanation:
      "Each non-root switch selects one root port — its lowest-cost path to the root bridge.",
    options: [
      { text: "Designated port", correct: false },
      { text: "Root port", correct: true },
      { text: "Alternate port", correct: false },
      { text: "Backup port", correct: false },
    ],
  },
  {
    slug: "q-lldp-open-standard",
    topicCode: "2.3",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which Layer 2 neighbor-discovery protocol is an open standard?",
    explanation:
      "LLDP (802.1AB) is vendor-neutral; CDP is Cisco-proprietary.",
    options: [
      { text: "CDP", correct: false },
      { text: "LLDP", correct: true },
      { text: "DTP", correct: false },
      { text: "VTP", correct: false },
    ],
  },

  // ---- Domain 3: IP Connectivity ----
  {
    slug: "q-ospf-ad",
    topicCode: "3.1",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "What is the default administrative distance of OSPF on a Cisco router?",
    explanation:
      "OSPF's default administrative distance is 110; EIGRP is 90 and RIP is 120.",
    options: [
      { text: "90", correct: false },
      { text: "100", correct: false },
      { text: "110", correct: true },
      { text: "120", correct: false },
    ],
  },
  {
    slug: "q-longest-prefix-match",
    topicCode: "3.2",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "When several routes in the table match a packet's destination, which rule selects the route used?",
    explanation:
      "The most specific route wins: longest prefix match is evaluated before administrative distance or metric.",
    options: [
      { text: "Lowest administrative distance", correct: false },
      { text: "Longest prefix match", correct: true },
      { text: "Lowest metric", correct: false },
      { text: "Highest interface bandwidth", correct: false },
    ],
  },
  {
    slug: "q-default-route",
    topicCode: "3.3",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt:
      "Which destination and mask define an IPv4 default route in a static route statement?",
    explanation:
      "0.0.0.0/0 matches all destinations and is used as the gateway of last resort.",
    options: [
      { text: "0.0.0.0 0.0.0.0", correct: true },
      { text: "255.255.255.255 0.0.0.0", correct: false },
      { text: "0.0.0.0 255.255.255.255", correct: false },
      { text: "127.0.0.1 255.0.0.0", correct: false },
    ],
  },
  {
    slug: "q-ospf-dr-bdr",
    topicCode: "3.4",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "On a broadcast (multi-access) segment, which OSPF roles are elected to reduce adjacency overhead?",
    explanation:
      "OSPF elects a Designated Router (DR) and Backup Designated Router (BDR) on broadcast networks.",
    options: [
      { text: "Active and Standby", correct: false },
      { text: "DR and BDR", correct: true },
      { text: "Master and Slave", correct: false },
      { text: "Primary and Secondary", correct: false },
    ],
  },

  // ---- Domain 4: IP Services ----
  {
    slug: "q-dns-resolution",
    topicCode: "4.3",
    format: "MCQ_SINGLE",
    difficulty: 1,
    prompt: "Which service resolves human-readable hostnames to IP addresses?",
    explanation: "DNS maps names such as example.com to IP addresses.",
    options: [
      { text: "DHCP", correct: false },
      { text: "DNS", correct: true },
      { text: "NTP", correct: false },
      { text: "SNMP", correct: false },
    ],
  },
  {
    slug: "q-ntp-clock",
    topicCode: "4.2",
    format: "MCQ_SINGLE",
    difficulty: 1,
    prompt: "Which protocol keeps device clocks synchronized across a network?",
    explanation: "NTP synchronizes time, which matters for logs and certificates.",
    options: [
      { text: "NTP", correct: true },
      { text: "SNMP", correct: false },
      { text: "TFTP", correct: false },
      { text: "SMTP", correct: false },
    ],
  },
  {
    slug: "q-syslog-severity-0",
    topicCode: "4.5",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "In syslog, which numeric severity level represents the most critical condition?",
    explanation:
      "Severity 0 (Emergencies) is the most severe; 7 (Debugging) is the least.",
    options: [
      { text: "0", correct: true },
      { text: "1", correct: false },
      { text: "5", correct: false },
      { text: "7", correct: false },
    ],
  },
  {
    slug: "q-pat-overload",
    topicCode: "4.1",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "Which address-translation approach lets many inside hosts share one public IP by tracking port numbers?",
    explanation:
      "PAT (NAT overload) multiplexes many private addresses onto one public address using unique port numbers.",
    options: [
      { text: "Static NAT", correct: false },
      { text: "PAT (NAT overload)", correct: true },
      { text: "Proxy ARP", correct: false },
      { text: "DNS round-robin", correct: false },
    ],
  },

  // ---- Domain 5: Security Fundamentals ----
  {
    slug: "q-standard-acl-source",
    topicCode: "5.6",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "A standard IPv4 ACL can match traffic based on which field only?",
    explanation:
      "Standard ACLs match on source IP address only; extended ACLs add destination, protocol, and ports.",
    options: [
      { text: "Source IP address", correct: true },
      { text: "Destination IP address", correct: false },
      { text: "TCP/UDP port", correct: false },
      { text: "MAC address", correct: false },
    ],
  },
  {
    slug: "q-dhcp-snooping",
    topicCode: "5.7",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which Layer 2 feature blocks responses from unauthorized DHCP servers?",
    explanation:
      "DHCP snooping trusts only designated ports for DHCP server responses, stopping rogue servers.",
    options: [
      { text: "Dynamic ARP Inspection", correct: false },
      { text: "DHCP snooping", correct: true },
      { text: "BPDU guard", correct: false },
      { text: "Storm control", correct: false },
    ],
  },
  {
    slug: "q-wpa3-strongest",
    topicCode: "5.9",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which of these wireless security standards is the most recent and secure?",
    explanation: "WPA3 is the newest standard, improving on WPA2 and the deprecated WEP/WPA.",
    options: [
      { text: "WEP", correct: false },
      { text: "WPA", correct: false },
      { text: "WPA2", correct: false },
      { text: "WPA3", correct: true },
    ],
  },
  {
    slug: "q-aaa-authorization",
    topicCode: "5.8",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "In AAA, which component determines which actions an authenticated user is permitted to perform?",
    explanation:
      "Authentication verifies identity, authorization grants permissions, and accounting records activity.",
    options: [
      { text: "Authentication", correct: false },
      { text: "Authorization", correct: true },
      { text: "Accounting", correct: false },
      { text: "Auditing", correct: false },
    ],
  },

  // ---- Domain 6: Automation and Programmability ----
  {
    slug: "q-rest-get",
    topicCode: "6.5",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which HTTP method is conventionally used to retrieve a resource in a REST API?",
    explanation:
      "GET retrieves; POST creates, PUT/PATCH update, and DELETE removes resources.",
    options: [
      { text: "GET", correct: true },
      { text: "POST", correct: false },
      { text: "PUT", correct: false },
      { text: "DELETE", correct: false },
    ],
  },
  {
    slug: "q-json-structure",
    topicCode: "6.7",
    format: "MCQ_SINGLE",
    difficulty: 1,
    prompt: "JSON primarily represents data as which of the following?",
    explanation:
      "JSON objects are collections of key-value pairs; values may be strings, numbers, arrays, booleans, null, or nested objects.",
    options: [
      { text: "Key-value pairs", correct: true },
      { text: "Fixed-width columns", correct: false },
      { text: "Compiled binary blobs", correct: false },
      { text: "Register offsets", correct: false },
    ],
  },
  {
    slug: "q-sdn-planes",
    topicCode: "6.2",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt:
      "Controller-based (software-defined) networking centralizes which plane away from individual devices?",
    explanation:
      "SDN separates the control plane (decision-making) from the data plane (forwarding), centralizing control.",
    options: [
      { text: "The control plane", correct: true },
      { text: "The data plane", correct: false },
      { text: "The optical plane", correct: false },
      { text: "The power plane", correct: false },
    ],
  },
  {
    slug: "q-config-mgmt-tools",
    topicCode: "6.6",
    format: "MCQ_MULTI",
    difficulty: 3,
    prompt:
      "Which of the following are configuration-management / infrastructure-automation tools? (Choose two.)",
    explanation:
      "Ansible and Terraform automate configuration and infrastructure; Wireshark is a packet analyzer and Nmap is a scanner.",
    options: [
      { text: "Ansible", correct: true },
      { text: "Terraform", correct: true },
      { text: "Wireshark", correct: false },
      { text: "Nmap", correct: false },
    ],
  },

  // ==== Expanded bank ====

  // ---- Domain 1: Network Fundamentals ----
  {
    slug: "q-router-role",
    topicCode: "1.1",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which device connects different IP networks and forwards packets between them?",
    explanation: "A router operates at Layer 3, choosing paths between separate IP networks.",
    options: [
      { text: "Router", correct: true },
      { text: "Layer 2 switch", correct: false },
      { text: "Hub", correct: false },
      { text: "Access point", correct: false },
    ],
  },
  {
    slug: "q-two-tier",
    topicCode: "1.2",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "A two-tier (collapsed core) campus design merges which two layers?",
    explanation: "In a collapsed core, the core and distribution functions run on the same devices, leaving access and core/distribution tiers.",
    options: [
      { text: "Core and distribution", correct: true },
      { text: "Access and distribution", correct: false },
      { text: "Access and core", correct: false },
      { text: "WAN and access", correct: false },
    ],
  },
  {
    slug: "q-single-mode-fiber",
    topicCode: "1.3",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which media supports the longest cable runs and is immune to electromagnetic interference?",
    explanation: "Single-mode fiber carries light over long distances and, being glass, is immune to EMI.",
    options: [
      { text: "Single-mode fiber", correct: true },
      { text: "Multimode fiber", correct: false },
      { text: "UTP copper", correct: false },
      { text: "Coaxial copper", correct: false },
    ],
  },
  {
    slug: "q-duplex-mismatch",
    topicCode: "1.4",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "A duplex mismatch between two connected switches most commonly produces which symptom?",
    explanation: "One side running full duplex while the other runs half duplex causes late collisions and error counters to climb.",
    options: [
      { text: "Late collisions and increasing errors", correct: true },
      { text: "A completely down link", correct: false },
      { text: "An IP address conflict", correct: false },
      { text: "A spanning-tree loop", correct: false },
    ],
  },
  {
    slug: "q-udp-voice",
    topicCode: "1.5",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which transport protocol is preferred for real-time voice and video?",
    explanation: "UDP's low overhead and lack of retransmission suit real-time traffic, where a late packet is worse than a lost one.",
    options: [
      { text: "UDP", correct: true },
      { text: "TCP", correct: false },
      { text: "ICMP", correct: false },
      { text: "FTP", correct: false },
    ],
  },
  {
    slug: "q-first-usable-26",
    topicCode: "1.6",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "What is the first usable host address in 192.168.5.64/26?",
    explanation: "The /26 subnet is 192.168.5.64–127; the network address is .64, so the first usable host is .65.",
    options: [
      { text: "192.168.5.65", correct: true },
      { text: "192.168.5.64", correct: false },
      { text: "192.168.5.1", correct: false },
      { text: "192.168.5.126", correct: false },
    ],
  },
  {
    slug: "q-slash27-in-24",
    topicCode: "1.6",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "How many /27 subnets can a single /24 network be divided into?",
    explanation: "Borrowing 3 bits (24→27) yields 2^3 = 8 subnets.",
    options: [
      { text: "8", correct: true },
      { text: "4", correct: false },
      { text: "16", correct: false },
      { text: "2", correct: false },
    ],
  },
  {
    slug: "q-private-range-multi",
    topicCode: "1.7",
    format: "MCQ_MULTI",
    difficulty: 2,
    prompt: "Which of the following are private IPv4 address ranges? (Choose two.)",
    explanation: "RFC 1918 defines 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16 as private. 8.8.8.0/24 is public and 172.32.0.0/12 is outside the private 172.16–31 range.",
    options: [
      { text: "10.0.0.0/8", correct: true },
      { text: "172.16.0.0/12", correct: true },
      { text: "8.8.8.0/24", correct: false },
      { text: "172.32.0.0/12", correct: false },
    ],
  },
  {
    slug: "q-ipv6-bits",
    topicCode: "1.8",
    format: "MCQ_SINGLE",
    difficulty: 1,
    prompt: "How many bits long is an IPv6 address?",
    explanation: "IPv6 addresses are 128 bits, written as eight 16-bit hextets.",
    options: [
      { text: "128", correct: true },
      { text: "32", correct: false },
      { text: "64", correct: false },
      { text: "256", correct: false },
    ],
  },
  {
    slug: "q-ipv6-compress",
    topicCode: "1.8",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "What is the fully compressed form of 2001:0db8:0000:0000:0000:0000:0000:0001?",
    explanation: "Leading zeros are dropped and one run of all-zero hextets is replaced with '::', giving 2001:db8::1.",
    options: [
      { text: "2001:db8::1", correct: true },
      { text: "2001:db8:0:1::", correct: false },
      { text: "2001::db8::1", correct: false },
      { text: "21:db8::1", correct: false },
    ],
  },
  {
    slug: "q-ipv6-ula",
    topicCode: "1.9",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which IPv6 address is a unique local address?",
    explanation: "Unique local addresses come from FC00::/7 — in practice FD00::/8 — and are not routed on the global internet.",
    options: [
      { text: "FD12:3456:789A::1", correct: true },
      { text: "FE80::1", correct: false },
      { text: "2001:db8::1", correct: false },
      { text: "FF02::1", correct: false },
    ],
  },
  {
    slug: "q-windows-ipconfig",
    topicCode: "1.10",
    format: "MCQ_SINGLE",
    difficulty: 1,
    prompt: "Which command displays IP configuration on a Windows client?",
    explanation: "ipconfig shows the Windows IP settings; ifconfig/ip addr are the Linux/macOS equivalents.",
    options: [
      { text: "ipconfig", correct: true },
      { text: "ifconfig", correct: false },
      { text: "show ip interface", correct: false },
      { text: "netsh route", correct: false },
    ],
  },
  {
    slug: "q-wifi-channels",
    topicCode: "1.11",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "In the 2.4 GHz band (North America), which set of channels is non-overlapping?",
    explanation: "Channels 1, 6, and 11 are spaced far enough apart to avoid overlapping in the 2.4 GHz band.",
    options: [
      { text: "1, 6, 11", correct: true },
      { text: "1, 5, 9", correct: false },
      { text: "1, 2, 3", correct: false },
      { text: "2, 7, 12", correct: false },
    ],
  },
  {
    slug: "q-containers",
    topicCode: "1.12",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which virtualization technology runs isolated applications that share a single host OS kernel?",
    explanation: "Containers share the host kernel and isolate user space, making them lighter than full virtual machines.",
    options: [
      { text: "Containers", correct: true },
      { text: "Virtual machines", correct: false },
      { text: "VRFs", correct: false },
      { text: "VLANs", correct: false },
    ],
  },
  {
    slug: "q-mac-aging",
    topicCode: "1.13",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "By default, how long does a Cisco switch keep an unused entry in its MAC address table?",
    explanation: "The default MAC address-table aging time is 300 seconds (5 minutes).",
    options: [
      { text: "300 seconds", correct: true },
      { text: "30 seconds", correct: false },
      { text: "60 seconds", correct: false },
      { text: "3600 seconds", correct: false },
    ],
  },

  // ---- Domain 2: Network Access ----
  {
    slug: "q-access-vlan-cmd",
    topicCode: "2.1",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which interface command places an access port into VLAN 10?",
    explanation: "After 'switchport mode access', 'switchport access vlan 10' assigns the port to VLAN 10.",
    options: [
      { text: "switchport access vlan 10", correct: true },
      { text: "switchport trunk vlan 10", correct: false },
      { text: "vlan 10 access", correct: false },
      { text: "switchport mode vlan 10", correct: false },
    ],
  },
  {
    slug: "q-root-bridge",
    topicCode: "2.5",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "How does spanning tree select the root bridge?",
    explanation: "The switch with the lowest bridge ID (priority, then MAC address) becomes the root bridge.",
    options: [
      { text: "Lowest bridge ID (priority, then MAC)", correct: true },
      { text: "Highest MAC address", correct: false },
      { text: "Highest port count", correct: false },
      { text: "Lowest IP address", correct: false },
    ],
  },
  {
    slug: "q-portfast",
    topicCode: "2.5",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "What does PortFast do on an access port?",
    explanation: "PortFast moves a port straight to forwarding, skipping the listening and learning states — for end-device ports only.",
    options: [
      { text: "Moves the port immediately to forwarding", correct: true },
      { text: "Blocks the port to prevent loops", correct: false },
      { text: "Forces the port to become a trunk", correct: false },
      { text: "Disables spanning tree globally", correct: false },
    ],
  },
  {
    slug: "q-wlc-splitmac",
    topicCode: "2.6",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "In a split-MAC wireless architecture, which device centrally manages the access points?",
    explanation: "A Wireless LAN Controller (WLC) handles management and control functions for lightweight APs.",
    options: [
      { text: "Wireless LAN Controller (WLC)", correct: true },
      { text: "Each autonomous AP itself", correct: false },
      { text: "The core router", correct: false },
      { text: "The DHCP server", correct: false },
    ],
  },
  {
    slug: "q-capwap",
    topicCode: "2.7",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which protocol tunnels control and data traffic between a lightweight AP and a WLC?",
    explanation: "CAPWAP (Control And Provisioning of Wireless Access Points) carries both control and data between AP and WLC.",
    options: [
      { text: "CAPWAP", correct: true },
      { text: "LWAPP over HTTP", correct: false },
      { text: "GRE only", correct: false },
      { text: "802.1Q", correct: false },
    ],
  },
  {
    slug: "q-ssh-vs-telnet",
    topicCode: "2.8",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which management protocol provides an encrypted remote CLI session?",
    explanation: "SSH encrypts the session; Telnet sends everything, including passwords, in clear text.",
    options: [
      { text: "SSH", correct: true },
      { text: "Telnet", correct: false },
      { text: "HTTP", correct: false },
      { text: "TFTP", correct: false },
    ],
  },
  {
    slug: "q-tacacs",
    topicCode: "2.8",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which AAA protocol is Cisco-oriented and separates authentication, authorization, and accounting into independent functions?",
    explanation: "TACACS+ separates AAA and encrypts the full payload; RADIUS combines authentication and authorization and encrypts only the password.",
    options: [
      { text: "TACACS+", correct: true },
      { text: "RADIUS", correct: false },
      { text: "LDAP", correct: false },
      { text: "Kerberos", correct: false },
    ],
  },
  {
    slug: "q-lacp-active",
    topicCode: "2.4",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which LACP mode actively sends packets to negotiate an EtherChannel?",
    explanation: "'active' initiates LACP negotiation; 'passive' only responds. Two passive ends never form a bundle.",
    options: [
      { text: "active", correct: true },
      { text: "passive", correct: false },
      { text: "on", correct: false },
      { text: "auto", correct: false },
    ],
  },

  // ---- Domain 3: IP Connectivity ----
  {
    slug: "q-route-code-o",
    topicCode: "3.1",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "In the routing table, what does the code 'O' indicate?",
    explanation: "'O' marks a route learned via OSPF. 'C' is connected, 'S' static, and 'D' is EIGRP.",
    options: [
      { text: "An OSPF route", correct: true },
      { text: "A connected route", correct: false },
      { text: "A static route", correct: false },
      { text: "An EIGRP route", correct: false },
    ],
  },
  {
    slug: "q-floating-static",
    topicCode: "3.3",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "What is the purpose of a floating static route?",
    explanation: "A floating static route is given a higher administrative distance so it only installs when the primary route fails — a backup path.",
    options: [
      { text: "To act as a backup for a primary route", correct: true },
      { text: "To load-balance across two links", correct: false },
      { text: "To advertise routes via OSPF", correct: false },
      { text: "To summarize multiple subnets", correct: false },
    ],
  },
  {
    slug: "q-ospf-adjacency",
    topicCode: "3.4",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which of these must match for two routers to form an OSPF neighbor adjacency?",
    explanation: "Area ID, hello/dead timers, subnet/mask, and authentication must agree. The OSPF process ID and router IDs need not match.",
    options: [
      { text: "Area ID and hello/dead timers", correct: true },
      { text: "OSPF process IDs", correct: false },
      { text: "Router IDs", correct: false },
      { text: "Interface bandwidths", correct: false },
    ],
  },
  {
    slug: "q-hsrp",
    topicCode: "3.5",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which first-hop redundancy protocol is Cisco-oriented and presents a virtual IP/MAC with active and standby routers?",
    explanation: "HSRP (Hot Standby Router Protocol) is Cisco's FHRP; VRRP is the open-standard equivalent and GLBP adds load balancing.",
    options: [
      { text: "HSRP", correct: true },
      { text: "VRRP", correct: false },
      { text: "STP", correct: false },
      { text: "LACP", correct: false },
    ],
  },

  // ---- Domain 4: IP Services ----
  {
    slug: "q-static-nat",
    topicCode: "4.1",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which NAT type creates a permanent one-to-one mapping between a private and a public address?",
    explanation: "Static NAT fixes a single inside address to a single outside address — useful for servers reachable from outside.",
    options: [
      { text: "Static NAT", correct: true },
      { text: "PAT (overload)", correct: false },
      { text: "Dynamic NAT pool", correct: false },
      { text: "Proxy ARP", correct: false },
    ],
  },
  {
    slug: "q-snmp-trap",
    topicCode: "4.4",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which SNMP message does an agent send unsolicited to notify the manager of an event?",
    explanation: "A trap is pushed by the agent when an event occurs; get/set are initiated by the manager.",
    options: [
      { text: "Trap", correct: true },
      { text: "Get", correct: false },
      { text: "Set", correct: false },
      { text: "Walk", correct: false },
    ],
  },
  {
    slug: "q-syslog-warning",
    topicCode: "4.5",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which syslog severity level number corresponds to 'Warnings'?",
    explanation: "Levels run 0 Emergencies, 1 Alerts, 2 Critical, 3 Errors, 4 Warnings, 5 Notifications, 6 Informational, 7 Debugging.",
    options: [
      { text: "4", correct: true },
      { text: "2", correct: false },
      { text: "6", correct: false },
      { text: "7", correct: false },
    ],
  },
  {
    slug: "q-ip-helper",
    topicCode: "4.6",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which interface command lets a router relay DHCP broadcasts to a server on another subnet?",
    explanation: "'ip helper-address <server>' forwards DHCP (and a few other) broadcasts as unicast to the specified server.",
    options: [
      { text: "ip helper-address", correct: true },
      { text: "ip dhcp relay", correct: false },
      { text: "ip forward-protocol dhcp", correct: false },
      { text: "ip dhcp pool", correct: false },
    ],
  },
  {
    slug: "q-qos-shaping",
    topicCode: "4.7",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which QoS mechanism buffers excess traffic to smooth it to a target rate rather than dropping it?",
    explanation: "Shaping queues/buffers traffic above the rate; policing instead drops (or re-marks) it.",
    options: [
      { text: "Shaping", correct: true },
      { text: "Policing", correct: false },
      { text: "Classification", correct: false },
      { text: "Marking", correct: false },
    ],
  },
  {
    slug: "q-ssh-keys",
    topicCode: "4.8",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "What must be generated on a router before SSH can be enabled?",
    explanation: "SSH needs RSA (crypto) keys — generated with 'crypto key generate rsa' — along with a hostname and domain name.",
    options: [
      { text: "RSA crypto keys", correct: true },
      { text: "A DHCP pool", correct: false },
      { text: "An access list", correct: false },
      { text: "A loopback interface", correct: false },
    ],
  },
  {
    slug: "q-dns-a-record",
    topicCode: "4.3",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which DNS record type maps a hostname to an IPv4 address?",
    explanation: "An A record maps a name to an IPv4 address; AAAA maps to IPv6, CNAME is an alias, and MX points to mail servers.",
    options: [
      { text: "A", correct: true },
      { text: "AAAA", correct: false },
      { text: "CNAME", correct: false },
      { text: "MX", correct: false },
    ],
  },

  // ---- Domain 5: Security Fundamentals ----
  {
    slug: "q-vulnerability",
    topicCode: "5.1",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "A weakness in a system that could be taken advantage of is best described as a:",
    explanation: "A vulnerability is the weakness; a threat is the potential danger, and an exploit is the method used against the vulnerability.",
    options: [
      { text: "Vulnerability", correct: true },
      { text: "Threat", correct: false },
      { text: "Exploit", correct: false },
      { text: "Mitigation", correct: false },
    ],
  },
  {
    slug: "q-enable-secret",
    topicCode: "5.3",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which command sets an encrypted password to protect privileged EXEC mode?",
    explanation: "'enable secret' stores a hashed password; 'enable password' stores it weakly (or in clear text).",
    options: [
      { text: "enable secret", correct: true },
      { text: "enable password", correct: false },
      { text: "service password", correct: false },
      { text: "login local", correct: false },
    ],
  },
  {
    slug: "q-mfa",
    topicCode: "5.4",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which is an example of multifactor authentication?",
    explanation: "MFA combines factors of different types — here 'something you know' (password) plus 'something you have' (a token code).",
    options: [
      { text: "A password plus a one-time code from a token app", correct: true },
      { text: "A password and a security question", correct: false },
      { text: "Two different passwords", correct: false },
      { text: "A longer, more complex password", correct: false },
    ],
  },
  {
    slug: "q-site-to-site-vpn",
    topicCode: "5.5",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which VPN type connects two entire sites' networks across the internet, transparent to end hosts?",
    explanation: "A site-to-site VPN links networks via gateways; a remote-access VPN connects an individual client device.",
    options: [
      { text: "Site-to-site VPN", correct: true },
      { text: "Remote-access VPN", correct: false },
      { text: "Clientless SSL VPN", correct: false },
      { text: "GRE without IPsec", correct: false },
    ],
  },
  {
    slug: "q-standard-acl-placement",
    topicCode: "5.6",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Where should a standard ACL generally be placed?",
    explanation: "Because a standard ACL matches only source addresses, placing it near the destination avoids unintentionally filtering traffic to other networks.",
    options: [
      { text: "As close to the destination as possible", correct: true },
      { text: "As close to the source as possible", correct: false },
      { text: "On the core router only", correct: false },
      { text: "On every interface in the path", correct: false },
    ],
  },
  {
    slug: "q-dai",
    topicCode: "5.7",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which Layer 2 security feature validates ARP packets against the DHCP snooping binding table?",
    explanation: "Dynamic ARP Inspection (DAI) drops ARP packets whose IP-to-MAC binding doesn't match the snooping table, stopping ARP spoofing.",
    options: [
      { text: "Dynamic ARP Inspection", correct: true },
      { text: "Port security", correct: false },
      { text: "BPDU guard", correct: false },
      { text: "DHCP snooping alone", correct: false },
    ],
  },
  {
    slug: "q-port-security-default",
    topicCode: "5.7",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "What is the default violation action for switchport port security?",
    explanation: "The default violation mode is shutdown, which err-disables the port until it's manually recovered.",
    options: [
      { text: "Shutdown (err-disable the port)", correct: true },
      { text: "Protect (silently drop)", correct: false },
      { text: "Restrict (drop and log)", correct: false },
      { text: "Reset the switch", correct: false },
    ],
  },
  {
    slug: "q-wpa2-psk",
    topicCode: "5.10",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "WPA2-Personal authenticates wireless clients using what?",
    explanation: "WPA2-Personal (WPA2-PSK) uses a shared pre-shared key; WPA2-Enterprise instead uses 802.1X/RADIUS.",
    options: [
      { text: "A pre-shared key (PSK)", correct: true },
      { text: "A RADIUS server and 802.1X", correct: false },
      { text: "A digital certificate per user", correct: false },
      { text: "A MAC address filter", correct: false },
    ],
  },

  // ---- Domain 6: Automation and Programmability ----
  {
    slug: "q-automation-benefit",
    topicCode: "6.1",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "What is a primary benefit of network automation?",
    explanation: "Automation applies configuration consistently and repeatably at scale, reducing human error and speeding changes.",
    options: [
      { text: "Consistent, repeatable configuration with fewer human errors", correct: true },
      { text: "It removes the need for any IP addressing", correct: false },
      { text: "It eliminates the need for switches", correct: false },
      { text: "It encrypts all traffic automatically", correct: false },
    ],
  },
  {
    slug: "q-sdn-northbound",
    topicCode: "6.3",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "In an SDN architecture, northbound APIs connect the controller to what?",
    explanation: "Northbound APIs face applications/orchestration above the controller; southbound APIs face the network devices below.",
    options: [
      { text: "Applications and orchestration systems", correct: true },
      { text: "Individual switches and routers", correct: false },
      { text: "End-user laptops", correct: false },
      { text: "The physical cabling", correct: false },
    ],
  },
  {
    slug: "q-ml-networkops",
    topicCode: "6.4",
    format: "MCQ_SINGLE",
    difficulty: 2,
    prompt: "Which best describes machine learning in network operations?",
    explanation: "Machine learning builds models from data to improve predictions (e.g., anomaly detection) without being explicitly programmed for each case.",
    options: [
      { text: "Systems that improve predictions from data without explicit rules", correct: true },
      { text: "Manually writing an ACL for every host", correct: false },
      { text: "A protocol that replaces OSPF", correct: false },
      { text: "A type of physical cabling standard", correct: false },
    ],
  },
  {
    slug: "q-ansible-agentless",
    topicCode: "6.6",
    format: "MCQ_SINGLE",
    difficulty: 3,
    prompt: "Which configuration-management tool is agentless and uses YAML playbooks over SSH?",
    explanation: "Ansible is agentless and pushes YAML playbooks over SSH; Puppet and Chef traditionally use agents.",
    options: [
      { text: "Ansible", correct: true },
      { text: "Puppet", correct: false },
      { text: "Chef", correct: false },
      { text: "SNMP", correct: false },
    ],
  },
  {
    slug: "q-json-object",
    topicCode: "6.7",
    format: "MCQ_SINGLE",
    difficulty: 1,
    prompt: "In JSON, which characters enclose an object?",
    explanation: "JSON objects are wrapped in curly braces { }; square brackets [ ] denote arrays.",
    options: [
      { text: "Curly braces { }", correct: true },
      { text: "Square brackets [ ]", correct: false },
      { text: "Parentheses ( )", correct: false },
      { text: "Angle brackets < >", correct: false },
    ],
  },
];
