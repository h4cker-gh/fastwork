// Made by Hexo

/**
 * Builds a valid CPF from a numeric seed. Test-only helper: never use it to
 * create real documents.
 */
export function makeCpf(seed: number): string {
  const base = String(Math.abs(seed) % 1_000_000_000)
    .padStart(9, "0")
    .slice(0, 9);
  const digits = base.split("").map(Number);

  const checkDigit = (length: number): number => {
    let sum = 0;

    for (let index = 0; index < length; index += 1) {
      sum += digits[index] * (length + 1 - index);
    }

    const rest = (sum * 10) % 11;

    return rest === 10 ? 0 : rest;
  };

  digits.push(checkDigit(9));
  digits.push(checkDigit(10));

  return digits.join("");
}

/** A valid Brazilian mobile phone used by the test helpers. */
export const TEST_PHONE = "11987654321";
