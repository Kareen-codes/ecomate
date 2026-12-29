import "server-only";
import { after } from "next/server";
import type { ZodType } from "zod";
import type { Capability } from "@/server/config";
import { requireUser } from "@/server/auth/guards";
import { requireCapability, requireOnboarded, requireRole } from "@/server/auth/policies";
import { getSessionUserId } from "@/server/auth/session";
import { createDb, type Db } from "@/server/db";
import type { users } from "@/server/db/schema/users";
import { AppError } from "@/server/lib/AppError";
import { apiErrorResponse } from "@/server/lib/apiErrorResponse";
import { mirrorEvents } from "@/server/lib/posthog";
import { withRequestContext } from "@/server/lib/requestContext";

type ApiContext<TBody, TParams, TQuery> = Readonly<{
  db: Db;
  user: typeof users.$inferSelect;
  body: TBody;
  params: TParams;
  query: TQuery;
}>;

type HandleOptions<TBody, TParams, TQuery> = Readonly<{
  access: "authenticated" | "user" | "admin";
  onboarded?: boolean;
  capability?: Capability;
  rateLimit?: (clerkUserId: string, request: Request) => Promise<void>;
  schema: ZodType<TBody>;
  params?: ZodType<TParams>;
  query?: ZodType<TQuery>;
}>;

type RouteContext = Readonly<{
  params?: Promise<unknown>;
}>;

function parse<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);

  if (!result.success) {
    throw new AppError("VALIDATION_ERROR");
  }

  return result.data;
}

function deferPoolClose(close: () => Promise<void>, context: string): void {
  try {
    after(async () => {
      try {
        await close();
      } catch (error) {
        console.error(`[${context}] Failed to close database pool`, error);
      }
    });
  } catch (error) {
    console.error(`[${context}] Could not defer database pool close`, error);
    void close().catch((closeError: unknown) => {
      console.error(`[${context}] Failed to close database pool`, closeError);
    });
  }
}

export function ok<TData>(data: TData): Response {
  return Response.json({ data });
}

export function handle<TBody, TParams = undefined, TQuery = undefined>(
  options: HandleOptions<TBody, TParams, TQuery>,
  action: (context: ApiContext<TBody, TParams, TQuery>) => Promise<Response>,
): (request: Request, routeContext?: RouteContext) => Promise<Response> {
  return async function handleRequest(
    request: Request,
    routeContext?: RouteContext,
  ): Promise<Response> {
    const pathname = new URL(request.url).pathname;
    const context = `${request.method} ${pathname}`;
    let close: (() => Promise<void>) | undefined;

    try {
      const clerkUserId = await requireUserSessionId();

      if (options.rateLimit) {
        await options.rateLimit(clerkUserId, request);
      }

      const connection = createDb();
      close = connection.close;
      const { db } = connection;
      const user = await requireUser(db, clerkUserId);

      if (options.onboarded) {
        requireOnboarded(user);
      }

      if (options.access === "user") {
        requireRole(user, "USER");
      } else if (options.access === "admin") {
        requireRole(user, "ADMIN");
      }

      if (options.capability) {
        requireCapability(user, options.capability);
      }

      const routeParams = routeContext?.params ? await routeContext.params : undefined;
      const params = options.params
        ? parse(options.params, routeParams)
        : (undefined as TParams);
      const queryInput = Object.fromEntries(new URL(request.url).searchParams.entries());
      const query = options.query ? parse(options.query, queryInput) : (undefined as TQuery);
      let bodyInput: unknown;

      if (request.body === null) {
        bodyInput = undefined;
      } else {
        try {
          const rawBody = await request.text();
          bodyInput = rawBody.trim() ? JSON.parse(rawBody) : undefined;
        } catch {
          throw new AppError("VALIDATION_ERROR");
        }
      }

      const body = parse(options.schema, bodyInput);
      return await withRequestContext(async (requestEvents) => {
        const response = await action({ db, user, body, params, query });

        if (response.ok && requestEvents.events.length > 0) {
          const events = [...requestEvents.events];

          try {
            after(() => mirrorEvents(events));
          } catch {
            console.error(`[${context}] Could not schedule PostHog event mirroring`);
          }
        }

        return response;
      });
    } catch (error) {
      return apiErrorResponse(error, context);
    } finally {
      if (close) {
        deferPoolClose(close, context);
      }
    }
  };
}

async function requireUserSessionId(): Promise<string> {
  const userId = await getSessionUserId();

  if (!userId) {
    throw new AppError("UNAUTHENTICATED");
  }

  return userId;
}