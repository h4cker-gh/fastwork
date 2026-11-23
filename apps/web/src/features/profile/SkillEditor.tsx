// Made by Hexo
import { MAX_SKILLS } from "@fastwork/shared";
import { Plus, X } from "lucide-react";
import { useId, type ChangeEvent, type KeyboardEvent } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../../components/ui/Button";
import { addSkill, parseSkills, removeSkill } from "./skills";

type SkillEditorProps = {
  value: string[];
  onChange: (skills: string[]) => void;
  /** Uncommitted text, owned by the parent so a save can include it. */
  draft: string;
  onDraftChange: (draft: string) => void;
  error?: string;
};

/** Chip editor for comma-separated skills. */
export function SkillEditor({
  value,
  onChange,
  draft,
  onDraftChange,
  error,
}: SkillEditorProps) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const atLimit = value.length >= MAX_SKILLS;

  function commitDraft() {
    if (!draft.trim() || atLimit) {
      return;
    }

    const next = parseSkills(draft).reduce((skills, skill) => addSkill(skills, skill), value);

    if (next !== value) {
      onChange(next);
    }

    onDraftChange("");
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;

    if (!raw.includes(",")) {
      onDraftChange(raw);
      return;
    }

    const segments = raw.split(",");
    const remainder = segments.pop() ?? "";
    const next = segments.reduce(
      (skills, segment) => addSkill(skills, segment),
      value,
    );

    if (next !== value) {
      onChange(next);
    }

    onDraftChange(remainder);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
    }
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-foreground">
        Habilidades
      </label>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Ex.: React, Node.js, Design"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hintId}
          className={cn(
            "block h-11 w-full flex-1 rounded-xl border border-input bg-card px-3.5 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:bg-surface",
            error && "border-danger focus:border-danger focus:ring-danger/15",
          )}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={commitDraft}
          disabled={atLimit || !draft.trim()}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Adicionar
        </Button>
      </div>

      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2 pt-1">
          {value.map((skill) => (
            <li
              key={skill}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-sm text-foreground ring-1 ring-inset ring-border"
            >
              {skill}
              <button
                type="button"
                onClick={() => onChange(removeSkill(value, skill))}
                aria-label={`Remover habilidade ${skill}`}
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between gap-2 pt-0.5">
        {error ? (
          <p id={errorId} className="text-xs font-medium text-danger">
            {error}
          </p>
        ) : (
          <p id={hintId} className="text-xs text-muted-foreground">
            Até 10 habilidades, separadas por vírgula
          </p>
        )}
        <span className="text-xs tabular-nums text-muted-foreground">
          {value.length}/{MAX_SKILLS}
        </span>
      </div>
    </div>
  );
}
