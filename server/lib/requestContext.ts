import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import type { StudyArm } from "@/server/config";
import type { ResearchEventInput } from "@/shared/schemas/events";

export type MirroredResearchEvent = Readonly<{
  name: ResearchEventInput["name"];
  payload: ResearchEventInput["payload"];
  arm: StudyArm;
  phase: "ACTIVE" | "FOLLOW_UP";
  pseudonym: string;
}>;

export type RequestEventContext = {
  events: MirroredResearchEvent[];
};

const eventStorage = new AsyncLocalStorage<RequestEventContext>();

export function withRequestContext<T>(
  run: (context: RequestEventContext) => Promise<T>,
): Promise<T> {
  const context: RequestEventContext = { events: [] };

  return eventStorage.run(context, () => run(context));
}

export function collectEvent(event: MirroredResearchEvent): void {
  eventStorage.getStore()?.events.push(event);
}

export function getRequestEvents(): readonly MirroredResearchEvent[] {
  return eventStorage.getStore()?.events ?? [];
}