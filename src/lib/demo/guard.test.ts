import { describe, expect, it } from "vitest";

import { endpointOf, hostOf, mayUseBranch, seedRefusal, type SeedFacts } from "./guard";

const LOCAL = "postgresql://owner:pw@ep-quiet-demo-111111-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require";
const LOCAL_DIRECT = "postgresql://owner:pw@ep-quiet-demo-111111.eu-central-1.aws.neon.tech/neondb?sslmode=require";
const UAT = "postgresql://owner:pw@ep-uat-main-222222.eu-central-1.aws.neon.tech/neondb?sslmode=require";
const PREVIEW = "postgresql://owner:pw@ep-preview-333333.eu-central-1.aws.neon.tech/neondb?sslmode=require";
const PRODUCTION = "postgresql://owner:pw@ep-prod-444444-pooler.eu-west-2.aws.neon.tech/neondb?sslmode=require";

const ok: SeedFacts = {
  env: {},
  url: LOCAL,
  markers: [{ branchName: "local", endpointHost: "ep-quiet-demo-111111" }],
};

describe("hostOf and endpointOf", () => {
  it("read the Neon endpoint of the pooled and the direct host", () => {
    expect(endpointOf(hostOf(LOCAL))).toBe("ep-quiet-demo-111111");
    expect(endpointOf(hostOf(LOCAL_DIRECT))).toBe("ep-quiet-demo-111111");
  });

  it("give null for no address and for a host that is not Neon", () => {
    expect(hostOf(undefined)).toBeNull();
    expect(hostOf("not a url")).toBeNull();
    expect(endpointOf("localhost")).toBeNull();
  });
});

describe("seedRefusal", () => {
  it("lets the seed run on the marked local branch", () => {
    expect(seedRefusal(ok)).toBeNull();
    expect(seedRefusal({ ...ok, url: LOCAL_DIRECT })).toBeNull();
  });

  it("refuses on Vercel and in a production build", () => {
    expect(seedRefusal({ ...ok, env: { VERCEL: "1" } })).toBe("vercel");
    expect(seedRefusal({ ...ok, env: { VERCEL_ENV: "preview" } })).toBe("vercel");
    expect(seedRefusal({ ...ok, env: { VERCEL_TARGET_ENV: "production" } })).toBe("vercel");
    expect(seedRefusal({ ...ok, env: { NODE_ENV: "production" } })).toBe("production");
  });

  it("refuses with no database address", () => {
    expect(seedRefusal({ ...ok, url: undefined })).toBe("no-url");
    expect(seedRefusal({ ...ok, url: "nonsense" })).toBe("no-url");
  });

  it("refuses the UAT, preview and production databases", () => {
    expect(seedRefusal({ ...ok, url: UAT, env: { UAT_DATABASE_URL: UAT } })).toBe("shared-database");
    expect(seedRefusal({ ...ok, url: PREVIEW, env: { PREVIEW_DATABASE_URL: PREVIEW } })).toBe("shared-database");
    expect(seedRefusal({ ...ok, url: PRODUCTION, env: { PRODUCTION_DATABASE_URL: PRODUCTION } })).toBe(
      "shared-database",
    );
    // The pooled and the direct host of one endpoint are the same database.
    expect(seedRefusal({ ...ok, env: { UAT_DATABASE_URL: LOCAL_DIRECT } })).toBe("shared-database");
  });

  it("refuses a database without the demo marker: UAT, the previews and production have none", () => {
    expect(seedRefusal({ ...ok, url: UAT, markers: null })).toBe("no-marker");
    expect(seedRefusal({ ...ok, url: PRODUCTION, markers: [] })).toBe("no-marker");
  });

  it("refuses a marker of another branch", () => {
    expect(seedRefusal({ ...ok, markers: [{ branchName: "main", endpointHost: "ep-quiet-demo-111111" }] })).toBe(
      "wrong-branch",
    );
  });

  it("refuses a marker copied to another endpoint", () => {
    expect(seedRefusal({ ...ok, url: UAT })).toBe("wrong-endpoint");
  });
});

describe("mayUseBranch", () => {
  it("allows only the branch local that is not default, primary or protected", () => {
    expect(mayUseBranch({ id: "br-1", name: "local" })).toBe(true);
    expect(mayUseBranch({ id: "br-1", name: "local", default: true })).toBe(false);
    expect(mayUseBranch({ id: "br-1", name: "local", primary: true })).toBe(false);
    expect(mayUseBranch({ id: "br-1", name: "local", protected: true })).toBe(false);
    expect(mayUseBranch({ id: "br-2", name: "main" })).toBe(false);
    expect(mayUseBranch({ id: "br-3", name: "preview" })).toBe(false);
  });
});
