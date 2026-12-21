import "server-only";
import { PostHog } from "posthog-node";
import type { MirroredResearchEvent } from "@/server/lib/requestContext";

let client: PostHog | null = null;

function getClient(): PostHog | null {
  const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!projectToken || !host) {
    const missingVariable = !projectToken
      ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
      : "NEXT_PUBLIC_POSTHOG_HOST";

    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`,
      );
    }

    return null;
  }

  if (!client) {
    try {
      client = new PostHog(projectToken, { host });
    } catch {
      console.error("[posthog] Could not initialize the server client");
      return null;
    }
  }

  return client;
}

export async function mirrorEvents(events: readonly MirroredResearchEvent[]): Promise<void> {
  if (events.length === 0) {
    return;
  }

  const posthog = getClient();

  if (!posthog) {
    return;
  }

  for (const event of events) {
    try {
      await posthog.captureImmediate({
        distinctId: event.pseudonym,
        event: event.name,
        properties: { arm: event.arm, phase: event.phase, ...event.payload },
      });
    } catch {
      console.error("[posthog] Failed to mirror research event", event.name);
    }
  }
}