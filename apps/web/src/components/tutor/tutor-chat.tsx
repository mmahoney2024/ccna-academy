"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown, { type Components } from "react-markdown";
import { Card } from "@/components/ui";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Explain the difference between a collision domain and a broadcast domain.",
  "How does OSPF choose the designated router?",
  "Walk me through subnetting 192.168.1.0/24 into 4 subnets.",
  "What's the difference between an access port and a trunk port?",
];

const MARKDOWN: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-5">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} className="text-primary underline" target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
  code: ({ className, children }) => {
    const inline = !className;
    if (inline) {
      return (
        <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground">
          {children}
        </code>
      );
    }
    return <code className="font-mono text-[0.85em]">{children}</code>;
  },
  pre: ({ children }) => (
    <pre className="mb-2 overflow-x-auto rounded-md bg-slate-950 p-3 text-slate-100">
      {children}
    </pre>
  ),
};

function SetupCard() {
  return (
    <Card className="mx-auto max-w-lg">
      <h2 className="text-base font-semibold text-foreground">AI tutor isn&apos;t configured yet</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The tutor uses the Claude API. To enable it, add an{" "}
        <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">ANTHROPIC_API_KEY</code>{" "}
        to <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">apps/web/.env</code>{" "}
        and restart the dev server:
      </p>
      <pre className="mt-3 overflow-x-auto rounded-md bg-slate-950 p-3 text-sm text-slate-100">
        <code>ANTHROPIC_API_KEY=&quot;sk-ant-...&quot;</code>
      </pre>
      <p className="mt-3 text-xs text-muted-foreground">
        Get a key from the Anthropic Console. Everything else in the app works without it.
      </p>
    </Card>
  );
}

export function TutorChat({ configured }: { configured: boolean }) {
  const [available, setAvailable] = useState(configured);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const next: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });

      if (res.status === 503) {
        setAvailable(false);
        setMessages(messages);
        return;
      }
      if (!res.ok || !res.body) {
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = {
            role: "assistant",
            content: "_Something went wrong. Please try again._",
          };
          return copy;
        });
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: acc };
          return copy;
        });
      }
    } catch {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          content: "_Network error. Please try again._",
        };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  if (!available) return <SetupCard />;

  return (
    <div className="mx-auto flex h-[calc(100vh-12rem)] max-w-3xl flex-col">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pb-4">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Ask your CCNA tutor</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Explanations, walkthroughs, and answers for the 200-301 exam.
              </p>
            </div>
            <div className="grid w-full gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="rounded-lg border border-border bg-card p-3 text-left text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
          >
            {m.role === "user" ? (
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                {m.content}
              </div>
            ) : (
              <div className="max-w-[90%] rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 text-sm text-foreground">
                {m.content ? (
                  <ReactMarkdown components={MARKDOWN}>{m.content}</ReactMarkdown>
                ) : (
                  <span className="inline-flex gap-1 text-muted-foreground">
                    <span className="animate-pulse">Thinking…</span>
                  </span>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <form onSubmit={onSubmit} className="border-t border-border pt-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            placeholder="Ask about any CCNA topic…"
            className="max-h-32 flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-ring"
          />
          <button
            type="submit"
            disabled={streaming || input.trim().length === 0}
            className="shrink-0 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            Send
          </button>
        </div>
        <p className="mt-1.5 text-center text-xs text-muted-foreground">
          The tutor can make mistakes. Verify important details.
        </p>
      </form>
    </div>
  );
}
