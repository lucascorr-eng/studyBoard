import type { Breadcrumb, ErrorEvent, EventHint } from "@sentry/nextjs";

const environment = process.env.NEXT_PUBLIC_APP_ENV ?? process.env.VERCEL_ENV ?? "development";

/**
 * Errors are useful operational signals, but Study Board must never export
 * authentication material or user-owned planning/synchronization data.
 */
export function sanitizeSentryEvent(event: ErrorEvent, _hint: EventHint): ErrorEvent {
  const sanitized: ErrorEvent = { ...event };
  delete sanitized.request;
  delete sanitized.user;
  delete sanitized.extra;
  delete sanitized.contexts;
  if (sanitized.breadcrumbs) {
    sanitized.breadcrumbs = sanitized.breadcrumbs.map(({ data: _data, ...breadcrumb }) => breadcrumb);
  }
  return sanitized;
}

export const sentryOptions = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  environment,
  release: process.env.SENTRY_RELEASE ?? process.env.VERCEL_GIT_COMMIT_SHA,
  sendDefaultPii: false,
  tracesSampleRate: 0,
  beforeBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
    const { data: _data, ...safeBreadcrumb } = breadcrumb;
    return safeBreadcrumb;
  },
  beforeSend: sanitizeSentryEvent,
};
