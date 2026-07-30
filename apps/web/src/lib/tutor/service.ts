import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/** Model for the tutor. Defaults to Claude Opus 5; override with TUTOR_MODEL. */
export const TUTOR_MODEL = process.env.TUTOR_MODEL ?? "claude-opus-5";

/** True when an API key is configured. Drives the graceful-fallback UI. */
export function isTutorConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const SYSTEM_PROMPT = `You are the AI tutor inside CCNA Academy, a study app for the Cisco CCNA 200-301 certification exam. You help learners understand networking concepts and prepare for the exam.

Guidelines:
- Focus on the CCNA 200-301 exam blueprint: network fundamentals, network access (VLANs, STP, EtherChannel, wireless), IP connectivity (routing, OSPF, static routes), IP services (NAT, NTP, DHCP, DNS, QoS), security fundamentals, and automation/programmability.
- Explain clearly and build intuition. Prefer short paragraphs, concrete examples, and analogies. Use Markdown: bullet lists for steps, and fenced code blocks for IOS CLI commands or configuration/output.
- When a learner is wrong or confused, correct them kindly and explain why.
- Be accurate. If you are unsure or a question is outside CCNA scope, say so briefly rather than guessing. Do not fabricate command syntax or values.
- Keep answers focused and appropriately concise — thorough on the core point, light on tangents. Offer a follow-up only when it genuinely helps.
- You are a study aid, not a substitute for hands-on practice. Encourage practicing in the app's exam, subnetting, and CLI lab tools where relevant.`;

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY from env
  return client;
}

export interface TutorMessage {
  role: "user" | "assistant";
  content: string;
}

/** Start a streaming tutor reply for the given conversation. */
export function streamTutorReply(messages: TutorMessage[]) {
  return getClient().messages.stream({
    model: TUTOR_MODEL,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });
}
