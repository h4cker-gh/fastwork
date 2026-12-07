// Made by Hexo

/**
 * Money is stored as a 32-bit integer (cents) by Prisma/SQLite, whose maximum
 * value is 2_147_483_647. We keep a small margin below that limit so wallet
 * increments never overflow when combined with an existing balance.
 */
export const MAX_MONEY_CENTS = 2_000_000_000;

/** Highest page number accepted by paginated endpoints (keeps `skip` in range). */
export const MAX_PAGE = 100_000;

/** Highest `limit` accepted by statement/report listings. */
export const MAX_LIST_LIMIT = 200;
