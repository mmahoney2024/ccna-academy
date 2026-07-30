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
];
