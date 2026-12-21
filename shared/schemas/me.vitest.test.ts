import { describe, expect, it } from "vitest";
import { meResponseSchema } from "./me";

const validResponse = {
  id: "00000000-0000-4000-8000-000000000001",
  displayName: null,
  role: "USER",
  arm: null,
  balance: null,
  onboardedAt: null,
  phase: "ACTIVE",
  capabilities: [],
  pseudonym: null,
  unreadCount: 0,
  dueSurvey: null,
};

describe("GET /api/me response schema", () => {
  it("accepts the minimal signed-in response", () => {
    expect(meResponseSchema.safeParse(validResponse).success).toBe(true);
  });

  it("rejects personal identity fields not intended for the client DTO", () => {
    expect(meResponseSchema.safeParse({ ...validResponse, email: "member@example.test" }).success).toBe(
      false,
    );
    expect(meResponseSchema.safeParse({ ...validResponse, clerkId: "user_secret" }).success).toBe(
      false,
    );
  });

  it("accepts the stable 12-hex pseudonym when it is added", () => {
    expect(
      meResponseSchema.safeParse({ ...validResponse, pseudonym: "a1b2c3d4e5f6" }).success,
    ).toBe(true);
    expect(meResponseSchema.safeParse({ ...validResponse, pseudonym: "raw-clerk-id" }).success).toBe(
      false,
    );
  });
});