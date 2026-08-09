import { describe, expect, it } from "vitest";
import { sanitizeSentryEvent } from "./sentry.shared";

describe("sanitizeSentryEvent", () => {
  it("removes request, identity, payload and breadcrumb data", () => {
    const result = sanitizeSentryEvent({
      type: undefined,
      message: "sync failed",
      request: { headers: { authorization: "secret" } },
      user: { id: "identity" },
      extra: { payload: "private" },
      contexts: { auth: { token: "private" } },
      breadcrumbs: [{ message: "mutation", data: { entity: "private" } }],
    }, {});

    expect(result.request).toBeUndefined();
    expect(result.user).toBeUndefined();
    expect(result.extra).toBeUndefined();
    expect(result.contexts).toBeUndefined();
    expect(result.breadcrumbs?.[0].data).toBeUndefined();
  });
});
