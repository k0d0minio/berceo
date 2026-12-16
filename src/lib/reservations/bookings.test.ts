import { beforeAll, describe, expect, it } from "vitest";

/**
 * Spec (D-15): a booked professional reaching her request finds her own
 * booking by the request and her user, and the statement reads no column of
 * the family. The statement is built, never run.
 */

beforeAll(() => {
  process.env.DATABASE_URL ??= "postgresql://test:test@localhost/test";
});

const USER = "1f0e4b8a-6c2d-4e7f-9a3b-5d8c1e2f4a60";
const REQUEST = "2a7c9e1b-3d4f-4a6b-8c0d-1e2f3a4b5c61";

describe("professionalBookingOfRequestQuery", () => {
  it("binds the request and her own user, and reads nothing of the family", async () => {
    const { professionalBookingOfRequestQuery } = await import("./bookings");
    const { sql, params } = professionalBookingOfRequestQuery(USER, REQUEST).toSQL();
    expect(sql).toContain('"bookings"."request_id" = $');
    expect(sql).toContain('"professional_profiles"."user_id" = $');
    expect(params).toEqual(expect.arrayContaining([USER, REQUEST]));
    expect(sql.split(" from ")[0]).not.toMatch(/family|first_name|phone|address/);
  });
});
