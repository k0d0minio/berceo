import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  sendEmail: vi.fn(async (..._args: unknown[]): Promise<void> => {}),
  /** The selects, in order: the account's facts, then her profile. */
  selects: [] as unknown[][],
  batch: vi.fn(async (..._args: unknown[]): Promise<unknown[]> => []),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/email/send", () => ({ sendEmail: m.sendEmail }));
vi.mock("@/db", async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();
  const chain: Record<string, unknown> = {};
  for (const name of ["select", "from", "where", "innerJoin"]) chain[name] = () => chain;
  chain.limit = async () => m.selects.shift() ?? [];
  chain.batch = m.batch;
  chain.execute = () => ({ kind: "execute" });
  chain.update = () => ({ set: () => ({ where: () => ({ returning: () => ({ kind: "update" }) }) }) });
  return { ...original, db: chain };
});

const { canRequestReverification } = await import("./rules");
const { requestReverification } = await import("./accounts");

const ID = "0b9c1f2e-3d4a-4b5c-8d6e-7f8091a2b3c4";
const REVIEWED = new Date("2026-12-01T09:00:00Z");
const admin = { id: "5d0b8f3a-0c1e-4f56-9a77-1b2c3d4e5f60", name: "Surya Admin" };
const expected = { status: "valide" as const, reviewedAt: REVIEWED.toISOString() };

const account = { id: ID, authUserId: "a", firstName: "Julie", lastName: "Dupont", email: "julie@example.com", role: "professionnel", suspendedAt: null, deletedAt: null };
const file = { id: "7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d", status: "valide", reviewedAt: REVIEWED };

describe("when « Demander une nouvelle vérification » is offered", () => {
  const pro = { role: "professionnel" as const, suspendedAt: null, deletedAt: null };
  const at = new Date();

  it("is offered for a professional whose file is valide", () => {
    expect(canRequestReverification(pro, "valide")).toBe(true);
  });

  it("is not offered for a family", () => {
    expect(canRequestReverification({ ...pro, role: "parent" }, null)).toBe(false);
    expect(canRequestReverification({ ...pro, role: "parent" }, "valide")).toBe(false);
  });

  it("is not offered for a file that is not valide", () => {
    for (const status of ["brouillon", "en_attente", "complement_demande", "refuse"] as const) {
      expect(canRequestReverification(pro, status)).toBe(false);
    }
    expect(canRequestReverification(pro, null)).toBe(false);
  });

  it("is not offered for a suspended or a deleted account", () => {
    expect(canRequestReverification({ ...pro, suspendedAt: at }, "valide")).toBe(false);
    expect(canRequestReverification({ ...pro, deletedAt: at }, "valide")).toBe(false);
  });
});

describe("requestReverification", () => {
  beforeEach(() => {
    m.sendEmail.mockReset();
    m.sendEmail.mockResolvedValue(undefined);
    m.batch.mockReset();
    m.selects = [[account], [file]];
  });

  it("writes the entry and her withdrawn answers in one batch, then sends the complément e-mail once", async () => {
    m.batch.mockResolvedValueOnce([{ rows: [{ id: "journal-1" }] }, []]);
    const result = await requestReverification(ID, "  Casier judiciaire à renouveler ", expected, admin, "https://berceo.test");
    expect(result).toEqual({ ok: true, email: "envoye" });
    expect(m.batch).toHaveBeenCalledTimes(1);
    expect(m.batch.mock.calls[0][0]).toHaveLength(2);
    expect(m.sendEmail).toHaveBeenCalledTimes(1);
    const [to, email, key] = m.sendEmail.mock.calls[0] as [string, { text: string }, string];
    expect(to).toBe("julie@example.com");
    expect(email.text).toContain("Casier judiciaire à renouveler");
    expect(email.text).toContain("https://berceo.test/espace/professionnelle/profil");
    expect(key).toBe("reverification-journal-1");
  });

  it("keeps the change and says so when the e-mail is refused", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    m.batch.mockResolvedValueOnce([{ rows: [{ id: "journal-1" }] }, []]);
    m.sendEmail.mockRejectedValueOnce(new Error("Resend refused"));
    expect(await requestReverification(ID, "Motif", expected, admin, "https://berceo.test")).toEqual({ ok: true, email: "echec" });
    log.mockRestore();
  });

  it("asks for a reason and writes nothing without one", async () => {
    expect(await requestReverification(ID, "   ", expected, admin, "https://berceo.test")).toEqual({ ok: false, error: "motifRequis" });
    expect(m.batch).not.toHaveBeenCalled();
    expect(m.sendEmail).not.toHaveBeenCalled();
  });

  it("answers traite, with no entry and no e-mail, when the file is no longer valide", async () => {
    m.selects = [[account], [{ ...file, status: "complement_demande" }]];
    expect(await requestReverification(ID, "Motif", expected, admin, "https://berceo.test")).toEqual({ ok: false, error: "traite" });
    expect(m.batch).not.toHaveBeenCalled();
    expect(m.sendEmail).not.toHaveBeenCalled();
  });

  it("answers traite when the file was decided again since the page was read", async () => {
    m.selects = [[account], [{ ...file, reviewedAt: new Date("2026-12-10T09:00:00Z") }]];
    expect(await requestReverification(ID, "Motif", expected, admin, "https://berceo.test")).toEqual({ ok: false, error: "traite" });
    expect(m.batch).not.toHaveBeenCalled();
  });

  it("answers traite, writes no entry and sends no e-mail, when a second admin got there first (no row moves)", async () => {
    m.batch.mockResolvedValueOnce([{ rows: [] }, []]);
    expect(await requestReverification(ID, "Motif", expected, admin, "https://berceo.test")).toEqual({ ok: false, error: "traite" });
    expect(m.sendEmail).not.toHaveBeenCalled();
  });
});
