"use client";

import { useState } from "react";

interface Challenge {
  id: string;
  category: "Prompt Writing" | "AI Knowledge Quiz" | "Scenario Exercise";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  title: string;
  instructions: string;
  options?: string[];
  correctIndex?: number;
}

const CHALLENGES: readonly Challenge[] = [
  {
    id: "prac-1",
    category: "Prompt Writing",
    difficulty: "Beginner",
    title: "Constraint-Driven Summary Prompt",
    instructions:
      "Write a prompt asking an AI to summarize a quarterly report in 3 bullet points under 60 words with a JSON output schema.",
  },
  {
    id: "prac-2",
    category: "AI Knowledge Quiz",
    difficulty: "Intermediate",
    title: "Context Window & Grounding",
    instructions: "Which practice best reduces fabricated citations in an AI workspace?",
    options: [
      "Increase temperature to 1.0",
      "Separate retrieved source excerpts from generated interpretation and validate URLs",
      "Hide all source domains from the user",
    ],
    correctIndex: 1,
  },
  {
    id: "prac-3",
    category: "Scenario Exercise",
    difficulty: "Advanced",
    title: "Human-in-the-Loop Approval Design",
    instructions:
      "Outline what checks should run before an agent applies a destructive code diff.",
  },
];

export function PortalPracticeLab() {
  const [selectedId, setSelectedId] = useState(CHALLENGES[0].id);
  const [answer, setAnswer] = useState("");
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [evaluation, setEvaluation] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ title: string; score: string }>>([]);

  const active = CHALLENGES.find((c) => c.id === selectedId) ?? CHALLENGES[0];

  const handleEvaluate = () => {
    if (active.options) {
      const correct = selectedOpt === active.correctIndex;
      const score = correct ? "100%" : "50%";
      setEvaluation(
        correct
          ? "Demo Evaluation (100%): Correct — separating retrieved sources from interpretation prevents citation drift."
          : "Demo Evaluation (50%): Review how source validation and separation prevent fabricated citations.",
      );
      setHistory((prev) => [{ title: active.title, score }, ...prev].slice(0, 5));
      return;
    }

    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    const score = words >= 8 ? "90%" : "60%";
    setEvaluation(
      `Demo Evaluation (${score}): Checked ${words} words locally (no live AI grading connected). Include explicit constraints, format, and verification criteria for higher clarity.`,
    );
    setHistory((prev) => [{ title: active.title, score }, ...prev].slice(0, 5));
  };

  return (
    <div data-testid="portal-practice-lab" className="grid gap-5 lg:grid-cols-[0.85fr_1.35fr]">
      <div className="space-y-3">
        {CHALLENGES.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => {
              setSelectedId(ch.id);
              setEvaluation(null);
            }}
            className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
              ch.id === active.id
                ? "border-nx-accent bg-nx-accent/10"
                : "border-nx-border/75 bg-nx-surface/65 hover:border-nx-accent/45"
            }`}
          >
            <span className="font-mono text-[10px] uppercase text-nx-accent">
              {ch.category} · {ch.difficulty}
            </span>
            <p className="mt-1 font-heading text-[14px] font-semibold text-nx-text-primary">
              {ch.title}
            </p>
          </button>
        ))}

        {history.length > 0 ? (
          <div className="rounded-2xl border border-nx-border/75 bg-nx-surface/50 p-4 text-[11.5px]">
            <p className="font-mono text-[10px] uppercase text-nx-text-muted">
              Practice History (Local Demo)
            </p>
            <ul className="mt-2 space-y-1">
              {history.map((h, i) => (
                <li key={i} className="flex justify-between text-nx-text-secondary">
                  <span className="truncate">{h.title}</span>
                  <span className="font-mono text-nx-accent">{h.score}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="space-y-4 rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-5">
        <span className="font-mono text-[10px] uppercase text-nx-accent">
          {active.category} · {active.difficulty}
        </span>
        <h2 className="font-heading text-lg font-semibold">{active.title}</h2>
        <p className="text-[13px] leading-relaxed text-nx-text-secondary">
          {active.instructions}
        </p>

        {active.options ? (
          <div className="space-y-2">
            {active.options.map((opt, idx) => (
              <label
                key={idx}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-nx-border/75 bg-nx-bg/50 px-3.5 py-2.5 text-[12.5px]"
              >
                <input
                  type="radio"
                  name="quiz-opt"
                  checked={selectedOpt === idx}
                  onChange={() => setSelectedOpt(idx)}
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        ) : (
          <textarea
            rows={5}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write your prompt or solution here..."
            aria-label="Practice answer editor"
            className="w-full rounded-xl border border-nx-border-strong bg-nx-bg p-3 text-[13px] text-nx-text-primary focus:border-nx-accent focus:outline-none"
          />
        )}

        <button
          type="button"
          data-testid="practice-evaluate-btn"
          onClick={handleEvaluate}
          className="cursor-pointer rounded-full bg-nx-accent px-5 py-2 text-[12px] font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover"
        >
          Run Demo Evaluation
        </button>

        {evaluation ? (
          <div
            data-testid="practice-eval-result"
            className="rounded-xl border border-nx-accent/40 bg-nx-bg/60 p-3.5 text-[12.5px] text-nx-text-primary"
          >
            {evaluation}
          </div>
        ) : null}
      </div>
    </div>
  );
}
