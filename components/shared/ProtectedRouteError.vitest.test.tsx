import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProtectedRouteError } from "./ProtectedRouteError";

describe("ProtectedRouteError", () => {
  it("shows safe recovery guidance and a retry action", () => {
    const markup = renderToStaticMarkup(
      createElement(ProtectedRouteError, {
        error: new Error("sensitive server details"),
        retry: () => {},
      }),
    );

    expect(markup).toContain("A temporary connection or server issue interrupted this page.");
    expect(markup).toContain("Try again");
    expect(markup).not.toContain("sensitive server details");
  });
});