import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/server/db";
import { getCurrentUser, type CurrentUser } from "./getCurrentUser";

vi.mock("@clerk/nextjs/server", () => ({
  currentUser: vi.fn(),
}));

import { currentUser } from "@clerk/nextjs/server";

const currentUserMock = vi.mocked(currentUser);

function member(clerkId: string): CurrentUser {
  return {
    id: "local-user-id",
    clerkId,
    email: "member@ecomate.test",
    displayName: null,
    role: "USER",
    arm: "B",
    balance: 0,
    held: 0,
    rewardPreferences: null,
    onboardedAt: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  };
}

function fakeDatabase(existingMember: CurrentUser | null, insertedMember: CurrentUser): Db {
  const limit = vi.fn().mockResolvedValue(existingMember ? [existingMember] : []);
  const returning = vi.fn().mockResolvedValue([insertedMember]);
  const select = vi.fn(() => ({
    from: vi.fn(() => ({
      where: vi.fn(() => ({ limit })),
    })),
  }));
  const insert = vi.fn(() => ({
    values: vi.fn(() => ({
      onConflictDoUpdate: vi.fn(() => ({ returning })),
    })),
  }));

  return { select, insert } as unknown as Db;
}

describe("getCurrentUser", () => {
  beforeEach(() => {
    currentUserMock.mockReset();
  });

  it("returns a persisted user without making a Clerk profile API request", async () => {
    const storedMember = member("clerk-user-id");
    const db = fakeDatabase(storedMember, storedMember);

    await expect(getCurrentUser(db, storedMember.clerkId)).resolves.toEqual(storedMember);
    expect(currentUserMock).not.toHaveBeenCalled();
  });

  it("loads Clerk profile data only when creating the first persisted user", async () => {
    const newMember = member("new-clerk-user-id");
    const db = fakeDatabase(null, newMember);
    currentUserMock.mockResolvedValue({
      id: newMember.clerkId,
      primaryEmailAddress: { emailAddress: newMember.email },
    } as Awaited<ReturnType<typeof currentUser>>);

    await expect(getCurrentUser(db, newMember.clerkId)).resolves.toEqual(newMember);
    expect(currentUserMock).toHaveBeenCalledOnce();
  });
});