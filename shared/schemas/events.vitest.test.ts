import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { eventNameEnum } from "@/server/db/schema/enums";
import {
  clientResearchEventSchema,
  RESEARCH_EVENT_NAMES,
  researchEventSchema,
} from "./events";

function documentedEvents() {
  const submissionId = randomUUID();
  const category = randomUUID();
  const challengeId = randomUUID();
  const rewardId = randomUUID();
  const listingId = randomUUID();

  return [
    { name: "consent_accepted", payload: {} },
    { name: "arm_assigned", payload: { arm: "A" } },
    { name: "survey_submitted", payload: { phase: "BASELINE" } },
    { name: "session_started", payload: {} },
    { name: "guide_viewed", payload: { category } },
    { name: "submission_created", payload: { submissionId, category } },
    {
      name: "submission_reviewed",
      payload: { submissionId, decision: "REJECTED", reasonCode: "WRONG_ACTION" },
    },
    { name: "submission_audited", payload: { submissionId, decision: "APPROVED" } },
    { name: "ecopoints_credited", payload: { requested: 10, credited: 8, clamped: true } },
    { name: "challenge_joined", payload: { challengeId } },
    { name: "challenge_completed", payload: { challengeId, kind: "weekly" } },
    { name: "reward_redeemed", payload: { rewardId, cost: 20 } },
    { name: "listing_created", payload: { listingId } },
    { name: "listing_verified", payload: { listingId, result: "ACTIVE" } },
    { name: "bid_placed", payload: { listingId, amount: 25 } },
    { name: "handover_confirmed", payload: { listingId, role: "buyer" } },
  ];
}

describe("research event schemas", () => {
  it("accepts exactly the documented event names and payload shapes", () => {
    const events = documentedEvents();

    expect(events.map((event) => event.name)).toEqual(RESEARCH_EVENT_NAMES);
    expect(RESEARCH_EVENT_NAMES).toEqual(eventNameEnum.enumValues);
    expect(events.every((event) => researchEventSchema.safeParse(event).success)).toBe(true);
  });

  it("rejects unknown events, personal identifiers, extra keys, and invalid rejection payloads", () => {
    const userId = randomUUID();

    expect(researchEventSchema.safeParse({ name: "other_event", payload: {} }).success).toBe(
      false,
    );
    expect(
      researchEventSchema.safeParse({ name: "session_started", payload: { userId } }).success,
    ).toBe(false);
    expect(
      researchEventSchema.safeParse({
        name: "guide_viewed",
        payload: { category: randomUUID(), email: "member@example.test" },
      }).success,
    ).toBe(false);
    expect(
      researchEventSchema.safeParse({
        name: "submission_reviewed",
        payload: { submissionId: randomUUID(), decision: "REJECTED" },
      }).success,
    ).toBe(false);
  });

  it("allows only session_started and guide_viewed from the browser", () => {
    expect(clientResearchEventSchema.safeParse({ name: "session_started", payload: {} }).success).toBe(
      true,
    );
    expect(
      clientResearchEventSchema.safeParse({
        name: "guide_viewed",
        payload: { category: randomUUID() },
      }).success,
    ).toBe(true);
    expect(
      clientResearchEventSchema.safeParse({ name: "consent_accepted", payload: {} }).success,
    ).toBe(false);
  });
});