const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR");

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

const monthYearFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});

/** Formats integer cents as Brazilian real. */
export function formatCents(value: number): string {
  return currencyFormatter.format(value / 100);
}

/** Formats an ISO date as dd/mm/yyyy. */
export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}

/** Formats an ISO date with hours and minutes. */
export function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value));
}

/** Formats an ISO date as "membro desde mês de ano". */
export function formatMemberSince(value: string): string {
  return `Membro desde ${monthYearFormatter.format(new Date(value))}`;
}
