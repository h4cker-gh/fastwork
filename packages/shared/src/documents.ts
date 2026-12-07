// Made by Hexo
import { z } from "zod";

export const PHONE_MESSAGE = "Informe um telefone válido com DDD.";
export const CPF_MESSAGE = "Informe um CPF válido.";

/** Keeps only the digits of a value. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Brazilian phone: 10 digits (landline) or 11 digits (mobile) with a valid DDD. */
export function isValidPhone(value: string): boolean {
  const digits = digitsOnly(value);

  if (digits.length !== 10 && digits.length !== 11) {
    return false;
  }

  const ddd = Number(digits.slice(0, 2));

  if (ddd < 11 || ddd > 99) {
    return false;
  }

  const subscriberFirstDigit = digits[2];

  return digits.length === 11
    ? subscriberFirstDigit === "9"
    : /^[2-5]$/.test(subscriberFirstDigit);
}

/** Formats a phone as `(11) 91234-5678` or `(11) 1234-5678`. */
export function formatPhone(value: string): string {
  const digits = digitsOnly(value).slice(0, 11);

  if (digits.length <= 2) {
    return digits;
  }

  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }

  const splitAt = digits.length === 11 ? 7 : 6;

  return `(${digits.slice(0, 2)}) ${digits.slice(2, splitAt)}-${digits.slice(splitAt)}`;
}

/** Validates a Brazilian CPF, including the two check digits. */
export function isValidCpf(value: string): boolean {
  const digits = digitsOnly(value);

  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  const checkDigit = (length: number): number => {
    let sum = 0;

    for (let index = 0; index < length; index += 1) {
      sum += Number(digits[index]) * (length + 1 - index);
    }

    const rest = (sum * 10) % 11;

    return rest === 10 ? 0 : rest;
  };

  return checkDigit(9) === Number(digits[9]) && checkDigit(10) === Number(digits[10]);
}

/** Formats a CPF as `123.456.789-09`. */
export function formatCpf(value: string): string {
  const digits = digitsOnly(value).slice(0, 11);

  return digits
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
}

export const phoneSchema = z
  .string()
  .trim()
  .refine(isValidPhone, PHONE_MESSAGE)
  .transform(digitsOnly);

export const cpfSchema = z
  .string()
  .trim()
  .refine(isValidCpf, CPF_MESSAGE)
  .transform(digitsOnly);
