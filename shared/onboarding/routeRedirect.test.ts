import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getAuthenticatedDestination, getOnboardingRouteRedirect } from "./routeRedirect";

describe("onboarding route redirects", () => {
  it("routes incomplete USERs to onboarding and completed USERs to home", () => {
    assert.equal(getAuthenticatedDestination("USER", false), "/onboarding");
    assert.equal(getAuthenticatedDestination("USER", true), "/home");
  });

  it("routes ADMINs to the admin workspace instead of the public landing page", () => {
    assert.equal(getAuthenticatedDestination("ADMIN", false), "/admin");
    assert.equal(getAuthenticatedDestination("ADMIN", true), "/admin");
  });

  it("keeps incomplete members on onboarding", () => {
    assert.equal(getOnboardingRouteRedirect("onboarding", false), null);
  });

  it("sends completed members from onboarding to home", () => {
    assert.equal(getOnboardingRouteRedirect("onboarding", true), "/home");
  });

  it("sends incomplete members who open home directly back to onboarding", () => {
    assert.equal(getOnboardingRouteRedirect("home", false), "/onboarding");
  });

  it("keeps completed members on home", () => {
    assert.equal(getOnboardingRouteRedirect("home", true), null);
  });
});