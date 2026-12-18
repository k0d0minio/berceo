import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Spec (JAM-945): the overview's « Paiements récents » is the night passes plus
 * the registration fees paid after `recentPaymentCutoff(now)`, and « Comptes
 * récents » lists the five newest accounts, never a deleted one. The database is
 * mocked at `@/db`; each query's WHERE is rendered to SQL and read.
 */

const m = vi.hoisted(() => ({
  results: new Map<string, unknown[]>(),
  wheres: [] as { table: string; condition: unknown }[],
  limit: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/db", async () => {
  const schema = await vi.importActual<typeof import("@/db/schema")>("@/db/schema");
  const { getTableName } = await import("drizzle-orm");
  return {
    ...schema,
    db: {
      select: () => ({
        from: (table: Parameters<typeof getTableName>[0]) => {
          const name = getTableName(table);
          const query: Record<string, unknown> = {
            where: (condition: unknown) => {
              m.wheres.push({ table: name, condition });
              return query;
            },
            orderBy: () => query,
            limit: (n: number) => {
              m.limit(n);
              return query;
            },
            // The query is awaited: it resolves to the rows set for its table.
            then: (resolve: (rows: unknown[]) => unknown) => resolve(m.results.get(name) ?? []),
          };
          return query;
        },
      }),
    },
  };
});

const { recentAccounts, recentPaymentCount } = await import("./accounts");
const dialect = new PgDialect();
const now = new Date("2026-10-01T10:00:00.000Z");

beforeEach(() => {
  m.results.clear();
  m.wheres.length = 0;
  m.limit.mockClear();
});

describe("recentPaymentCount", () => {
  it("adds the night passes and the registration fees paid in the last 7 days", async () => {
    m.results.set("night_passes", [{ n: 2 }]);
    m.results.set("registration_fees", [{ n: 3 }]);
    expect(await recentPaymentCount(now)).toBe(5);
  });

  it("filters both tables on paid_at after the cutoff, so an older payment is not counted", async () => {
    m.results.set("night_passes", [{ n: 0 }]);
    m.results.set("registration_fees", [{ n: 0 }]);
    expect(await recentPaymentCount(now)).toBe(0);
    expect(m.wheres.map((w) => w.table).sort()).toEqual(["night_passes", "registration_fees"]);
    for (const { condition } of m.wheres) {
      const query = dialect.sqlToQuery(condition as Parameters<typeof dialect.sqlToQuery>[0]);
      expect(query.sql).toMatch(/"paid_at" > \$1/);
      expect(query.params).toEqual(["2026-09-24T10:00:00.000Z"]);
    }
  });
});

describe("recentAccounts", () => {
  it("asks for five accounts and never a deleted one", async () => {
    m.results.set("users", [{ id: "u-1" }]);
    expect(await recentAccounts()).toEqual([{ id: "u-1" }]);
    expect(m.limit).toHaveBeenCalledWith(5);
    const query = dialect.sqlToQuery(m.wheres[0].condition as Parameters<typeof dialect.sqlToQuery>[0]);
    expect(query.sql).toMatch(/"deleted_at" is null/);
  });
});
