import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  sendEmail: vi.fn(async (..._args: unknown[]): Promise<void> => {}),
  rows: [] as unknown[],
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/email/send", () => ({ sendEmail: m.sendEmail }));
vi.mock("@/db", async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();
  const chain: Record<string, unknown> = {};
  for (const name of ["select", "from", "where"]) chain[name] = () => chain;
  chain.limit = async () => m.rows;
  return { ...original, db: chain };
});

const { notifySuspension } = await import("./accounts");

const ID = "0b9c1f2e-3d4a-4b5c-8d6e-7f8091a2b3c4";
const at = new Date("2026-12-18T10:00:00Z");
const admin = { email: "fondatrice@example.com" };

describe("the suspension e-mail's send", () => {
  beforeEach(() => {
    m.sendEmail.mockClear();
    m.sendEmail.mockResolvedValue(undefined);
    m.rows = [{ id: ID, firstName: "Julie", lastName: "Dupont", email: "julie@example.com" }];
  });

  it("sends once, answers to the founder, with a key made of the account and the instant", async () => {
    await notifySuspension(ID, "Document falsifié", admin, "https://berceo.test", at);
    expect(m.sendEmail).toHaveBeenCalledTimes(1);
    const [to, email, key, options] = m.sendEmail.mock.calls[0] as [string, { text: string }, string, unknown];
    expect(to).toBe("julie@example.com");
    expect(email.text).toContain("Document falsifié");
    expect(key).toBe(`suspension-${ID}-${at.toISOString()}`);
    expect(options).toEqual({ replyTo: "fondatrice@example.com" });
  });

  it("logs a refused send and does not throw", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    m.sendEmail.mockRejectedValueOnce(new Error("Resend refused"));
    await expect(notifySuspension(ID, "Motif", admin, "https://berceo.test", at)).resolves.toBeUndefined();
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});
