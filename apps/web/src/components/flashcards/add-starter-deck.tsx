"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AddStarterDeck({ label = "Add the starter deck" }: { label?: string }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  async function add() {
    setAdding(true);
    try {
      await fetch("/api/flashcards/seed", { method: "POST" });
      router.refresh();
    } catch {
      setAdding(false);
    }
  }

  return (
    <button
      type="button"
      onClick={add}
      disabled={adding}
      className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
    >
      {adding ? "Adding…" : label}
    </button>
  );
}
