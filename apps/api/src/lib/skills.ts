// Made by Hexo
import { MAX_SKILLS } from "@fastwork/shared";

/** Splits the stored comma-separated skills into a unique list of skill names. */
export function splitSkills(value: string | null): string[] {
  if (!value) {
    return [];
  }

  const skills: string[] = [];
  const seen = new Set<string>();

  for (const part of value.split(",")) {
    const skill = part.trim();

    if (!skill) {
      continue;
    }

    const key = skill.toLowerCase();

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    skills.push(skill);

    if (skills.length >= MAX_SKILLS) {
      break;
    }
  }

  return skills;
}

/** Normalizes a skill list into the comma-separated value stored in the database. */
export function joinSkills(skills: string[]): string | null {
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const skill of skills) {
    const trimmed = skill.trim();

    if (!trimmed) {
      continue;
    }

    const key = trimmed.toLowerCase();

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    unique.push(trimmed);
  }

  return unique.length > 0 ? unique.join(", ") : null;
}
