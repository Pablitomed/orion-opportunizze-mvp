import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    stripeCustomerId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: { origin: "https://test.example.com" },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("briefing procedures", () => {
  it("lists all experts", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const experts = await caller.experts.list();

    expect(experts).toBeDefined();
    expect(experts.length).toBe(8);
    expect(experts.map(e => e.code)).toContain("NEXUS");
    expect(experts.map(e => e.code)).toContain("IAR");
  });

  it("creates a briefing successfully", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.briefing.create({
      content: "Test briefing content for business analysis",
      tier: "CONSULTANT",
    });

    expect(result).toBeDefined();
    expect(result.briefingId).toBeTypeOf("number");
    expect(result.briefingId).toBeGreaterThan(0);
  });

  it("rejects briefing with short content", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.briefing.create({
        content: "Short",
        tier: "CONSULTANT",
      })
    ).rejects.toThrow();
  });

  it("creates checkout session for consultant tier", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.payment.createCheckout({
      tier: "CONSULTANT",
    });

    expect(result).toBeDefined();
    expect(result.url).toBeDefined();
    expect(typeof result.url).toBe("string");
  });

  it("creates checkout session for partner tier", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.payment.createCheckout({
      tier: "PARTNER",
    });

    expect(result).toBeDefined();
    expect(result.url).toBeDefined();
    expect(typeof result.url).toBe("string");
  });
});
