// Made by Hexo
import { MAX_SKILLS, MAX_SKILL_LENGTH } from "@fastwork/shared";

/** Trims a skill and collapses internal whitespace. */
export function normalizeSkill(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/** Case-insensitive comparison key for a skill. */
function skillKey(value: string): string {
  return normalizeSkill(value).toLowerCase();
}

/** Checks whether the list already contains the given skill, ignoring case. */
export function hasSkill(skills: string[], value: string): boolean {
  const key = skillKey(value);
  return skills.some((skill) => skillKey(skill) === key);
}

/** Parses a comma-separated string into a clean, deduplicated skill list. */
export function parseSkills(value: string): string[] {
  const parsed: string[] = [];

  for (const part of value.split(",")) {
    const skill = normalizeSkill(part);

    if (!skill || skill.length > MAX_SKILL_LENGTH || hasSkill(parsed, skill)) {
      continue;
    }

    parsed.push(skill);
  }

  return parsed.slice(0, MAX_SKILLS);
}

/** Adds a skill, enforcing the length limit and case-insensitive dedupe. */
export function addSkill(skills: string[], value: string): string[] {
  const skill = normalizeSkill(value);

  if (
    !skill ||
    skill.length > MAX_SKILL_LENGTH ||
    skills.length >= MAX_SKILLS ||
    hasSkill(skills, skill)
  ) {
    return skills;
  }

  return [...skills, skill];
}

/** Removes a skill by value, ignoring case. */
export function removeSkill(skills: string[], value: string): string[] {
  const key = skillKey(value);
  return skills.filter((skill) => skillKey(skill) !== key);
}
