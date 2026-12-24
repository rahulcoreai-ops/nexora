"use client";

interface FollowUpSuggestionsProps {
  suggestions: readonly string[];
  disabled?: boolean;
  onSelect: (suggestion: string) => void;
}

export function FollowUpSuggestions({
  suggestions,
  disabled = false,
  onSelect,
}: FollowUpSuggestionsProps) {
  if (suggestions.length === 0) return null;

  return (
    <div
      data-testid="follow-up-suggestions"
      className="flex flex-wrap items-center gap-2 pt-2"
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-nx-text-muted">
        Follow-ups
      </span>
      {suggestions.map((item) => (
        <button
          key={item}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(item)}
          className="nx-glass-pill cursor-pointer rounded-full border border-nx-border-strong/75 px-3 py-1 text-[11.5px] text-nx-text-secondary transition-colors hover:border-nx-accent/55 hover:text-nx-text-primary disabled:opacity-50"
        >
          {item}
        </button>
      ))}
    </div>
  );
}
