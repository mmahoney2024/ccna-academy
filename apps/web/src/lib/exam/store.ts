"use client";

import { create } from "zustand";
import type { ExamQuestion, ExamState } from "@ccna/core/exam-engine";
import {
  createExamState,
  goTo as goToState,
  next as nextState,
  prev as prevState,
  toggleFlag as toggleFlagState,
  toggleOption as toggleOptionState,
} from "@ccna/core/exam-engine";

const progressKey = (id: string) => `ccna-exam:${id}`;

interface SavedProgress {
  responses: Record<string, string[]>;
  flagged: string[];
}

function saveProgress(id: string, state: ExamState): void {
  try {
    const payload: SavedProgress = {
      responses: state.responses,
      flagged: state.flagged,
    };
    localStorage.setItem(progressKey(id), JSON.stringify(payload));
  } catch {
    /* storage unavailable — progress simply won't survive a refresh */
  }
}

function loadProgress(id: string): SavedProgress | null {
  try {
    const raw = localStorage.getItem(progressKey(id));
    return raw ? (JSON.parse(raw) as SavedProgress) : null;
  } catch {
    return null;
  }
}

export function clearProgress(id: string): void {
  try {
    localStorage.removeItem(progressKey(id));
  } catch {
    /* ignore */
  }
}

export interface LoadArgs {
  sessionId: string;
  questions: ExamQuestion[];
  startedAt: number;
  timeLimitMs: number;
  passThresholdPct: number;
}

interface ExamStore {
  sessionId: string | null;
  state: ExamState | null;
  load: (args: LoadArgs) => void;
  toggleOption: (questionId: string, optionId: string) => void;
  toggleFlag: (questionId: string) => void;
  goTo: (index: number) => void;
  next: () => void;
  prev: () => void;
  clear: () => void;
}

export const useExamStore = create<ExamStore>((set) => ({
  sessionId: null,
  state: null,

  load: ({ sessionId, questions, startedAt, timeLimitMs, passThresholdPct }) => {
    let state = createExamState({
      questions,
      startedAt,
      timeLimitMs,
      passThresholdPct,
    });
    const saved = loadProgress(sessionId);
    if (saved) {
      state = {
        ...state,
        responses: saved.responses ?? {},
        flagged: saved.flagged ?? [],
      };
    }
    set({ sessionId, state });
  },

  toggleOption: (questionId, optionId) =>
    set((s) => {
      if (!s.state || !s.sessionId) return s;
      const state = toggleOptionState(s.state, questionId, optionId);
      saveProgress(s.sessionId, state);
      return { state };
    }),

  toggleFlag: (questionId) =>
    set((s) => {
      if (!s.state || !s.sessionId) return s;
      const state = toggleFlagState(s.state, questionId);
      saveProgress(s.sessionId, state);
      return { state };
    }),

  goTo: (index) =>
    set((s) => (s.state ? { state: goToState(s.state, index) } : s)),
  next: () => set((s) => (s.state ? { state: nextState(s.state) } : s)),
  prev: () => set((s) => (s.state ? { state: prevState(s.state) } : s)),

  clear: () =>
    set((s) => {
      if (s.sessionId) clearProgress(s.sessionId);
      return { sessionId: null, state: null };
    }),
}));
